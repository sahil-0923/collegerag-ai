const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chatController');
const { requireAuth, optionalAuth } = require('../middleware/auth');
const { messageValidation, feedbackValidation } = require('../middleware/validation');

router.get('/conversations', requireAuth, chatController.listConversations);
router.post('/conversations', requireAuth, chatController.createConversation);
router.get('/conversations/:id', requireAuth, chatController.getConversation);
router.put('/conversations/:id', requireAuth, chatController.updateConversationTitle);
router.delete('/conversations/:id', requireAuth, chatController.deleteConversation);

router.post('/conversations/:id/messages', requireAuth, messageValidation, chatController.sendMessage);
router.post('/query', optionalAuth, chatController.standaloneQuery);
router.get('/messages/:id/sources', requireAuth, chatController.getMessageSources);
router.post('/messages/:id/feedback', requireAuth, feedbackValidation, chatController.submitFeedback);

module.exports = router;
