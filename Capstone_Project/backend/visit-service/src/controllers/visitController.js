const axios = require('axios');
const SiteVisit = require('../models/SiteVisit');
require('../models/Property');
const config = require('../config/env');

const ACTIVE_STATUSES = ['Pending', 'Approved', 'Rescheduled'];

const notify = async (payload) => {
  try {
    await axios.post(`${config.NOTIFICATION_SERVICE_URL}/api/notifications/internal/send`, payload, {
      headers: { 'x-internal-key': config.INTERNAL_SERVICE_KEY },
      timeout: 5000,
    });
  } catch (err) {
    console.warn('[VisitService] Notification failed:', err.message);
  }
};

const fetchUser = async (userId) => {
  try {
    const r = await axios.get(`${config.USER_SERVICE_URL}/api/users/internal/${userId}`, {
      headers: { 'x-internal-key': config.INTERNAL_SERVICE_KEY },
      timeout: 4000,
    });
    return r.data.data;
  } catch {
    return null;
  }
};

exports.getAvailableSlots = async (req, res, next) => {
  try {
    const { propertyId, date } = req.query;
    if (!propertyId || !date) {
      return res.status(400).json({ success: false, message: 'propertyId and date are required' });
    }

    let property;
    try {
      const propRes = await axios.get(`${config.PROPERTY_SERVICE_URL}/api/properties/internal/${propertyId}`, {
        headers: { 'x-internal-key': config.INTERNAL_SERVICE_KEY },
        timeout: 5000,
      });
      property = propRes.data.data;
    } catch {
      return res.status(404).json({ success: false, message: 'Property not found' });
    }

    // Find slots already booked for this property OR this agent on that date
    const conflicts = await SiteVisit.find({
      visitDate: date,
      status: { $in: ACTIVE_STATUSES },
      $or: [{ property: propertyId }, { agent: property.agent }],
    }).select('visitTime status property');

    const bookedTimes = new Set(conflicts.map((v) => v.visitTime));
    const slots = config.TIME_SLOTS.map((time) => ({
      time,
      available: !bookedTimes.has(time),
    }));

    res.json({ success: true, data: { date, propertyId, slots } });
  } catch (err) {
    next(err);
  }
};

exports.scheduleVisit = async (req, res, next) => {
  try {
    const { propertyId, visitDate, visitTime, notes } = req.body;
    if (!propertyId || !visitDate || !visitTime) {
      return res.status(400).json({ success: false, message: 'propertyId, visitDate, and visitTime are required' });
    }

    // Validate property via PropertyService REST API
    let property;
    try {
      const propRes = await axios.get(`${config.PROPERTY_SERVICE_URL}/api/properties/internal/${propertyId}`, {
        headers: { 'x-internal-key': config.INTERNAL_SERVICE_KEY },
        timeout: 5000,
      });
      property = propRes.data.data;
    } catch {
      return res.status(404).json({ success: false, message: 'Property not found' });
    }

    // Prevent duplicate booking by same customer for same property/date/time
    const duplicate = await SiteVisit.findOne({
      property: property._id,
      customer: req.user.id,
      visitDate,
      visitTime,
      status: { $in: ACTIVE_STATUSES },
    });
    if (duplicate) {
      return res.status(409).json({
        success: false,
        message: 'You already have a visit scheduled for this property at this date and time.',
      });
    }

    // Prevent conflicting bookings for property or agent at same date & time
    const conflict = await SiteVisit.findOne({
      visitDate,
      visitTime,
      status: { $in: ACTIVE_STATUSES },
      $or: [{ property: property._id }, { agent: property.agent }],
    });
    if (conflict) {
      return res.status(409).json({
        success: false,
        message: 'This time slot is already booked. Please choose another available slot.',
      });
    }

    const customerUser = await fetchUser(req.user.id);
    const customerSnapshot = {
      name: customerUser?.name || req.user.name || '',
      email: customerUser?.email || req.user.email || '',
      phone: customerUser?.phone || '',
    };

    const visit = await SiteVisit.create({
      property: property._id,
      customer: req.user.id,
      agent: property.agent,
      customerSnapshot,
      visitDate,
      visitTime,
      notes: notes || '',
      status: 'Pending',
    });

    // Notify Agent
    await notify({
      recipient: property.agent.toString(),
      sender: req.user.id,
      type: 'visit_request',
      title: `New Site Visit Request: ${property.title}`,
      message: `${customerSnapshot.name} requested a site visit on ${visitDate} at ${visitTime}.`,
      link: '/visits',
      recipientEmail: property.agentSnapshot?.email || '',
      recipientName: property.agentSnapshot?.name || 'Agent',
      metadata: { visitId: visit._id, propertyId: property._id, visitDate, visitTime },
    });

    const populated = await SiteVisit.findById(visit._id).populate('property');
    res.status(201).json({ success: true, message: 'Site visit requested successfully', data: populated });
  } catch (err) {
    next(err);
  }
};

