const express = require('express');
const ctrl = require('../controllers/userController');
const { authenticate, authorize, internalOnly } = require('../middleware/auth');

const router = express.Router();

// Internal routes for microservices
router.get('/internal/stats', internalOnly, ctrl.getInternalStats);
router.get('/internal/:id', internalOnly, ctrl.getInternalUser);

// Public agent directory
router.get('/agents', ctrl.listAgents);
router.get('/agents/:id', ctrl.getAgentById);

// Authenticated user self-management
router.get('/profile', authenticate, ctrl.getProfile);
router.put('/profile', authenticate, ctrl.updateProfile);
router.get('/saved-properties', authenticate, ctrl.getSavedProperties);
router.post('/saved-properties/:propertyId', authenticate, ctrl.toggleSavedProperty);

// Admin user management
router.get('/', authenticate, authorize('admin'), ctrl.listUsers);
router.get('/:id', authenticate, ctrl.getUserById);
router.patch('/:id/status', authenticate, authorize('admin'), ctrl.updateUserStatus);
router.delete('/:id', authenticate, authorize('admin'), ctrl.deleteUser);

module.exports = router;
