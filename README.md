# Chatbot Profesional para WhatsApp Business API

Sistema completo de chatbot para WhatsApp Business utilizando Meta Cloud API, con backend en Node.js, panel administrativo en React, y base de datos PostgreSQL/Supabase.

## 🚀 Características

- ✅ Integración completa con WhatsApp Business API (Meta Cloud)
- ✅ Motor de chatbot inteligente con OpenAI
- ✅ Panel administrativo web moderno
- ✅ Gestión de conversaciones en tiempo real
- ✅ Consulta automática de deudas
- ✅ Sistema de derivación a agente humano
- ✅ Respuestas rápidas personalizables
- ✅ Notificaciones programadas
- ✅ Base de datos PostgreSQL/Supabase

## 📋 Requisitos Previos

Antes de comenzar, asegúrate de tener:

1. **Node.js** (v18 o superior)
2. **Cuenta de Meta Business** y aplicación configurada
3. **Número de WhatsApp Business API**
4. **Cuenta de Supabase** (gratuita disponible)
5. **API Key de OpenAI** (opcional pero recomendado)

## 🛠️ Instalación

### 1. Clonar el repositorio

```bash
git clone <repository-url>
cd ChatBotWhatsApp
```

### 2. Instalar dependencias del backend

```bash
cd backend
npm install
```

### 3. Instalar dependencias del frontend

```bash
cd ../frontend
npm install
```

### 4. Configurar variables de entorno

#### Backend (.env)

Copia el archivo `.env.example` a `.env` y configura las variables:

```bash
cd backend
cp .env.example .env
```

Edita el archivo `.env` con tus credenciales:

```env
# Server
PORT=3000
NODE_ENV=development

# Meta WhatsApp Business API
WHATSAPP_API_URL=https://graph.facebook.com/v18.0
WHATSAPP_PHONE_NUMBER_ID=tu_phone_number_id
WHATSAPP_BUSINESS_ACCOUNT_ID=tu_business_account_id
WHATSAPP_ACCESS_TOKEN=tu_access_token
WHATSAPP_VERIFY_TOKEN=tu_verify_token_personalizado
WHATSAPP_APP_SECRET=tu_app_secret

# Supabase
SUPABASE_URL=https://tu-proyecto.supabase.co
SUPABASE_ANON_KEY=tu_supabase_anon_key
SUPABASE_SERVICE_KEY=tu_supabase_service_key

# OpenAI (opcional)
OPENAI_API_KEY=tu_openai_api_key

# Security
JWT_SECRET=cambia_este_secreto
ADMIN_PASSWORD=cambia_esta_contraseña
```

#### Frontend (.env)

```bash
cd ../frontend
echo "VITE_API_URL=http://localhost:3000/api" > .env
```

### 5. Configurar Base de Datos

1. Crea un proyecto en [Supabase](https://supabase.com)
2. Ve a SQL Editor en tu proyecto de Supabase
3. Ejecuta el script `backend/database/schema.sql`

## 🚀 Ejecución

### Desarrollo

#### Terminal 1 - Backend:
```bash
cd backend
npm run dev
```

#### Terminal 2 - Frontend:
```bash
cd frontend
npm run dev
```

El backend estará disponible en `http://localhost:3000`
El frontend estará disponible en `http://localhost:5173`

### Producción

#### Backend:
```bash
cd backend
npm start
```

#### Frontend:
```bash
cd frontend
npm run build
npm run preview
```

## 📱 Configuración de WhatsApp Business API

Consulta la guía detallada en [SETUP_META.md](./SETUP_META.md) para:

1. Crear una aplicación en Meta Developer Console
2. Configurar WhatsApp Business API
3. Obtener tokens de acceso
4. Configurar webhooks
5. Verificar el webhook

## 📚 Estructura del Proyecto

```
ChatBotWhatsApp/
├── backend/
│   ├── src/
│   │   ├── config/          # Configuración
│   │   ├── controllers/     # Controladores
│   │   ├── routes/          # Rutas
│   │   ├── services/        # Servicios (WhatsApp, AI, DB)
│   │   ├── utils/           # Utilidades
│   │   └── server.js        # Servidor principal
│   ├── database/
│   │   └── schema.sql       # Schema de base de datos
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/      # Componentes React
│   │   ├── pages/           # Páginas
│   │   ├── lib/             # API client
│   │   └── App.jsx
│   └── package.json
└── README.md
```

## 🎯 Uso

### Panel Administrativo

1. Accede a `http://localhost:5173`
2. Navega por las secciones:
   - **Dashboard**: Métricas y resumen
   - **Conversaciones**: Chat en tiempo real
   - **Clientes**: Lista de usuarios
   - **Configuración**: Personaliza el bot

### Flujo del Chatbot

1. Usuario envía mensaje a WhatsApp
2. Meta envía webhook a tu servidor
3. El bot procesa el mensaje con IA
4. Clasifica la intención del usuario
5. Responde automáticamente o deriva a agente

### Intenciones Soportadas

- 🙋 Saludos y despedidas
- 💰 Consulta de deudas
- 📄 Solicitud de recibos
- 🔧 Soporte técnico
- ℹ️ Información general
- 👤 Hablar con agente humano

## 🔧 API Endpoints

### Webhooks
- `GET /webhook` - Verificación de webhook
- `POST /webhook` - Recepción de mensajes

### API REST
- `GET /api/conversations` - Conversaciones activas
- `GET /api/conversations/:id/messages` - Mensajes
- `POST /api/messages/send` - Enviar mensaje
- `GET /api/users` - Lista de usuarios
- `GET /api/config` - Configuración del bot
- `PUT /api/config` - Actualizar configuración

## 🌐 Deployment

### Render (Backend)

1. Crea un nuevo Web Service en Render
2. Conecta tu repositorio
3. Configura:
   - Build Command: `cd backend && npm install`
   - Start Command: `cd backend && npm start`
4. Añade las variables de entorno
5. Deploy

### Vercel (Frontend)

1. Importa el proyecto en Vercel
2. Configura:
   - Root Directory: `frontend`
   - Framework: Vite
3. Añade variable de entorno:
   - `VITE_API_URL=https://tu-backend.onrender.com/api`
4. Deploy

## 🔒 Seguridad

- ✅ Validación de firma HMAC en webhooks
- ✅ Rate limiting en API
- ✅ Helmet para headers de seguridad
- ✅ CORS configurado
- ✅ Variables de entorno para secretos

## 📝 Logs

Los logs se guardan en:
- `backend/logs/combined.log` - Todos los logs
- `backend/logs/error.log` - Solo errores

## 🤝 Contribuir

1. Fork el proyecto
2. Crea una rama (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto está bajo la Licencia ISC.

## 💬 Soporte

Para soporte, abre un issue en el repositorio o contacta al equipo de desarrollo.

## 🎉 Créditos

Desarrollado con ❤️ usando:
- [Node.js](https://nodejs.org/)
- [React](https://react.dev/)
- [WhatsApp Business API](https://developers.facebook.com/docs/whatsapp)
- [Supabase](https://supabase.com/)
- [OpenAI](https://openai.com/)
