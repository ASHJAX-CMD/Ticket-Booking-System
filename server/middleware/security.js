// Runs on every protected route.
// protect    -> verifies the JWT and attaches the user to req
// adminOnly  -> must run AFTER protect, checks the role


const jwt = require("jsonwebtoken");

const protect = (req, res, next) => {
    try {
        // 1. Read Authorization header
        const authHeader = req.headers.authorization;

        // 2. Check whether Bearer token exists
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            const error = new Error("Authentication required");
            error.statusCode = 401;
            throw error;
        }

        // 3. Extract token
        const token = authHeader.split(" ")[1];

        if (!token) {
            const error = new Error("Token missing");
            error.statusCode = 401;
            throw error;
        }

        // 4. Verify JWT
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // 5. Attach user information to request
        req.user = {
            id: decoded.id,
            role: decoded.role
        };

        // 6. Allow request to continue
        next();

    } catch (err) {
        err.statusCode = 401;
        err.message = "Invalid or expired token";
        next(err);
    }
};


const adminOnly = (req, res, next) => {
    // Check if user is authenticated
    if (!req.user) {
        const error = new Error("Authentication required");
        error.statusCode = 401;
        return next(error);
    }

    // Check user role
    if (req.user.role !== "admin") {
        const error = new Error("Access denied. Admin only.");
        error.statusCode = 403;
        return next(error);
    }

    // User is admin, continue
    next();
};


module.exports = { protect, adminOnly };