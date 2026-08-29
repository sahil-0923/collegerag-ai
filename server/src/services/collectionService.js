const Collection = require('../models/Collection');
const Document = require('../models/Document');
const { getVectorStore } = require('../config/vectorDb');

class CollectionService {
  async listCollections() {
    const collections = await Collection.find({ isActive: true }).sort({ name: 1 });
    // Update document counts dynamically
    for (const col of collections) {
      const count = await Document.countDocuments({
        $or: [{ collectionId: col._id }, { vectorCollection: col.vectorCollectionName }],
        isActive: true
      });
      if (col.documentCount !== count) {
        col.documentCount = count;
        await col.save();
      }
    }
    return collections;
  }

  async createCollection({ name, description = '', department = 'All', category = 'General' }) {
    const safeVectorName = name.toLowerCase().replace(/[^a-z0-9_-]/g, '_');
    
    const existing = await Collection.findOne({ name: name.trim() });
    if (existing) {
      const err = new Error('A collection with this name already exists');
      err.statusCode = 409;
      throw err;
    }

    const collection = await Collection.create({
      name: name.trim(),
      description: description.trim(),
      department,
      category,
      vectorCollectionName: `col_${safeVectorName}`,
      documentCount: 0
    });

    return collection;
  }

  async getCollection(id) {
    const collection = await Collection.findById(id);
    if (!collection) {
      const err = new Error('Collection not found');
      err.statusCode = 404;
      throw err;
    }
    return collection;
  }

  async updateCollection(id, updates) {
    const allowed = ['name', 'description', 'department', 'category', 'isActive'];
    const filtered = {};
    for (const key of allowed) {
      if (updates[key] !== undefined) filtered[key] = updates[key];
    }

    const collection = await Collection.findByIdAndUpdate(id, filtered, { new: true });
    if (!collection) {
      const err = new Error('Collection not found');
      err.statusCode = 404;
      throw err;
    }
    return collection;
  }

  async deleteCollection(id) {
    const collection = await Collection.findById(id);
    if (!collection) {
      const err = new Error('Collection not found');
      err.statusCode = 404;
      throw err;
    }

    const vectorStore = await getVectorStore();
    await vectorStore.deleteCollection(collection.vectorCollectionName);

    await Collection.findByIdAndDelete(id);
    return { success: true, message: 'Collection and vector store deleted' };
  }

  async getCollectionDocuments(id) {
    const collection = await Collection.findById(id);
    if (!collection) {
      const err = new Error('Collection not found');
      err.statusCode = 404;
      throw err;
    }

    const documents = await Document.find({
      $or: [{ collectionId: id }, { vectorCollection: collection.vectorCollectionName }],
      isActive: true
    }).populate('uploadedBy', 'name email');

    return { collection, documents };
  }
}

module.exports = new CollectionService();
