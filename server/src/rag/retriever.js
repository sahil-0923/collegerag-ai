const embeddingService = require('../services/embeddingService');
const { getVectorStore } = require('../config/vectorDb');
const config = require('../config/env');
const logger = require('../utils/logger');

class Retriever {
  async retrieveChunks(query, options = {}) {
    const topK = options.topK || config.topK || 5;
    const collectionName = options.collectionName || config.chromaCollectionName || 'college_knowledge_base';
    const filter = options.filter || null;

    try {
      // 1. Generate query embedding
      const queryEmbedding = await embeddingService.getEmbedding(query);

      // 2. Perform similarity search on vector store
      const vectorStore = await getVectorStore();
      const rawResults = await vectorStore.similaritySearch(collectionName, queryEmbedding, topK * 2, filter);

      logger.info(`Retrieved ${rawResults.length} raw chunks for query '${query.slice(0, 40)}...' from collection '${collectionName}'`);
      return rawResults;
    } catch (err) {
      logger.error(`Vector retrieval error: ${err.message}`);
      throw err;
    }
  }
}

module.exports = new Retriever();
