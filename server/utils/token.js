const jwt = require("jsonwebtoken");

// Payload carries only what the middleware needs: who and what role.
// Never put the password (or anything sensitive) in a JWT; it is readable by anyone.
const signToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "1d",
  });

module.exports = { signToken };