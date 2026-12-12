const mongoose = require("mongoose");

const pdfDocumentSchema = new mongoose.Schema(
    {
        filename: {
            type: String,
            required: true,
            trim: true,
            maxlength: 255
        },

        task: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Task",
            required: true,
            index: true
        },

        uploadedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true
        },

        cloudinaryPublicId: {
            type: String,
            required: true
        },

        fileUrl: {
            type: String,
            required: true
        },

        fileSize: {
            type: Number,
            required: true,
            min: 1
        },

        totalPages: {
            type: Number,
            required: true,
            min: 1
        },

        totalChunks: {
            type: Number,
            required: true,
            min: 1
        },

        processingStatus: {
            type: String,
            enum: ["processing", "completed", "failed"],
            default: "processing"
        }
    },
    {
        timestamps: true
    }
);

pdfDocumentSchema.index({ task: 1, createdAt: -1 });

module.exports = mongoose.model("PdfDocument", pdfDocumentSchema);
