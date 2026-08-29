const ChromaVectorStore = require('../vector/chromaStore');
const logger = require('../utils/logger');

let vectorStoreInstance = null;

const getVectorStore = async () => {
  if (!vectorStoreInstance) {
    vectorStoreInstance = new ChromaVectorStore();
    await vectorStoreInstance.init();
    logger.info('Vector store initialized');
  }
  return vectorStoreInstance;
};

module.exports = { getVectorStore };
