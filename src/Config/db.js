const mongoose = require('mongoose');
const logger = require('../utils/logger');
const { env } = require('./env');


const connectDB = async () => {
  const uri = env.NODE_ENV === 'test' ? env.MONGO_URI_TEST : env.MONGO_URI;
  mongoose.set('strictQuery', true);
  await mongoose.connect(uri);
  logger.info(`MongoDB connected -> ${uri}`);
};

const disconnectDB = async () => {
  await mongoose.connection.close();
};

module.exports = { connectDB, disconnectDB };
