import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import auditRoutes from './routes/audit.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5001;

// Middleware
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json({ limit: '10mb' }));

// Health Check Route
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'AutoPatch DevSecOps API',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// API V1 Routes
app.use('/api/v1/audit', auditRoutes);

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('💥 Express Error Handler caught:', err);
  res.status(err.status || 500).json({
    error: 'Internal Server Error',
    message: err.message || 'An unexpected error occurred'
  });
});

app.listen(PORT, () => {
  console.log(`
 ┌─────────────────────────────────────────────────────────┐
 │                                                         │
 │   🛡️  AutoPatch DevSecOps Audit Pipeline Engine          │
 │   🚀 Server listening on http://localhost:${PORT}          │
 │   API Base: http://localhost:${PORT}/api/v1/audit        │
 │                                                         │
 └─────────────────────────────────────────────────────────┘
  `);
});
