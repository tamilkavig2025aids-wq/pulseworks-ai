const PdfChunk = require("../models/PdfChunk");
const generateEmbedding = require("./embeddingService");

const cosineSimilarity = (a, b) => {
    if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) {
        return 0;
    }

    let dotProduct = 0;
    let magnitudeA = 0;
    let magnitudeB = 0;

    for (let i = 0; i < a.length; i++) {
        dotProduct += a[i] * b[i];
        magnitudeA += a[i] * a[i];
        magnitudeB += b[i] * b[i];
    }

    if (!magnitudeA || !magnitudeB) return 0;

    return dotProduct / (Math.sqrt(magnitudeA) * Math.sqrt(magnitudeB));
};

const findRelevantChunks = async (question, taskId, limit = 5) => {
    const questionEmbedding = await generateEmbedding(question);

    const chunks = await PdfChunk.find({
        task: taskId
    }).select("document filename chunkNumber pageNumber text embedding").lean();

    if (!chunks.length) {
        return [];
    }

    return chunks
        .map((chunk) => ({
            ...chunk,
            score: cosineSimilarity(questionEmbedding, chunk.embedding)
        }))
        .sort((a, b) => b.score - a.score)
        .slice(0, limit);
};

module.exports = findRelevantChunks;
