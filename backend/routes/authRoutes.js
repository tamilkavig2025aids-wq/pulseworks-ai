
const express = require("express");

const {
  register,
  login,
  logout,
  getMe,
} = require("../controllers/authController");

const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// User Registration
router.post("/register", register);

// User Login
router.post("/login", login);

// User Logout
router.post("/logout", logout);

// Get Logged-in User
router.get("/me", protect, getMe);

module.exports = router;
