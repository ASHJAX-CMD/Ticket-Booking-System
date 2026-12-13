const router = require("express").Router();
const { register, login } = require("../controllers/authController");
const { protect} = require("../middleware/security");
const { getCurrentUser } = require("../controllers/authController");
// Public: no middleware
router.post("/register", register);
router.post("/login", login);

// Restore authenticated user after reload heee hee haaa haa
router.get("/user", protect, getCurrentUser);
module.exports = router;