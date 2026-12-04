
const express = require("express");
const router = express.Router();

const {
    createUser,
    getUsers,
    getUserById,
    updateUser,
    deleteUser,
    getChatContacts
} = require("../controllers/userController");

const {
    protect,
    adminOnly
} = require("../middleware/authMiddleware");

// Get contacts for Admin-User collaboration
// IMPORTANT: Keep this route BEFORE /:id
router.get("/chat-contacts", protect, getChatContacts);

// All remaining routes require Admin access
router.use(protect, adminOnly);

// Create user
router.post("/", createUser);

// Get all users
router.get("/", getUsers);

// Get user by ID
router.get("/:id", getUserById);

// Update user
router.put("/:id", updateUser);

// Delete user
router.delete("/:id", deleteUser);

module.exports = router;
