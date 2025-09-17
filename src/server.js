const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const cron = require('node-cron');
require('dotenv').config();

const db = require('./database/database');
const authRoutes = require('./routes/auth');
const animeRoutes = require('./routes/anime');
const mangaRoutes = require('./routes/manga');
const userRoutes = require('./routes/user');
const listRoutes = require('./routes/lists');
const { updateAllData } = require('./scripts/updateData');
const { rateLimiter } = require('./middleware/rateLimiter');
const { errorHandler } = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(helmet());
app.use(cors());
app.use(morgan('combined'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Serve static files
app.use(express.static('public'));

// Rate limiting
app.use(rateLimiter);

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    version: require('../package.json').version
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/anime', animeRoutes);
app.use('/api/manga', mangaRoutes);
app.use('/api/users', userRoutes);
app.use('/api/lists', listRoutes);

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Error handler
app.use(errorHandler);

// Initialize database and start server
db.initialize()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`🚀 Anime/Manga Tracker API running on port ${PORT}`);
      console.log(`📊 Health check: http://localhost:${PORT}/health`);
      
      // Start automated data updates
      if (process.env.UPDATE_SCHEDULE) {
        cron.schedule(process.env.UPDATE_SCHEDULE, () => {
          console.log('🔄 Starting scheduled data update...');
          updateAllData().catch(console.error);
        });
        console.log('⏰ Automated updates scheduled');
      }
    });
  })
  .catch(err => {
    console.error('❌ Failed to initialize database:', err);
    process.exit(1);
  });

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('🛑 SIGTERM received, shutting down gracefully');
  db.close();
  process.exit(0);
});

module.exports = app;
