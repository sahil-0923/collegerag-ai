const retriever = require('../rag/retriever');
const ranker = require('../rag/ranker');
const contextBuilder = require('../rag/contextBuilder');
const { extractFiltersFromQuery } = require('../rag/queryProcessor');

class RetrievalService {
  async searchVector(query, options = {}) {
    const { cleanedQuery } = extractFiltersFromQuery(query, options.filters);
    const rawChunks = await retriever.retrieveChunks(cleanedQuery, options);
    const ranked = ranker.rankAndFilterChunks(rawChunks, options);
    return ranked;
  }

  async retrieveContext(query, options = {}) {
    const searchResult = await this.searchVector(query, options);
    const context = contextBuilder.buildContext(searchResult.chunks);
    return {
      ...searchResult,
      ...context
    };
  }
}

module.exports = new RetrievalService();
