const OpenRouterProvider = require('../ai/openrouterProvider');
const GeminiProvider = require('../ai/geminiProvider');
const FallbackProvider = require('../ai/fallbackProvider');
const logger = require('../utils/logger');

class AIService {
  constructor() {
    this.openrouter = new OpenRouterProvider();
    this.gemini = new GeminiProvider();
    this.fallback = new FallbackProvider();
  }

  getActiveProvider() {
    if (this.openrouter.isAvailable()) {
      return this.openrouter;
    }
    if (this.gemini.isAvailable()) {
      return this.gemini;
    }
    return this.fallback;
  }

  getProviderStatus() {
    return {
      openrouter: {
        configured: this.openrouter.isAvailable(),
        model: this.openrouter.model
      },
      gemini: {
        configured: this.gemini.isAvailable(),
        model: this.gemini.model
      },
      fallback: {
        available: true,
        model: 'local-rag-synthesizer'
      },
      activeProvider: this.getActiveProvider().name
    };
  }

  async generateAnswer({ systemPrompt, userPrompt, conversationHistory = [], temperature = 0.2 }) {
    const primary = this.getActiveProvider();
    logger.info(`Generating answer with primary provider: ${primary.name}`);

    try {
      return await primary.generateResponse({
        systemPrompt,
        userPrompt,
        conversationHistory,
        temperature
      });
    } catch (err) {
      logger.warn(`Primary provider ${primary.name} failed (${err.message}). Attempting fallback...`);

      // If OpenRouter failed, try Gemini
      if (primary === this.openrouter && this.gemini.isAvailable()) {
        try {
          logger.info(`Attempting Gemini fallback...`);
          return await this.gemini.generateResponse({
            systemPrompt,
            userPrompt,
            conversationHistory,
            temperature
          });
        } catch (gemErr) {
          logger.warn(`Gemini fallback failed (${gemErr.message}). Using deterministic fallback.`);
        }
      }

      // Final deterministic fallback
      return await this.fallback.generateResponse({
        systemPrompt,
        userPrompt,
        conversationHistory,
        temperature
      });
    }
  }

  async streamAnswer({ systemPrompt, userPrompt, conversationHistory = [], onChunk, temperature = 0.2 }) {
    const primary = this.getActiveProvider();
    logger.info(`Streaming answer with primary provider: ${primary.name}`);

    try {
      return await primary.streamResponse({
        systemPrompt,
        userPrompt,
        conversationHistory,
        onChunk,
        temperature
      });
    } catch (err) {
      logger.warn(`Primary provider ${primary.name} stream failed (${err.message}). Attempting fallback...`);

      if (primary === this.openrouter && this.gemini.isAvailable()) {
        try {
          return await this.gemini.streamResponse({
            systemPrompt,
            userPrompt,
            conversationHistory,
            onChunk,
            temperature
          });
        } catch (gemErr) {
          logger.warn(`Gemini stream failed (${gemErr.message}). Using deterministic fallback.`);
        }
      }

      return await this.fallback.streamResponse({
        systemPrompt,
        userPrompt,
        conversationHistory,
        onChunk,
        temperature
      });
    }
  }
}

module.exports = new AIService();
