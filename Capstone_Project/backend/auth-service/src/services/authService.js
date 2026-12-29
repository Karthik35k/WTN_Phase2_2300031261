const jwt = require('jsonwebtoken');
const axios = require('axios');
const config = require('../config/env');
const User = require('../models/User');

const generateToken = (user) =>
  jwt.sign(
    { id: user._id.toString(), role: user.role, email: user.email, name: user.name },
    config.JWT_SECRET,
    { expiresIn: config.JWT_EXPIRES_IN }
  );

const sendWelcomeNotification = async (user) => {
  try {
    await axios.post(
      `${config.NOTIFICATION_SERVICE_URL}/api/notifications/internal/send`,
      {
        recipient: user._id.toString(),
        type: 'system',
        title: `Welcome to EstateHub, ${user.name}!`,
        message:
          user.role === 'agent'
            ? 'Your agent account is active. You can now post property listings, manage enquiries, and schedule site visits.'
            : 'Your customer account is ready. Explore verified apartments, villas, houses, and plots across India.',
        link: user.role === 'agent' ? '/dashboard/agent' : '/properties',
        recipientEmail: user.email,
        recipientName: user.name,
      },
      { headers: { 'x-internal-key': config.INTERNAL_SERVICE_KEY }, timeout: 4000 }
    );
  } catch (err) {
    console.warn('[AuthService] Welcome notification skipped:', err.message);
  }
};

const registerUser = async (payload) => {
  const { name, email, password, phone, role, agencyName, licenseNumber, experienceYears, address } = payload;
  const safeRole = role === 'agent' ? 'agent' : 'customer';

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    const error = new Error('An account with this email already exists');
    error.statusCode = 409;
    throw error;
  }

  const user = await User.create({
    name,
    email: email.toLowerCase(),
    password,
    phone: phone || '',
    role: safeRole,
    agencyName: safeRole === 'agent' ? agencyName || '' : '',
    licenseNumber: safeRole === 'agent' ? licenseNumber || '' : '',
    experienceYears: safeRole === 'agent' ? Number(experienceYears || 0) : 0,
    address: address || {},
    lastLogin: new Date(),
  });

  sendWelcomeNotification(user);
  const token = generateToken(user);
  return { token, user: user.toSafeJSON() };
};

const loginUser = async ({ email, password }) => {
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user) {
    const error = new Error('Invalid email or password');
    error.statusCode = 401;
    throw error;
  }
  if (!user.isActive) {
    const error = new Error('Your account has been deactivated. Please contact admin.');
    error.statusCode = 403;
    throw error;
  }
  const match = await user.comparePassword(password);
  if (!match) {
    const error = new Error('Invalid email or password');
    error.statusCode = 401;
    throw error;
  }
  user.lastLogin = new Date();
  await user.save();

  const token = generateToken(user);
  return { token, user: user.toSafeJSON() };
};

module.exports = { generateToken, registerUser, loginUser };
