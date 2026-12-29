const axios = require('axios');
const Enquiry = require('../models/Enquiry');
require('../models/Property');
const config = require('../config/env');

const notify = async (payload) => {
  try {
    await axios.post(`${config.NOTIFICATION_SERVICE_URL}/api/notifications/internal/send`, payload, {
      headers: { 'x-internal-key': config.INTERNAL_SERVICE_KEY },
      timeout: 5000,
    });
  } catch (err) {
    console.warn('[EnquiryService] Notification failed:', err.message);
  }
};

exports.createEnquiry = async (req, res, next) => {
  try {
    const { propertyId, customerName, customerEmail, customerPhone, message } = req.body;
    if (!propertyId || !customerName || !customerEmail || !customerPhone || !message) {
      return res.status(400).json({ success: false, message: 'All enquiry fields are required' });
    }

    // Fetch property via PropertyService REST API
    let property;
    try {
      const propRes = await axios.get(`${config.PROPERTY_SERVICE_URL}/api/properties/internal/${propertyId}`, {
        headers: { 'x-internal-key': config.INTERNAL_SERVICE_KEY },
        timeout: 5000,
      });
      property = propRes.data.data;
    } catch (err) {
      return res.status(404).json({ success: false, message: 'Property not found' });
    }

    const enquiry = await Enquiry.create({
      property: property._id,
      customer: req.user.id,
      agent: property.agent,
      customerName,
      customerEmail,
      customerPhone,
      message,
      status: 'Pending',
    });

    // Notify agent via NotificationService REST API
    await notify({
      recipient: property.agent.toString(),
      sender: req.user.id,
      type: 'enquiry',
      title: `New Enquiry: ${property.title}`,
      message: `${customerName} (${customerPhone}) submitted an enquiry: "${message.slice(0, 120)}"`,
      link: '/enquiries',
      recipientEmail: property.agentSnapshot?.email || '',
      recipientName: property.agentSnapshot?.name || 'Agent',
      metadata: { enquiryId: enquiry._id, propertyId: property._id },
    });

    const populated = await Enquiry.findById(enquiry._id).populate('property');
    res.status(201).json({ success: true, message: 'Enquiry submitted successfully', data: populated });
  } catch (err) {
    next(err);
  }
};

exports.getMyEnquiries = async (req, res, next) => {
  try {
    let filter = {};
    if (req.user.role === 'customer') filter.customer = req.user.id;
    else if (req.user.role === 'agent') filter.agent = req.user.id;
    else if (req.user.role === 'admin' && req.query.status) filter.status = req.query.status;

    if (req.query.status && ['Pending', 'Contacted', 'Completed'].includes(req.query.status)) {
      filter.status = req.query.status;
    }

    const enquiries = await Enquiry.find(filter).populate('property').sort({ createdAt: -1 });
    res.json({ success: true, data: enquiries });
  } catch (err) {
    next(err);
  }
};

exports.getAllEnquiries = async (req, res, next) => {
  try {
    const enquiries = await Enquiry.find().populate('property').sort({ createdAt: -1 });
    res.json({ success: true, data: enquiries });
  } catch (err) {
    next(err);
  }
};

exports.updateEnquiryStatus = async (req, res, next) => {
  try {
    const { status, agentNotes } = req.body;
    if (!['Pending', 'Contacted', 'Completed'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Status must be Pending, Contacted, or Completed' });
    }
    const enquiry = await Enquiry.findById(req.params.id).populate('property');
    if (!enquiry) return res.status(404).json({ success: false, message: 'Enquiry not found' });

    if (req.user.role !== 'admin' && enquiry.agent.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Forbidden: not your property enquiry' });
    }

    enquiry.status = status;
    if (agentNotes !== undefined) enquiry.agentNotes = agentNotes;
    await enquiry.save();

    await notify({
      recipient: enquiry.customer.toString(),
      sender: req.user.id,
      type: 'enquiry_update',
      title: `Enquiry Updated: ${enquiry.property?.title || 'Property'}`,
      message: `Your enquiry status has been updated to ${status}.${agentNotes ? ` Agent note: ${agentNotes}` : ''}`,
      link: '/enquiries',
      recipientEmail: enquiry.customerEmail,
      recipientName: enquiry.customerName,
      metadata: { enquiryId: enquiry._id, status },
    });

    res.json({ success: true, message: `Enquiry status updated to ${status}`, data: enquiry });
  } catch (err) {
    next(err);
  }
};

exports.getInternalStats = async (req, res, next) => {
  try {
    const [totalEnquiries, pending, contacted, completed, recentEnquiries] = await Promise.all([
      Enquiry.countDocuments(),
      Enquiry.countDocuments({ status: 'Pending' }),
      Enquiry.countDocuments({ status: 'Contacted' }),
      Enquiry.countDocuments({ status: 'Completed' }),
      Enquiry.find().select('customerName status createdAt property').sort({ createdAt: -1 }).limit(6),
    ]);
    res.json({
      success: true,
      data: { totalEnquiries, pending, contacted, completed, recentEnquiries },
    });
  } catch (err) {
    next(err);
  }
};
