const fs = require('fs');
const path = require('path');
const BaseVectorStore = require('./baseVectorStore');
const logger = require('../utils/logger');
const config = require('../config/env');

const cosineSimilarity = (vecA, vecB) => {
  if (!vecA || !vecB || vecA.length === 0 || vecB.length === 0) return 0;
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;
  const len = Math.min(vecA.length, vecB.length);
  for (let i = 0; i < len; i++) {
    dotProduct += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }
  if (normA === 0 || normB === 0) return 0;
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
};

class ChromaVectorStore extends BaseVectorStore {
  constructor() {
    super();
    this.chromaClient = null;
    this.useChromaHttp = false;
    this.localStoragePath = path.resolve(__dirname, '../../data/vector_store.json');
    this.localStore = {};
  }

  async init() {
    // Ensure data directory exists
    const dataDir = path.dirname(this.localStoragePath);
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }

    // Load local store if it exists
    if (fs.existsSync(this.localStoragePath)) {
      try {
        const raw = fs.readFileSync(this.localStoragePath, 'utf8');
        this.localStore = JSON.parse(raw);
        logger.info(`Loaded ${Object.keys(this.localStore).length} local vector collections from disk.`);
      } catch (err) {
        logger.warn(`Failed to parse local vector store file, initializing fresh: ${err.message}`);
        this.localStore = {};
      }
    }

