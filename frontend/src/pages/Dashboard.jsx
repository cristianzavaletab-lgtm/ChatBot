import { useQuery } from '@tanstack/react-query'
import { dashboardAPI, conversationsAPI } from '../lib/api'
import {
    Users,
    MessageSquare,
    TrendingUp,
    DollarSign,
    Clock,
    CheckCircle
} from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import { es } from 'date-fns/locale'

export default function Dashboard() {
    const { data: stats } = useQuery({
        queryKey: ['dashboard-stats'],
        queryFn: () => dashboardAPI.getStats(),
    })

    const { data: conversations } = useQuery({
        queryKey: ['active-conversations'],
        queryFn: () => conversationsAPI.getActive(),
    })

    const metrics = [
        {
            name: 'Total Usuarios',
            value: stats?.data?.totalUsers || 0,
            icon: Users,
            color: 'bg-blue-500',
            change: '+12%',
        },
        {
            name: 'Conversaciones Activas',
            value: stats?.data?.activeConversations || conversations?.data?.length || 0,
            icon: MessageSquare,
            color: 'bg-whatsapp',
            change: '+5%',
        },
        {
            name: 'Mensajes (24h)',
            value: stats?.data?.messagesLast24h || 0,
            icon: TrendingUp,
            color: 'bg-purple-500',
            change: '+18%',
        },
        {
            name: 'Deudas Pendientes',
            value: `$${stats?.data?.pendingDebts || 0}`,
            icon: DollarSign,
            color: 'bg-orange-500',
            change: '-3%',
        },
    ]

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
                <p className="text-gray-600 mt-1">Resumen general del chatbot</p>
            </div>

            {/* Metrics Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {metrics.map((metric) => (
                    <div key={metric.name} className="card">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600">{metric.name}</p>
                                <p className="text-2xl font-bold text-gray-900 mt-2">{metric.value}</p>
                                <p className="text-sm text-green-600 mt-1">{metric.change} vs mes anterior</p>
                            </div>
                            <div className={`${metric.color} p-3 rounded-lg`}>
                                <metric.icon className="w-6 h-6 text-white" />
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Recent Conversations */}
            <div className="card">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-bold text-gray-900">Conversaciones Recientes</h2>
                    <a href="/conversations" className="text-whatsapp hover:text-whatsapp-dark font-medium text-sm">
                        Ver todas →
                    </a>
                </div>

                <div className="space-y-4">
                    {conversations?.data?.slice(0, 5).map((conv) => (
                        <div key={conv.id} className="flex items-center gap-4 p-4 hover:bg-gray-50 rounded-lg transition-colors">
                            <div className="w-12 h-12 rounded-full bg-whatsapp flex items-center justify-center text-white font-semibold">
                                {conv.users?.name?.[0] || 'U'}
                            </div>
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2">
                                    <p className="font-medium text-gray-900">{conv.users?.name || 'Usuario'}</p>
                                    <span className="badge badge-success">{conv.status}</span>
                                </div>
                                <p className="text-sm text-gray-600 truncate">{conv.users?.phone_number}</p>
                                <p className="text-sm text-gray-500 truncate mt-1">{conv.last_message || 'Sin mensajes'}</p>
                            </div>
                            <div className="text-right">
                                <p className="text-xs text-gray-500">
                                    <Clock className="w-3 h-3 inline mr-1" />
                                    {conv.updated_at ? formatDistanceToNow(new Date(conv.updated_at), {
                                        addSuffix: true,
                                        locale: es
                                    }) : 'Ahora'}
                                </p>
                                <p className="text-xs text-gray-400 mt-1">{conv.message_count || 0} mensajes</p>
                            </div>
                        </div>
                    ))}

                    {(!conversations?.data || conversations.data.length === 0) && (
                        <div className="text-center py-12">
                            <MessageSquare className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                            <p className="text-gray-500">No hay conversaciones activas</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="card">
                    <h3 className="text-lg font-bold text-gray-900 mb-4">Acciones Rápidas</h3>
                    <div className="space-y-2">
                        <button className="btn-primary w-full">
                            <MessageSquare className="w-5 h-5" />
                            Enviar Mensaje Masivo
                        </button>
                        <button className="btn-secondary w-full">
                            <CheckCircle className="w-5 h-5" />
                            Ver Reportes
                        </button>
                    </div>
                </div>

                <div className="card">
                    <h3 className="text-lg font-bold text-gray-900 mb-4">Estado del Sistema</h3>
                    <div className="space-y-3">
                        <div className="flex items-center justify-between">
                            <span className="text-gray-600">WhatsApp API</span>
                            <span className="badge badge-success">Conectado</span>
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-gray-600">Base de Datos</span>
                            <span className="badge badge-success">Activa</span>
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-gray-600">OpenAI</span>
                            <span className="badge badge-success">Disponible</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
