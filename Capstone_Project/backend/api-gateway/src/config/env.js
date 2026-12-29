require('dotenv').config({ path: require('path').resolve(__dirname, '../../../.env') });
require('dotenv').config();

module.exports = {
  PORT: Number(process.env.GATEWAY_PORT || process.env.PORT || 5000),
  CLIENT_URL: process.env.CLIENT_URL || 'http://localhost:5173',
  JWT_SECRET: process.env.JWT_SECRET || 'realestate_super_secret_jwt_key_change_in_production_2026',
  INTERNAL_SERVICE_KEY: process.env.INTERNAL_SERVICE_KEY || 'realestate_internal_service_key_2026',
  SERVICES: {
    auth: process.env.AUTH_SERVICE_URL || 'http://127.0.0.1:5001',
    user: process.env.USER_SERVICE_URL || 'http://127.0.0.1:5002',
    property: process.env.PROPERTY_SERVICE_URL || 'http://127.0.0.1:5003',
    search: process.env.SEARCH_SERVICE_URL || 'http://127.0.0.1:5004',
    enquiry: process.env.ENQUIRY_SERVICE_URL || 'http://127.0.0.1:5005',
    visit: process.env.VISIT_SERVICE_URL || 'http://127.0.0.1:5006',
    notification: process.env.NOTIFICATION_SERVICE_URL || 'http://127.0.0.1:5007',
  },
};
