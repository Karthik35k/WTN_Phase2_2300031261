const express = require('express');
const ctrl = require('../controllers/notificationController');
const { authenticate, internalOnly } = require('../middleware/auth');

const router = express.Router();

router.post('/internal/send', internalOnly, ctrl.internalSend);

router.get('/', authenticate, ctrl.getMyNotifications);
router.patch('/read-all', authenticate, ctrl.markAllRead);
router.patch('/:id/read', authenticate, ctrl.markRead);
router.delete('/:id', authenticate, ctrl.deleteNotification);

module.exports = router;
