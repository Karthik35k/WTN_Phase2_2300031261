const mongoose = require('mongoose');

const siteVisitSchema = new mongoose.Schema(
  {
    property: { type: mongoose.Schema.Types.ObjectId, ref: 'Property', required: true, index: true },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    agent: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    customerSnapshot: {
      name: { type: String, default: '' },
      email: { type: String, default: '' },
      phone: { type: String, default: '' },
    },
    visitDate: { type: String, required: true, index: true }, // YYYY-MM-DD
    visitTime: { type: String, required: true }, // e.g., "11:00 AM"
    status: {
      type: String,
      enum: ['Pending', 'Approved', 'Rejected', 'Rescheduled', 'Completed', 'Cancelled'],
      default: 'Pending',
      index: true,
    },
    notes: { type: String, default: '' },
    agentMessage: { type: String, default: '' },
    rescheduledFrom: {
      visitDate: { type: String },
      visitTime: { type: String },
    },
  },
  { timestamps: true, collection: 'sitevisits' }
);

siteVisitSchema.index({ property: 1, visitDate: 1, visitTime: 1 });
siteVisitSchema.index({ agent: 1, visitDate: 1, visitTime: 1 });

module.exports = mongoose.model('SiteVisit', siteVisitSchema);
