const fs = require('fs');
const pdf = require('pdf-parse');
const { cleanText } = require('./textCleaner');
const logger = require('../utils/logger');

/**
 * Parse PDF and extract page-by-page text
 * @param {string} filePath 
 */
const parsePdf = async (filePath) => {
  const dataBuffer = fs.readFileSync(filePath);
  
  const pages = [];
  
  // Custom page renderer to capture page numbers
  const customOptions = {
    pagerender: (pageData) => {
      return pageData.getTextContent().then((textContent) => {
        let lastY, text = '';
        for (let item of textContent.items) {
          if (lastY == item.transform[5] || !lastY) {
            text += item.str;
          } else {
            text += '\n' + item.str;
          }
          lastY = item.transform[5];
        }
        pages.push({
          pageNumber: pageData.pageIndex + 1,
          text: cleanText(text)
        });
        return text;
      });
    }
  };

  try {
    const data = await pdf(dataBuffer, customOptions);
    
    // If custom options didn't populate pages properly, fallback
    if (pages.length === 0 && data.text) {
      const fullText = cleanText(data.text);
      // Split roughly by form feed if available or treat as single document
      const pageSections = fullText.split(/\f/);
      pageSections.forEach((section, idx) => {
        if (section.trim()) {
          pages.push({
            pageNumber: idx + 1,
            text: section.trim()
          });
        }
      });
      if (pages.length === 0) {
        pages.push({ pageNumber: 1, text: fullText });
      }
    }

    return {
      pageCount: data.numpages || pages.length || 1,
      fullText: cleanText(data.text || pages.map(p => p.text).join('\n\n')),
      pages
    };
  } catch (err) {
    logger.error(`Failed to parse PDF file ${filePath}: ${err.message}`);
    throw new Error(`PDF Parsing failed: ${err.message}`);
  }
};

module.exports = {
  parsePdf
};
