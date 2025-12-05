import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Conversations
export const conversationsAPI = {
    getActive: () => api.get('/conversations'),
    getMessages: (conversationId) => api.get(`/conversations/${conversationId}/messages`),
    close: (conversationId) => api.post(`/conversations/${conversationId}/close`),
    sendMessage: (phoneNumber, message) => api.post('/messages/send', { phoneNumber, message }),
};

// Users
export const usersAPI = {
    getAll: (params) => api.get('/users', { params }),
};

// Configuration
export const configAPI = {
    get: () => api.get('/config'),
    update: (data) => api.put('/config', data),
    getQuickReplies: () => api.get('/quick-replies'),
};

// Dashboard
export const dashboardAPI = {
    getStats: () => api.get('/dashboard/stats'),
};

export default api;
