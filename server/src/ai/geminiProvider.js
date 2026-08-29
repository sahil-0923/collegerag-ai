const axios = require('axios');
const BaseAIProvider = require('./baseAIProvider');
const config = require('../config/env');
const logger = require('../utils/logger');

class GeminiProvider extends BaseAIProvider {
  constructor() {
    super('Google Gemini');
    this.apiKey = config.geminiApiKey;
    this.model = config.geminiModel || 'gemini-2.0-flash';
  }

  isAvailable() {
    return Boolean(this.apiKey && this.apiKey.trim().length > 0);
  }

  _buildContents(systemPrompt, userPrompt, conversationHistory = []) {
    const contents = [];

    // Include recent history
    const recent = conversationHistory.slice(-6);
    for (const msg of recent) {
      contents.push({
        role: msg.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: msg.content }]
      });
    }

    contents.push({
      role: 'user',
      parts: [{ text: userPrompt }]
    });

    return contents;
  }

  async generateResponse({ systemPrompt, userPrompt, conversationHistory = [], temperature = 0.2 }) {
    if (!this.isAvailable()) {
      throw new Error('Google Gemini API key is not configured');
    }

    const contents = this._buildContents(systemPrompt, userPrompt, conversationHistory);
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${this.model}:generateContent?key=${this.apiKey}`;

    try {
      const payload = {
        contents,
        generationConfig: {
          temperature,
          maxOutputTokens: 1200
        }
      };

      if (systemPrompt) {
        payload.systemInstruction = {
          parts: [{ text: systemPrompt }]
        };
      }

      const response = await axios.post(url, payload, {
        headers: { 'Content-Type': 'application/json' },
        timeout: 45000
      });

      const candidate = response.data?.candidates?.[0];
      const text = candidate?.content?.parts?.map(p => p.text).join('') || '';
      const tokensUsed = response.data?.usageMetadata?.totalTokenCount || Math.round(text.length / 4);

      return {
        content: text,
        provider: 'Google Gemini',
        model: this.model,
        tokensUsed
      };
    } catch (err) {
      logger.error(`Gemini generation error: ${err.response?.data?.error?.message || err.message}`);
      throw err;
    }
  }

  async streamResponse({ systemPrompt, userPrompt, conversationHistory = [], onChunk, temperature = 0.2 }) {
    if (!this.isAvailable()) {
      throw new Error('Google Gemini API key is not configured');
    }

    const contents = this._buildContents(systemPrompt, userPrompt, conversationHistory);
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${this.model}:streamGenerateContent?alt=sse&key=${this.apiKey}`;

    try {
      const payload = {
        contents,
        generationConfig: {
          temperature,
          maxOutputTokens: 1200
        }
      };

      if (systemPrompt) {
        payload.systemInstruction = {
          parts: [{ text: systemPrompt }]
        };
      }

      const response = await axios.post(url, payload, {
        headers: { 'Content-Type': 'application/json' },
        responseType: 'stream',
        timeout: 45000
      });

      let fullContent = '';

      return new Promise((resolve, reject) => {
        let buffer = '';

        response.data.on('data', (chunk) => {
          buffer += chunk.toString();
          const lines = buffer.split('\n');
          buffer = lines.pop();

          for (const line of lines) {
            const trimmed = line.trim();
            if (trimmed.startsWith('data: ')) {
              const dataStr = trimmed.slice(6);
              try {
                const parsed = JSON.parse(dataStr);
                const delta = parsed.candidates?.[0]?.content?.parts?.map(p => p.text).join('') || '';
                if (delta) {
                  fullContent += delta;
                  if (onChunk) onChunk(delta);
                }
              } catch (e) {
                // Ignore parse errors
              }
            }
          }
        });

        response.data.on('end', () => {
          resolve({
            content: fullContent,
            provider: 'Google Gemini',
            model: this.model,
            tokensUsed: Math.round(fullContent.length / 4)
          });
        });

        response.data.on('error', (err) => {
          reject(err);
        });
      });
    } catch (err) {
      logger.error(`Gemini stream error: ${err.message}`);
      throw err;
    }
  }
}

module.exports = GeminiProvider;
