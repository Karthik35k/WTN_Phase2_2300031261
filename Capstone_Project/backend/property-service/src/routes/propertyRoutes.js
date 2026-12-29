const express = require('express');
const ctrl = require('../controllers/propertyController');
const { authenticate, authorize, internalOnly } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

// Internal routes
router.get('/internal/stats', internalOnly, ctrl.getInternalStats);
router.get('/internal/:id', internalOnly, ctrl.getInternalProperty);

// Public reads
router.get('/', ctrl.listProperties);
router.get('/my-listings', authenticate, authorize('agent', 'admin'), ctrl.getMyListings);
router.get('/:id', ctrl.getPropertyById);

// Agent/Admin writes
router.post('/', authenticate, authorize('agent', 'admin'), upload.array('images', 10), ctrl.createProperty);
router.put('/:id', authenticate, authorize('agent', 'admin'), upload.array('images', 10), ctrl.updateProperty);
router.patch('/:id/status', authenticate, authorize('agent', 'admin'), ctrl.updatePropertyStatus);
router.post('/:id/images', authenticate, authorize('agent', 'admin'), upload.array('images', 10), ctrl.uploadImages);
router.delete('/:id/images/:imageId', authenticate, authorize('agent', 'admin'), ctrl.deleteImage);
router.patch('/:id/images/:imageId/primary', authenticate, authorize('agent', 'admin'), ctrl.setPrimaryImage);
router.delete('/:id', authenticate, authorize('agent', 'admin'), ctrl.deleteProperty);

module.exports = router;
