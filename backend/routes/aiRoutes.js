
const express = require("express");

const router = express.Router();

const { protect } = require("../middleware/authMiddleware");
const aiRateLimiter = require("../middleware/aiRateLimiter");

const {
    summarizeTask
} = require("../controllers/aiController");

// Protected AI summarization endpoint
router.post(
    "/summarize",
    protect,
    aiRateLimiter,
    summarizeTask
);

module.exports = router;
