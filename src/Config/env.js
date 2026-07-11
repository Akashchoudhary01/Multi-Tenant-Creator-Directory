require('dotenv').config();


const env = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: parseInt(process.env.PORT || '3000', 10),
  MONGO_URI: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/creator-directory',
  MONGO_URI_TEST: process.env.MONGO_URI_TEST || 'mongodb://127.0.0.1:27017/creator-directory-test',
  LOG_LEVEL: process.env.LOG_LEVEL || 'info',
};

module.exports = { env };
