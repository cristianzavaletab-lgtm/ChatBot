import { db } from '../services/database.service.js';
import { whatsappService } from '../services/whatsapp.service.js';
import { logger } from '../utils/logger.js';
import { catchAsync } from '../utils/errors.js';

/**
 * Get all active conversations
 */
export const getActiveConversations = catchAsync(async (req, res) => {
    const limit = parseInt(req.query.limit) || 50;
    const conversations = await db.getActiveConversations(limit);

    res.json({
        success: true,
        data: conversations,
    });
});

/**
 * Get conversation messages
 */
export const getConversationMessages = catchAsync(async (req, res) => {
    const { conversationId } = req.params;
    const limit = parseInt(req.query.limit) || 100;

    const messages = await db.getConversationMessages(conversationId, limit);

    res.json({
        success: true,
        data: messages,
    });
});

/**
 * Send manual message
 */
export const sendMessage = catchAsync(async (req, res) => {
    const { phoneNumber, message } = req.body;

    if (!phoneNumber || !message) {
        return res.status(400).json({
            success: false,
            error: 'Phone number and message are required',
        });
    }

    // Send message via WhatsApp
    await whatsappService.sendTextMessage(phoneNumber, message);

    // Get user and conversation
    const user = await db.getOrCreateUser(phoneNumber);
    const conversation = await db.getOrCreateConversation(user.id);

    // Save message to database
    await db.saveMessage(conversation.id, user.id, message, 'outgoing', {
        sentBy: 'admin',
        manual: true,
    });

    logger.info(`Manual message sent to ${phoneNumber}`);

    res.json({
        success: true,
        message: 'Message sent successfully',
    });
});

/**
 * Close conversation
 */
export const closeConversation = catchAsync(async (req, res) => {
    const { conversationId } = req.params;

    const conversation = await db.closeConversation(conversationId);

    res.json({
        success: true,
        data: conversation,
    });
});

/**
 * Get all users
 */
export const getAllUsers = catchAsync(async (req, res) => {
    const limit = parseInt(req.query.limit) || 100;
    const offset = parseInt(req.query.offset) || 0;

    const users = await db.getAllUsers(limit, offset);

    res.json({
        success: true,
        data: users,
    });
});
