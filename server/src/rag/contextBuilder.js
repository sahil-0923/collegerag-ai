const { sanitizeForPrompt } = require('../documents/textCleaner');

class ContextBuilder {
  buildContext(rankedChunks) {
    if (!rankedChunks || rankedChunks.length === 0) {
      return {
        contextString: 'No matching documents found in the college knowledge base.',
        sources: []
      };
    }

    const contextBlocks = [];
    const sources = [];

    rankedChunks.forEach((chunk, index) => {
      const meta = chunk.metadata || {};
      const sourceNum = index + 1;
      const title = meta.documentName || 'College Document';
      const page = meta.pageNumber || 1;
      const category = meta.category || 'General';
      const department = meta.department || 'All';
      const score = Math.round((chunk.score || 0) * 100) / 100;
      const sanitizedText = sanitizeForPrompt(chunk.text);

      contextBlocks.push(
        `[Source ${sourceNum}: ${title} | Page ${page} | Category: ${category} | Dept: ${department}]\n${sanitizedText}`
      );

      // Short excerpt for UI source card (150-200 chars)
      const excerpt = chunk.text.length > 200 ? chunk.text.slice(0, 197) + '...' : chunk.text;

      sources.push({
        documentId: meta.documentId,
        documentTitle: title,
        pageNumber: page,
        chunkId: chunk.id,
        relevanceScore: score,
        textExcerpt: excerpt,
        category,
        department
      });
    });

    return {
      contextString: contextBlocks.join('\n\n---\n\n'),
      sources
    };
  }
}

module.exports = new ContextBuilder();
