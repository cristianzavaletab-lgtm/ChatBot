import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tantml:parameter>
import { configAPI } from '../lib/api'
import { Save, MessageCircle, Clock, Zap } from 'lucide-react'
import toast from 'react-hot-toast'

export default function Configuration() {
    const queryClient = useQueryClient()
    const [config, setConfig] = useState({
        welcome_message: '',
        business_hours: { start: '08:00', end: '18:00', days: [1, 2, 3, 4, 5] },
        auto_reply_enabled: true,
        ai_enabled: true,
    })

    const { data: botConfig, isLoading } = useQuery({
        queryKey: ['bot-config'],
        queryFn: () => configAPI.get(),
        onSuccess: (data) => {
            if (data?.data) {
                setConfig(data.data)
            }
        },
    })

    const updateConfigMutation = useMutation({
        mutationFn: (data) => configAPI.update(data),
        onSuccess: () => {
            queryClient.invalidateQueries(['bot-config'])
            toast.success('Configuración guardada')
        },
        onError: () => {
            toast.error('Error al guardar configuración')
        },
    })

    const handleSave = () => {
        updateConfigMutation.mutate(config)
    }

    const daysOfWeek = [
        { value: 1, label: 'Lunes' },
        { value: 2, label: 'Martes' },
        { value: 3, label: 'Miércoles' },
        { value: 4, label: 'Jueves' },
        { value: 5, label: 'Viernes' },
        { value: 6, label: 'Sábado' },
        { value: 0, label: 'Domingo' },
    ]

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Configuración</h1>
                    <p className="text-gray-600 mt-1">Personaliza el comportamiento del chatbot</p>
                </div>
                <button
                    onClick={handleSave}
                    disabled={updateConfigMutation.isPending}
                    className="btn-primary"
                >
                    <Save className="w-5 h-5" />
                    Guardar Cambios
                </button>
            </div>

            {/* Welcome Message */}
            <div className="card">
                <div className="flex items-center gap-3 mb-4">
                    <MessageCircle className="w-6 h-6 text-whatsapp" />
                    <h2 className="text-xl font-bold text-gray-900">Mensaje de Bienvenida</h2>
                </div>
                <p className="text-sm text-gray-600 mb-4">
                    Este mensaje se enviará automáticamente cuando un usuario inicie una conversación
                </p>
                <textarea
                    value={config.welcome_message}
                    onChange={(e) => setConfig({ ...config, welcome_message: e.target.value })}
                    rows={4}
                    className="input resize-none"
                    placeholder="Hola 👋, soy el asistente virtual..."
                />
            </div>

            {/* Business Hours */}
            <div className="card">
                <div className="flex items-center gap-3 mb-4">
                    <Clock className="w-6 h-6 text-whatsapp" />
                    <h2 className="text-xl font-bold text-gray-900">Horario de Atención</h2>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Hora de Inicio
                        </label>
                        <input
                            type="time"
                            value={config.business_hours?.start || '08:00'}
                            onChange={(e) =>
                                setConfig({
                                    ...config,
                                    business_hours: { ...config.business_hours, start: e.target.value },
                                })
                            }
                            className="input"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Hora de Fin
                        </label>
                        <input
                            type="time"
                            value={config.business_hours?.end || '18:00'}
                            onChange={(e) =>
                                setConfig({
                                    ...config,
                                    business_hours: { ...config.business_hours, end: e.target.value },
                                })
                            }
                            className="input"
                        />
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Días de Atención
                    </label>
                    <div className="flex flex-wrap gap-2">
                        {daysOfWeek.map((day) => (
                            <button
                                key={day.value}
                                onClick={() => {
                                    const days = config.business_hours?.days || []
                                    const newDays = days.includes(day.value)
                                        ? days.filter((d) => d !== day.value)
                                        : [...days, day.value]
                                    setConfig({
                                        ...config,
                                        business_hours: { ...config.business_hours, days: newDays },
                                    })
                                }}
                                className={`px-4 py-2 rounded-lg font-medium transition-colors ${config.business_hours?.days?.includes(day.value)
                                        ? 'bg-whatsapp text-white'
                                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                    }`}
                            >
                                {day.label}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Features */}
            <div className="card">
                <div className="flex items-center gap-3 mb-4">
                    <Zap className="w-6 h-6 text-whatsapp" />
                    <h2 className="text-xl font-bold text-gray-900">Funcionalidades</h2>
                </div>

                <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                        <div>
                            <p className="font-medium text-gray-900">Respuestas Automáticas</p>
                            <p className="text-sm text-gray-600">
                                El bot responderá automáticamente a los mensajes
                            </p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                            <input
                                type="checkbox"
                                checked={config.auto_reply_enabled}
                                onChange={(e) =>
                                    setConfig({ ...config, auto_reply_enabled: e.target.checked })
                                }
                                className="sr-only peer"
                            />
                            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-whatsapp/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-whatsapp"></div>
                        </label>
                    </div>

                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                        <div>
                            <p className="font-medium text-gray-900">Inteligencia Artificial</p>
                            <p className="text-sm text-gray-600">
                                Usar OpenAI para comprender mejor los mensajes
                            </p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                            <input
                                type="checkbox"
                                checked={config.ai_enabled}
                                onChange={(e) => setConfig({ ...config, ai_enabled: e.target.checked })}
                                className="sr-only peer"
                            />
                            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-whatsapp/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-whatsapp"></div>
                        </label>
                    </div>
                </div>
            </div>
        </div>
    )
}
