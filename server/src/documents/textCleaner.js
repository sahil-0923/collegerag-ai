/**
 * Text Cleaning and Normalization Utilities for College Documents
 */

const cleanText = (rawText) => {
  if (!rawText || typeof rawText !== 'string') {
    return '';
  }

  return rawText
    // Remove non-printable control characters except standard whitespace
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F-\x9F]/g, '')
    // Normalize Unicode spaces
    .replace(/[\u00A0\u1680\u2000-\u200A\u2028\u2029\u202F\u205F\u3000]/g, ' ')
    // Replace multiple carriage returns or newlines with standard double newline
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    // Remove repeated filler characters (e.g., ----------- or ***********)
    .replace(/[-_=*~]{4,}/g, '---')
    // Replace multiple spaces and tabs with a single space
    .replace(/[ \t]{2,}/g, ' ')
    // Trim leading and trailing whitespace
    .trim();
};

const sanitizeForPrompt = (text) => {
  if (!text) return '';
  // Sanitize potential prompt injection markers or malicious instructions in documents
  return text
    .replace(/```/g, "'''")
    .replace(/SYSTEM\s*:/gi, 'SYS-INFO:')
    .replace(/HUMAN\s*:/gi, 'HUMAN-NOTE:')
    .replace(/ASSISTANT\s*:/gi, 'ASST-NOTE:');
};

module.exports = {
  cleanText,
  sanitizeForPrompt
};
