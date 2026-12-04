
const express = require("express");
const router = express.Router();

const { getMessages } = require("../controllers/messageController");
const { protect } = require("../middleware/authMiddleware");

// All message routes require authentication
router.get("/:userId", protect, getMessages);

module.exports = router;
