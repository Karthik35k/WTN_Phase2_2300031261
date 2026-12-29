require('dotenv').config({ path: require('path').resolve(__dirname, '../../../.env') });
require('dotenv').config();

module.exports = {
  PORT: Number(process.env.SEARCH_SERVICE_PORT || process.env.PORT || 5004),
  MONGO_URI: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/realestate_db',
};
