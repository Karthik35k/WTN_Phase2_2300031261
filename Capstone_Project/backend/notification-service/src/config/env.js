require('dotenv').config({ path: require('path').resolve(__dirname, '../../../.env') });
require('dotenv').config();

module.exports = {
  PORT: Number(process.env.NOTIFICATION_SERVICE_PORT || process.env.PORT || 5007),
  MONGO_URI: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/realestate_db',
  JWT_SECRET: process.env.JWT_SECRET || 'realestate_super_secret_jwt_key_change_in_production_2026',
  INTERNAL_SERVICE_KEY: process.env.INTERNAL_SERVICE_KEY || 'realestate_internal_service_key_2026',
  EMAIL: {
    host: process.env.SMTP_HOST || '',
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === 'true',
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
    from: process.env.EMAIL_FROM || 'EstateHub Real Estate <noreply@estatehub.com>',
  },
};
