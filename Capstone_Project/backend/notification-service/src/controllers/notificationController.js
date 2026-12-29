const Notification = require('../models/Notification');
const { sendEmail } = require('../config/mailer');

exports.internalSend = async (req, res, next) => {
  try {
    const { recipient, sender, type, title, message, link, metadata, recipientEmail } = req.body;
    if (!recipient || !title || !message) {
      return res.status(400).json({ success: false, message: 'recipient, title, and message are required' });
    }

    const emailResult = recipientEmail
      ? await sendEmail({ to: recipientEmail, subject: title, title, message })
      : { sent: false, status: 'skipped' };

    const notification = await Notification.create({
      recipient,
      sender: sender || undefined,
      type: type || 'system',
      title,
      message,
      link: link || '',
      metadata: metadata || {},
      emailSent: emailResult.sent,
      emailStatus: emailResult.status,
    });

    res.status(201).json({ success: true, data: notification });
  } catch (err) {
    next(err);
  }
};

exports.getMyNotifications = async (req, res, next) => {
  try {
    const limit = Math.min(50, Number(req.query.limit) || 25);
    const [notifications, unreadCount] = await Promise.all([
      Notification.find({ recipient: req.user.id }).sort({ createdAt: -1 }).limit(limit),
      Notification.countDocuments({ recipient: req.user.id, isRead: false }),
    ]);
    res.json({ success: true, data: notifications, unreadCount });
  } catch (err) {
    next(err);
  }
};

exports.markRead = async (req, res, next) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, recipient: req.user.id },
      { isRead: true },
      { new: true }
    );
    if (!notification) return res.status(404).json({ success: false, message: 'Notification not found' });
    res.json({ success: true, data: notification });
  } catch (err) {
    next(err);
  }
};

exports.markAllRead = async (req, res, next) => {
  try {
    await Notification.updateMany({ recipient: req.user.id, isRead: false }, { isRead: true });
    res.json({ success: true, message: 'All notifications marked as read' });
  } catch (err) {
    next(err);
  }
};

exports.deleteNotification = async (req, res, next) => {
  try {
    await Notification.findOneAndDelete({ _id: req.params.id, recipient: req.user.id });
    res.json({ success: true, message: 'Notification deleted' });
  } catch (err) {
    next(err);
  }
};
