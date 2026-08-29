const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const path = require('path');

const config = require('./config/env');
const { connectDB } = require('./config/db');
const { getVectorStore } = require('./config/vectorDb');
const logger = require('./utils/logger');
const errorHandler = require('./middleware/errorHandler');

// Route handlers
const authRoutes = require('./routes/authRoutes');
const chatRoutes = require('./routes/chatRoutes');
const documentRoutes = require('./routes/documentRoutes');
const collectionRoutes = require('./routes/collectionRoutes');
const ragRoutes = require('./routes/ragRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();

// Security & utility middleware
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' }
}));

const corsOptions = {
  origin: (origin, callback) => {
    // Allow requests with no origin (like mobile apps, curl) or matching clientUrl
    if (!origin || config.nodeEnv === 'development' || origin === config.clientUrl) {
      callback(null, true);
    } else {
      callback(new Error('CORS policy violation: Not allowed by CORS'));
    }
  },
  credentials: true
};
app.use(cors(corsOptions));
app.use(compression());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

if (config.nodeEnv === 'development') {
  app.use(morgan('dev'));
}

// Serve uploaded files statically
app.use('/uploads', express.static(config.uploadDir));

// System Health Endpoint
app.get('/api/health', async (req, res) => {
  const mongoose = require('mongoose');
  const dbStatus = mongoose.connection.readyState === 1 ? 'CONNECTED' : 'DISCONNECTED';
  
  let vectorStatus = 'READY';
  try {
    const vectorStore = await getVectorStore();
    vectorStatus = vectorStore.useChromaHttp ? 'CONNECTED_CHROMA_SERVER' : 'LOCAL_VECTOR_STORE_ACTIVE';
  } catch (e) {
    vectorStatus = 'DEGRADED';
  }

  const aiService = require('./services/aiService');
  const aiStatus = aiService.getProviderStatus();

  return res.status(200).json({
    status: 'HEALTHY',
    timestamp: new Date().toISOString(),
    service: 'CollegeRAG_AI Backend Gateway',
    version: '1.0.0',
    database: {
      status: dbStatus,
      host: mongoose.connection.host || 'local'
    },
    vectorDatabase: {
      status: vectorStatus
    },
    aiProvider: {
      active: aiStatus.activeProvider,
      openrouter: aiStatus.openrouter.configured,
      gemini: aiStatus.gemini.configured,
      fallback: aiStatus.fallback.available
    }
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/documents', documentRoutes);
app.use('/api/collections', collectionRoutes);
app.use('/api/rag', ragRoutes);
app.use('/api/admin', adminRoutes);

// Catch-all 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: `API endpoint ${req.method} ${req.originalUrl} not found`
  });
});

// Global Error Handler
app.use(errorHandler);

// Bootstrap Server
const startServer = async () => {
  try {
    await connectDB();
    await getVectorStore();

    const server = app.listen(config.port, () => {
      logger.info(`=======================================================`);
      logger.info(`  CollegeRAG_AI Server running on port ${config.port}`);
      logger.info(`  Environment: ${config.nodeEnv}`);
      logger.info(`  Health check: http://localhost:${config.port}/api/health`);
      logger.info(`=======================================================`);
    });

    return server;
  } catch (err) {
    logger.error(`Fatal: Failed to start server: ${err.message}`);
    process.exit(1);
  }
};

if (require.main === module) {
  startServer();
}

module.exports = { app, startServer };
