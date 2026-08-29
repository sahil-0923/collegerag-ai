const config = require('../config/env');

class Ranker {
  rankAndFilterChunks(rawChunks, options = {}) {
    const threshold = options.relevanceThreshold !== undefined ? options.relevanceThreshold : (config.relevanceThreshold || 0.35);
    const topK = options.topK || config.topK || 5;

    if (!rawChunks || rawChunks.length === 0) {
      return {
        chunks: [],
        topScore: 0,
        thresholdSatisfied: false,
        totalCandidates: 0
      };
    }

    // Sort descending by score
    const sorted = [...rawChunks].sort((a, b) => b.score - a.score);
    const topScore = sorted[0]?.score || 0;

    // Filter by threshold
    const filtered = sorted.filter(c => c.score >= threshold);

    // Deduplicate identical texts or very close chunks
    const seenTexts = new Set();
    const deduped = [];

    for (const chunk of filtered) {
      const simplified = chunk.text.slice(0, 100).toLowerCase().replace(/\s+/g, '');
      if (!seenTexts.has(simplified)) {
        seenTexts.add(simplified);
        deduped.push(chunk);
      }
      if (deduped.length >= topK) break;
    }

    return {
      chunks: deduped,
      topScore,
      thresholdSatisfied: deduped.length > 0 && topScore >= threshold,
      totalCandidates: rawChunks.length
    };
  }
}

module.exports = new Ranker();
