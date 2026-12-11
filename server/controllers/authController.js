
const authService = require("../services/authService");


const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body; // role is deliberately NOT read
    const { user, token } = await authService.register({ name, email, password });

    res.status(201).json({
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch (err) {
    next(err); // handled by the central error handler
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const { user, token } = await authService.login({ email, password });

    res.status(200).json({
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch (err) {
    next(err);
  }
};


module.exports = { protect, adminOnly, register, login};