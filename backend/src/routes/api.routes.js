import express from 'express';
import {
    getActiveConversations,
    getConversationMessages,
    sendMessage,
    closeConversation,
    getAllUsers,
} from '../controllers/conversation.controller.js';
import {
    getBotConfig,
    updateBotConfig,
    getQuickReplies,
    getDashboardStats,
} from '../controllers/config.controller.js';

const router = express.Router();

// Conversations
router.get('/conversations', getActiveConversations);
router.get('/conversations/:conversationId/messages', getConversationMessages);
router.post('/conversations/:conversationId/close', closeConversation);
router.post('/messages/send', sendMessage);

// Users
router.get('/users', getAllUsers);

// Bot Configuration
router.get('/config', getBotConfig);
router.put('/config', updateBotConfig);
router.get('/quick-replies', getQuickReplies);

// Dashboard
router.get('/dashboard/stats', getDashboardStats);

export default router;
