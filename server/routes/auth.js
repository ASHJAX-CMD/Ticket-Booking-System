const router = require("express").Router();
const { register, login } = require("../controllers/authController");

// Public: no middleware
router.post("/register", register);
router.post("/login", login);

module.exports = router;