
const rateLimit = require("express-rate-limit");

const aiRateLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,

    // Maximum 10 AI requests per 15 minutes
    limit: 10,

    standardHeaders: "draft-8",
    legacyHeaders: false,

    message: {
        success: false,
        message: "Too many AI requests. Please try again after 15 minutes."
    }
});

module.exports = aiRateLimiter;
