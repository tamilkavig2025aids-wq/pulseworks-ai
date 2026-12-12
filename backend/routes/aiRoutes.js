const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");
const aiRateLimiter = require("../middleware/aiRateLimiter");

const {
    summarizeTask
} = require("../controllers/aiController");

const {
    askPdfQuestion
} = require("../controllers/pdfQuestionController");

// Existing AI task summarization
router.post(
    "/summarize",
    protect,
    aiRateLimiter,
    summarizeTask
);

// New AI PDF question-answering endpoint
router.post(
    "/ask-pdf",
    protect,
    aiRateLimiter,
    askPdfQuestion
);

module.exports = router;
