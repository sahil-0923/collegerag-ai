const express = require('express');
const router = express.Router();
const documentController = require('../controllers/documentController');
const { requireAuth } = require('../middleware/auth');
const { requireAdmin } = require('../middleware/admin');
const upload = require('../middleware/upload');

// Document management endpoints (Admin accessible)
router.get('/', requireAuth, requireAdmin, documentController.listDocuments);
router.post('/upload', requireAuth, requireAdmin, upload.single('file'), documentController.uploadDocument);
router.get('/:id', requireAuth, requireAdmin, documentController.getDocument);
router.put('/:id', requireAuth, requireAdmin, documentController.updateDocument);
router.delete('/:id', requireAuth, requireAdmin, documentController.deleteDocument);

router.get('/:id/status', requireAuth, requireAdmin, documentController.getDocumentStatus);
router.get('/:id/chunks', requireAuth, requireAdmin, documentController.getDocumentChunks);
router.post('/:id/process', requireAuth, requireAdmin, documentController.reprocessDocument);
router.post('/:id/reprocess', requireAuth, requireAdmin, documentController.reprocessDocument);

module.exports = router;
