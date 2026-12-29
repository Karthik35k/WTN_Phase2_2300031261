const jwt = require('jsonwebtoken');
const config = require('../config/env');

const authenticate = (req, res, next) => {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Authentication token required' });
  }
  try {
    req.user = jwt.verify(authHeader.split(' ')[1], config.JWT_SECRET);
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
};

const authorize = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return res.status(403).json({ success: false, message: 'Forbidden: insufficient role permissions' });
  }
  next();
};

const internalOnly = (req, res, next) => {
  const key = req.headers['x-internal-key'];
  if (!key || key !== config.INTERNAL_SERVICE_KEY) {
    return res.status(403).json({ success: false, message: 'Internal access denied' });
  }
  next();
};

module.exports = { authenticate, authorize, internalOnly };
