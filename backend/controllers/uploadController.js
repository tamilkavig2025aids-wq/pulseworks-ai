
const cloudinary = require("../config/cloudinary");

const uploadImage = async (req, res) => {
    try {
        console.log("NEW UPLOAD CONTROLLER RUNNING");
        console.log("Uploaded file:", req.file);
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Please select an image"
            });
        }

        // Upload locally saved image to Cloudinary
        const result = await cloudinary.uploader.upload(
            req.file.path,
            {
                folder: "pulseworks/tasks",
                resource_type: "image"
            }
        );

        res.status(200).json({
            success: true,
            message: "Image uploaded successfully",
            imageUrl: result.secure_url,
            localImageUrl: `/uploads/${req.file.filename}`
        });

    } catch (error) {
        console.error("Image upload failed:", error.message);

        res.status(500).json({
            success: false,
            message: "Image upload failed",
            error: error.message
        });
    }
};

module.exports = { uploadImage };
