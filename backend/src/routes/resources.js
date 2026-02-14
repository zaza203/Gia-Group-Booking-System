const express = require('express');
const router = express.Router();
const resourceController = require('../controllers/resourceController');
const authMiddleware = require('../middleware/auth');
const adminAuthMiddleware = require('../middleware/adminAuth');

const upload = require('../middleware/upload');

// Public routes (authenticated users)
router.get('/', authMiddleware, resourceController.getAllResources);
router.get('/:id', authMiddleware, resourceController.getResourceById);

// Admin only routes
router.post('/', authMiddleware, adminAuthMiddleware, upload.single('image'), resourceController.createResource);
router.put('/:id', authMiddleware, adminAuthMiddleware, upload.single('image'), resourceController.updateResource);
router.delete('/:id', authMiddleware, adminAuthMiddleware, resourceController.deleteResource);

module.exports = router;
