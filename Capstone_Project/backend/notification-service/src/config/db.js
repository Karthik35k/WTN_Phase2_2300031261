const mongoose = require('mongoose');
const config = require('./env');

const connectDB = async () => {
  try {
    await mongoose.connect(config.MONGO_URI);
    console.log('[NotificationService] MongoDB connected');
  } catch (err) {
    console.error('[NotificationService] MongoDB connection error:', err.message);
    process.exit(1);
  }
};

module.exports = connectDB;
