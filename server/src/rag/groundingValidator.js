class GroundingValidator {
  isUnknownQuestion(rankedChunks, topScore, threshold) {
    if (!rankedChunks || rankedChunks.length === 0) {
      return true;
    }
    if (topScore < threshold) {
      return true;
    }
    return false;
  }

  getUnknownResponse() {
    return {
      content: "I'm sorry, I couldn't find reliable information about this in the college knowledge base. Please check with the college administration or refer to official department notices for up-to-date guidance.",
      sources: [],
      status: 'NO_RELEVANT_CONTEXT'
    };
  }

  validateAnswer(answer, contextString) {
    if (!answer || typeof answer !== 'string') {
      return { isValid: false, reason: 'Empty response' };
    }
    // Basic verification check
    return { isValid: true };
  }
}

module.exports = new GroundingValidator();
