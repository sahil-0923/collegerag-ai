const mongoose = require('mongoose');

const searchLogSchema = new mongoose.Schema(
  {
    messageId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Message',
      default: null
    },
    conversationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Conversation',
      default: null
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    query: {
      type: String,
      required: true
    },
    retrievedChunks: [
      {
        chunkId: String,
        documentId: String,
        documentTitle: String,
        pageNumber: Number,
        relevanceScore: Number
      }
    ],
    topScore: {
      type: Number,
      default: 0
    },
    threshold: {
      type: Number,
      default: 0.35
    },
    resultCount: {
      type: Number,
      default: 0
    },
    provider: {
      type: String,
      default: 'default'
    },
    executionTimeMs: {
      type: Number,
      default: 0
    },
    status: {
      type: String,
      enum: ['SUCCESS', 'NO_RELEVANT_CONTEXT', 'EMBEDDING_FAILED', 'VECTOR_SEARCH_FAILED', 'LLM_GENERATION_FAILED'],
      default: 'SUCCESS'
    }
  },
  {
    timestamps: true
  }
);

searchLogSchema.index({ createdAt: -1 });

module.exports = mongoose.model('SearchLog', searchLogSchema);
