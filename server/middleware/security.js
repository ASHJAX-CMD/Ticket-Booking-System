// Runs on every protected route.
// protect    -> verifies the JWT and attaches the user to req
// adminOnly  -> must run AFTER protect, checks the role


const jwt = require("jsonwebtoken");


const protect = (req, res, next) => {
  try {
    // 1. First, check for a token in cookies
    let token = req.cookies?.token;

    // 2. If no cookie token exists, check Authorization header
    if (!token) {
      const authHeader = req.headers.authorization;

      if (authHeader && authHeader.startsWith("Bearer ")) {
        token = authHeader.split(" ")[1];
      }
    }

   
    if (!token) {
      const error = new Error("Authentication required");
      error.statusCode = 401;
      return next(error);
    }

    
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

   
    req.user = {
      id: decoded.id,
      role: decoded.role,
    };

    //  Allow request to continue
    next();

  } catch (err) {
    err.statusCode = 401;
    err.message = "Invalid or expired token";
    next(err);
  }
};


const adminOnly = (req, res, next) => {
  
  if (!req.user) {
    const error = new Error("Authentication required");
    error.statusCode = 401;
    return next(error);
  }

  
  if (req.user.role !== "admin") {
    const error = new Error("Access denied. Admin only.");
    error.statusCode = 403;
    return next(error);
  }

  // User is admin, continue
  next();
};


module.exports = { protect, adminOnly };