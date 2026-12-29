const express = require('express');
const ctrl = require('../controllers/visitController');
const { authenticate, authorize, internalOnly } = require('../middleware/auth');

const router = express.Router();

router.get('/internal/stats', internalOnly, ctrl.getInternalStats);
router.get('/available-slots', ctrl.getAvailableSlots);

router.post('/', authenticate, ctrl.scheduleVisit);
router.get('/my', authenticate, ctrl.getMyVisits);
router.get('/', authenticate, ctrl.getMyVisits);
router.get('/all', authenticate, authorize('admin'), ctrl.getAllVisits);
router.patch('/:id/status', authenticate, ctrl.updateVisitStatus);

module.exports = router;
