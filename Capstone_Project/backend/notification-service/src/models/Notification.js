const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
  {
    recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    type: {
      type: String,
      enum: [
        'enquiry',
        'enquiry_update',
        'visit_request',
        'visit_approved',
        'visit_rejected',
        'visit_rescheduled',
        'property',
        'system',
      ],
      default: 'system',
    },
    title: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
    link: { type: String, default: '' },
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
    isRead: { type: Boolean, default: false, index: true },
    emailSent: { type: Boolean, default: false },
    emailStatus: { type: String, default: 'skipped' },
  },
  { timestamps: true, collection: 'notifications' }
);

module.exports = mongoose.model('Notification', notificationSchema);
