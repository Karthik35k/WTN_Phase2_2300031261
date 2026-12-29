require('dotenv').config({ path: require('path').resolve(__dirname, '../../../.env') });
require('dotenv').config();

const hasCloudinary = Boolean(
  process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET
);

module.exports = {
  PORT: Number(process.env.PROPERTY_SERVICE_PORT || process.env.PORT || 5003),
  MONGO_URI: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/realestate_db',
  JWT_SECRET: process.env.JWT_SECRET || 'realestate_super_secret_jwt_key_change_in_production_2026',
  INTERNAL_SERVICE_KEY: process.env.INTERNAL_SERVICE_KEY || 'realestate_internal_service_key_2026',
  USER_SERVICE_URL: process.env.USER_SERVICE_URL || 'http://127.0.0.1:5002',
  GATEWAY_PUBLIC_URL: process.env.GATEWAY_PUBLIC_URL || 'http://localhost:5000',
  CLOUDINARY: {
    enabled: hasCloudinary,
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME || '',
    api_key: process.env.CLOUDINARY_API_KEY || '',
    api_secret: process.env.CLOUDINARY_API_SECRET || '',
  },
};
