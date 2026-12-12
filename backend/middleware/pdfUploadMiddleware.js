const multer = require("multer");

const pdfUpload = multer({
    storage: multer.memoryStorage(),

    limits: {
        fileSize: 10 * 1024 * 1024
    },

    fileFilter: (req, file, callback) => {
        if (file.mimetype !== "application/pdf") {
            return callback(
                new Error("Only PDF files are allowed")
            );
        }

        callback(null, true);
    }
});

module.exports = pdfUpload;
