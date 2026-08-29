const axios = require('axios');
const BaseAIProvider = require('./baseAIProvider');
const config = require('../config/env');
const logger = require('../utils/logger');

class OpenRouterProvider extends BaseAIProvider {
  constructor() {
    super('OpenRouter');
    this.apiKey = config.openrouterApiKey;
    this.model = config.openrouterModel;
    this.endpoint = 'https://openrouter.ai/api/v1/chat/completions';
  }

  isAvailable() {
    return Boolean(this.apiKey && this.apiKey.trim().length > 0);
  }

  _buildMessages(systemPrompt, userPrompt, conversationHistory = []) {
    const messages = [];

    if (systemPrompt) {
      messages.push({ role: 'system', content: systemPrompt });
    }

    // Include recent history (up to last 6 messages)
    const recentHistory = conversationHistory.slice(-6);
    for (const msg of recentHistory) {
      messages.push({
        role: msg.role === 'assistant' ? 'assistant' : 'user',
        content: msg.content
      });
    }

    messages.push({ role: 'user', content: userPrompt });
    return messages;
  }

  async generateResponse({ systemPrompt, userPrompt, conversationHistory = [], temperature = 0.2 }) {
    if (!this.isAvailable()) {
      throw new Error('OpenRouter API key is not configured');
    }

    const messages = this._buildMessages(systemPrompt, userPrompt, conversationHistory);

    try {
      const response = await axios.post(
        this.endpoint,
        {
          model: this.model,
          messages,
          temperature,
          max_tokens: 1200
        },
        {
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
            'HTTP-Referer': config.clientUrl,
            'X-Title': 'CollegeRAG_AI',
            'Content-Type': 'application/json'
          },
          timeout: 45000
        }
      );

      const content = response.data?.choices?.[0]?.message?.content || '';
      const tokensUsed = response.data?.usage?.total_tokens || 0;

      return {
        content,
        provider: 'OpenRouter',
        model: this.model,
        tokensUsed
      };
    } catch (err) {
      logger.error(`OpenRouter generation error: ${err.response?.data?.error?.message || err.message}`);
      throw err;
    }
  }

  async streamResponse({ systemPrompt, userPrompt, conversationHistory = [], onChunk, temperature = 0.2 }) {
    if (!this.isAvailable()) {
      throw new Error('OpenRouter API key is not configured');
    }

    const messages = this._buildMessages(systemPrompt, userPrompt, conversationHistory);

    try {
      const response = await axios.post(
        this.endpoint,
        {
          model: this.model,
          messages,
          temperature,
          max_tokens: 1200,
          stream: true
        },
        {
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
            'HTTP-Referer': config.clientUrl,
            'X-Title': 'CollegeRAG_AI',
            'Content-Type': 'application/json'
          },
          responseType: 'stream',
          timeout: 45000
        }
      );

      let fullContent = '';

      return new Promise((resolve, reject) => {
        let buffer = '';

        response.data.on('data', (chunk) => {
          buffer += chunk.toString();
          const lines = buffer.split('\n');
          buffer = lines.pop(); // Keep incomplete line

          for (const line of lines) {
            const trimmed = line.trim();
            if (trimmed.startsWith('data: ')) {
              const dataStr = trimmed.slice(6);
              if (dataStr === '[DONE]') continue;
              try {
                const parsed = JSON.parse(dataStr);
                const delta = parsed.choices?.[0]?.delta?.content || '';
                if (delta) {
                  fullContent += delta;
                  if (onChunk) onChunk(delta);
                }
              } catch (e) {
                // Ignore parse errors for keepalives
              }
            }
          }
        });

        response.data.on('end', () => {
          resolve({
            content: fullContent,
            provider: 'OpenRouter',
            model: this.model,
            tokensUsed: Math.round(fullContent.length / 4)
          });
        });

        response.data.on('error', (err) => {
          reject(err);
        });
      });
    } catch (err) {
      logger.error(`OpenRouter stream error: ${err.message}`);
      throw err;
    }
  }
}

module.exports = OpenRouterProvider;
