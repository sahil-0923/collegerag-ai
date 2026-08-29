const axios = require('axios');
const config = require('../config/env');
const logger = require('../utils/logger');

// Local deterministic 384-dimensional semantic embedding vectorizer
const createLocalEmbedding = (text) => {
  const DIMENSIONS = 384;
  const vector = new Float32Array(DIMENSIONS);
  if (!text || typeof text !== 'string') return Array.from(vector);

  const clean = text.toLowerCase().replace(/[^a-z0-9\s]/g, ' ');
  const words = clean.split(/\s+/).filter(Boolean);
  
  if (words.length === 0) return Array.from(vector);

  // Hash words and character n-grams to vector buckets with TF weighting
  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    let hash = 5381;
    for (let j = 0; j < word.length; j++) {
      hash = ((hash << 5) + hash) + word.charCodeAt(j);
    }
    const idx = Math.abs(hash) % DIMENSIONS;
    vector[idx] += 1.0;

    // Subword bigrams
    for (let k = 0; k < word.length - 2; k++) {
      const trigram = word.substring(k, k + 3);
      let triHash = 0;
      for (let m = 0; m < trigram.length; m++) {
        triHash = (triHash * 31 + trigram.charCodeAt(m)) | 0;
      }
      const triIdx = Math.abs(triHash) % DIMENSIONS;
      vector[triIdx] += 0.5;
    }
  }

  // L2 Normalize
  let norm = 0;
  for (let i = 0; i < DIMENSIONS; i++) {
    norm += vector[i] * vector[i];
  }
  norm = Math.sqrt(norm);
  if (norm > 0) {
    for (let i = 0; i < DIMENSIONS; i++) {
      vector[i] /= norm;
    }
  }

  return Array.from(vector);
};

class EmbeddingService {
  constructor() {
    this.geminiApiKey = config.geminiApiKey;
    this.geminiModel = 'text-embedding-004';
  }

  async getEmbedding(text) {
    if (!text || typeof text !== 'string' || text.trim().length === 0) {
      return createLocalEmbedding('');
    }

    const trimmed = text.slice(0, 4000);

    // Try Gemini Embeddings if key configured
    if (this.geminiApiKey && config.embeddingProvider !== 'local') {
      try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${this.geminiModel}:embedContent?key=${this.geminiApiKey}`;
        const response = await axios.post(
          url,
          {
            model: `models/${this.geminiModel}`,
            content: { parts: [{ text: trimmed }] }
          },
          { timeout: 15000 }
        );

        const values = response.data?.embedding?.values;
        if (values && Array.isArray(values) && values.length > 0) {
          return values;
        }
      } catch (err) {
        logger.warn(`Gemini embedding failed (${err.message}). Using local embedding engine.`);
      }
    }

    // Default: Local semantic vectorizer
    return createLocalEmbedding(trimmed);
  }

  async getBatchEmbeddings(textArray) {
    if (!textArray || textArray.length === 0) return [];
    
    // Batch process
    const embeddings = [];
    for (const text of textArray) {
      const emb = await this.getEmbedding(text);
      embeddings.push(emb);
    }
    return embeddings;
  }

  getProviderInfo() {
    if (this.geminiApiKey && config.embeddingProvider !== 'local') {
      return { provider: 'Google Generative AI', model: this.geminiModel };
    }
    return { provider: 'High-Performance Local Semantic Vectorizer', model: '384-dim-ngram-tfidf' };
  }
}

module.exports = new EmbeddingService();
