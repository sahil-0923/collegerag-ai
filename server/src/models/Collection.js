const mongoose = require('mongoose');

const collectionSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },
    description: {
      type: String,
      default: '',
      trim: true
    },
    department: {
      type: String,
      default: 'All'
    },
    category: {
      type: String,
      default: 'General'
    },
    documentCount: {
      type: Number,
      default: 0
    },
    vectorCollectionName: {
      type: String,
      required: true,
      unique: true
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

module.exports = mongoose.model('Collection', collectionSchema);
