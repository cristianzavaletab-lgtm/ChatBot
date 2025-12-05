import { db } from '../services/database.service.js';
import { logger } from '../utils/logger.js';
import { catchAsync } from '../utils/errors.js';

/**
 * Get bot configuration
 */
export const getBotConfig = catchAsync(async (req, res) => {
    const config = await db.getBotConfig();

    res.json({
        success: true,
        data: config,
    });
});

/**
 * Update bot configuration
 */
export const updateBotConfig = catchAsync(async (req, res) => {
    const updates = req.body;

    const config = await db.updateBotConfig(updates);

    logger.info('Bot configuration updated');

    res.json({
        success: true,
        data: config,
    });
});

/**
 * Get quick replies
 */
export const getQuickReplies = catchAsync(async (req, res) => {
    const quickReplies = await db.getQuickReplies();

    res.json({
        success: true,
        data: quickReplies,
    });
});

/**
 * Get dashboard stats
 */
export const getDashboardStats = catchAsync(async (req, res) => {
    // This would be implemented with proper SQL queries
    // For now, returning mock data structure

    const stats = {
        totalUsers: 0,
        activeConversations: 0,
        messagesLast24h: 0,
        pendingDebts: 0,
    };

    res.json({
        success: true,
        data: stats,
    });
});
