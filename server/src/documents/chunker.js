/**
 * Token-aware Chunking with Sliding Window Overlap
 */

const config = require('../config/env');

const estimateTokenCount = (text) => {
  if (!text) return 0;
  // Approximation: ~4 characters per token or ~0.75 words per token
  const words = text.trim().split(/\s+/).length;
  const chars = text.length;
  return Math.max(1, Math.round((chars / 4 + words * 1.3) / 2));
};

/**
 * Split text into semantic chunks with overlap
 * @param {Array<{pageNumber: number, text: string}>|string} inputContent 
 * @param {Object} options 
 */
const chunkDocument = (inputContent, options = {}) => {
  const targetTokenSize = options.chunkSize || config.chunkSize || 800;
  const overlapTokens = options.chunkOverlap || config.chunkOverlap || 150;
  const targetCharSize = targetTokenSize * 4;
  const overlapCharSize = overlapTokens * 4;

  const chunks = [];

  // If input is an array of page objects: [{ pageNumber, text }]
  if (Array.isArray(inputContent)) {
    let globalIndex = 0;

    for (const page of inputContent) {
      const pageText = page.text.trim();
      if (!pageText) continue;

      const pageChunks = splitTextIntoChunks(pageText, targetCharSize, overlapCharSize);
      for (const chunkText of pageChunks) {
        chunks.push({
          chunkIndex: globalIndex++,
          text: chunkText,
          pageNumber: page.pageNumber,
          tokenCount: estimateTokenCount(chunkText)
        });
      }
    }
  } else {
    // Single string text
    const text = String(inputContent || '').trim();
    if (text) {
      const stringChunks = splitTextIntoChunks(text, targetCharSize, overlapCharSize);
      stringChunks.forEach((chunkText, idx) => {
        chunks.push({
          chunkIndex: idx,
          text: chunkText,
          pageNumber: 1,
          tokenCount: estimateTokenCount(chunkText)
        });
      });
    }
  }

  return chunks;
};

/**
 * Helper to split a single string by paragraphs/sentences with overlap
 */
const splitTextIntoChunks = (text, maxChars, overlapChars) => {
  if (text.length <= maxChars) {
    return [text];
  }

  const chunks = [];
  let startIndex = 0;

  while (startIndex < text.length) {
    let endIndex = startIndex + maxChars;

    if (endIndex >= text.length) {
      chunks.push(text.slice(startIndex).trim());
      break;
    }

    // Try to find natural sentence or paragraph break near the end
    const lookbackWindow = text.slice(Math.max(startIndex, endIndex - 150), Math.min(text.length, endIndex + 50));
    const breakMatch = lookbackWindow.search(/(\n\n|\.\s+|\?\s+|\!\s+|\n)/);

    if (breakMatch !== -1) {
      const adjustedEnd = Math.max(startIndex, endIndex - 150) + breakMatch + 1;
      if (adjustedEnd > startIndex + 100) {
        endIndex = adjustedEnd;
      }
    }

    const chunkContent = text.slice(startIndex, endIndex).trim();
    if (chunkContent.length > 0) {
      chunks.push(chunkContent);
    }

    startIndex = endIndex - overlapChars;
    if (startIndex <= 0 || startIndex >= text.length) {
      break;
    }
  }

  return chunks.filter(c => c.length > 20);
};

module.exports = {
  chunkDocument,
  estimateTokenCount
};
