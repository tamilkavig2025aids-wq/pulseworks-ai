
const sanitizeAIOutput = (output) => {
    if (typeof output !== "string") {
        return "";
    }

    return output
        // Remove HTML tags
        .replace(/<[^>]*>/g, "")
        // Remove HTML entities
        .replace(/&(?:#\d+|#x[0-9a-f]+|[a-z]+);/gi, " ")
        // Remove control characters
        .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
        // Normalize extra whitespace
        .replace(/\s+/g, " ")
        .trim()
        // Limit summary length
        .slice(0, 2000);
};

module.exports = sanitizeAIOutput;
