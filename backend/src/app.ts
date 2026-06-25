import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import prisma from './services/db';
import authRoutes from './routes/auth';
import adminRoutes from './routes/admin';
import trainerRoutes from './routes/trainer';
import clientRoutes from './routes/client';
import crmRoutes from './routes/crm';

const app = express();

// 1. Security Headers (CSP, Frameguard, XSS filter, force HTTPS headers)
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:", "https:"],
      fontSrc: ["'self'"],
      connectSrc: ["'self'", "http://localhost:8000", "https://api.gym-master.com"]
    }
  }
}));

// 2. CORS configuration
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:5173', 'http://127.0.0.1:5173', 'http://localhost:5174', 'http://127.0.0.1:5174', 'https://gym-master.com', 'https://admin.gym-master.com'],
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Authorization', 'Content-Type']
}));

// 3. Request Parsing
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 4. Request Logging
app.use(morgan('combined'));

// 5. Rate Limiting
const globalLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: process.env.NODE_ENV === 'production' ? 100 : 100000, // limit each IP to 100 requests in production, higher in dev
  message: { message: 'Too many requests, please try again after an hour' }
});
app.use('/api/', globalLimiter);

// Specific rate limit for Auth
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: process.env.NODE_ENV === 'production' ? 20 : 10000, // limit login/register
  message: { message: 'Auth attempts limit exceeded. Please wait 15 minutes.' }
});
app.use('/api/auth/login', authLimiter);
app.use('/api/auth/register', authLimiter);

// 6. Routes Mounting
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/trainer', trainerRoutes);
app.use('/api/client', clientRoutes);
app.use('/api/crm', crmRoutes);

// 7. Health Check Endpoint (checks DB connection)
app.get('/health', async (req, res) => {
  try {
    // Check database connection by running a query
    await prisma.$queryRaw`SELECT 1`;
    return res.json({
      status: 'healthy',
      database: 'connected',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Health check failed:', error);
    return res.status(503).json({
      status: 'unhealthy',
      database: 'disconnected',
      timestamp: new Date().toISOString()
    });
  }
});

// 8. Error handling middleware
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Unhandled error:', err);
  res.status(err.status || 500).json({
    message: err.message || 'Tizimda kutilmagan xatolik yuz berdi'
  });
});

export default app;
