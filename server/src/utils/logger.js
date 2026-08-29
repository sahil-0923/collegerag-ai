/**
 * Structured Logger for CollegeRAG_AI
 */

const levels = {
  DEBUG: 'DEBUG',
  INFO: 'INFO',
  WARN: 'WARN',
  ERROR: 'ERROR'
};

const formatMessage = (level, message, meta = {}) => {
  const timestamp = new Date().toISOString();
  const metaStr = Object.keys(meta).length ? ` | ${JSON.stringify(meta)}` : '';
  return `[${timestamp}] [${level}] ${message}${metaStr}`;
};

const logger = {
  debug: (message, meta) => {
    if (process.env.NODE_ENV !== 'production') {
      console.log(formatMessage(levels.DEBUG, message, meta));
    }
  },
  info: (message, meta) => {
    console.log(formatMessage(levels.INFO, message, meta));
  },
  warn: (message, meta) => {
    console.warn(formatMessage(levels.WARN, message, meta));
  },
  error: (message, meta) => {
    console.error(formatMessage(levels.ERROR, message, meta));
  }
};

module.exports = logger;
