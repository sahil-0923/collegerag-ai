const mongoose = require('mongoose');

const documentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    description: {
      type: String,
      default: '',
      trim: true
    },
    fileName: {
      type: String,
      required: true
    },
    filePath: {
      type: String,
      required: true
    },
    fileType: {
      type: String,
      enum: ['pdf', 'docx', 'txt', 'md'],
      required: true
    },
    category: {
      type: String,
      enum: [
        'Admissions',
        'Academics',
        'Examination',
        'Hostel',
        'Library',
        'Placements',
        'Scholarships',
        'Clubs',
        'Policies',
        'Events',
        'General'
      ],
      default: 'General'
    },
    department: {
      type: String,
      enum: [
        'All',
        'Computer Science',
        'Computer Science and Design',
        'Information Science',
        'Electronics',
        'Mechanical',
        'Civil',
        'Administration'
      ],
      default: 'All'
    },
    academicYear: {
      type: String,
      default: '2025-2026'
    },
    version: {
      type: String,
      default: '1.0'
    },
    fileSize: {
      type: Number,
      default: 0
    },
    pageCount: {
      type: Number,
      default: 0
    },
    chunkCount: {
      type: Number,
      default: 0
    },
    vectorCollection: {
      type: String,
      default: 'college_knowledge_base'
    },
    status: {
      type: String,
      enum: ['UPLOADED', 'PARSING', 'CLEANING', 'CHUNKING', 'EMBEDDING', 'COMPLETED', 'FAILED'],
      default: 'UPLOADED'
    },
    processingError: {
      type: String,
      default: null
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    collectionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Collection',
      default: null
    },
    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

documentSchema.index({ category: 1, department: 1, status: 1 });
documentSchema.index({ name: 'text', description: 'text' });

module.exports = mongoose.model('Document', documentSchema);
