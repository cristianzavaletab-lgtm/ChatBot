# Guía Paso a Paso: Deploy y Configuración de Webhook

Esta guía te llevará desde cero hasta tener tu chatbot funcionando en producción con el webhook correctamente configurado.

---

## 📌 PASO 1: Configurar Supabase (15 minutos)

### 1.1 Crear Proyecto

1. Ve a [https://supabase.com](https://supabase.com)
2. Haz clic en **"Start your project"** o **"New Project"**
3. Completa:
   - **Name**: `whatsapp-chatbot`
   - **Database Password**: Genera una contraseña segura (guárdala)
   - **Region**: Selecciona la más cercana a ti
4. Haz clic en **"Create new project"**
5. Espera 2-3 minutos mientras se crea

### 1.2 Ejecutar el Schema

1. En tu proyecto de Supabase, ve al menú lateral → **SQL Editor**
2. Haz clic en **"New query"**
3. Abre el archivo `d:\ChatBotWhatsApp\backend\database\schema.sql`
4. **Copia TODO el contenido** del archivo
5. **Pégalo** en el editor SQL de Supabase
6. Haz clic en **"Run"** (botón verde abajo a la derecha)
7. Deberías ver: ✅ **"Success. No rows returned"**

### 1.3 Verificar Tablas Creadas

1. Ve al menú lateral → **Table Editor**
2. Deberías ver estas tablas:
   - ✅ `users`
   - ✅ `conversations`
   - ✅ `messages`
   - ✅ `debts`
   - ✅ `bot_config`
   - ✅ `quick_replies`
   - ✅ `scheduled_messages`
   - ✅ `admin_users`

### 1.4 Copiar Credenciales

1. Ve a **Settings** → **API**
2. Copia y guarda estos valores:

   ```
   Project URL: https://xxxxxxxxxxxxx.supabase.co
   anon/public key: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   service_role key: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   ```

✅ **Supabase configurado correctamente**

---

## 📌 PASO 2: Deploy del Backend a Render (20 minutos)

### 2.1 Preparar Repositorio Git

Abre una terminal en `d:\ChatBotWhatsApp`:

```bash
# Inicializar Git
git init

# Añadir todos los archivos
git add .

# Primer commit
git commit -m "Initial commit: WhatsApp Chatbot"
```

### 2.2 Subir a GitHub

1. Ve a [https://github.com/new](https://github.com/new)
2. Crea un repositorio:
   - **Name**: `whatsapp-chatbot`
   - **Private** o **Public** (tu elección)
   - **NO** marques "Initialize with README"
3. Haz clic en **"Create repository"**

4. En tu terminal, ejecuta:
   ```bash
   git remote add origin https://github.com/TU-USUARIO/whatsapp-chatbot.git
   git branch -M main
   git push -u origin main
   ```

### 2.3 Crear Web Service en Render

1. Ve a [https://render.com](https://render.com) y crea una cuenta
2. Haz clic en **"New +"** → **"Web Service"**
3. Conecta tu cuenta de GitHub
4. Selecciona el repositorio `whatsapp-chatbot`
5. Haz clic en **"Connect"**

### 2.4 Configurar el Servicio

**Configuración Básica:**
- **Name**: `whatsapp-chatbot-backend` (o el nombre que prefieras)
- **Root Directory**: `backend`
- **Environment**: `Node`
- **Region**: Selecciona la más cercana
- **Branch**: `main`
- **Build Command**: `npm install`
- **Start Command**: `npm start`

**Plan:**
- Selecciona **"Free"** (para empezar)

### 2.5 Configurar Variables de Entorno

Haz clic en **"Advanced"** → **"Add Environment Variable"**

Añade TODAS estas variables (reemplaza con tus valores reales):

```env
NODE_ENV=production
PORT=10000

# WhatsApp Meta API (obtener en el siguiente paso)
WHATSAPP_API_URL=https://graph.facebook.com/v18.0
WHATSAPP_PHONE_NUMBER_ID=PENDIENTE
WHATSAPP_BUSINESS_ACCOUNT_ID=PENDIENTE
WHATSAPP_ACCESS_TOKEN=PENDIENTE
WHATSAPP_VERIFY_TOKEN=mi_token_secreto_12345
WHATSAPP_APP_SECRET=PENDIENTE

# Supabase (copiar del Paso 1.4)
SUPABASE_URL=https://xxxxxxxxxxxxx.supabase.co
SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# OpenAI (opcional - dejar vacío por ahora)
OPENAI_API_KEY=
OPENAI_MODEL=gpt-4-turbo-preview

# Security
JWT_SECRET=genera_un_secreto_aleatorio_aqui_abc123xyz
ADMIN_PASSWORD=CambiaEstaContraseña2024!

# Frontend URL (actualizar después del deploy del frontend)
FRONTEND_URL=http://localhost:5173
```

> 💡 **Nota**: Las variables de WhatsApp las configuraremos en el Paso 3

### 2.6 Hacer el Deploy

1. Haz clic en **"Create Web Service"**
2. Espera 5-10 minutos mientras se despliega
3. Verás logs en tiempo real

**Logs esperados:**
```
==> Installing dependencies
==> npm install
==> Build successful
==> Starting service
🚀 Server running on port 10000
📱 Environment: production
⚠️  Warning: Missing environment variables: WHATSAPP_PHONE_NUMBER_ID...
```

### 2.7 Verificar el Deploy

1. Copia la URL de tu servicio (arriba en Render):
   ```
   https://whatsapp-chatbot-backend.onrender.com
   ```

2. Abre en el navegador:
   ```
   https://whatsapp-chatbot-backend.onrender.com/health
   ```

3. Deberías ver:
   ```json
   {
     "status": "healthy",
     "timestamp": "2024-12-03T..."
   }
   ```

✅ **Backend desplegado correctamente**

**🔖 GUARDA ESTA URL - La necesitarás para el webhook:**
```
https://whatsapp-chatbot-backend.onrender.com
```

---

## 📌 PASO 3: Configurar Meta Developer y Webhook (30 minutos)

### 3.1 Crear Aplicación en Meta

1. Ve a [https://developers.facebook.com/apps](https://developers.facebook.com/apps)
2. Haz clic en **"Crear app"**
3. Selecciona **"Empresa"** → **"Siguiente"**
4. Completa:
   - **Nombre de la app**: `Mi Chatbot WhatsApp`
   - **Correo de contacto**: tu email
   - **Cuenta de empresa**: Crea una nueva o selecciona existente
5. Haz clic en **"Crear app"**

### 3.2 Añadir WhatsApp

1. En el panel de tu app, busca **"WhatsApp"**
2. Haz clic en **"Configurar"**
3. Acepta los términos

### 3.3 Obtener Credenciales

1. Ve a **WhatsApp** → **Inicio rápido**

2. **Copia el Phone Number ID:**
   - Busca "Phone number ID" o "ID del número de teléfono"
   - Copia el número (ej: `123456789012345`)
   - Guárdalo como `WHATSAPP_PHONE_NUMBER_ID`

3. **Copia el Business Account ID:**
   - Busca "WhatsApp Business Account ID"
   - Copia el número
   - Guárdalo como `WHATSAPP_BUSINESS_ACCOUNT_ID`

4. **Copia el Token Temporal:**
   - Busca "Token de acceso temporal"
   - Haz clic en **"Copiar"**
   - Este token expira en 24 horas (lo haremos permanente después)

### 3.4 Generar Token Permanente

1. Ve a **Configuración** → **Básica**
2. Copia el **"Secreto de la app"** → Guárdalo como `WHATSAPP_APP_SECRET`

3. Ve a **Herramientas** → **Tokens de acceso**
4. Haz clic en **"Generar nuevo token"**
5. Selecciona:
   - Tu cuenta de empresa
   - Permisos:
     - ✅ `whatsapp_business_messaging`
     - ✅ `whatsapp_business_management`
   - Duración: **"Nunca caduca"**
6. Haz clic en **"Generar token"**
7. **COPIA EL TOKEN** → Guárdalo como `WHATSAPP_ACCESS_TOKEN`

> ⚠️ **IMPORTANTE**: Este token NO expira, guárdalo de forma segura

### 3.5 Actualizar Variables en Render

1. Ve a Render → Tu servicio → **Environment**
2. Haz clic en **"Edit"**
3. Actualiza estas variables con los valores que copiaste:

   ```env
   WHATSAPP_PHONE_NUMBER_ID=123456789012345
   WHATSAPP_BUSINESS_ACCOUNT_ID=123456789012345
   WHATSAPP_ACCESS_TOKEN=EAAxxxxxxxxxxxxxxxxxxxxx
   WHATSAPP_APP_SECRET=abcdef1234567890
   ```

4. Haz clic en **"Save Changes"**
5. Espera 1-2 minutos mientras se redeploy automáticamente

### 3.6 Configurar el Webhook (¡PASO CRÍTICO!)

1. En Meta Developer, ve a **WhatsApp** → **Configuración**
2. Busca la sección **"Webhook"**
3. Haz clic en **"Configurar"** o **"Editar"**

**Configuración del Webhook:**

- **URL de devolución de llamada:**
  ```
  https://whatsapp-chatbot-backend.onrender.com/webhook
  ```
  
  > ⚠️ **IMPORTANTE**: 
  > - Usa la URL de TU servicio de Render
  > - Debe terminar en `/webhook`
  > - Debe ser HTTPS (no HTTP)

- **Token de verificación:**
  ```
  mi_token_secreto_12345
  ```
  
  > ⚠️ **IMPORTANTE**: 
  > - Debe ser EXACTAMENTE el mismo que pusiste en `WHATSAPP_VERIFY_TOKEN` en Render
  > - Distingue mayúsculas/minúsculas

4. Haz clic en **"Verificar y guardar"**

**Resultado esperado:**
- ✅ **"Verificado correctamente"** → ¡Perfecto! Continúa al siguiente paso
- ❌ **Error de verificación** → Ver sección de troubleshooting abajo

### 3.7 Suscribirse a Eventos

1. En la misma sección de Webhook, haz clic en **"Administrar"**
2. Busca el campo **"messages"**
3. Haz clic en **"Suscribirse"** o marca el checkbox
4. También suscríbete a **"message_status"** (opcional pero recomendado)
5. Haz clic en **"Guardar"**

### 3.8 Añadir Número de Prueba

1. En **WhatsApp** → **Inicio rápido**
2. Busca "Enviar y recibe mensajes"
3. En "Paso 1", añade tu número de WhatsApp:
   - Formato internacional: `+52 1234567890` (sin espacios en el código)
4. Recibirás un código de verificación en WhatsApp
5. Ingresa el código
6. ✅ Tu número está listo para pruebas

### 3.9 Verificar Logs del Webhook

1. Ve a Render → Tu servicio → **Logs**
2. Deberías ver algo como:
   ```
   Webhook verification request received
   Webhook verified successfully
   ```

✅ **Webhook configurado correctamente**

---

## 🔍 TROUBLESHOOTING: Webhook no verifica

Si ves el error **"No se pudo verificar la URL de devolución de llamada"**:

### Verificación 1: URL correcta
```bash
# Prueba manualmente el webhook
curl "https://TU-URL.onrender.com/webhook?hub.mode=subscribe&hub.verify_token=mi_token_secreto_12345&hub.challenge=test123"

# Deberías recibir: test123
```

### Verificación 2: Token coincide
- Verifica que `WHATSAPP_VERIFY_TOKEN` en Render sea EXACTAMENTE igual al token que pusiste en Meta
- Sin espacios extras
- Distingue mayúsculas/minúsculas

### Verificación 3: Backend funcionando
```bash
# Verifica que el backend esté activo
curl https://TU-URL.onrender.com/health

# Deberías ver: {"status":"healthy",...}
```

### Verificación 4: Logs de Render
- Ve a Render → Logs
- Busca errores
- Deberías ver: "Webhook verification request received"

### Si sigue fallando:
1. Copia el error exacto de Meta
2. Revisa los logs de Render
3. Verifica que la URL termine en `/webhook`
4. Intenta regenerar el servicio en Render

---

## 📌 PASO 4: Deploy del Frontend a Vercel (10 minutos)

### 4.1 Crear Proyecto en Vercel

1. Ve a [https://vercel.com](https://vercel.com)
2. Haz clic en **"Add New..."** → **"Project"**
3. Importa tu repositorio de GitHub: `whatsapp-chatbot`
4. Haz clic en **"Import"**

### 4.2 Configurar el Proyecto

**Framework Preset:** Vite (debería detectarlo automáticamente)

**Root Directory:** 
- Haz clic en **"Edit"**
- Selecciona: `frontend`

**Build Settings:**
- Build Command: `npm run build` (auto-detectado)
- Output Directory: `dist` (auto-detectado)

**Environment Variables:**
Haz clic en **"Add"** y añade:

```
Name: VITE_API_URL
Value: https://whatsapp-chatbot-backend.onrender.com/api
```

> ⚠️ Usa la URL de TU backend de Render + `/api`

### 4.3 Deploy

1. Haz clic en **"Deploy"**
2. Espera 2-5 minutos
3. Verás: ✅ **"Deployment Successful"**

### 4.4 Verificar el Frontend

1. Copia la URL de tu proyecto:
   ```
   https://whatsapp-chatbot-xxx.vercel.app
   ```

2. Ábrela en el navegador
3. Deberías ver el panel admin con:
   - ✅ Sidebar con navegación
   - ✅ Dashboard con métricas
   - ✅ Sin errores en consola

### 4.5 Actualizar CORS en Backend

1. Ve a Render → Tu servicio → **Environment**
2. Edita la variable `FRONTEND_URL`:
   ```
   FRONTEND_URL=https://whatsapp-chatbot-xxx.vercel.app
   ```
3. Guarda y espera el redeploy

✅ **Frontend desplegado correctamente**

---

## 📌 PASO 5: Pruebas Finales (15 minutos)

### 5.1 Prueba de Envío Manual

Desde tu terminal, envía un mensaje de prueba:

```bash
curl -X POST \
  "https://graph.facebook.com/v18.0/TU_PHONE_NUMBER_ID/messages" \
  -H "Authorization: Bearer TU_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "messaging_product": "whatsapp",
    "to": "TU_NUMERO_DE_PRUEBA",
    "type": "text",
    "text": {
      "body": "🤖 Prueba: El bot está funcionando!"
    }
  }'
```

Deberías recibir el mensaje en WhatsApp.

### 5.2 Prueba del Flujo Completo

**Paso 1: Envía desde WhatsApp**
```
Hola
```

**Paso 2: Verifica Logs en Render**
- Ve a Render → Logs
- Deberías ver:
  ```
  Received message from 1234567890: Hola
  Intent classified: saludo
  Message sent to 1234567890: Hola 👋...
  ```

**Paso 3: Recibe Respuesta**
El bot debería responder:
```
Hola 👋, soy el asistente virtual.

¿En qué puedo ayudarte hoy?

Escribe *menu* para ver las opciones disponibles.
```

### 5.3 Prueba de Intenciones

Prueba cada intención:

**1. Menú:**
```
Usuario: menu
Bot: 📋 Menú Principal
     1️⃣ Consultar deuda
     2️⃣ Último recibo
     ...
```

**2. Consulta de deuda:**
```
Usuario: cuánto debo
Bot: 💰 Información de tu deuda
     [Consulta desde BD]
```

**3. Agente humano:**
```
Usuario: quiero hablar con un agente
Bot: 👤 Transferencia a agente
     Te estoy conectando...
```

### 5.4 Prueba del Panel Admin

1. Abre tu frontend: `https://tu-proyecto.vercel.app`
2. Ve a **Conversaciones**
3. Deberías ver la conversación activa
4. Haz clic en la conversación
5. Verás el historial de mensajes
6. Intenta enviar un mensaje manual desde el panel
7. Deberías recibirlo en WhatsApp

### 5.5 Verificación Final

Marca cada item:

- [ ] Backend desplegado en Render
- [ ] Webhook verificado en Meta
- [ ] Frontend desplegado en Vercel
- [ ] Mensaje de prueba enviado y recibido
- [ ] Bot responde automáticamente
- [ ] Conversación aparece en panel admin
- [ ] Agente puede responder manualmente
- [ ] Diferentes intenciones funcionan

---

## ✅ ¡SISTEMA EN PRODUCCIÓN!

Si todos los checkboxes están marcados, tu chatbot está **100% funcional**.

### URLs Finales

Guarda estas URLs:

```
Backend: https://whatsapp-chatbot-backend.onrender.com
Frontend: https://tu-proyecto.vercel.app
Webhook: https://whatsapp-chatbot-backend.onrender.com/webhook
```

### Próximos Pasos

1. **Añadir más números de prueba** en Meta Developer
2. **Personalizar mensajes** en el panel de configuración
3. **Monitorear conversaciones** en el dashboard
4. **Entrenar el bot** con más respuestas

---

## 🆘 Soporte

Si algo no funciona:

1. **Revisa logs de Render** primero
2. **Verifica variables de entorno** en Render
3. **Prueba el webhook manualmente** con curl
4. **Verifica estado de Meta API**: https://developers.facebook.com/status/

¡Tu chatbot está listo para transformar tu atención al cliente! 🎉
