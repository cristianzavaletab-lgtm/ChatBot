import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/Layout/Layout'
import Dashboard from './pages/Dashboard'
import Conversations from './pages/Conversations'
import Clients from './pages/Clients'
import Configuration from './pages/Configuration'

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Layout />}>
                    <Route index element={<Navigate to="/dashboard" replace />} />
                    <Route path="dashboard" element={<Dashboard />} />
                    <Route path="conversations" element={<Conversations />} />
                    <Route path="clients" element={<Clients />} />
                    <Route path="configuration" element={<Configuration />} />
                </Route>
            </Routes>
        </BrowserRouter>
    )
}

export default App
