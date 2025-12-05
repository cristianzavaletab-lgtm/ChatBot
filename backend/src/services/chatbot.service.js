import { db } from './database.service.js';
import { whatsappService } from './whatsapp.service.js';
import { aiService } from './ai.service.js';
import { logger } from '../utils/logger.js';

export class ChatbotService {
    /**
     * Process incoming message from WhatsApp
     */
    async processMessage(phoneNumber, message, messageId) {
        try {
            logger.info(`Processing message from ${phoneNumber}: ${message}`);

            // Mark message as read
            await whatsappService.markAsRead(messageId);

            // Get or create user
            const user = await db.getOrCreateUser(phoneNumber);

            // Get or create conversation
            const conversation = await db.getOrCreateConversation(user.id);

            // Save incoming message
            await db.saveMessage(conversation.id, user.id, message, 'incoming');

            // Get conversation history for context
            const history = await db.getConversationMessages(conversation.id);

            // Classify intent
            const intent = await aiService.classifyIntent(message, this.formatHistoryForAI(history));

            // Update conversation context
            const context = conversation.context || {};
            context.lastIntent = intent;
            context.lastMessage = message;
            context.messageCount = (context.messageCount || 0) + 1;
            await db.updateConversationContext(conversation.id, context);

            // Handle intent
            const response = await this.handleIntent(intent, message, user, conversation, context);

            // Send response
            if (response) {
                await whatsappService.sendTextMessage(phoneNumber, response);

                // Save outgoing message
                await db.saveMessage(conversation.id, user.id, response, 'outgoing');
            }

            // Update user last interaction
            await db.updateUser(user.id, { last_interaction: new Date().toISOString() });

            return { success: true, intent, response };
        } catch (error) {
            logger.error('Error processing message:', error);

            // Send error message to user
            try {
                await whatsappService.sendTextMessage(
                    phoneNumber,
                    'Lo siento, ha ocurrido un error. Por favor intenta de nuevo en unos momentos.'
                );
            } catch (sendError) {
                logger.error('Error sending error message:', sendError);
            }

            throw error;
        }
    }

    /**
     * Handle different intents
     */
    async handleIntent(intent, message, user, conversation, context) {
        switch (intent) {
            case 'saludo':
                return this.handleGreeting(user, context);

            case 'despedida':
                return this.handleGoodbye(user);

            case 'agradecimiento':
                return '¡De nada! 😊 Estoy aquí para ayudarte. Si necesitas algo más, no dudes en escribirme.';

            case 'consultar_deuda':
                return this.handleDebtInquiry(user);

            case 'solicitar_recibo':
                return this.handleReceiptRequest(user);

            case 'soporte_tecnico':
                return this.handleTechnicalSupport(user, message);

            case 'informacion_general':
                return this.handleGeneralInfo(message);

            case 'hablar_agente':
                return this.handleAgentRequest(user, conversation);

            default:
                return this.handleUnknownIntent(message, user, context);
        }
    }

    /**
     * Handle greeting
     */
    async handleGreeting(user, context) {
        const isFirstTime = (context.messageCount || 0) <= 1;

        if (isFirstTime) {
            const userName = user.name || '';
            return await whatsappService.sendWelcomeMessage(user.phone_number, userName);
        } else {
            return `¡Hola de nuevo! 👋\n\n¿En qué puedo ayudarte?\n\nEscribe *menu* para ver las opciones.`;
        }
    }

    /**
     * Handle goodbye
     */
    async handleGoodbye(user) {
        return '¡Hasta pronto! 👋 Que tengas un excelente día. Si necesitas ayuda, aquí estaré.';
    }

    /**
     * Handle debt inquiry
     */
    async handleDebtInquiry(user) {
        try {
            const debt = await db.getUserDebt(user.id);

            if (!debt || debt.amount === 0) {
                return '✅ ¡Excelente! No tienes deudas pendientes.\n\nSi tienes alguna otra consulta, estoy aquí para ayudarte.';
            }

            const amount = parseFloat(debt.amount).toFixed(2);
            const dueDate = debt.due_date ? new Date(debt.due_date).toLocaleDateString('es-ES') : 'No especificada';
            const isOverdue = debt.due_date && new Date(debt.due_date) < new Date();

            let message = `💰 *Información de tu deuda*\n\n`;
            message += `Monto: $${amount}\n`;
            message += `Fecha de vencimiento: ${dueDate}\n`;

            if (isOverdue) {
                message += `\n⚠️ Tu pago está vencido. Te recomendamos ponerte al día lo antes posible.`;
            }

            message += `\n\n¿Necesitas ayuda con el pago? Escribe *pagar* o *recibo* para más opciones.`;

            return message;
        } catch (error) {
            logger.error('Error getting debt info:', error);
            return 'Lo siento, no pude obtener la información de tu deuda en este momento. Por favor intenta más tarde.';
        }
    }

    /**
     * Handle receipt request
     */
    async handleReceiptRequest(user) {
        // TODO: Implement PDF generation and sending
        return `📄 *Solicitud de recibo*\n\nEstoy preparando tu último recibo. Te lo enviaré en unos momentos.\n\n_Nota: Esta función estará disponible próximamente._`;
    }

    /**
     * Handle technical support
     */
    async handleTechnicalSupport(user, message) {
        // Save the complaint/issue
        const context = {
            type: 'soporte_tecnico',
            message: message,
            timestamp: new Date().toISOString(),
        };

        return `🔧 *Soporte Técnico*\n\nHe registrado tu solicitud:\n"${message}"\n\nUn agente revisará tu caso y te contactará pronto.\n\n¿Necesitas hablar con alguien ahora? Escribe *agente*.`;
    }

    /**
     * Handle general information
     */
    async handleGeneralInfo(message) {
        const botConfig = await db.getBotConfig();

        return `ℹ️ *Información General*\n\n📞 Horario de atención:\nLunes a Viernes: 8:00 AM - 6:00 PM\n\n¿Tienes alguna pregunta específica? Escribe *menu* para ver todas las opciones.`;
    }

    /**
     * Handle agent request
     */
    async handleAgentRequest(user, conversation) {
        // Update conversation status
        await db.updateConversationContext(conversation.id, {
            ...conversation.context,
            needsHumanAgent: true,
            transferredAt: new Date().toISOString(),
        });

        return `👤 *Transferencia a agente*\n\nPerfecto, te estoy conectando con un agente humano.\n\nPor favor espera un momento, alguien te atenderá pronto.`;
    }

    /**
     * Handle unknown intent
     */
    async handleUnknownIntent(message, user, context) {
        // Try to generate response with AI
        const aiResponse = await aiService.generateResponse(message, context);

        if (aiResponse) {
            return aiResponse;
        }

        // Fallback response
        return `No estoy seguro de cómo ayudarte con eso. 🤔\n\nEscribe *menu* para ver las opciones disponibles, o *agente* para hablar con una persona.`;
    }

    /**
     * Format conversation history for AI
     */
    formatHistoryForAI(messages) {
        return messages.slice(-10).map(msg => ({
            role: msg.direction === 'incoming' ? 'user' : 'assistant',
            content: msg.message_text,
        }));
    }

    /**
     * Send main menu
     */
    async sendMenu(phoneNumber) {
        return whatsappService.sendMainMenu(phoneNumber);
    }
}

export const chatbotService = new ChatbotService();
