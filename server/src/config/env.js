const dotenv = require('dotenv');
const path = require('path');

// Load environment variables from .env if present
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const config = {
  port: parseInt(process.env.PORT || '5000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:3000',
  jwtSecret: process.env.JWT_SECRET || 'collegerag_jwt_secret_secure_key_2026_x89a',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  mongoUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/collegerag_ai',
  
  // Vector DB config
  chromaUrl: process.env.CHROMA_URL || 'http://localhost:8000',
  chromaCollectionName: process.env.CHROMA_COLLECTION_NAME || 'college_knowledge_base',
  
  // AI Provider config
  openrouterApiKey: process.env.OPENROUTER_API_KEY || '',
  openrouterModel: process.env.OPENROUTER_MODEL || 'google/gemini-2.0-flash-001',
  geminiApiKey: process.env.GEMINI_API_KEY || '',
  geminiModel: process.env.GEMINI_MODEL || 'gemini-2.0-flash',
  
  // Embeddings config
  embeddingProvider: process.env.EMBEDDING_PROVIDER || 'auto', // 'gemini' | 'local' | 'auto'
  
  // RAG pipeline config
  chunkSize: parseInt(process.env.CHUNK_SIZE || '800', 10),
  chunkOverlap: parseInt(process.env.CHUNK_OVERLAP || '150', 10),
  topK: parseInt(process.env.TOP_K || '5', 10),
  relevanceThreshold: parseFloat(process.env.RELEVANCE_THRESHOLD || '0.35'),
  maxFileSizeMb: parseInt(process.env.MAX_FILE_SIZE_MB || '20', 10),
  
  // Uploads directory
  uploadDir: path.resolve(__dirname, '../../uploads')
};

module.exports = config;
