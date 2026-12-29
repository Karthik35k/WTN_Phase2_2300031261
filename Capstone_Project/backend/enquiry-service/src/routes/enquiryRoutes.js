const express = require('express');
const ctrl = require('../controllers/enquiryController');
const { authenticate, authorize, internalOnly } = require('../middleware/auth');

const router = express.Router();

router.get('/internal/stats', internalOnly, ctrl.getInternalStats);

router.post('/', authenticate, ctrl.createEnquiry);
router.get('/my', authenticate, ctrl.getMyEnquiries);
router.get('/', authenticate, ctrl.getMyEnquiries);
router.get('/all', authenticate, authorize('admin'), ctrl.getAllEnquiries);
router.patch('/:id/status', authenticate, authorize('agent', 'admin'), ctrl.updateEnquiryStatus);

module.exports = router;
