const CHUNK_SIZE = 500;
const CHUNK_OVERLAP = 100;

const splitTextIntoChunks = (pages) => {
    const chunks = [];

    pages.forEach((page) => {
        const text = page.text.trim();

        if (!text) return;

        let start = 0;

        while (start < text.length) {
            const end = Math.min(start + CHUNK_SIZE, text.length);

            const chunkText = text.slice(start, end).trim();

            if (chunkText) {
                chunks.push({
                    text: chunkText,
                    pageNumber: page.pageNumber
                });
            }

            if (end === text.length) break;

            start += CHUNK_SIZE - CHUNK_OVERLAP;
        }
    });

    return chunks;
};

module.exports = splitTextIntoChunks;
