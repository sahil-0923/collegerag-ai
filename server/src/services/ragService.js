const ragPipeline = require('../rag/ragPipeline');
const aiService = require('./aiService');
const embeddingService = require('./embeddingService');
const { getVectorStore } = require('../config/vectorDb');
const config = require('../config/env');

class RAGService {
  async executeSearch(query, options = {}) {
    return await ragPipeline.executeQuery({
      query,
      options
    });
  }

  async getServiceStatus() {
    const aiStatus = aiService.getProviderStatus();
    const embeddingStatus = embeddingService.getProviderInfo();
    const vectorStore = await getVectorStore();
    const collections = await vectorStore.listCollections();

    return {
      ai: aiStatus,
      embeddings: embeddingStatus,
      vectorDatabase: {
        provider: vectorStore.useChromaHttp ? 'ChromaDB' : 'Persistent Local Vector Store',
        collectionsCount: collections.length,
        defaultCollection: config.chromaCollectionName
      },
      pipelineConfig: {
        chunkSize: config.chunkSize,
        chunkOverlap: config.chunkOverlap,
        topK: config.topK,
        relevanceThreshold: config.relevanceThreshold
      }
    };
  }
}

module.exports = new RAGService();
