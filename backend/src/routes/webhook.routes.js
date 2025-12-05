import express from 'express';
import { verifyWebhook, handleWebhook } from '../controllers/webhook.controller.js';

const router = express.Router();

// GET /webhook - Webhook verification
router.get('/', verifyWebhook);

// POST /webhook - Receive messages
router.post('/', handleWebhook);

export default router;
