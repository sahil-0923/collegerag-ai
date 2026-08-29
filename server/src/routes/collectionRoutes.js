const express = require('express');
const router = express.Router();
const collectionController = require('../controllers/collectionController');
const { requireAuth } = require('../middleware/auth');
const { requireAdmin } = require('../middleware/admin');
const { collectionValidation } = require('../middleware/validation');

router.get('/', collectionController.listCollections);
router.post('/', requireAuth, requireAdmin, collectionValidation, collectionController.createCollection);
router.get('/:id', collectionController.getCollection);
router.put('/:id', requireAuth, requireAdmin, collectionController.updateCollection);
router.delete('/:id', requireAuth, requireAdmin, collectionController.deleteCollection);
router.get('/:id/documents', requireAuth, collectionController.getCollectionDocuments);

module.exports = router;
