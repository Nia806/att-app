import express from 'express';
import { createServer } from 'http';
import { env } from './config/env.js';
import { configureCors } from './config/cors.js';
import { configureHelmet } from './config/helmet.js';
import { generalLimiter } from './middleware/rateLimiter.js';
import { errorHandler } from './middleware/errorHandler.js';
import { setupSocket } from './socket/index.js';

// Routes
import authRoutes from './modules/auth/auth.routes.js';
import userRoutes from './modules/user/user.routes.js';
import batchRoutes from './modules/batch/batch.routes.js';
import attendanceRoutes from './modules/attendance/attendance.routes.js';
import assignmentRoutes from './modules/assignment/assignment.routes.js';
import examRoutes from './modules/exam/exam.routes.js';

const app = express();
const httpServer = createServer(app);

// Socket.IO
const io = setupSocket(httpServer);
app.set('io', io);

// Security middleware
app.use(configureHelmet());
app.use(configureCors());
app.use(generalLimiter);

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Serve uploads
app.use('/uploads', express.static('uploads'));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/batches', batchRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/assignments', assignmentRoutes);
app.use('/api/exams', examRoutes);

// Audit logs route (admin only)
import { authenticate } from './middleware/auth.js';
import { requireRole } from './middleware/rbac.js';
import { prisma } from './lib/prisma.js';

app.get('/api/audit-logs', authenticate, requireRole('ADMIN'), async (req, res, next) => {
  try {
    const { page = 1, limit = 50, action, userId } = req.query;
    const where = {};
    if (action) where.action = action;
    if (userId) where.userId = userId;

    const [logs, total] = await Promise.all([
      prisma.auditLog.findMany({
        where,
        include: { user: { select: { fullName: true, email: true } } },
        orderBy: { createdAt: 'desc' },
        skip: (Number(page) - 1) * Number(limit),
        take: Number(limit),
      }),
      prisma.auditLog.count({ where }),
    ]);

    res.json({ logs, total, page: Number(page), totalPages: Math.ceil(total / Number(limit)) });
  } catch (error) {
    next(error);
  }
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// Global error handler
app.use(errorHandler);

// Start server
httpServer.listen(env.PORT, () => {
  console.log(`🚀 UAMS Server running on port ${env.PORT}`);
  console.log(`   Environment: ${env.NODE_ENV}`);
});

export default app;
