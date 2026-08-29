const { normalizeQuery, extractFiltersFromQuery } = require('./queryProcessor');
const retriever = require('./retriever');
const ranker = require('./ranker');
const contextBuilder = require('./contextBuilder');
const promptBuilder = require('./promptBuilder');
const groundingValidator = require('./groundingValidator');
const aiService = require('../services/aiService');
const SearchLog = require('../models/SearchLog');
const config = require('../config/env');
const logger = require('../utils/logger');

class RAGPipeline {
  async executeQuery({ query, conversationHistory = [], options = {}, userId = null, conversationId = null }) {
    const startTime = Date.now();
    const { cleanedQuery, filters } = extractFiltersFromQuery(query, options.filters);
    const threshold = options.relevanceThreshold !== undefined ? options.relevanceThreshold : config.relevanceThreshold;

    let rawChunks = [];
    let searchStatus = 'SUCCESS';

    try {
      rawChunks = await retriever.retrieveChunks(cleanedQuery, {
        topK: options.topK || config.topK,
        collectionName: options.collectionName || config.chromaCollectionName,
        filter: options.filter || null
      });
    } catch (err) {
      logger.error(`Retrieval step failed: ${err.message}`);
      searchStatus = 'VECTOR_SEARCH_FAILED';
    }

    // Rank & Filter
    const { chunks: rankedChunks, topScore, thresholdSatisfied } = ranker.rankAndFilterChunks(rawChunks, {
      relevanceThreshold: threshold,
      topK: options.topK || config.topK
    });

    // Check if unknown query
    if (groundingValidator.isUnknownQuestion(rankedChunks, topScore, threshold)) {
      const unknownResp = groundingValidator.getUnknownResponse();
      const executionTime = Date.now() - startTime;

      // Log search
      try {
        await SearchLog.create({
          conversationId,
          userId,
          query: cleanedQuery,
          retrievedChunks: [],
          topScore,
          threshold,
          resultCount: 0,
          provider: aiService.getActiveProvider().name,
          executionTimeMs: executionTime,
          status: 'NO_RELEVANT_CONTEXT'
        });
      } catch (logErr) {
        logger.warn(`Failed to write SearchLog: ${logErr.message}`);
      }

      return {
        answer: unknownResp.content,
        sources: [],
        retrievalMetadata: {
          query: cleanedQuery,
          retrievedCount: 0,
          topScore,
          threshold,
          thresholdSatisfied: false,
          provider: aiService.getActiveProvider().name,
          model: 'none',
          executionTimeMs: executionTime
        },
        status: 'NO_RELEVANT_CONTEXT'
      };
    }

    // Build context & sources
    const { contextString, sources } = contextBuilder.buildContext(rankedChunks);
    const systemPrompt = promptBuilder.buildSystemPrompt(contextString);
    const userPrompt = promptBuilder.buildUserPrompt(cleanedQuery);

    let aiResult;
    try {
      aiResult = await aiService.generateAnswer({
        systemPrompt,
        userPrompt,
        conversationHistory,
        temperature: options.temperature || 0.2
      });
    } catch (err) {
      logger.error(`AI generation step failed: ${err.message}`);
      aiResult = {
        content: "I encountered an error while generating the response. Please try again or contact the administrator.",
        provider: 'Error',
        model: 'unknown',
        tokensUsed: 0
      };
      searchStatus = 'LLM_GENERATION_FAILED';
    }

    const executionTime = Date.now() - startTime;

    // Log search event
    try {
      await SearchLog.create({
        conversationId,
        userId,
        query: cleanedQuery,
        retrievedChunks: sources.map(s => ({
          chunkId: s.chunkId,
          documentId: s.documentId,
          documentTitle: s.documentTitle,
          pageNumber: s.pageNumber,
          relevanceScore: s.relevanceScore
        })),
        topScore,
        threshold,
        resultCount: sources.length,
        provider: aiResult.provider,
        executionTimeMs: executionTime,
        status: searchStatus
      });
    } catch (logErr) {
      logger.warn(`Failed to write SearchLog: ${logErr.message}`);
    }

    return {
      answer: aiResult.content,
      sources,
      retrievalMetadata: {
        query: cleanedQuery,
        retrievedCount: sources.length,
        topScore,
        threshold,
        thresholdSatisfied: true,
        provider: aiResult.provider,
        model: aiResult.model,
        executionTimeMs: executionTime
      },
      tokensUsed: aiResult.tokensUsed,
      status: searchStatus
    };
  }

  async executeQueryStream({ query, conversationHistory = [], options = {}, userId = null, conversationId = null, onChunk, onSourcesReady }) {
    const startTime = Date.now();
    const { cleanedQuery } = extractFiltersFromQuery(query, options.filters);
    const threshold = options.relevanceThreshold !== undefined ? options.relevanceThreshold : config.relevanceThreshold;

    let rawChunks = [];
    try {
      rawChunks = await retriever.retrieveChunks(cleanedQuery, {
        topK: options.topK || config.topK,
        collectionName: options.collectionName || config.chromaCollectionName,
        filter: options.filter || null
      });
    } catch (err) {
      logger.error(`Stream retrieval error: ${err.message}`);
    }

    const { chunks: rankedChunks, topScore } = ranker.rankAndFilterChunks(rawChunks, {
      relevanceThreshold: threshold,
      topK: options.topK || config.topK
    });

    if (groundingValidator.isUnknownQuestion(rankedChunks, topScore, threshold)) {
      const unknownResp = groundingValidator.getUnknownResponse();
      if (onSourcesReady) onSourcesReady([]);
      if (onChunk) onChunk(unknownResp.content);

      const executionTime = Date.now() - startTime;
      return {
        answer: unknownResp.content,
        sources: [],
        retrievalMetadata: {
          query: cleanedQuery,
          retrievedCount: 0,
          topScore,
          threshold,
          thresholdSatisfied: false,
          provider: 'deterministic',
          model: 'fallback',
          executionTimeMs: executionTime
        },
        status: 'NO_RELEVANT_CONTEXT'
      };
    }

    const { contextString, sources } = contextBuilder.buildContext(rankedChunks);
    if (onSourcesReady) {
      onSourcesReady(sources);
    }

    const systemPrompt = promptBuilder.buildSystemPrompt(contextString);
    const userPrompt = promptBuilder.buildUserPrompt(cleanedQuery);

    const aiResult = await aiService.streamAnswer({
      systemPrompt,
      userPrompt,
      conversationHistory,
      onChunk,
      temperature: options.temperature || 0.2
    });

    const executionTime = Date.now() - startTime;

    return {
      answer: aiResult.content,
      sources,
      retrievalMetadata: {
        query: cleanedQuery,
        retrievedCount: sources.length,
        topScore,
        threshold,
        thresholdSatisfied: true,
        provider: aiResult.provider,
        model: aiResult.model,
        executionTimeMs: executionTime
      },
      tokensUsed: aiResult.tokensUsed,
      status: 'SUCCESS'
    };
  }
}

module.exports = new RAGPipeline();
