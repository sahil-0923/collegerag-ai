/**
 * Base AI Provider Abstract Interface
 */

class BaseAIProvider {
  constructor(name) {
    this.name = name;
  }

  isAvailable() {
    return false;
  }

  async generateResponse({ systemPrompt, userPrompt, conversationHistory = [], temperature = 0.2 }) {
    throw new Error('generateResponse() must be implemented by subclass');
  }

  async streamResponse({ systemPrompt, userPrompt, conversationHistory = [], onChunk, temperature = 0.2 }) {
    throw new Error('streamResponse() must be implemented by subclass');
  }
}

module.exports = BaseAIProvider;
