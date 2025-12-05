import { createClient } from '@supabase/supabase-js';
import { config } from '../config/index.js';
import { logger } from '../utils/logger.js';

// Initialize Supabase client
const supabase = createClient(
    config.supabase.url,
    config.supabase.serviceKey
);

export class DatabaseService {
    // ==================== USERS ====================

    async getOrCreateUser(phoneNumber, name = null) {
        try {
            // Try to get existing user
            const { data: existingUser, error: fetchError } = await supabase
                .from('users')
                .select('*')
                .eq('phone_number', phoneNumber)
                .single();

            if (existingUser) {
                return existingUser;
            }

            // Create new user
            const { data: newUser, error: createError } = await supabase
                .from('users')
                .insert([
                    {
                        phone_number: phoneNumber,
                        name: name || `Usuario ${phoneNumber.slice(-4)}`,
                        created_at: new Date().toISOString(),
                    },
                ])
                .select()
                .single();

            if (createError) throw createError;

            logger.info(`New user created: ${phoneNumber}`);
            return newUser;
        } catch (error) {
            logger.error('Error in getOrCreateUser:', error);
            throw error;
        }
    }

    async updateUser(userId, updates) {
        try {
            const { data, error } = await supabase
                .from('users')
                .update(updates)
                .eq('id', userId)
                .select()
                .single();

            if (error) throw error;
            return data;
        } catch (error) {
            logger.error('Error updating user:', error);
            throw error;
        }
    }

    async getAllUsers(limit = 100, offset = 0) {
        try {
            const { data, error } = await supabase
                .from('users')
                .select('*')
                .order('created_at', { ascending: false })
                .range(offset, offset + limit - 1);

            if (error) throw error;
            return data;
        } catch (error) {
            logger.error('Error getting users:', error);
            throw error;
        }
    }

    // ==================== CONVERSATIONS ====================

    async getOrCreateConversation(userId) {
        try {
            // Get active conversation
            const { data: existing, error: fetchError } = await supabase
                .from('conversations')
                .select('*')
                .eq('user_id', userId)
                .eq('status', 'active')
                .single();

            if (existing) {
                return existing;
            }

            // Create new conversation
            const { data: newConv, error: createError } = await supabase
                .from('conversations')
                .insert([
                    {
                        user_id: userId,
                        status: 'active',
                        context: {},
                        started_at: new Date().toISOString(),
                    },
                ])
                .select()
                .single();

            if (createError) throw createError;
            return newConv;
        } catch (error) {
            logger.error('Error in getOrCreateConversation:', error);
            throw error;
        }
    }

    async updateConversationContext(conversationId, context) {
        try {
            const { data, error } = await supabase
                .from('conversations')
                .update({ context, updated_at: new Date().toISOString() })
                .eq('id', conversationId)
                .select()
                .single();

            if (error) throw error;
            return data;
        } catch (error) {
            logger.error('Error updating conversation context:', error);
            throw error;
        }
    }

    async closeConversation(conversationId) {
        try {
            const { data, error } = await supabase
                .from('conversations')
                .update({
                    status: 'closed',
                    ended_at: new Date().toISOString(),
                })
                .eq('id', conversationId)
                .select()
                .single();

            if (error) throw error;
            return data;
        } catch (error) {
            logger.error('Error closing conversation:', error);
            throw error;
        }
    }

    async getActiveConversations(limit = 50) {
        try {
            const { data, error } = await supabase
                .from('conversations')
                .select(`
          *,
          users (
            id,
            phone_number,
            name
          )
        `)
                .eq('status', 'active')
                .order('updated_at', { ascending: false })
                .limit(limit);

            if (error) throw error;
            return data;
        } catch (error) {
            logger.error('Error getting active conversations:', error);
            throw error;
        }
    }

    // ==================== MESSAGES ====================

    async saveMessage(conversationId, userId, message, direction, metadata = {}) {
        try {
            const { data, error } = await supabase
                .from('messages')
                .insert([
                    {
                        conversation_id: conversationId,
                        user_id: userId,
                        message_text: message,
                        direction, // 'incoming' or 'outgoing'
                        metadata,
                        created_at: new Date().toISOString(),
                    },
                ])
                .select()
                .single();

            if (error) throw error;
            return data;
        } catch (error) {
            logger.error('Error saving message:', error);
            throw error;
        }
    }

    async getConversationMessages(conversationId, limit = 100) {
        try {
            const { data, error } = await supabase
                .from('messages')
                .select('*')
                .eq('conversation_id', conversationId)
                .order('created_at', { ascending: true })
                .limit(limit);

            if (error) throw error;
            return data;
        } catch (error) {
            logger.error('Error getting messages:', error);
            throw error;
        }
    }

    // ==================== DEBTS ====================

    async getUserDebt(userId) {
        try {
            const { data, error } = await supabase
                .from('debts')
                .select('*')
                .eq('user_id', userId)
                .single();

            if (error && error.code !== 'PGRST116') throw error; // PGRST116 = not found
            return data;
        } catch (error) {
            logger.error('Error getting user debt:', error);
            throw error;
        }
    }

    async createOrUpdateDebt(userId, amount, dueDate, description = '') {
        try {
            const { data, error } = await supabase
                .from('debts')
                .upsert([
                    {
                        user_id: userId,
                        amount,
                        due_date: dueDate,
                        description,
                        updated_at: new Date().toISOString(),
                    },
                ])
                .select()
                .single();

            if (error) throw error;
            return data;
        } catch (error) {
            logger.error('Error creating/updating debt:', error);
            throw error;
        }
    }

    // ==================== BOT CONFIG ====================

    async getBotConfig() {
        try {
            const { data, error } = await supabase
                .from('bot_config')
                .select('*')
                .single();

            if (error) throw error;
            return data;
        } catch (error) {
            logger.error('Error getting bot config:', error);
            throw error;
        }
    }

    async updateBotConfig(updates) {
        try {
            const { data, error } = await supabase
                .from('bot_config')
                .update(updates)
                .eq('id', 1) // Assuming single config row
                .select()
                .single();

            if (error) throw error;
            return data;
        } catch (error) {
            logger.error('Error updating bot config:', error);
            throw error;
        }
    }

    // ==================== QUICK REPLIES ====================

    async getQuickReplies() {
        try {
            const { data, error } = await supabase
                .from('quick_replies')
                .select('*')
                .eq('is_active', true)
                .order('trigger', { ascending: true });

            if (error) throw error;
            return data;
        } catch (error) {
            logger.error('Error getting quick replies:', error);
            throw error;
        }
    }
}

export const db = new DatabaseService();
