const mongoose = require('mongoose');

const documentChunkSchema = new mongoose.Schema(
  {
    documentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Document',
      required: true,
      index: true
    },
    chunkIndex: {
      type: Number,
      required: true
    },
    text: {
      type: String,
      required: true
    },
    pageNumber: {
      type: Number,
      default: 1
    },
    tokenCount: {
      type: Number,
      default: 0
    },
    vectorId: {
      type: String,
      required: true,
      index: true
    },
    metadata: {
      documentName: String,
      category: String,
      department: String,
      academicYear: String,
      version: String,
      startChar: Number,
      endChar: Number
    }
  },
  {
    timestamps: true
  }
);

documentChunkSchema.index({ documentId: 1, chunkIndex: 1 });

module.exports = mongoose.model('DocumentChunk', documentChunkSchema);
