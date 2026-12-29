const User = require('../models/User');
require('../models/Property');

exports.getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).populate('savedProperties');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
};

exports.updateProfile = async (req, res, next) => {
  try {
    const allowed = ['name', 'phone', 'bio', 'avatar', 'agencyName', 'licenseNumber', 'experienceYears', 'address'];
    const updates = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    }
    const user = await User.findByIdAndUpdate(req.user.id, updates, { new: true, runValidators: true });
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, message: 'Profile updated successfully', data: user });
  } catch (err) {
    next(err);
  }
};

exports.toggleSavedProperty = async (req, res, next) => {
  try {
    const { propertyId } = req.params;
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    const exists = user.savedProperties.some((id) => id.toString() === propertyId);
    if (exists) {
      user.savedProperties = user.savedProperties.filter((id) => id.toString() !== propertyId);
    } else {
      user.savedProperties.push(propertyId);
    }
    await user.save();
    res.json({
      success: true,
      message: exists ? 'Removed from saved properties' : 'Saved property',
      data: { saved: !exists, savedProperties: user.savedProperties },
    });
  } catch (err) {
    next(err);
  }
};

exports.getSavedProperties = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).populate('savedProperties');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, data: user.savedProperties || [] });
  } catch (err) {
    next(err);
  }
};

exports.listAgents = async (req, res, next) => {
  try {
    const agents = await User.find({ role: 'agent', isActive: true })
      .select('name email phone avatar bio agencyName licenseNumber experienceYears address createdAt')
      .sort({ createdAt: -1 });
    res.json({ success: true, data: agents });
  } catch (err) {
    next(err);
  }
};

exports.getAgentById = async (req, res, next) => {
  try {
    const agent = await User.findOne({ _id: req.params.id, role: 'agent' }).select(
      'name email phone avatar bio agencyName licenseNumber experienceYears address createdAt'
    );
    if (!agent) return res.status(404).json({ success: false, message: 'Agent not found' });
    res.json({ success: true, data: agent });
  } catch (err) {
    next(err);
  }
};

exports.listUsers = async (req, res, next) => {
  try {
    const { role, status, search, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (role && ['customer', 'agent', 'admin'].includes(role)) filter.role = role;
    if (status === 'active') filter.isActive = true;
    if (status === 'inactive') filter.isActive = false;
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
        { agencyName: { $regex: search, $options: 'i' } },
      ];
    }
    const skip = (Number(page) - 1) * Number(limit);
    const [users, total] = await Promise.all([
      User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
      User.countDocuments(filter),
    ]);
    res.json({
      success: true,
      data: users,
      pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / Number(limit)) },
    });
  } catch (err) {
    next(err);
  }
};

exports.getUserById = async (req, res, next) => {
  try {
    if (req.user.role !== 'admin' && req.user.id !== req.params.id) {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
};

exports.updateUserStatus = async (req, res, next) => {
  try {
    const { isActive } = req.body;
    const user = await User.findByIdAndUpdate(req.params.id, { isActive: Boolean(isActive) }, { new: true });
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, message: `User ${user.isActive ? 'activated' : 'deactivated'}`, data: user });
  } catch (err) {
    next(err);
  }
};

exports.deleteUser = async (req, res, next) => {
  try {
    if (req.params.id === req.user.id) {
      return res.status(400).json({ success: false, message: 'Cannot delete your own admin account' });
    }
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, message: 'User deleted successfully' });
  } catch (err) {
    next(err);
  }
};

exports.getInternalStats = async (req, res, next) => {
  try {
    const [totalUsers, totalCustomers, totalAgents, totalAdmins, activeUsers, recentUsers] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: 'customer' }),
      User.countDocuments({ role: 'agent' }),
      User.countDocuments({ role: 'admin' }),
      User.countDocuments({ isActive: true }),
      User.find().select('name email role createdAt isActive').sort({ createdAt: -1 }).limit(6),
    ]);
    res.json({
      success: true,
      data: { totalUsers, totalCustomers, totalAgents, totalAdmins, activeUsers, recentUsers },
    });
  } catch (err) {
    next(err);
  }
};

exports.getInternalUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('name email phone role agencyName avatar isActive');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
};
