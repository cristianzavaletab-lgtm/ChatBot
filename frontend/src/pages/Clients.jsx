import { useQuery } from '@tanstack/react-query'
import { usersAPI } from '../lib/api'
import { Users as UsersIcon, Phone, Mail, Calendar, DollarSign } from 'lucide-react'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'

export default function Clients() {
    const { data: users, isLoading } = useQuery({
        queryKey: ['users'],
        queryFn: () => usersAPI.getAll(),
    })

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-gray-900">Clientes</h1>
                <p className="text-gray-600 mt-1">Gestiona la información de tus clientes</p>
            </div>

            <div className="card">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-bold text-gray-900">Lista de Clientes</h2>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                        <UsersIcon className="w-4 h-4" />
                        <span>{users?.data?.length || 0} clientes</span>
                    </div>
                </div>

                {isLoading ? (
                    <div className="text-center py-12 text-gray-500">Cargando...</div>
                ) : users?.data?.length === 0 ? (
                    <div className="text-center py-12">
                        <UsersIcon className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                        <p className="text-gray-500">No hay clientes registrados</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-gray-200">
                                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Cliente</th>
                                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Contacto</th>
                                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Registro</th>
                                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Última Interacción</th>
                                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Estado</th>
                                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Acciones</th>
                                </tr>
                            </thead>
                            <tbody>
                                {users?.data?.map((user) => (
                                    <tr key={user.id} className="border-b border-gray-100 hover:bg-gray-50">
                                        <td className="py-4 px-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full bg-whatsapp flex items-center justify-center text-white font-semibold">
                                                    {user.name?.[0] || 'U'}
                                                </div>
                                                <div>
                                                    <p className="font-medium text-gray-900">{user.name || 'Sin nombre'}</p>
                                                    <p className="text-sm text-gray-500">ID: {user.id.slice(0, 8)}...</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="py-4 px-4">
                                            <div className="space-y-1">
                                                <div className="flex items-center gap-2 text-sm text-gray-700">
                                                    <Phone className="w-4 h-4 text-gray-400" />
                                                    {user.phone_number}
                                                </div>
                                                {user.email && (
                                                    <div className="flex items-center gap-2 text-sm text-gray-700">
                                                        <Mail className="w-4 h-4 text-gray-400" />
                                                        {user.email}
                                                    </div>
                                                )}
                                            </div>
                                        </td>
                                        <td className="py-4 px-4">
                                            <div className="flex items-center gap-2 text-sm text-gray-600">
                                                <Calendar className="w-4 h-4 text-gray-400" />
                                                {user.created_at && format(new Date(user.created_at), 'dd MMM yyyy', { locale: es })}
                                            </div>
                                        </td>
                                        <td className="py-4 px-4">
                                            <p className="text-sm text-gray-600">
                                                {user.last_interaction
                                                    ? format(new Date(user.last_interaction), 'dd MMM yyyy HH:mm', { locale: es })
                                                    : 'Nunca'}
                                            </p>
                                        </td>
                                        <td className="py-4 px-4">
                                            <span className="badge badge-success">Activo</span>
                                        </td>
                                        <td className="py-4 px-4">
                                            <button className="text-whatsapp hover:text-whatsapp-dark font-medium text-sm">
                                                Ver detalles
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    )
}
