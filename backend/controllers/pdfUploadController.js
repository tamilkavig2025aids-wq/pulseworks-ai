const mongoose = require("mongoose");
const crypto = require("crypto");

const cloudinary = require("../config/cloudinary");
const PdfDocument = require("../models/PdfDocument");
const PdfChunk = require("../models/PdfChunk");

const extractPdfText = require("../services/pdfExtractor");
const splitTextIntoChunks = require("../services/chunkService");
const generateEmbedding = require("../services/embeddingService");
const getTaskForParticipant = require("../services/taskAccessService");

const uploadPdfToCloudinary = (buffer, filename) => {
    return new Promise((resolve, reject) => {
        const publicId = `pulseworks/documents/${crypto.randomUUID()}`;

        const stream = cloudinary.uploader.upload_stream(
            {
                resource_type: "raw",
                type: "authenticated",
                public_id: publicId,
                use_filename: false
            },
            (error, result) => {
                if (error) return reject(error);
                resolve(result);
            }
        );

        stream.end(buffer);
    });
};

const uploadPdf = async (req, res) => {
    let uploadedFile = null;
    let savedDocument = null;

    try {
        const { taskId } = req.body;
        const userId = req.user?._id || req.user?.id;

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Authentication required"
            });
        }

        if (!mongoose.Types.ObjectId.isValid(taskId)) {
            return res.status(400).json({
                success: false,
                message: "A valid task ID is required"
            });
        }

        const task = await getTaskForParticipant(taskId, userId);

        if (!task) {
            return res.status(403).json({
                success: false,
                message: "You do not have access to this task"
            });
        }

        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Please select a PDF file"
            });
        }

        // Check the actual PDF file signature.
        if (
            !req.file.buffer ||
            req.file.buffer.subarray(0, 5).toString() !== "%PDF-"
        ) {
            return res.status(400).json({
                success: false,
                message: "The selected file is not a valid PDF"
            });
        }

        const extracted = await extractPdfText(req.file.buffer);

        if (!extracted.text || !extracted.text.trim()) {
            return res.status(400).json({
                success: false,
                message: "No readable text found in this PDF"
            });
        }

        const chunks = splitTextIntoChunks(extracted.pages);

        if (!chunks.length) {
            return res.status(400).json({
                success: false,
                message: "Could not create text chunks from this PDF"
            });
        }

        // Upload the original PDF as an authenticated Cloudinary file.
        uploadedFile = await uploadPdfToCloudinary(
            req.file.buffer,
            req.file.originalname
        );

        const filename = req.file.originalname
            .replace(/[\\\/]/g, "_")
            .slice(0, 255);

        savedDocument = await PdfDocument.create({
            filename,
            task: task._id,
            uploadedBy: userId,
            cloudinaryPublicId: uploadedFile.public_id,
            fileUrl: uploadedFile.secure_url,
            fileSize: req.file.size,
            totalPages: extracted.totalPages,
            totalChunks: chunks.length,
            processingStatus: "processing"
        });

        // Generate embeddings and prepare MongoDB chunk documents.
        const chunkDocuments = [];

        for (let i = 0; i < chunks.length; i++) {
            const chunk = chunks[i];

            const embedding = await generateEmbedding(chunk.text);

            chunkDocuments.push({
                document: savedDocument._id,
                task: task._id,
                uploadedBy: userId,
                filename,
                chunkNumber: i + 1,
                pageNumber: chunk.pageNumber,
                text: chunk.text,
                embedding
            });
        }

        await PdfChunk.insertMany(chunkDocuments);

        savedDocument.processingStatus = "completed";
        await savedDocument.save();

        return res.status(201).json({
            success: true,
            message: "PDF uploaded and processed successfully",
            document: {
                id: savedDocument._id,
                filename: savedDocument.filename,
                totalPages: savedDocument.totalPages,
                totalChunks: savedDocument.totalChunks,
                processingStatus: savedDocument.processingStatus
            }
        });

    } catch (error) {
        console.error("PDF upload failed:", error.message);

        // Clean up partially saved data if processing fails.
        if (savedDocument) {
            await PdfChunk.deleteMany({
                document: savedDocument._id
            }).catch(() => {});

            await PdfDocument.deleteOne({
                _id: savedDocument._id
            }).catch(() => {});
        }

        if (uploadedFile?.public_id) {
            await cloudinary.uploader.destroy(
                uploadedFile.public_id,
                {
                    resource_type: "raw",
                    type: "authenticated"
                }
            ).catch(() => {});
        }

        return res.status(500).json({
            success: false,
            message: "PDF processing failed",
            error: error.message
        });
    }
};

module.exports = { uploadPdf };
