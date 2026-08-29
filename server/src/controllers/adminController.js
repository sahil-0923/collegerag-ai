const analyticsService = require('../services/analyticsService');
const { successResponse, paginatedResponse } = require('../utils/response');

class AdminController {
  async getDashboard(req, res, next) {
    try {
      const summary = await analyticsService.getDashboardSummary();
      return successResponse(res, summary, 'Admin dashboard summary fetched');
    } catch (err) {
      next(err);
    }
  }

  async getDocumentsAnalytics(req, res, next) {
    try {
      const stats = await analyticsService.getDocumentStats();
      return successResponse(res, stats, 'Document statistics fetched');
    } catch (err) {
      next(err);
    }
  }

  async getAnalytics(req, res, next) {
    try {
      const analytics = await analyticsService.getRAGAnalytics();
      return successResponse(res, analytics, 'RAG analytics fetched');
    } catch (err) {
      next(err);
    }
  }

  async getProcessingLogs(req, res, next) {
    try {
      const page = parseInt(req.query.page || '1', 10);
      const limit = parseInt(req.query.limit || '50', 10);
      const { status } = req.query;

      const { logs, total } = await analyticsService.getProcessingLogs({ page, limit, status });
      return paginatedResponse(res, logs, total, page, limit, 'Processing logs fetched');
    } catch (err) {
      next(err);
    }
  }

  async getSearchLogs(req, res, next) {
    try {
      const page = parseInt(req.query.page || '1', 10);
      const limit = parseInt(req.query.limit || '50', 10);
      const { status } = req.query;

      const { logs, total } = await analyticsService.getSearchLogs({ page, limit, status });
      return paginatedResponse(res, logs, total, page, limit, 'Search logs fetched');
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new AdminController();
