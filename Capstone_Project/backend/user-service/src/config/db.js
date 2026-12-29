const mongoose = require('mongoose');
const config = require('./env');

const connectDB = async () => {
  try {
    await mongoose.connect(config.MONGO_URI);
    console.log('[UserService] MongoDB connected');
  } catch (err) {
    console.error('[UserService] MongoDB connection error:', err.message);
    process.exit(1);
  }
};

module.exports = connectDB;
