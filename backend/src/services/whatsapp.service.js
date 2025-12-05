import axios from 'axios';
import { config } from '../config/index.js';
import { logger } from '../utils/logger.js';
import { WhatsAppAPIError } from '../utils/errors.js';

export class WhatsAppService {
    constructor() {
        this.apiUrl = `${config.whatsapp.apiUrl}/${config.whatsapp.phoneNumberId}/messages`;
        this.accessToken = config.whatsapp.accessToken;
    }

    /**
     * Send a text message
     */
    async sendTextMessage(to, message) {
        try {
            const response = await axios.post(
                this.apiUrl,
                {
                    messaging_product: 'whatsapp',
                    recipient_type: 'individual',
                    to: to,
                    type: 'text',
                    text: {
                        preview_url: false,
                        body: message,
                    },
                },
                {
                    headers: {
                        'Authorization': `Bearer ${this.accessToken}`,
                        'Content-Type': 'application/json',
                    },
                }
            );

            logger.info(`Message sent to ${to}: ${message.substring(0, 50)}...`);
            return response.data;
        } catch (error) {
            logger.error('Error sending text message:', error.response?.data || error.message);
            throw new WhatsAppAPIError('Failed to send text message', error);
        }
    }

    /**
     * Send a message with buttons (up to 3 buttons)
     */
    async sendButtonMessage(to, bodyText, buttons) {
        try {
            const response = await axios.post(
                this.apiUrl,
                {
                    messaging_product: 'whatsapp',
                    recipient_type: 'individual',
                    to: to,
                    type: 'interactive',
                    interactive: {
                        type: 'button',
                        body: {
                            text: bodyText,
                        },
                        action: {
                            buttons: buttons.map((btn, index) => ({
                                type: 'reply',
                                reply: {
                                    id: btn.id || `btn_${index}`,
                                    title: btn.title.substring(0, 20), // Max 20 chars
                                },
                            })),
                        },
                    },
                },
                {
                    headers: {
                        'Authorization': `Bearer ${this.accessToken}`,
                        'Content-Type': 'application/json',
                    },
                }
            );

            logger.info(`Button message sent to ${to}`);
            return response.data;
        } catch (error) {
            logger.error('Error sending button message:', error.response?.data || error.message);
            throw new WhatsAppAPIError('Failed to send button message', error);
        }
    }

    /**
     * Send a list message (interactive list)
     */
    async sendListMessage(to, bodyText, buttonText, sections) {
        try {
            const response = await axios.post(
                this.apiUrl,
                {
                    messaging_product: 'whatsapp',
                    recipient_type: 'individual',
                    to: to,
                    type: 'interactive',
                    interactive: {
                        type: 'list',
                        body: {
                            text: bodyText,
                        },
                        action: {
                            button: buttonText,
                            sections: sections,
                        },
                    },
                },
                {
                    headers: {
                        'Authorization': `Bearer ${this.accessToken}`,
                        'Content-Type': 'application/json',
                    },
                }
            );

            logger.info(`List message sent to ${to}`);
            return response.data;
        } catch (error) {
            logger.error('Error sending list message:', error.response?.data || error.message);
            throw new WhatsAppAPIError('Failed to send list message', error);
        }
    }

    /**
     * Send a document (PDF, etc.)
     */
    async sendDocument(to, documentUrl, caption = '', filename = 'document.pdf') {
        try {
            const response = await axios.post(
                this.apiUrl,
                {
                    messaging_product: 'whatsapp',
                    recipient_type: 'individual',
                    to: to,
                    type: 'document',
                    document: {
                        link: documentUrl,
                        caption: caption,
                        filename: filename,
                    },
                },
                {
                    headers: {
                        'Authorization': `Bearer ${this.accessToken}`,
                        'Content-Type': 'application/json',
                    },
                }
            );

            logger.info(`Document sent to ${to}: ${filename}`);
            return response.data;
        } catch (error) {
            logger.error('Error sending document:', error.response?.data || error.message);
            throw new WhatsAppAPIError('Failed to send document', error);
        }
    }

    /**
     * Send an image
     */
    async sendImage(to, imageUrl, caption = '') {
        try {
            const response = await axios.post(
                this.apiUrl,
                {
                    messaging_product: 'whatsapp',
                    recipient_type: 'individual',
                    to: to,
                    type: 'image',
                    image: {
                        link: imageUrl,
                        caption: caption,
                    },
                },
                {
                    headers: {
                        'Authorization': `Bearer ${this.accessToken}`,
                        'Content-Type': 'application/json',
                    },
                }
            );

            logger.info(`Image sent to ${to}`);
            return response.data;
        } catch (error) {
            logger.error('Error sending image:', error.response?.data || error.message);
            throw new WhatsAppAPIError('Failed to send image', error);
        }
    }

    /**
     * Mark message as read
     */
    async markAsRead(messageId) {
        try {
            const response = await axios.post(
                this.apiUrl,
                {
                    messaging_product: 'whatsapp',
                    status: 'read',
                    message_id: messageId,
                },
                {
                    headers: {
                        'Authorization': `Bearer ${this.accessToken}`,
                        'Content-Type': 'application/json',
                    },
                }
            );

            return response.data;
        } catch (error) {
            logger.error('Error marking message as read:', error.response?.data || error.message);
            // Don't throw error, this is not critical
        }
    }

    /**
     * Send main menu
     */
    async sendMainMenu(to) {
        const menuText = `📋 *Menú Principal*

¿En qué puedo ayudarte hoy?

1️⃣ Consultar deuda
2️⃣ Último recibo
3️⃣ Soporte técnico
4️⃣ Información general
5️⃣ Hablar con un agente

Escribe el número de la opción que deseas.`;

        return this.sendTextMessage(to, menuText);
    }

    /**
     * Send welcome message
     */
    async sendWelcomeMessage(to, userName = '') {
        const greeting = userName ? `Hola ${userName} 👋` : 'Hola 👋';
        const message = `${greeting}, soy el asistente virtual.

¿En qué puedo ayudarte hoy?

Escribe *menu* para ver las opciones disponibles.`;

        return this.sendTextMessage(to, message);
    }
}

export const whatsappService = new WhatsAppService();
