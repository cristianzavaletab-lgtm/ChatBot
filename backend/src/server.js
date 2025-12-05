import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import { config, validateConfig } from './config/index.js';
import { logger } from './utils/logger.js';
import { errorHandler } from './utils/errors.js';
import webhookRoutes from './routes/webhook.routes.js';
import apiRoutes from './routes/api.routes.js';

// Validate configuration
validateConfig();

const app = express();

// ==================== MIDDLEWARE ====================

// Security headers
app.use(helmet());

// CORS
app.use(cors({
    origin: config.cors.origin,
    credentials: true,
}));

// Body parser - RAW for webhook signature verification
app.use('/webhook', express.json({
    verify: (req, res, buf) => {
        req.rawBody = buf.toString();
    },
}));

// Body parser for other routes
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rate limiting
const limiter = rateLimit({
    windowMs: config.rateLimit.windowMs,
    max: config.rateLimit.maxRequests,
    message: 'Too many requests from this IP, please try again later.',
});
app.use('/api/', limiter);

// Request logging
app.use((req, res, next) => {
    logger.info(`${req.method} ${req.path}`);
    next();
});

// ==================== ROUTES ====================

// Health check
app.get('/', (req, res) => {
    res.json({
        status: 'ok',
        message: 'WhatsApp Chatbot API is running',
        version: '1.0.0',
    });
});

app.get('/health', (req, res) => {
    res.json({
        status: 'healthy',
        timestamp: new Date().toISOString(),
    });
});

// Webhook routes
app.use('/webhook', webhookRoutes);

// API routes
app.use('/api', apiRoutes);

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        error: 'Route not found',
    });
});

// ==================== ERROR HANDLER ====================
app.use(errorHandler);

// ==================== START SERVER ====================
const PORT = config.port;

app.listen(PORT, () => {
    logger.info(`🚀 Server running on port ${PORT}`);
    logger.info(`📱 Environment: ${config.nodeEnv}`);
    logger.info(`🔗 Webhook URL: http://localhost:${PORT}/webhook`);
    logger.info(`🌐 API URL: http://localhost:${PORT}/api`);

    if (!config.whatsapp.accessToken) {
        logger.warn('⚠️  WhatsApp access token not configured!');
    }

    if (!config.supabase.url) {
        logger.warn('⚠️  Supabase URL not configured!');
    }
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
    logger.error('UNHANDLED REJECTION! 💥 Shutting down...');
    logger.error(err);
    process.exit(1);
});

export default app;
