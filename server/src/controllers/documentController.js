const documentService = require('../services/documentService');
const { successResponse, paginatedResponse, errorResponse } = require('../utils/response');

class DocumentController {
  async listDocuments(req, res, next) {
    try {
      const page = parseInt(req.query.page || '1', 10);
      const limit = parseInt(req.query.limit || '20', 10);
      const { category, department, status, search } = req.query;

      const { documents, total } = await documentService.listDocuments({
        page,
        limit,
        category,
        department,
        status,
        search
      });

      return paginatedResponse(res, documents, total, page, limit, 'Documents fetched');
    } catch (err) {
      next(err);
    }
  }

  async uploadDocument(req, res, next) {
    try {
      if (!req.file) {
        return errorResponse(res, 'No file provided for upload', 400);
      }

      const {
        name,
        description,
        category,
        department,
        academicYear,
        version,
        vectorCollection
      } = req.body;

      const document = await documentService.uploadAndProcessDocument({
        file: req.file,
        name,
        description,
        category,
        department,
        academicYear,
        version,
        vectorCollection,
        uploadedBy: req.user._id
      });

      return successResponse(res, document, 'Document uploaded and processing queued', 201);
    } catch (err) {
      next(err);
    }
  }

  async getDocument(req, res, next) {
    try {
      const { id } = req.params;
      const data = await documentService.getDocument(id);
      return successResponse(res, data, 'Document details fetched');
    } catch (err) {
      next(err);
    }
  }

  async updateDocument(req, res, next) {
    try {
      const { id } = req.params;
      const document = await documentService.updateDocument(id, req.body);
      return successResponse(res, document, 'Document metadata updated');
    } catch (err) {
      next(err);
    }
  }

  async deleteDocument(req, res, next) {
    try {
      const { id } = req.params;
      const result = await documentService.deleteDocument(id);
      return successResponse(res, result, 'Document deleted successfully');
    } catch (err) {
      next(err);
    }
  }

  async getDocumentStatus(req, res, next) {
    try {
      const { id } = req.params;
      const data = await documentService.getDocument(id);
      return successResponse(res, {
        status: data.document.status,
        chunkCount: data.document.chunkCount,
        pageCount: data.document.pageCount,
        processingError: data.document.processingError,
        logs: data.logs
      }, 'Document processing status fetched');
    } catch (err) {
      next(err);
    }
  }

  async getDocumentChunks(req, res, next) {
    try {
      const { id } = req.params;
      const chunks = await documentService.getDocumentChunks(id);
      return successResponse(res, chunks, 'Document chunks fetched');
    } catch (err) {
      next(err);
    }
  }

  async reprocessDocument(req, res, next) {
    try {
      const { id } = req.params;
      const result = await documentService.reprocessDocument(id);
      return successResponse(res, result, 'Document reprocessing initiated');
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new DocumentController();
