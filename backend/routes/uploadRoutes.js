
const express = require("express");
const router = express.Router();

const upload = require("../middleware/uploadMiddleware");
const { uploadImage } = require("../controllers/uploadController");
const { protect } = require("../middleware/authMiddleware");

// Only logged-in users can upload images
router.post("/image", protect, upload.single("image"), uploadImage);

module.exports = router;
