/**
 * Metadata Builder for Document Chunks
 */

const buildChunkMetadata = (documentDoc, chunk, index) => {
  return {
    documentId: documentDoc._id.toString(),
    documentName: documentDoc.name,
    fileName: documentDoc.fileName,
    category: documentDoc.category || 'General',
    department: documentDoc.department || 'All',
    academicYear: documentDoc.academicYear || '2025-2026',
    version: documentDoc.version || '1.0',
    pageNumber: chunk.pageNumber || 1,
    chunkIndex: index,
    tokenCount: chunk.tokenCount || 0
  };
};

module.exports = {
  buildChunkMetadata
};
