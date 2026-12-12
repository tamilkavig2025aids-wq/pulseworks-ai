const pdfParse = require('pdf-parse');

const extractPdfText = async (buffer) => {
    const pages = [];

    const data = await pdfParse(buffer, {
        pagerender: async (pageData) => {
            const content = await pageData.getTextContent();

            const pageText = content.items
                .map((item) => item.str)
                .join(' ');

            pages.push({
                pageNumber: pages.length + 1,
                text: pageText
            });

            return pageText;
        }
    });

    return {
        text: data.text,
        totalPages: data.numpages,
        pages
    };
};

module.exports = extractPdfText;
