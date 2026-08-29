const mongoose = require('mongoose');

const processingLogSchema = new mongoose.Schema(
  {
    documentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Document',
      required: true,
      index: true
    },
    stage: {
      type: String,
      enum: ['UPLOAD', 'VALIDATION', 'EXTRACTION', 'CLEANING', 'CHUNKING', 'EMBEDDING', 'VECTOR_INDEXING', 'COMPLETED', 'FAILED'],
      required: true
    },
    status: {
      type: String,
      enum: ['INFO', 'SUCCESS', 'WARNING', 'ERROR'],
      default: 'INFO'
    },
    message: {
      type: String,
      required: true
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    }
  },
  {
    timestamps: true
  }
);

processingLogSchema.index({ documentId: 1, createdAt: -1 });

module.exports = mongoose.model('ProcessingLog', processingLogSchema);
