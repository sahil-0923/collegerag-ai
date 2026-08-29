const User = require('../models/User');
const Document = require('../models/Document');
const Conversation = require('../models/Conversation');
const Message = require('../models/Message');
const Feedback = require('../models/Feedback');
const ProcessingLog = require('../models/ProcessingLog');
const SearchLog = require('../models/SearchLog');
const Collection = require('../models/Collection');

class AnalyticsService {
  async getDashboardSummary() {
    const [
      totalUsers,
      totalStudents,
      totalAdmins,
      totalDocuments,
      completedDocuments,
      failedDocuments,
      totalConversations,
      totalMessages,
      totalSearches,
      positiveFeedback,
      negativeFeedback
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: 'student' }),
      User.countDocuments({ role: 'admin' }),
      Document.countDocuments({ isActive: true }),
      Document.countDocuments({ status: 'COMPLETED', isActive: true }),
      Document.countDocuments({ status: 'FAILED', isActive: true }),
      Conversation.countDocuments(),
      Message.countDocuments(),
      SearchLog.countDocuments(),
      Feedback.countDocuments({ rating: 'positive' }),
      Feedback.countDocuments({ rating: 'negative' })
    ]);

    const totalFeedback = positiveFeedback + negativeFeedback;
    const satisfactionRate = totalFeedback > 0 ? Math.round((positiveFeedback / totalFeedback) * 100) : 100;

    return {
      users: {
        total: totalUsers,
        students: totalStudents,
        admins: totalAdmins
      },
      documents: {
        total: totalDocuments,
        completed: completedDocuments,
        failed: failedDocuments
      },
      conversations: {
        total: totalConversations,
        totalMessages
      },
      searchMetrics: {
        totalQueries: totalSearches,
        satisfactionRate,
        positiveFeedback,
        negativeFeedback
      }
    };
  }

  async getDocumentStats() {
    const byCategory = await Document.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$category', count: { $sum: 1 }, totalChunks: { $sum: '$chunkCount' } } }
    ]);

    const byDepartment = await Document.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$department', count: { $sum: 1 } } }
    ]);

    const byStatus = await Document.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    return {
      byCategory,
      byDepartment,
      byStatus
    };
  }

  async getRAGAnalytics() {
    const recentSearches = await SearchLog.find().sort({ createdAt: -1 }).limit(100);
    const avgScore = recentSearches.length > 0
      ? recentSearches.reduce((acc, s) => acc + (s.topScore || 0), 0) / recentSearches.length
      : 0;

    const unknownCount = recentSearches.filter(s => s.status === 'NO_RELEVANT_CONTEXT').length;
    const successCount = recentSearches.filter(s => s.status === 'SUCCESS').length;

    return {
      averageConfidence: Math.round(avgScore * 100) / 100,
      recentQueryVolume: recentSearches.length,
      groundedSuccessCount: successCount,
      unknownQueriesCount: unknownCount,
      recentQueries: recentSearches.slice(0, 10)
    };
  }

  async getProcessingLogs({ page = 1, limit = 50, status }) {
    const query = {};
    if (status && status !== 'All') {
      query.status = status;
    }

    const skip = (page - 1) * limit;
    const [logs, total] = await Promise.all([
      ProcessingLog.find(query)
        .populate('documentId', 'name fileName')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      ProcessingLog.countDocuments(query)
    ]);

    return { logs, total };
  }

  async getSearchLogs({ page = 1, limit = 50, status }) {
    const query = {};
    if (status && status !== 'All') {
      query.status = status;
    }

    const skip = (page - 1) * limit;
    const [logs, total] = await Promise.all([
      SearchLog.find(query)
        .populate('userId', 'name email role')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      SearchLog.countDocuments(query)
    ]);

    return { logs, total };
  }
}

module.exports = new AnalyticsService();
