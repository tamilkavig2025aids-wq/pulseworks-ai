
const express = require('express');
const router = express.Router();

const upload = require('../middleware/uploadMiddleware');
const { uploadImage } = require('../controllers/uploadController');

// Image upload route
router.post('/image', upload.single('image'), uploadImage);

module.exports = router;
