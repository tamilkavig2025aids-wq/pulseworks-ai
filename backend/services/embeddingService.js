const generateEmbedding = async (text) => {
    if (typeof text !== "string" || !text.trim()) {
        throw new Error("Text cannot be empty");
    }

    const baseUrl = (
        process.env.OLLAMA_BASE_URL || "http://localhost:11434"
    ).replace(/\/+$/, "");

    const model = process.env.EMBEDDING_MODEL || "nomic-embed-text";
    const expectedDimensions = Number(
        process.env.EMBEDDING_DIMENSIONS || 768
    );

    try {
        const response = await fetch(`${baseUrl}/api/embed`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                model,
                input: text.trim()
            })
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Ollama API error: ${errorText}`);
        }

        const data = await response.json();
        const embedding = data.embeddings?.[0];

        if (!Array.isArray(embedding)) {
            throw new Error("Invalid embedding response from Ollama");
        }

        if (
            embedding.length !== expectedDimensions ||
            !embedding.every(Number.isFinite)
        ) {
            throw new Error(
                `Invalid embedding dimensions. Expected ${expectedDimensions}, received ${embedding.length}`
            );
        }

        return embedding;
    } catch (error) {
        console.error("Embedding generation error:", error.message);
        throw error;
    }
};

module.exports = generateEmbedding;
