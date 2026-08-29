const fs = require('fs');
const mammoth = require('mammoth');
const { cleanText } = require('./textCleaner');
const logger = require('../utils/logger');

/**
 * Parse DOCX document and extract text
 * @param {string} filePath 
 */
const parseDocx = async (filePath) => {
  try {
    const buffer = fs.readFileSync(filePath);
    const result = await mammoth.extractRawText({ buffer });
    const fullText = cleanText(result.value);

    // Approximate pages by splitting every ~2500 characters
    const pageSize = 2500;
    const pages = [];
    let pageNum = 1;

    for (let i = 0; i < fullText.length; i += pageSize) {
      const pageText = fullText.slice(i, i + pageSize);
      pages.push({
        pageNumber: pageNum++,
        text: pageText.trim()
      });
    }

    if (pages.length === 0) {
      pages.push({ pageNumber: 1, text: fullText });
    }

    return {
      pageCount: pages.length,
      fullText,
      pages
    };
  } catch (err) {
    logger.error(`Failed to parse DOCX file ${filePath}: ${err.message}`);
    throw new Error(`DOCX Parsing failed: ${err.message}`);
  }
};

module.exports = {
  parseDocx
};
