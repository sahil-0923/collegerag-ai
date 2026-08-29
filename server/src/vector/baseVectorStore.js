/**
 * Base Vector Store Abstract Interface
 */

class BaseVectorStore {
  async init() {
    throw new Error('init() must be implemented by subclass');
  }

  async addDocuments(collectionName, documents) {
    throw new Error('addDocuments() must be implemented by subclass');
  }

  async similaritySearch(collectionName, queryEmbedding, topK = 5, filter = null) {
    throw new Error('similaritySearch() must be implemented by subclass');
  }

  async deleteDocumentsByDocumentId(collectionName, documentId) {
    throw new Error('deleteDocumentsByDocumentId() must be implemented by subclass');
  }

  async deleteCollection(collectionName) {
    throw new Error('deleteCollection() must be implemented by subclass');
  }

  async listCollections() {
    throw new Error('listCollections() must be implemented by subclass');
  }

  async getCollectionStats(collectionName) {
    throw new Error('getCollectionStats() must be implemented by subclass');
  }
}

module.exports = BaseVectorStore;
