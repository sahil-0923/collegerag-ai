const mongoose = require('mongoose');
const config = require('./env');
const logger = require('../utils/logger');

let isConnected = false;
let memoryServer = null;

const connectDB = async () => {
  if (isConnected) {
    return;
  }

  try {
    // Attempt connecting to configured MONGODB_URI with a 4s timeout
    logger.info(`Attempting connection to MongoDB at: ${config.mongoUri}`);
    await mongoose.connect(config.mongoUri, {
      serverSelectionTimeoutMS: 4000
    });
    isConnected = true;
    logger.info('Connected to MongoDB successfully');
  } catch (err) {
    logger.warn(`Could not connect to external MongoDB: ${err.message}. Starting in-memory MongoDB fallback...`);
    try {
      const { MongoMemoryServer } = require('mongodb-memory-server');
      memoryServer = await MongoMemoryServer.create();
      const memoryUri = memoryServer.getUri();
      logger.info(`In-memory MongoDB started at: ${memoryUri}`);
      await mongoose.connect(memoryUri);
      isConnected = true;
      logger.info('Connected to in-memory MongoDB successfully');
    } catch (memErr) {
      logger.error(`Failed to initialize in-memory MongoDB: ${memErr.message}`);
      throw memErr;
    }
  }
};

const disconnectDB = async () => {
  if (isConnected) {
    await mongoose.disconnect();
    if (memoryServer) {
      await memoryServer.stop();
    }
    isConnected = false;
    logger.info('Disconnected from MongoDB');
  }
};

module.exports = { connectDB, disconnectDB };
