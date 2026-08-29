const chatService = require('../services/chatService');
const ragPipeline = require('../rag/ragPipeline');
const Conversation = require('../models/Conversation');
const Message = require('../models/Message');
const { successResponse, paginatedResponse, errorResponse } = require('../utils/response');

class ChatController {
  async listConversations(req, res, next) {
    try {
      const page = parseInt(req.query.page || '1', 10);
      const limit = parseInt(req.query.limit || '20', 10);
      const { conversations, total } = await chatService.listConversations(req.user._id, { page, limit });
      return paginatedResponse(res, conversations, total, page, limit, 'Conversations fetched');
    } catch (err) {
      next(err);
    }
  }

  async createConversation(req, res, next) {
    try {
      const { title } = req.body;
      const conversation = await chatService.createConversation(req.user._id, { title });
      return successResponse(res, conversation, 'Conversation created', 201);
    } catch (err) {
      next(err);
    }
  }

  async getConversation(req, res, next) {
    try {
      const { id } = req.params;
      const data = await chatService.getConversation(req.user._id, id);
      return successResponse(res, data, 'Conversation details fetched');
    } catch (err) {
      next(err);
    }
  }

  async updateConversationTitle(req, res, next) {
    try {
      const { id } = req.params;
      const { title } = req.body;
      const conversation = await chatService.updateConversationTitle(req.user._id, id, title);
      return successResponse(res, conversation, 'Conversation title updated');
    } catch (err) {
      next(err);
    }
  }

  async deleteConversation(req, res, next) {
    try {
      const { id } = req.params;
      const result = await chatService.deleteConversation(req.user._id, id);
      return successResponse(res, result, 'Conversation deleted');
    } catch (err) {
      next(err);
    }
  }

  async sendMessage(req, res, next) {
    try {
      const { id } = req.params;
      const { content, collectionName, filters, stream = false } = req.body;

      if (!content || !content.trim()) {
        return errorResponse(res, 'Message content cannot be empty', 400);
      }

      // Handle real-time Server-Sent Events (SSE) streaming if requested
      if (stream) {
        const conversation = await Conversation.findOne({ _id: id, owner: req.user._id });
        if (!conversation) {
          return errorResponse(res, 'Conversation not found', 404);
        }

        // Save user message
        const userMsg = await Message.create({
          conversationId: id,
          owner: req.user._id,
          role: 'user',
          content: content.trim()
        });

        // Fetch history
        const history = await Message.find({ conversationId: id }).sort({ createdAt: -1 }).limit(6);
        const chronologicalHistory = history.reverse().filter(m => m._id.toString() !== userMsg._id.toString());

        // Setup SSE headers
        res.setHeader('Content-Type', 'text/event-stream');
        res.setHeader('Cache-Control', 'no-cache, no-transform');
        res.setHeader('Connection', 'keep-alive');
        res.flushHeaders();

        let accumulatedSources = [];

        const streamResult = await ragPipeline.executeQueryStream({
          query: content,
          conversationHistory: chronologicalHistory,
          options: { collectionName, filters },
          userId: req.user._id,
          conversationId: id,
          onSourcesReady: (sources) => {
            accumulatedSources = sources;
            res.write(`data: ${JSON.stringify({ type: 'sources', sources })}\n\n`);
          },
          onChunk: (chunk) => {
            res.write(`data: ${JSON.stringify({ type: 'chunk', content: chunk })}\n\n`);
          }
        });

        // Save assistant message
        const assistantMsg = await Message.create({
          conversationId: id,
          owner: req.user._id,
          role: 'assistant',
          content: streamResult.answer,
          sources: streamResult.sources,
          retrievalMetadata: streamResult.retrievalMetadata,
          model: streamResult.retrievalMetadata?.model || 'default',
          tokensUsed: streamResult.tokensUsed || 0,
          status: streamResult.status
        });

        conversation.messageCount += 2;
        conversation.lastMessageAt = new Date();
        if (conversation.messageCount === 2 || conversation.title === 'New Conversation') {
          conversation.title = content.length > 40 ? content.slice(0, 37) + '...' : content;
        }
        await conversation.save();

        res.write(`data: ${JSON.stringify({ type: 'done', message: assistantMsg })}\n\n`);
        return res.end();
      }

      // Synchronous RAG execution
      const result = await chatService.sendMessage(req.user._id, id, { content, collectionName, filters });
      return successResponse(res, result, 'Message processed successfully');
    } catch (err) {
      next(err);
    }
  }

  async standaloneQuery(req, res, next) {
    try {
      const { query, collectionName, filters } = req.body;
      if (!query || !query.trim()) {
        return errorResponse(res, 'Query cannot be empty', 400);
      }
      const userId = req.user ? req.user._id : null;
      const result = await chatService.standaloneQuery({ query, collectionName, filters }, userId);
      return successResponse(res, result, 'Query executed successfully');
    } catch (err) {
      next(err);
    }
  }

  async getMessageSources(req, res, next) {
    try {
      const { id } = req.params;
      const data = await chatService.getMessageSources(req.user._id, id);
      return successResponse(res, data, 'Message sources fetched');
    } catch (err) {
      next(err);
    }
  }

  async submitFeedback(req, res, next) {
    try {
      const { id } = req.params;
      const { rating, comment } = req.body;
      const feedback = await chatService.submitFeedback(req.user._id, id, { rating, comment });
      return successResponse(res, feedback, 'Feedback submitted successfully');
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new ChatController();
