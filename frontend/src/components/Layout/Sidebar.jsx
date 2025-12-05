import { NavLink } from 'react-router-dom'
import {
    LayoutDashboard,
    MessageSquare,
    Users,
    Settings,
    MessageCircle
} from 'lucide-react'

const navigation = [
    { name: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
    { name: 'Conversaciones', to: '/conversations', icon: MessageSquare },
    { name: 'Clientes', to: '/clients', icon: Users },
    { name: 'Configuración', to: '/configuration', icon: Settings },
]

export default function Sidebar() {
    return (
        <div className="w-64 bg-white border-r border-gray-200 flex flex-col">
            {/* Logo */}
            <div className="h-16 flex items-center px-6 border-b border-gray-200">
                <MessageCircle className="w-8 h-8 text-whatsapp" />
                <span className="ml-3 text-xl font-bold text-gray-900">ChatBot</span>
            </div>

            {/* Navigation */}
            <nav className="flex-1 px-4 py-6 space-y-1">
                {navigation.map((item) => (
                    <NavLink
                        key={item.name}
                        to={item.to}
                        className={({ isActive }) =>
                            `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors duration-200 ${isActive
                                ? 'bg-whatsapp text-white'
                                : 'text-gray-700 hover:bg-gray-100'
                            }`
                        }
                    >
                        <item.icon className="w-5 h-5" />
                        <span className="font-medium">{item.name}</span>
                    </NavLink>
                ))}
            </nav>

            {/* Footer */}
            <div className="p-4 border-t border-gray-200">
                <div className="flex items-center gap-3 px-4 py-2">
                    <div className="w-8 h-8 rounded-full bg-whatsapp flex items-center justify-center text-white font-semibold">
                        A
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">Admin</p>
                        <p className="text-xs text-gray-500 truncate">admin@chatbot.com</p>
                    </div>
                </div>
            </div>
        </div>
    )
}
