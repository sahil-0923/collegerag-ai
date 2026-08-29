const Conversation = require('../models/Conversation');
const Message = require('../models/Message');
const Feedback = require('../models/Feedback');
const ragPipeline = require('../rag/ragPipeline');
const logger = require('../utils/logger');

class ChatService {
  async listConversations(userId, { page = 1, limit = 20 }) {
    const skip = (page - 1) * limit;
    const [conversations, total] = await Promise.all([
      Conversation.find({ owner: userId, isArchived: false })
        .sort({ lastMessageAt: -1 })
        .skip(skip)
        .limit(limit),
      Conversation.countDocuments({ owner: userId, isArchived: false })
    ]);

    return { conversations, total };
  }

  async createConversation(userId, { title = 'New Conversation' }) {
    const conversation = await Conversation.create({
      owner: userId,
      title: title.trim(),
      messageCount: 0,
      lastMessageAt: new Date()
    });
    return conversation;
  }

  async getConversation(userId, conversationId) {
    const conversation = await Conversation.findOne({
      _id: conversationId,
      owner: userId
    });

    if (!conversation) {
      const err = new Error('Conversation not found');
      err.statusCode = 404;
      throw err;
    }

    const messages = await Message.find({ conversationId })
      .sort({ createdAt: 1 });

    return {
      conversation,
      messages
    };
  }

  async updateConversationTitle(userId, conversationId, title) {
    const conversation = await Conversation.findOneAndUpdate(
      { _id: conversationId, owner: userId },
      { title: title.trim() },
      { new: true }
    );

    if (!conversation) {
      const err = new Error('Conversation not found');
      err.statusCode = 404;
      throw err;
    }

    return conversation;
  }

  async deleteConversation(userId, conversationId) {
    const conversation = await Conversation.findOneAndDelete({
      _id: conversationId,
      owner: userId
    });

    if (!conversation) {
      const err = new Error('Conversation not found');
      err.statusCode = 404;
      throw err;
    }

    // Delete associated messages
    await Message.deleteMany({ conversationId });
    return { success: true };
  }

  async sendMessage(userId, conversationId, { content, collectionName = null, filters = {} }) {
    const conversation = await Conversation.findOne({
      _id: conversationId,
      owner: userId
    });

    if (!conversation) {
      const err = new Error('Conversation not found');
      err.statusCode = 404;
      throw err;
    }

    // 1. Save user question message
    const userMessage = await Message.create({
      conversationId,
      owner: userId,
      role: 'user',
      content: content.trim()
    });

    // 2. Fetch recent conversation history (last 6 messages)
    const history = await Message.find({ conversationId })
      .sort({ createdAt: -1 })
      .limit(6);
    const chronologicalHistory = history.reverse().filter(m => m._id.toString() !== userMessage._id.toString());

    // Auto-generate title for first message if default
    if (conversation.messageCount === 0 || conversation.title === 'New Conversation') {
      const autoTitle = content.length > 40 ? content.slice(0, 37) + '...' : content;
      conversation.title = autoTitle;
    }

    // 3. Execute RAG pipeline
    const ragResult = await ragPipeline.executeQuery({
      query: content,
      conversationHistory: chronologicalHistory,
      options: { collectionName, filters },
      userId,
      conversationId
    });

    // 4. Save assistant response message
    const assistantMessage = await Message.create({
      conversationId,
      owner: userId,
      role: 'assistant',
      content: ragResult.answer,
      sources: ragResult.sources,
      retrievalMetadata: ragResult.retrievalMetadata,
      model: ragResult.retrievalMetadata?.model || 'default',
      tokensUsed: ragResult.tokensUsed || 0,
      status: ragResult.status
    });

    // 5. Update conversation stats
    conversation.messageCount += 2;
    conversation.lastMessageAt = new Date();
    await conversation.save();

    return {
      userMessage,
      assistantMessage
    };
  }

  async standaloneQuery({ query, collectionName = null, filters = {} }, userId = null) {
    return await ragPipeline.executeQuery({
      query,
      conversationHistory: [],
      options: { collectionName, filters },
      userId
    });
  }

  async getMessageSources(userId, messageId) {
    const message = await Message.findOne({ _id: messageId, owner: userId });
    if (!message) {
      const err = new Error('Message not found');
      err.statusCode = 404;
      throw err;
    }
    return {
      messageId: message._id,
      sources: message.sources,
      retrievalMetadata: message.retrievalMetadata
    };
  }

  async submitFeedback(userId, messageId, { rating, comment = '' }) {
    const message = await Message.findById(messageId);
    if (!message) {
      const err = new Error('Message not found');
      err.statusCode = 404;
      throw err;
    }

    const feedback = await Feedback.findOneAndUpdate(
      { messageId, owner: userId },
      { rating, comment: comment.trim() },
      { upsert: true, new: true }
    );

    return feedback;
  }
}

module.exports = new ChatService();
