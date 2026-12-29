require('dotenv').config({ path: require('path').resolve(__dirname, '../../../.env') });
require('dotenv').config();

module.exports = {
  PORT: Number(process.env.USER_SERVICE_PORT || process.env.PORT || 5002),
  MONGO_URI: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/realestate_db',
  JWT_SECRET: process.env.JWT_SECRET || 'realestate_super_secret_jwt_key_change_in_production_2026',
  INTERNAL_SERVICE_KEY: process.env.INTERNAL_SERVICE_KEY || 'realestate_internal_service_key_2026',
};
