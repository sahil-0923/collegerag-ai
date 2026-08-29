const mongoose = require('mongoose');

const sourceSchema = new mongoose.Schema(
  {
    documentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Document'
    },
    documentTitle: {
      type: String,
      default: 'College Document'
    },
    pageNumber: {
      type: Number,
      default: 1
    },
    chunkId: {
      type: String,
      default: ''
    },
    relevanceScore: {
      type: Number,
      default: 0
    },
    textExcerpt: {
      type: String,
      default: ''
    },
    category: {
      type: String,
      default: 'General'
    },
    department: {
      type: String,
      default: 'All'
    }
  },
  { _id: false }
);

const retrievalMetadataSchema = new mongoose.Schema(
  {
    query: String,
    retrievedCount: Number,
    topScore: Number,
    threshold: Number,
    thresholdSatisfied: Boolean,
    provider: String,
    model: String,
    executionTimeMs: Number
  },
  { _id: false }
);

const messageSchema = new mongoose.Schema(
  {
    conversationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Conversation',
      required: true,
      index: true
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    role: {
      type: String,
      enum: ['user', 'assistant', 'system'],
      required: true
    },
    content: {
      type: String,
      required: true
    },
    sources: [sourceSchema],
    retrievalMetadata: retrievalMetadataSchema,
    model: {
      type: String,
      default: 'default'
    },
    tokensUsed: {
      type: Number,
      default: 0
    },
    status: {
      type: String,
      enum: ['SUCCESS', 'NO_RELEVANT_CONTEXT', 'FAILED', 'STREAMING'],
      default: 'SUCCESS'
    }
  },
  {
    timestamps: true
  }
);

messageSchema.index({ conversationId: 1, createdAt: 1 });

module.exports = mongoose.model('Message', messageSchema);
