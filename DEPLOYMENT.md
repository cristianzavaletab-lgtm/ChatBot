# Guía de Deployment a Producción

## 📋 Checklist Pre-Deployment

Antes de hacer el deployment, asegúrate de tener:

- [ ] Cuenta de Meta Business con aplicación creada
- [ ] Número de WhatsApp Business API configurado
- [ ] Proyecto de Supabase creado y schema ejecutado
- [ ] API Key de OpenAI (opcional)
- [ ] Cuenta en Render o Railway (backend)
- [ ] Cuenta en Vercel (frontend)

---

## 🚀 Paso 1: Deployment del Backend (Render)

### 1.1 Preparar el Repositorio

1. Inicializa git si no lo has hecho:
   ```bash
   cd d:/ChatBotWhatsApp
   git init
   git add .
   git commit -m "Initial commit: WhatsApp Chatbot"
   ```

2. Sube a GitHub:
   ```bash
   git remote add origin https://github.com/tu-usuario/whatsapp-chatbot.git
   git push -u origin main
   ```

### 1.2 Configurar Render

1. Ve a [Render.com](https://render.com) y crea una cuenta
2. Haz clic en **"New +"** → **"Web Service"**
3. Conecta tu repositorio de GitHub
4. Configura el servicio:

   **Build Settings:**
   - **Name**: `whatsapp-chatbot-backend`
   - **Root Directory**: `backend`
   - **Environment**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`

   **Environment Variables:**
   ```
   NODE_ENV=production
   PORT=3000
   
   # WhatsApp Meta API
   WHATSAPP_API_URL=https://graph.facebook.com/v18.0
   WHATSAPP_PHONE_NUMBER_ID=tu_phone_number_id
   WHATSAPP_BUSINESS_ACCOUNT_ID=tu_business_account_id
   WHATSAPP_ACCESS_TOKEN=tu_access_token_permanente
   WHATSAPP_VERIFY_TOKEN=tu_verify_token_personalizado
   WHATSAPP_APP_SECRET=tu_app_secret
   
   # Supabase
   SUPABASE_URL=https://tu-proyecto.supabase.co
   SUPABASE_ANON_KEY=tu_supabase_anon_key
   SUPABASE_SERVICE_KEY=tu_supabase_service_key
   
   # OpenAI (opcional)
   OPENAI_API_KEY=tu_openai_api_key
   OPENAI_MODEL=gpt-4-turbo-preview
   
   # Security
   JWT_SECRET=genera_un_secreto_seguro_aqui
   ADMIN_PASSWORD=cambia_esta_contraseña_segura
   
   # Frontend URL
   FRONTEND_URL=https://tu-frontend.vercel.app
   ```

5. Haz clic en **"Create Web Service"**
6. Espera a que termine el deployment (5-10 minutos)
7. **Copia la URL del servicio**: `https://whatsapp-chatbot-backend.onrender.com`

### 1.3 Verificar Backend

Abre en el navegador:
```
https://whatsapp-chatbot-backend.onrender.com/health
```

Deberías ver:
```json
{
  "status": "healthy",
  "timestamp": "2024-12-03T..."
}
```

---

## 🌐 Paso 2: Deployment del Frontend (Vercel)

### 2.1 Configurar Vercel

1. Ve a [Vercel.com](https://vercel.com) y crea una cuenta
2. Haz clic en **"Add New..."** → **"Project"**
3. Importa tu repositorio de GitHub
4. Configura el proyecto:

   **Build Settings:**
   - **Framework Preset**: `Vite`
   - **Root Directory**: `frontend`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`

   **Environment Variables:**
   ```
   VITE_API_URL=https://whatsapp-chatbot-backend.onrender.com/api
   ```

5. Haz clic en **"Deploy"**
6. Espera a que termine el deployment (2-5 minutos)
7. **Copia la URL del frontend**: `https://tu-proyecto.vercel.app`

### 2.2 Actualizar CORS en Backend

1. Ve a Render → Tu servicio → Environment
2. Actualiza la variable:
   ```
   FRONTEND_URL=https://tu-proyecto.vercel.app
   ```
3. Guarda y espera a que se redeploy automáticamente

---

## 📱 Paso 3: Configurar Webhook en Meta

### 3.1 Configurar el Webhook

1. Ve a [Meta Developer Console](https://developers.facebook.com/apps)
2. Selecciona tu aplicación
3. Ve a **WhatsApp** → **Configuración**
4. En la sección **Webhook**, haz clic en **"Configurar"**

   **Configuración:**
   - **URL de devolución de llamada**: 
     ```
     https://whatsapp-chatbot-backend.onrender.com/webhook
     ```
   - **Token de verificación**: El mismo que pusiste en `WHATSAPP_VERIFY_TOKEN`

5. Haz clic en **"Verificar y guardar"**

   ✅ Si ves "Verificado correctamente", ¡perfecto!
   ❌ Si falla, verifica:
   - Que el backend esté desplegado y funcionando
   - Que el `WHATSAPP_VERIFY_TOKEN` coincida exactamente
   - Que la URL sea correcta (con `/webhook` al final)

### 3.2 Suscribirse a Eventos

1. En la misma sección, haz clic en **"Administrar"**
2. Suscríbete a estos campos:
   - ✅ `messages`
   - ✅ `message_status`
3. Haz clic en **"Guardar"**

---

## ✅ Paso 4: Pruebas Finales

### 4.1 Verificar Logs del Backend

1. Ve a Render → Tu servicio → **Logs**
2. Deberías ver:
   ```
   🚀 Server running on port 3000
   📱 Environment: production
   🔗 Webhook URL: https://...
   ```

### 4.2 Prueba de Envío de Mensaje

Desde tu terminal local, prueba enviar un mensaje:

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
      "body": "🤖 Hola! Soy tu chatbot. Estoy funcionando correctamente en producción!"
    }
  }'
```

### 4.3 Prueba Completa del Flujo

1. **Envía un mensaje desde WhatsApp** al número del bot:
   ```
   Hola
   ```

2. **Verifica los logs en Render**:
   - Deberías ver el webhook entrante
   - El procesamiento del mensaje
   - La respuesta enviada

3. **Deberías recibir la respuesta del bot**:
   ```
   Hola 👋, soy el asistente virtual.
   
   ¿En qué puedo ayudarte hoy?
   
   Escribe *menu* para ver las opciones disponibles.
   ```

4. **Prueba diferentes intenciones**:
   ```
   Usuario: "menu"
   Bot: [Menú con opciones]
   
   Usuario: "cuánto debo"
   Bot: [Consulta de deuda]
   
   Usuario: "quiero hablar con un agente"
   Bot: [Transferencia a agente]
   ```

5. **Verifica el Panel Admin**:
   - Abre `https://tu-proyecto.vercel.app`
   - Ve a **Conversaciones**
   - Deberías ver la conversación activa
   - Intenta enviar un mensaje manual desde el panel

---

## 🔍 Paso 5: Monitoreo y Debugging

### 5.1 Monitorear Logs

**Backend (Render):**
- Ve a tu servicio → **Logs**
- Filtra por errores si es necesario

**Frontend (Vercel):**
- Ve a tu proyecto → **Deployments** → Selecciona el deployment → **Functions**

### 5.2 Problemas Comunes

#### ❌ Webhook no recibe mensajes

**Solución:**
1. Verifica que el webhook esté suscrito a `messages`
2. Revisa los logs de Render
3. Verifica que la URL del webhook sea correcta
4. Prueba manualmente:
   ```bash
   curl https://tu-backend.onrender.com/webhook
   ```

#### ❌ Bot no responde

**Solución:**
1. Verifica los logs en Render
2. Asegúrate de que `WHATSAPP_ACCESS_TOKEN` sea válido
3. Verifica que `SUPABASE_URL` y keys sean correctas
4. Revisa que el schema de BD esté ejecutado

#### ❌ Frontend no se conecta al backend

**Solución:**
1. Verifica `VITE_API_URL` en Vercel
2. Asegúrate de que `FRONTEND_URL` esté configurado en Render
3. Verifica CORS en el backend

#### ❌ Error de OpenAI

**Solución:**
1. Verifica que `OPENAI_API_KEY` sea válida
2. Si no tienes OpenAI, el bot usará clasificación por palabras clave (funciona igual)

---

## 📊 Paso 6: Configuración de Producción

### 6.1 Configurar Dominio Personalizado (Opcional)

**Backend (Render):**
1. Ve a tu servicio → **Settings** → **Custom Domain**
2. Añade tu dominio: `api.tudominio.com`
3. Configura DNS según las instrucciones

**Frontend (Vercel):**
1. Ve a tu proyecto → **Settings** → **Domains**
2. Añade tu dominio: `chatbot.tudominio.com`
3. Configura DNS según las instrucciones

### 6.2 Configurar Auto-Deploy

Ambos servicios (Render y Vercel) tienen auto-deploy activado por defecto:

- Cada `git push` a `main` → Deploy automático
- Puedes ver el progreso en tiempo real
- Rollback disponible si algo falla

---

## 🎯 Checklist Final de Producción

Antes de considerar el sistema en producción, verifica:

### Backend
- [ ] Desplegado en Render/Railway
- [ ] Variables de entorno configuradas
- [ ] Logs sin errores
- [ ] Endpoint `/health` responde correctamente
- [ ] Webhook verificado en Meta

### Frontend
- [ ] Desplegado en Vercel
- [ ] `VITE_API_URL` apunta al backend correcto
- [ ] Dashboard carga correctamente
- [ ] Puede ver conversaciones
- [ ] Puede enviar mensajes manuales

### WhatsApp
- [ ] Webhook configurado y verificado
- [ ] Suscrito a eventos `messages`
- [ ] Token de acceso permanente configurado
- [ ] Número de prueba añadido

### Base de Datos
- [ ] Proyecto de Supabase creado
- [ ] Schema ejecutado correctamente
- [ ] Conexión verificada desde backend

### Pruebas
- [ ] Mensaje de prueba enviado y recibido
- [ ] Bot responde automáticamente
- [ ] Conversación aparece en panel admin
- [ ] Diferentes intenciones funcionan
- [ ] Agente puede responder manualmente

---

## 🚀 ¡Listo para Producción!

Si todos los checkboxes están marcados, tu chatbot está **100% funcional en producción**.

### Próximos Pasos Recomendados

1. **Añadir más números de prueba** en Meta Developer
2. **Configurar notificaciones** para nuevas conversaciones
3. **Entrenar el bot** con más respuestas personalizadas
4. **Monitorear métricas** en el dashboard
5. **Configurar backups** de la base de datos

### Soporte y Mantenimiento

- **Logs**: Revisa regularmente los logs en Render
- **Métricas**: Usa el dashboard para ver estadísticas
- **Actualizaciones**: Haz `git push` para deployar cambios
- **Escalabilidad**: Render escala automáticamente según demanda

---

## 📞 Contacto de Emergencia

Si algo falla en producción:

1. **Revisa los logs** en Render primero
2. **Verifica el estado** de Meta API: https://developers.facebook.com/status/
3. **Verifica Supabase**: https://status.supabase.com/
4. **Rollback**: En Render/Vercel puedes volver a un deployment anterior

---

¡Tu chatbot de WhatsApp está listo para transformar tu atención al cliente! 🎉
