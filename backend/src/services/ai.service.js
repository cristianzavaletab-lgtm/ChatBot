import OpenAI from 'openai';
import { config } from '../config/index.js';
import { logger } from '../utils/logger.js';

export class AIService {
    constructor() {
        if (config.openai.apiKey) {
            this.openai = new OpenAI({
                apiKey: config.openai.apiKey,
            });
            this.enabled = true;
        } else {
            this.enabled = false;
            logger.warn('OpenAI API key not configured. AI features will be disabled.');
        }
    }

    /**
     * Classify user intent using OpenAI
     */
    async classifyIntent(message, conversationHistory = []) {
        if (!this.enabled) {
            return this.fallbackIntentClassification(message);
        }

        try {
            const systemPrompt = `Eres un asistente que clasifica las intenciones de los usuarios en un chatbot de WhatsApp.

Las intenciones posibles son:
- consultar_deuda: El usuario quiere saber cuánto debe
- solicitar_recibo: El usuario quiere su último recibo o comprobante
- soporte_tecnico: El usuario tiene un problema técnico o reclamo
- informacion_general: El usuario pregunta sobre horarios, servicios, etc.
- hablar_agente: El usuario quiere hablar con una persona
- saludo: El usuario saluda
- despedida: El usuario se despide
- agradecimiento: El usuario agradece
- otro: Ninguna de las anteriores

Responde SOLO con el nombre de la intención, nada más.`;

            const response = await this.openai.chat.completions.create({
                model: config.openai.model,
                messages: [
                    { role: 'system', content: systemPrompt },
                    ...conversationHistory.slice(-5), // Last 5 messages for context
                    { role: 'user', content: message },
                ],
                temperature: 0.3,
                max_tokens: 50,
            });

            const intent = response.choices[0].message.content.trim().toLowerCase();
            logger.info(`Intent classified: ${intent} for message: "${message}"`);
            return intent;
        } catch (error) {
            logger.error('Error classifying intent with OpenAI:', error);
            return this.fallbackIntentClassification(message);
        }
    }

    /**
     * Fallback intent classification using keywords
     */
    fallbackIntentClassification(message) {
        const lowerMessage = message.toLowerCase();

        // Saludo
        if (/\b(hola|buenos días|buenas tardes|buenas noches|hey|hi)\b/.test(lowerMessage)) {
            return 'saludo';
        }

        // Despedida
        if (/\b(adiós|adios|chao|hasta luego|nos vemos|bye)\b/.test(lowerMessage)) {
            return 'despedida';
        }

        // Agradecimiento
        if (/\b(gracias|muchas gracias|te agradezco|agradecido)\b/.test(lowerMessage)) {
            return 'agradecimiento';
        }

        // Consultar deuda
        if (/\b(deuda|debo|cuanto debo|saldo|balance|pagar|pago|factura)\b/.test(lowerMessage)) {
            return 'consultar_deuda';
        }

        // Solicitar recibo
        if (/\b(recibo|comprobante|estado de cuenta|último pago)\b/.test(lowerMessage)) {
            return 'solicitar_recibo';
        }

        // Soporte técnico
        if (/\b(problema|error|no funciona|reclamo|queja|falla|ayuda)\b/.test(lowerMessage)) {
            return 'soporte_tecnico';
        }

        // Hablar con agente
        if (/\b(agente|persona|humano|operador|hablar con alguien)\b/.test(lowerMessage)) {
            return 'hablar_agente';
        }

        // Información general
        if (/\b(horario|información|info|servicio|ubicación|dirección)\b/.test(lowerMessage)) {
            return 'informacion_general';
        }

        return 'otro';
    }

    /**
     * Generate a contextual response using OpenAI
     */
    async generateResponse(message, context = {}, conversationHistory = []) {
        if (!this.enabled) {
            return null; // Fall back to predefined responses
        }

        try {
            const systemPrompt = `Eres un asistente virtual profesional de atención al cliente por WhatsApp.

Características:
- Amable y profesional
- Respuestas concisas (máximo 3 líneas)
- Usa emojis apropiados
- Ayuda con consultas de deudas, recibos, soporte técnico e información general

Contexto del usuario:
${JSON.stringify(context, null, 2)}

Si no puedes ayudar con algo específico, ofrece transferir a un agente humano.`;

            const response = await this.openai.chat.completions.create({
                model: config.openai.model,
                messages: [
                    { role: 'system', content: systemPrompt },
                    ...conversationHistory.slice(-10),
                    { role: 'user', content: message },
                ],
                temperature: 0.7,
                max_tokens: 150,
            });

            return response.choices[0].message.content.trim();
        } catch (error) {
            logger.error('Error generating response with OpenAI:', error);
            return null;
        }
    }

    /**
     * Extract entities from message (amounts, dates, etc.)
     */
    async extractEntities(message) {
        if (!this.enabled) {
            return {};
        }

        try {
            const systemPrompt = `Extrae entidades del siguiente mensaje. Responde en formato JSON con estas claves:
- amount: monto de dinero mencionado (número)
- date: fecha mencionada (formato ISO)
- phone: número de teléfono
- email: correo electrónico

Si no encuentras alguna entidad, omítela del JSON.`;

            const response = await this.openai.chat.completions.create({
                model: config.openai.model,
                messages: [
                    { role: 'system', content: systemPrompt },
                    { role: 'user', content: message },
                ],
                temperature: 0.1,
                max_tokens: 100,
            });

            const content = response.choices[0].message.content.trim();
            return JSON.parse(content);
        } catch (error) {
            logger.error('Error extracting entities:', error);
            return {};
        }
    }
}

export const aiService = new AIService();
