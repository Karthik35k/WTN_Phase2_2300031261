const mongoose = require('mongoose');

const enquirySchema = new mongoose.Schema(
  {
    property: { type: mongoose.Schema.Types.ObjectId, ref: 'Property', required: true, index: true },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    agent: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    customerName: { type: String, required: true, trim: true },
    customerEmail: { type: String, required: true, trim: true, lowercase: true },
    customerPhone: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true, maxlength: 2000 },
    status: { type: String, enum: ['Pending', 'Contacted', 'Completed'], default: 'Pending', index: true },
    agentNotes: { type: String, default: '' },
  },
  { timestamps: true, collection: 'enquiries' }
);

module.exports = mongoose.model('Enquiry', enquirySchema);
