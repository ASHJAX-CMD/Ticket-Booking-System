
const { signToken } = require("../utils/token");
const User = require("../models/User");
//  validate input ->  email format, password min length
const validateRegister = (name, email, password) => {

    // Check name
    if (!name || !name.trim()) {
        const error = new Error("Name is required");
        error.statusCode = 400;
        throw error;
    }

    // Check email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!email || !emailRegex.test(email)) {
        const error = new Error("Valid email is required");
        error.statusCode = 400;
        throw error;
    }

    // Check password length
    if (!password || password.length < 8) {
        const error = new Error("Password must be at least 8 characters");
        error.statusCode = 400;
        throw error;
    }


};
const register = async ({ name, email, password }) => {


    validateRegister(name, email, password);
    //       throw new AppError("<clear message>", 400) on failure

    const existing = await User.findOne({ email });
    if (existing) {
        const error = new Error("Email already registered");
        error.statusCode = 409;
        throw error;
    }

    // Only pick the fields we allow. Never pass req.body straight in,
    // otherwise a client could send role: "admin".
    const user = await User.create({ name, email, password });

    const token = signToken(user);
    return { user, token };
};

// login({ email, password })

const login = async ({ email, password }) => {
    //  validate input -> email and password present, else AppError 400
    if (!email || !password) {

        const error = new Error("Email and password are required");
        error.statusCode = 400;
        throw error;

    }
    // password has select:false, so it must be requested explicitly
    const user = await User.findOne({ email: String(email).trim().toLowerCase() }).select("+password");

    // Same message for "no such user" and "wrong password", so attackers
    // can't use the response to find out which emails are registered.
    if (!user || !(await user.comparePassword(password))) {
        const error = new Error("Invalid email or password");
        error.statusCode = 401;
        throw error;
    }

    const token = signToken(user);
    return { user, token };
}

const getCurrentUser = async (userId) => {
    const user = await User.findById(userId).select("name email role");

    if (!user) {
        const error = new Error("User not found");
        error.statusCode = 401;
        throw error;
    }

    return user;
};



module.exports = { register, login, getCurrentUser };