    // Try connecting to ChromaDB HTTP Server if reachable
    try {
      const { ChromaClient } = require('chromadb');
      const client = new ChromaClient({ path: config.chromaUrl });
      await client.heartbeat();
      this.chromaClient = client;
      this.useChromaHttp = true;
      logger.info(`Connected to ChromaDB HTTP server at ${config.chromaUrl}`);
    } catch (err) {
      this.useChromaHttp = false;
      logger.info(`ChromaDB server not available at ${config.chromaUrl} (${err.message}). Using high-performance persistent local vector engine.`);
    }
  }

  _persistLocalStore() {
    try {
      fs.writeFileSync(this.localStoragePath, JSON.stringify(this.localStore, null, 2), 'utf8');
    } catch (err) {
      logger.error(`Error saving local vector store to disk: ${err.message}`);
    }
  }

  async addDocuments(collectionName, documents) {
    if (!documents || documents.length === 0) return;

    if (this.useChromaHttp && this.chromaClient) {
      try {
        const collection = await this.chromaClient.getOrCreateCollection({ name: collectionName });
        const ids = documents.map(d => d.id);
        const embeddings = documents.map(d => d.embedding);
        const metadatas = documents.map(d => ({
          documentId: String(d.metadata.documentId || ''),
          documentName: String(d.metadata.documentName || ''),
          pageNumber: Number(d.metadata.pageNumber || 1),
          category: String(d.metadata.category || 'General'),
          department: String(d.metadata.department || 'All'),
          academicYear: String(d.metadata.academicYear || '2025-2026'),
          version: String(d.metadata.version || '1.0'),
          chunkIndex: Number(d.metadata.chunkIndex || 0)
        }));
        const documentsText = documents.map(d => d.text);

        await collection.upsert({
          ids,
          embeddings,
          metadatas,
          documents: documentsText
        });
        logger.info(`Upserted ${documents.length} chunks to ChromaDB collection '${collectionName}'`);
        return;
      } catch (err) {
        logger.warn(`ChromaDB upsert error (${err.message}), falling back to persistent local vector store`);
      }
    }

    // Local persistent vector store
    if (!this.localStore[collectionName]) {
      this.localStore[collectionName] = [];
    }

    const existingMap = new Map(this.localStore[collectionName].map(item => [item.id, item]));

    for (const doc of documents) {
      existingMap.set(doc.id, {
        id: doc.id,
        text: doc.text,
        embedding: doc.embedding,
        metadata: {
          ...doc.metadata,
          documentId: String(doc.metadata.documentId || ''),
          documentName: String(doc.metadata.documentName || ''),
          pageNumber: Number(doc.metadata.pageNumber || 1),
          category: String(doc.metadata.category || 'General'),
          department: String(doc.metadata.department || 'All'),
          academicYear: String(doc.metadata.academicYear || '2025-2026'),
          version: String(doc.metadata.version || '1.0'),
          chunkIndex: Number(doc.metadata.chunkIndex || 0)
        }
      });
    }

    this.localStore[collectionName] = Array.from(existingMap.values());
    this._persistLocalStore();
    logger.info(`Stored ${documents.length} vector records in local collection '${collectionName}'`);
  }

  async similaritySearch(collectionName, queryEmbedding, topK = 5, filter = null) {
    if (this.useChromaHttp && this.chromaClient) {
      try {
        const collection = await this.chromaClient.getOrCreateCollection({ name: collectionName });
        const queryParams = {
          queryEmbeddings: [queryEmbedding],
          nResults: topK
        };
        if (filter) {
          queryParams.where = filter;
        }

        const results = await collection.query(queryParams);
        if (results && results.ids && results.ids[0] && results.ids[0].length > 0) {
          const ids = results.ids[0];
          const distances = results.distances ? results.distances[0] : [];
          const metadatas = results.metadatas ? results.metadatas[0] : [];
          const docs = results.documents ? results.documents[0] : [];

          return ids.map((id, index) => {
            const distance = distances[index] !== undefined ? distances[index] : 0;
            // Chroma cosine distance: similarity = 1 - distance
            const score = 1 - distance;
            return {
              id,
              text: docs[index],
              metadata: metadatas[index],
              score: Math.max(0, Math.min(1, score))
            };
          });
        }
        return [];
      } catch (err) {
        logger.warn(`ChromaDB similarity search error (${err.message}), falling back to local vector search`);
      }
    }

    const items = this.localStore[collectionName] || [];
    if (items.length === 0) return [];

    let candidateItems = items;
    if (filter) {
      candidateItems = items.filter(item => {
        for (const [key, value] of Object.entries(filter)) {
          if (item.metadata[key] !== value) return false;
        }
        return true;
      });
    }

    const scored = candidateItems.map(item => {
      const score = cosineSimilarity(queryEmbedding, item.embedding);
      return {
        id: item.id,
        text: item.text,
        metadata: item.metadata,
        score: Math.max(0, Math.min(1, score))
      };
    });

    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, topK);
  }

  async deleteDocumentsByDocumentId(collectionName, documentId) {
    const docIdStr = String(documentId);
    if (this.useChromaHttp && this.chromaClient) {
      try {
        const collection = await this.chromaClient.getOrCreateCollection({ name: collectionName });
        await collection.delete({
          where: { documentId: docIdStr }
        });
        logger.info(`Deleted ChromaDB vectors for documentId ${docIdStr}`);
      } catch (err) {
        logger.warn(`ChromaDB delete error: ${err.message}`);
      }
    }

    if (this.localStore[collectionName]) {
      const initialCount = this.localStore[collectionName].length;
      this.localStore[collectionName] = this.localStore[collectionName].filter(
        item => String(item.metadata.documentId) !== docIdStr
      );
      this._persistLocalStore();
      logger.info(`Removed ${initialCount - this.localStore[collectionName].length} vectors for documentId ${docIdStr} in collection '${collectionName}'`);
    }
  }

  async deleteCollection(collectionName) {
    if (this.useChromaHttp && this.chromaClient) {
      try {
        await this.chromaClient.deleteCollection({ name: collectionName });
      } catch (err) {
        logger.warn(`ChromaDB delete collection error: ${err.message}`);
      }
    }

    if (this.localStore[collectionName]) {
      delete this.localStore[collectionName];
      this._persistLocalStore();
    }
  }

  async listCollections() {
    const collections = new Set(Object.keys(this.localStore));
    if (this.useChromaHttp && this.chromaClient) {
      try {
        const chromaCols = await this.chromaClient.listCollections();
        chromaCols.forEach(c => collections.add(c.name));
      } catch (err) {
        // ignore
      }
    }
    return Array.from(collections);
  }

  async getCollectionStats(collectionName) {
    const localCount = this.localStore[collectionName] ? this.localStore[collectionName].length : 0;
    let chromaCount = null;

    if (this.useChromaHttp && this.chromaClient) {
      try {
        const col = await this.chromaClient.getOrCreateCollection({ name: collectionName });
        chromaCount = await col.count();
      } catch (err) {
        // ignore
      }
    }

    return {
      name: collectionName,
      vectorCount: chromaCount !== null ? chromaCount : localCount,
      provider: this.useChromaHttp ? 'ChromaDB Server' : 'Persistent Local Vector Store'
    };
  }
}

module.exports = ChromaVectorStore;
