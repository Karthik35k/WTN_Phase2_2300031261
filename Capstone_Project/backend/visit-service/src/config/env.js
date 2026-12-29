require('dotenv').config({ path: require('path').resolve(__dirname, '../../../.env') });
require('dotenv').config();

module.exports = {
  PORT: Number(process.env.VISIT_SERVICE_PORT || process.env.PORT || 5006),
  MONGO_URI: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/realestate_db',
  JWT_SECRET: process.env.JWT_SECRET || 'realestate_super_secret_jwt_key_change_in_production_2026',
  INTERNAL_SERVICE_KEY: process.env.INTERNAL_SERVICE_KEY || 'realestate_internal_service_key_2026',
  PROPERTY_SERVICE_URL: process.env.PROPERTY_SERVICE_URL || 'http://127.0.0.1:5003',
  USER_SERVICE_URL: process.env.USER_SERVICE_URL || 'http://127.0.0.1:5002',
  NOTIFICATION_SERVICE_URL: process.env.NOTIFICATION_SERVICE_URL || 'http://127.0.0.1:5007',
  TIME_SLOTS: ['09:30 AM', '11:00 AM', '12:30 PM', '02:00 PM', '03:30 PM', '05:00 PM', '06:30 PM'],
};
