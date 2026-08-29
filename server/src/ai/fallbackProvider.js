const BaseAIProvider = require('./baseAIProvider');

class FallbackProvider extends BaseAIProvider {
  constructor() {
    super('Deterministic Fallback');
  }

  isAvailable() {
    return true; // Always available as local baseline
  }

  _synthesizeFromContext(userPrompt, systemPrompt) {
    // If context is explicitly missing
    if (!systemPrompt || !systemPrompt.includes('COLLEGE KNOWLEDGE BASE CONTEXT:')) {
      return "I couldn't find reliable information about this in the college knowledge base. Please check with the college administration or refer to official departmental notices.";
    }

    // Extract the context portion from prompt
    const contextSection = systemPrompt.split('COLLEGE KNOWLEDGE BASE CONTEXT:')[1]?.split('CONVERSATION HISTORY:')[0] || '';
    if (!contextSection || contextSection.trim().length === 0 || contextSection.includes('No matching documents found')) {
      return "I'm sorry, I could not find reliable information regarding your question in the approved college knowledge base. Please contact the college helpdesk or department office for assistance.";
    }

    // Parse source blocks from context
    const sourceBlocks = contextSection.split(/\[Source \d+\]/).filter(s => s.trim().length > 0);

    let answer = `Based on the official college documents, here is the relevant information:\n\n`;

    const highlights = [];
    sourceBlocks.forEach((block, idx) => {
      const lines = block.trim().split('\n');
      const header = lines[0] || '';
      const text = lines.slice(1).join(' ').trim();
      
      if (text) {
        // Extract top relevant sentence or summary snippet
        const sentences = text.split(/(?<=[.?!])\s+/).filter(s => s.length > 20);
        const excerpt = sentences.slice(0, 3).join(' ');
        highlights.push(`* **${header.trim()}**: ${excerpt}`);
      }
    });

    if (highlights.length > 0) {
      answer += highlights.join('\n\n');
      answer += `\n\n*(Generated via CollegeRAG Grounded Retrieval Engine. Please refer to the attached source cards below for full document details.)*`;
    } else {
      answer = "I'm sorry, I could not find specific details for your query in the current college documents.";
    }

    return answer;
  }

  async generateResponse({ systemPrompt, userPrompt, conversationHistory = [] }) {
    const content = this._synthesizeFromContext(userPrompt, systemPrompt);
    return {
      content,
      provider: 'Deterministic Fallback',
      model: 'local-rag-synthesizer',
      tokensUsed: Math.round(content.length / 4)
    };
  }

  async streamResponse({ systemPrompt, userPrompt, conversationHistory = [], onChunk }) {
    const content = this._synthesizeFromContext(userPrompt, systemPrompt);
    // Simulate natural token streaming in small chunks
    const words = content.split(' ');
    for (let i = 0; i < words.length; i++) {
      const piece = (i === 0 ? '' : ' ') + words[i];
      if (onChunk) onChunk(piece);
      await new Promise(resolve => setTimeout(resolve, 15));
    }

    return {
      content,
      provider: 'Deterministic Fallback',
      model: 'local-rag-synthesizer',
      tokensUsed: Math.round(content.length / 4)
    };
  }
}

module.exports = FallbackProvider;
