const fs = require('fs');
const path = require('path');
const { parsePdf } = require('./pdfParser');
const { parseDocx } = require('./docxParser');
const { cleanText } = require('./textCleaner');
const logger = require('../utils/logger');

/**
 * Universal document parser dispatcher
 * @param {string} filePath 
 * @param {string} fileType ('pdf' | 'docx' | 'txt' | 'md')
 */
const parseDocument = async (filePath, fileType) => {
  const ext = (fileType || path.extname(filePath).replace('.', '')).toLowerCase();

  switch (ext) {
    case 'pdf':
      return await parsePdf(filePath);

    case 'docx':
      return await parseDocx(filePath);

    case 'txt':
    case 'md':
    case 'markdown': {
      const raw = fs.readFileSync(filePath, 'utf8');
      const fullText = cleanText(raw);
      
      // Approximate pages or sections
      const sections = fullText.split(/\n#{1,2}\s+/);
      const pages = [];
      
      if (sections.length > 1) {
        sections.forEach((sec, idx) => {
          if (sec.trim()) {
            pages.push({
              pageNumber: idx + 1,
              text: sec.trim()
            });
          }
        });
      } else {
        // Break into ~2500 character pages
        const pageSize = 2500;
        let pNum = 1;
        for (let i = 0; i < fullText.length; i += pageSize) {
          pages.push({
            pageNumber: pNum++,
            text: fullText.slice(i, i + pageSize).trim()
          });
        }
      }

      if (pages.length === 0) {
        pages.push({ pageNumber: 1, text: fullText });
      }

      return {
        pageCount: pages.length,
        fullText,
        pages
      };
    }

    default:
      throw new Error(`Unsupported document type: ${ext}`);
  }
};

module.exports = {
  parseDocument
};
