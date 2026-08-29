const collectionService = require('../services/collectionService');
const { successResponse, errorResponse } = require('../utils/response');

class CollectionController {
  async listCollections(req, res, next) {
    try {
      const collections = await collectionService.listCollections();
      return successResponse(res, collections, 'Collections fetched');
    } catch (err) {
      next(err);
    }
  }

  async createCollection(req, res, next) {
    try {
      const { name, description, department, category } = req.body;
      const collection = await collectionService.createCollection({ name, description, department, category });
      return successResponse(res, collection, 'Collection created', 201);
    } catch (err) {
      next(err);
    }
  }

  async getCollection(req, res, next) {
    try {
      const { id } = req.params;
      const collection = await collectionService.getCollection(id);
      return successResponse(res, collection, 'Collection fetched');
    } catch (err) {
      next(err);
    }
  }

  async updateCollection(req, res, next) {
    try {
      const { id } = req.params;
      const collection = await collectionService.updateCollection(id, req.body);
      return successResponse(res, collection, 'Collection updated');
    } catch (err) {
      next(err);
    }
  }

  async deleteCollection(req, res, next) {
    try {
      const { id } = req.params;
      const result = await collectionService.deleteCollection(id);
      return successResponse(res, result, 'Collection deleted');
    } catch (err) {
      next(err);
    }
  }

  async getCollectionDocuments(req, res, next) {
    try {
      const { id } = req.params;
      const data = await collectionService.getCollectionDocuments(id);
      return successResponse(res, data, 'Collection documents fetched');
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new CollectionController();
