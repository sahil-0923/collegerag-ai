const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { requireAuth } = require('../middleware/auth');
const { requireAdmin } = require('../middleware/admin');

router.use(requireAuth, requireAdmin);

router.get('/dashboard', adminController.getDashboard);
router.get('/documents', adminController.getDocumentsAnalytics);
router.get('/analytics', adminController.getAnalytics);
router.get('/processing-logs', adminController.getProcessingLogs);
router.get('/search-logs', adminController.getSearchLogs);

module.exports = router;
