import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { conversationsAPI } from '../lib/api'
import { Send, Phone, X, Clock } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import { es } from 'date-fns/locale'
import toast from 'react-hot-toast'

export default function Conversations() {
    const [selectedConversation, setSelectedConversation] = useState(null)
    const [messageText, setMessageText] = useState('')
    const queryClient = useQueryClient()

    const { data: conversations, isLoading } = useQuery({
        queryKey: ['active-conversations'],
        queryFn: () => conversationsAPI.getActive(),
        refetchInterval: 5000, // Refresh every 5 seconds
    })

    const { data: messages } = useQuery({
        queryKey: ['conversation-messages', selectedConversation?.id],
        queryFn: () => conversationsAPI.getMessages(selectedConversation.id),
        enabled: !!selectedConversation,
        refetchInterval: 3000, // Refresh every 3 seconds
    })

    const sendMessageMutation = useMutation({
        mutationFn: ({ phoneNumber, message }) =>
            conversationsAPI.sendMessage(phoneNumber, message),
        onSuccess: () => {
            setMessageText('')
            queryClient.invalidateQueries(['conversation-messages'])
            toast.success('Mensaje enviado')
        },
        onError: () => {
            toast.error('Error al enviar mensaje')
        },
    })

    const closeConversationMutation = useMutation({
        mutationFn: (conversationId) => conversationsAPI.close(conversationId),
        onSuccess: () => {
            setSelectedConversation(null)
            queryClient.invalidateQueries(['active-conversations'])
            toast.success('Conversación cerrada')
        },
    })

    const handleSendMessage = (e) => {
        e.preventDefault()
        if (!messageText.trim() || !selectedConversation) return

        sendMessageMutation.mutate({
            phoneNumber: selectedConversation.users.phone_number,
            message: messageText,
        })
    }

    return (
        <div className="h-[calc(100vh-8rem)]">
            <div className="mb-6">
                <h1 className="text-3xl font-bold text-gray-900">Conversaciones</h1>
                <p className="text-gray-600 mt-1">Gestiona las conversaciones activas</p>
            </div>

            <div className="card h-[calc(100%-5rem)] flex overflow-hidden p-0">
                {/* Conversations List */}
                <div className="w-80 border-r border-gray-200 flex flex-col">
                    <div className="p-4 border-b border-gray-200">
                        <h2 className="font-semibold text-gray-900">Conversaciones Activas</h2>
                        <p className="text-sm text-gray-500 mt-1">
                            {conversations?.data?.length || 0} conversaciones
                        </p>
                    </div>

                    <div className="flex-1 overflow-y-auto">
                        {isLoading ? (
                            <div className="p-4 text-center text-gray-500">Cargando...</div>
                        ) : conversations?.data?.length === 0 ? (
                            <div className="p-4 text-center text-gray-500">
                                No hay conversaciones activas
                            </div>
                        ) : (
                            conversations?.data?.map((conv) => (
                                <button
                                    key={conv.id}
                                    onClick={() => setSelectedConversation(conv)}
                                    className={`w-full p-4 border-b border-gray-100 hover:bg-gray-50 transition-colors text-left ${selectedConversation?.id === conv.id ? 'bg-whatsapp-light' : ''
                                        }`}
                                >
                                    <div className="flex items-start gap-3">
                                        <div className="w-10 h-10 rounded-full bg-whatsapp flex items-center justify-center text-white font-semibold flex-shrink-0">
                                            {conv.users?.name?.[0] || 'U'}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center justify-between">
                                                <p className="font-medium text-gray-900 truncate">
                                                    {conv.users?.name || 'Usuario'}
                                                </p>
                                                <span className="text-xs text-gray-500">
                                                    {conv.updated_at && formatDistanceToNow(new Date(conv.updated_at), {
                                                        addSuffix: true,
                                                        locale: es,
                                                    })}
                                                </span>
                                            </div>
                                            <p className="text-sm text-gray-600 truncate">
                                                {conv.users?.phone_number}
                                            </p>
                                            <p className="text-sm text-gray-500 truncate mt-1">
                                                {conv.last_message || 'Sin mensajes'}
                                            </p>
                                        </div>
                                    </div>
                                </button>
                            ))
                        )}
                    </div>
                </div>

                {/* Chat Area */}
                {selectedConversation ? (
                    <div className="flex-1 flex flex-col">
                        {/* Chat Header */}
                        <div className="p-4 border-b border-gray-200 flex items-center justify-between bg-white">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-whatsapp flex items-center justify-center text-white font-semibold">
                                    {selectedConversation.users?.name?.[0] || 'U'}
                                </div>
                                <div>
                                    <p className="font-semibold text-gray-900">
                                        {selectedConversation.users?.name || 'Usuario'}
                                    </p>
                                    <p className="text-sm text-gray-600">
                                        {selectedConversation.users?.phone_number}
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <button className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg">
                                    <Phone className="w-5 h-5" />
                                </button>
                                <button
                                    onClick={() => closeConversationMutation.mutate(selectedConversation.id)}
                                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                                >
                                    <X className="w-5 h-5" />
                                </button>
                            </div>
                        </div>

                        {/* Messages */}
                        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
                            {messages?.data?.map((msg) => (
                                <div
                                    key={msg.id}
                                    className={`flex ${msg.direction === 'outgoing' ? 'justify-end' : 'justify-start'}`}
                                >
                                    <div className={msg.direction === 'incoming' ? 'message-incoming' : 'message-outgoing'}>
                                        <p className="text-gray-900">{msg.message_text}</p>
                                        <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                                            <Clock className="w-3 h-3" />
                                            {new Date(msg.created_at).toLocaleTimeString('es-ES', {
                                                hour: '2-digit',
                                                minute: '2-digit',
                                            })}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Message Input */}
                        <form onSubmit={handleSendMessage} className="p-4 border-t border-gray-200 bg-white">
                            <div className="flex items-center gap-2">
                                <input
                                    type="text"
                                    value={messageText}
                                    onChange={(e) => setMessageText(e.target.value)}
                                    placeholder="Escribe un mensaje..."
                                    className="input flex-1"
                                />
                                <button
                                    type="submit"
                                    disabled={!messageText.trim() || sendMessageMutation.isPending}
                                    className="btn-primary"
                                >
                                    <Send className="w-5 h-5" />
                                </button>
                            </div>
                        </form>
                    </div>
                ) : (
                    <div className="flex-1 flex items-center justify-center bg-gray-50">
                        <div className="text-center">
                            <div className="w-20 h-20 rounded-full bg-gray-200 flex items-center justify-center mx-auto mb-4">
                                <Phone className="w-10 h-10 text-gray-400" />
                            </div>
                            <p className="text-gray-600 font-medium">Selecciona una conversación</p>
                            <p className="text-sm text-gray-500 mt-1">
                                Elige una conversación de la lista para ver los mensajes
                            </p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}
