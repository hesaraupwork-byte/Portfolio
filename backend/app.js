const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const connectDB = require('./config/db');

const projectRoutes = require('./routes/projects');
const contactRoutes = require('./routes/contact');
const adminRoutes = require('./routes/admin');

const app = express();

// Middlewares
const corsOptions = {
  origin: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'x-admin-key'],
};
app.use(cors(corsOptions));
app.options('*', cors(corsOptions));
app.use(express.json());

// Ensure MongoDB is connected before handling API routes (for serverless cold starts)
app.use('/api', async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    console.error('Database Connection Error:', err.message);
    res.status(500).json({ message: 'Database connection failed' });
  }
});

// Bind Routes
app.use('/api/projects', projectRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/admin', adminRoutes);

// Base Route / Health Check
app.get('/health', async (req, res) => {
  await connectDB().catch(() => {});
  const states = ['DISCONNECTED', 'CONNECTED', 'CONNECTING', 'DISCONNECTING'];
  res.status(200).json({
    status: 'UP',
    database: states[mongoose.connection.readyState] || 'UNKNOWN',
    timestamp: new Date(),
  });
});

// Error Handler (ensures CORS headers remain intact on Multer/runtime errors)
app.use((err, req, res, next) => {
  if (!err) return next();
  console.error('Unhandled Error:', err.message);
  const status = err.name === 'MulterError' ? 400 : err.status || 500;
  res.status(status).json({ message: err.message || 'Server error' });
});

module.exports = app;
