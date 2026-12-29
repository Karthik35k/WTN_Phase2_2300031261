const mongoose = require('mongoose');
const config = require('./env');

const connectDB = async () => {
  try {
    await mongoose.connect(config.MONGO_URI);
    console.log('[EnquiryService] MongoDB connected');
  } catch (err) {
    console.error('[EnquiryService] MongoDB connection error:', err.message);
    process.exit(1);
  }
};

module.exports = connectDB;