exports.getMyVisits = async (req, res, next) => {
  try {
    let filter = {};
    if (req.user.role === 'customer') filter.customer = req.user.id;
    else if (req.user.role === 'agent') filter.agent = req.user.id;

    if (req.query.status && req.query.status !== 'All') filter.status = req.query.status;

    const visits = await SiteVisit.find(filter).populate('property').sort({ visitDate: 1, createdAt: -1 });
    res.json({ success: true, data: visits });
  } catch (err) {
    next(err);
  }
};

exports.getAllVisits = async (req, res, next) => {
  try {
    const visits = await SiteVisit.find().populate('property').sort({ createdAt: -1 });
    res.json({ success: true, data: visits });
  } catch (err) {
    next(err);
  }
};

exports.updateVisitStatus = async (req, res, next) => {
  try {
    const { status, agentMessage, visitDate, visitTime } = req.body;
    const allowed = ['Approved', 'Rejected', 'Rescheduled', 'Completed', 'Cancelled'];
    if (!allowed.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid visit status' });
    }

    const visit = await SiteVisit.findById(req.params.id).populate('property');
    if (!visit) return res.status(404).json({ success: false, message: 'Site visit not found' });

    if (status === 'Cancelled') {
      if (req.user.role !== 'admin' && visit.customer.toString() !== req.user.id && visit.agent.toString() !== req.user.id) {
        return res.status(403).json({ success: false, message: 'Forbidden' });
      }
    } else if (req.user.role !== 'admin' && visit.agent.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Only the assigned agent can update this visit' });
    }

    if (status === 'Rescheduled') {
      if (!visitDate || !visitTime) {
        return res.status(400).json({ success: false, message: 'New visitDate and visitTime are required to reschedule' });
      }
      const conflict = await SiteVisit.findOne({
        _id: { $ne: visit._id },
        visitDate,
        visitTime,
        status: { $in: ACTIVE_STATUSES },
        $or: [{ property: visit.property._id }, { agent: visit.agent }],
      });
      if (conflict) {
        return res.status(409).json({ success: false, message: 'Requested reschedule slot conflicts with another booking' });
      }
      visit.rescheduledFrom = { visitDate: visit.visitDate, visitTime: visit.visitTime };
      visit.visitDate = visitDate;
      visit.visitTime = visitTime;
    }

    visit.status = status;
    if (agentMessage !== undefined) visit.agentMessage = agentMessage;
    await visit.save();

    const typeMap = {
      Approved: 'visit_approved',
      Rejected: 'visit_rejected',
      Rescheduled: 'visit_rescheduled',
    };
    const titleMap = {
      Approved: `Site Visit Approved: ${visit.property?.title || 'Property'}`,
      Rejected: `Site Visit Rejected: ${visit.property?.title || 'Property'}`,
      Rescheduled: `Site Visit Rescheduled: ${visit.property?.title || 'Property'}`,
      Completed: `Site Visit Completed: ${visit.property?.title || 'Property'}`,
      Cancelled: `Site Visit Cancelled: ${visit.property?.title || 'Property'}`,
    };
    const recipient = status === 'Cancelled' && req.user.id === visit.customer.toString() ? visit.agent : visit.customer;
    const recipientEmail =
      recipient.toString() === visit.customer.toString()
        ? visit.customerSnapshot?.email || ''
        : visit.property?.agentSnapshot?.email || '';
    const recipientName =
      recipient.toString() === visit.customer.toString()
        ? visit.customerSnapshot?.name || 'Customer'
        : visit.property?.agentSnapshot?.name || 'Agent';

    await notify({
      recipient: recipient.toString(),
      sender: req.user.id,
      type: typeMap[status] || 'system',
      title: titleMap[status],
      message: `Visit for ${visit.visitDate} at ${visit.visitTime} is now ${status}.${agentMessage ? ` Message: ${agentMessage}` : ''}`,
      link: '/visits',
      recipientEmail,
      recipientName,
      metadata: { visitId: visit._id, status, visitDate: visit.visitDate, visitTime: visit.visitTime },
    });

    res.json({ success: true, message: `Site visit ${status.toLowerCase()}`, data: visit });
  } catch (err) {
    next(err);
  }
};

exports.getInternalStats = async (req, res, next) => {
  try {
    const [totalVisits, pending, approved, rejected, rescheduled, completed, recentVisits] = await Promise.all([
      SiteVisit.countDocuments(),
      SiteVisit.countDocuments({ status: 'Pending' }),
      SiteVisit.countDocuments({ status: 'Approved' }),
      SiteVisit.countDocuments({ status: 'Rejected' }),
      SiteVisit.countDocuments({ status: 'Rescheduled' }),
      SiteVisit.countDocuments({ status: 'Completed' }),
      SiteVisit.find().populate('property', 'title').select('visitDate visitTime status createdAt property').sort({ createdAt: -1 }).limit(6),
    ]);

    res.json({
      success: true,
      data: { totalVisits, pending, approved, rejected, rescheduled, completed, recentVisits },
    });
  } catch (err) {
    next(err);
  }
};
