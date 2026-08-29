const ragService = require('../services/ragService');
const retrievalService = require('../services/retrievalService');
const { successResponse, errorResponse } = require('../utils/response');

class RAGController {
  async search(req, res, next) {
    try {
      const { query, topK, relevanceThreshold, collectionName, filter } = req.body;
      if (!query || !query.trim()) {
        return errorResponse(res, 'Query parameter is required', 400);
      }

      const results = await retrievalService.searchVector(query, {
        topK,
        relevanceThreshold,
        collectionName,
        filter
      });

      return successResponse(res, results, 'Vector search results');
    } catch (err) {
      next(err);
    }
  }

  async retrieve(req, res, next) {
    try {
      const { query, topK, relevanceThreshold, collectionName } = req.body;
      if (!query || !query.trim()) {
        return errorResponse(res, 'Query parameter is required', 400);
      }

      const results = await retrievalService.retrieveContext(query, {
        topK,
        relevanceThreshold,
        collectionName
      });

      return successResponse(res, results, 'Retrieved context');
    } catch (err) {
      next(err);
    }
  }

  async answer(req, res, next) {
    try {
      const { query, collectionName, filters } = req.body;
      if (!query || !query.trim()) {
        return errorResponse(res, 'Query parameter is required', 400);
      }

      const result = await ragService.executeSearch(query, {
        collectionName,
        filters
      });

      return successResponse(res, result, 'Answer generated');
    } catch (err) {
      next(err);
    }
  }

  async getStatus(req, res, next) {
    try {
      const status = await ragService.getServiceStatus();
      return successResponse(res, status, 'RAG service status');
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new RAGController();
