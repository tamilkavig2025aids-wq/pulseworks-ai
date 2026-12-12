const express = require("express");
const router = express.Router();

const upload = require("../middleware/uploadMiddleware");
const pdfUpload = require("../middleware/pdfUploadMiddleware");

const { uploadImage } = require("../controllers/uploadController");
const { uploadPdf } = require("../controllers/pdfUploadController");

const { protect } = require("../middleware/authMiddleware");

// Existing image upload route - preserved
router.post(
    "/image",
    protect,
    upload.single("image"),
    uploadImage
);

// New PDF upload route
router.post(
    "/pdf",
    protect,
    pdfUpload.single("pdf"),
    uploadPdf
);

module.exports = router;
