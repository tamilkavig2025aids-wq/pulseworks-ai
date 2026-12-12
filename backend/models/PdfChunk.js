const mongoose = require("mongoose");

const pdfChunkSchema = new mongoose.Schema(
    {
        document: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "PdfDocument",
            required: true,
            index: true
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

        filename: {
            type: String,
            required: true
        },

        chunkNumber: {
            type: Number,
            required: true
        },

        pageNumber: {
            type: Number,
            required: true
        },

        text: {
            type: String,
            required: true
        },

        embedding: {
            type: [Number],
            required: true,
            validate: {
                validator: (value) =>
                    Array.isArray(value) &&
                    value.length === 768 &&
                    value.every(Number.isFinite),
                message: "Embedding must contain exactly 768 numbers"
            }
        }
    },
    {
        timestamps: true
    }
);

pdfChunkSchema.index({ task: 1, document: 1 });

module.exports = mongoose.model("PdfChunk", pdfChunkSchema);
