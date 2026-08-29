const fs = require('fs');
const Document = require('../models/Document');
const DocumentChunk = require('../models/DocumentChunk');
const ProcessingLog = require('../models/ProcessingLog');
const Collection = require('../models/Collection');
const { parseDocument } = require('../documents/documentParser');
const { chunkDocument } = require('../documents/chunker');
const { buildChunkMetadata } = require('../documents/metadataBuilder');
const embeddingService = require('./embeddingService');
const { getVectorStore } = require('../config/vectorDb');
const config = require('../config/env');
const logger = require('../utils/logger');

class DocumentService {
  async listDocuments({ page = 1, limit = 20, category, department, status, search }) {
    const query = { isActive: true };

    if (category && category !== 'All') {
      query.category = category;
    }
    if (department && department !== 'All') {
      query.department = department;
    }
    if (status && status !== 'All') {
      query.status = status;
    }
    if (search && search.trim().length > 0) {
      query.$or = [
        { name: { $regex: search.trim(), $options: 'i' } },
        { description: { $regex: search.trim(), $options: 'i' } },
        { fileName: { $regex: search.trim(), $options: 'i' } }
      ];
    }

    const skip = (page - 1) * limit;
    const [documents, total] = await Promise.all([
      Document.find(query)
        .populate('uploadedBy', 'name email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Document.countDocuments(query)
    ]);

    return { documents, total };
  }

  async getDocument(documentId) {
    const document = await Document.findById(documentId).populate('uploadedBy', 'name email');
    if (!document) {
      const err = new Error('Document not found');
      err.statusCode = 404;
      throw err;
    }

    const logs = await ProcessingLog.find({ documentId }).sort({ createdAt: 1 });
    return { document, logs };
  }

  async getDocumentChunks(documentId) {
    const chunks = await DocumentChunk.find({ documentId }).sort({ chunkIndex: 1 });
    return chunks;
  }

  async updateDocument(documentId, updates) {
    const allowed = ['name', 'description', 'category', 'department', 'academicYear', 'version'];
    const filtered = {};
    for (const key of allowed) {
      if (updates[key] !== undefined) filtered[key] = updates[key];
    }

    const document = await Document.findByIdAndUpdate(documentId, filtered, { new: true });
    if (!document) {
      const err = new Error('Document not found');
      err.statusCode = 404;
      throw err;
    }
    return document;
  }

  async deleteDocument(documentId) {
    const document = await Document.findById(documentId);
    if (!document) {
      const err = new Error('Document not found');
      err.statusCode = 404;
      throw err;
    }

    const vectorStore = await getVectorStore();
    // Delete from vector database
    await vectorStore.deleteDocumentsByDocumentId(document.vectorCollection, documentId);

    // Delete chunks & logs from MongoDB
    await DocumentChunk.deleteMany({ documentId });
    await ProcessingLog.deleteMany({ documentId });

    // Mark inactive or remove document
    await Document.findByIdAndDelete(documentId);

    // Remove local file if exists
    if (fs.existsSync(document.filePath)) {
      try {
        fs.unlinkSync(document.filePath);
      } catch (e) {
        logger.warn(`Could not delete file from disk: ${e.message}`);
      }
    }

    return { success: true, message: 'Document and vectors removed successfully' };
  }

  async uploadAndProcessDocument({
    file,
    name,
    description = '',
    category = 'General',
    department = 'All',
    academicYear = '2025-2026',
    version = '1.0',
    vectorCollection = config.chromaCollectionName,
    uploadedBy
  }) {
    // 1. Create document record
    const ext = file.originalname.split('.').pop().toLowerCase();
    const document = await Document.create({
      name: name || file.originalname,
      description,
      fileName: file.originalname,
      filePath: file.path,
      fileType: ext,
      fileSize: file.size,
      category,
      department,
      academicYear,
      version,
      vectorCollection: vectorCollection || config.chromaCollectionName,
      status: 'UPLOADED',
      uploadedBy
    });

    // 2. Trigger asynchronous document processing pipeline
    this.processDocumentPipeline(document._id).catch(err => {
      logger.error(`Document pipeline error for ${document._id}: ${err.message}`);
    });

    return document;
  }

  async processDocumentPipeline(documentId) {
    const document = await Document.findById(documentId);
    if (!document) return;

    const logStage = async (stage, status, message, metadata = {}) => {
      logger.info(`[Doc ${documentId}] [${stage}] ${message}`);
      await ProcessingLog.create({
        documentId,
        stage,
        status,
        message,
        metadata
      });
    };

    try {
      // Stage 1: Validation
      await logStage('VALIDATION', 'INFO', `Validating file ${document.fileName} (${document.fileType})`);
      if (!fs.existsSync(document.filePath)) {
        throw new Error(`File not found at path: ${document.filePath}`);
      }
      await logStage('VALIDATION', 'SUCCESS', 'File validation passed');

      // Stage 2: Parsing & Text Extraction
      document.status = 'PARSING';
      await document.save();
      await logStage('EXTRACTION', 'INFO', `Extracting text content from ${document.fileType.toUpperCase()}`);

      const parseResult = await parseDocument(document.filePath, document.fileType);
      document.pageCount = parseResult.pageCount || 1;
      await logStage('EXTRACTION', 'SUCCESS', `Successfully extracted ${parseResult.pageCount} pages (${parseResult.fullText.length} chars)`);

      // Stage 3: Cleaning & Chunking
      document.status = 'CHUNKING';
      await document.save();
      await logStage('CHUNKING', 'INFO', `Splitting text into semantic chunks with token target ${config.chunkSize}`);

      const rawChunks = chunkDocument(parseResult.pages.length > 0 ? parseResult.pages : parseResult.fullText, {
        chunkSize: config.chunkSize,
        chunkOverlap: config.chunkOverlap
      });

      if (rawChunks.length === 0) {
        throw new Error('No usable text chunks could be extracted from document');
      }

      await logStage('CHUNKING', 'SUCCESS', `Generated ${rawChunks.length} chunks`);

      // Stage 4: Embedding Generation & Vector Indexing
      document.status = 'EMBEDDING';
      await document.save();
      await logStage('EMBEDDING', 'INFO', `Generating embeddings for ${rawChunks.length} chunks`);

      // Delete any prior vectors for this document in case of reprocessing
      const vectorStore = await getVectorStore();
      await vectorStore.deleteDocumentsByDocumentId(document.vectorCollection, document._id);
      await DocumentChunk.deleteMany({ documentId: document._id });

      const vectorDocuments = [];
      const dbChunks = [];

      for (let i = 0; i < rawChunks.length; i++) {
        const chunk = rawChunks[i];
        const vectorId = `${document._id}_chunk_${i}`;
        const embedding = await embeddingService.getEmbedding(chunk.text);
        const metadata = buildChunkMetadata(document, chunk, i);

        vectorDocuments.push({
          id: vectorId,
          text: chunk.text,
          embedding,
          metadata
        });

        dbChunks.push({
          documentId: document._id,
          chunkIndex: i,
          text: chunk.text,
          pageNumber: chunk.pageNumber || 1,
          tokenCount: chunk.tokenCount || 0,
          vectorId,
          metadata
        });
      }

      await logStage('EMBEDDING', 'SUCCESS', `Generated ${vectorDocuments.length} embedding vectors`);

      // Stage 5: Vector DB Upsert
      await logStage('VECTOR_INDEXING', 'INFO', `Indexing ${vectorDocuments.length} vectors in ChromaDB collection '${document.vectorCollection}'`);
      await vectorStore.addDocuments(document.vectorCollection, vectorDocuments);
      await DocumentChunk.insertMany(dbChunks);
      await logStage('VECTOR_INDEXING', 'SUCCESS', 'Vector indexing completed');

      // Stage 6: Completion
      document.status = 'COMPLETED';
      document.chunkCount = rawChunks.length;
      document.processingError = null;
      await document.save();

      await logStage('COMPLETED', 'SUCCESS', `Document processing successfully completed with ${rawChunks.length} chunks`);
    } catch (err) {
      logger.error(`Processing failed for document ${documentId}: ${err.message}`);
      document.status = 'FAILED';
      document.processingError = err.message;
      await document.save();
      await logStage('FAILED', 'ERROR', `Processing failed: ${err.message}`);
    }
  }

  async reprocessDocument(documentId) {
    const document = await Document.findById(documentId);
    if (!document) {
      const err = new Error('Document not found');
      err.statusCode = 404;
      throw err;
    }

    document.status = 'UPLOADED';
    document.processingError = null;
    await document.save();

    this.processDocumentPipeline(documentId).catch(err => {
      logger.error(`Reprocessing error for ${documentId}: ${err.message}`);
    });

    return { message: 'Document reprocessing initiated', document };
  }
}

module.exports = new DocumentService();
