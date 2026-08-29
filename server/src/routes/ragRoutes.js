const express = require('express');
const router = express.Router();
const ragController = require('../controllers/ragController');
const { requireAuth } = require('../middleware/auth');

router.post('/search', requireAuth, ragController.search);
router.post('/retrieve', requireAuth, ragController.retrieve);
router.post('/answer', requireAuth, ragController.answer);
router.get('/status', ragController.getStatus);

module.exports = router;
