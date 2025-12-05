import crypto from 'crypto';
import { config } from '../config/index.js';
import { chatbotService } from '../services/chatbot.service.js';
import { logger } from '../utils/logger.js';
import { catchAsync } from '../utils/errors.js';

/**
 * Verify webhook (GET request from Meta)
 */
export const verifyWebhook = catchAsync(async (req, res) => {
    const mode = req.query['hub.mode'];
    const token = req.query['hub.verify_token'];
    const challenge = req.query['hub.challenge'];

    logger.info('Webhook verification request received');

    if (mode === 'subscribe' && token === config.whatsapp.verifyToken) {
        logger.info('Webhook verified successfully');
        res.status(200).send(challenge);
    } else {
        logger.warn('Webhook verification failed');
        res.sendStatus(403);
    }
});

/**
 * Handle incoming webhook (POST request from Meta)
 */
export const handleWebhook = catchAsync(async (req, res) => {
    // Verify webhook signature
    const signature = req.headers['x-hub-signature-256'];
    if (!verifySignature(req.body, signature)) {
        logger.warn('Invalid webhook signature');
        return res.sendStatus(403);
    }

    const body = req.body;

    // Respond quickly to Meta
    res.sendStatus(200);

    // Process webhook asynchronously
    try {
        if (body.object === 'whatsapp_business_account') {
            for (const entry of body.entry) {
                for (const change of entry.changes) {
                    if (change.field === 'messages') {
                        await processMessageChange(change.value);
                    }
                }
            }
        }
    } catch (error) {
        logger.error('Error processing webhook:', error);
    }
});

/**
 * Process message change from webhook
 */
async function processMessageChange(value) {
    try {
        // Check if there are messages
        if (!value.messages || value.messages.length === 0) {
            return;
        }

        for (const message of value.messages) {
            // Only process text messages for now
            if (message.type === 'text') {
                const phoneNumber = message.from;
                const messageText = message.text.body;
                const messageId = message.id;

                logger.info(`Received message from ${phoneNumber}: ${messageText}`);

                // Process with chatbot
                await chatbotService.processMessage(phoneNumber, messageText, messageId);
            } else if (message.type === 'button') {
                // Handle button response
                const phoneNumber = message.from;
                const buttonPayload = message.button.payload || message.button.text;
                const messageId = message.id;

                logger.info(`Received button response from ${phoneNumber}: ${buttonPayload}`);

                await chatbotService.processMessage(phoneNumber, buttonPayload, messageId);
            } else if (message.type === 'interactive') {
                // Handle interactive message (list or button)
                const phoneNumber = message.from;
                let responseText = '';

                if (message.interactive.type === 'button_reply') {
                    responseText = message.interactive.button_reply.title;
                } else if (message.interactive.type === 'list_reply') {
                    responseText = message.interactive.list_reply.title;
                }

                const messageId = message.id;

                logger.info(`Received interactive response from ${phoneNumber}: ${responseText}`);

                await chatbotService.processMessage(phoneNumber, responseText, messageId);
            } else {
                logger.info(`Received unsupported message type: ${message.type}`);
            }
        }

        // Handle message status updates
        if (value.statuses) {
            for (const status of value.statuses) {
                logger.debug(`Message ${status.id} status: ${status.status}`);
            }
        }
    } catch (error) {
        logger.error('Error processing message change:', error);
        throw error;
    }
}

/**
 * Verify webhook signature from Meta
 */
function verifySignature(payload, signature) {
    if (!signature || !config.whatsapp.appSecret) {
        return false;
    }

    const expectedSignature = 'sha256=' + crypto
        .createHmac('sha256', config.whatsapp.appSecret)
        .update(JSON.stringify(payload))
        .digest('hex');

    return crypto.timingSafeEqual(
        Buffer.from(signature),
        Buffer.from(expectedSignature)
    );
}
