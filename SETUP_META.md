# Guía de Configuración: Meta Developer Console y WhatsApp Business API

Esta guía te llevará paso a paso para configurar WhatsApp Business API con Meta Developer Console.

## 📋 Requisitos Previos

- Cuenta de Facebook Business Manager
- Número de teléfono que no esté registrado en WhatsApp
- Tarjeta de crédito (para verificación, no se cobra)

## 🚀 Paso 1: Crear Aplicación en Meta Developer

### 1.1 Acceder a Meta Developer Console

1. Ve a [Meta for Developers](https://developers.facebook.com/)
2. Inicia sesión con tu cuenta de Facebook
3. Haz clic en **"Mis Apps"** en la esquina superior derecha
4. Haz clic en **"Crear App"**

### 1.2 Configurar la Aplicación

1. Selecciona **"Empresa"** como tipo de aplicación
2. Completa los detalles:
   - **Nombre de la app**: "Mi Chatbot WhatsApp"
   - **Correo de contacto**: tu email
   - **Cuenta de empresa**: Selecciona o crea una
3. Haz clic en **"Crear app"**

## 📱 Paso 2: Configurar WhatsApp Business API

### 2.1 Añadir WhatsApp a tu App

1. En el panel de tu aplicación, busca **"WhatsApp"**
2. Haz clic en **"Configurar"**
3. Acepta los términos y condiciones

### 2.2 Configurar Número de Teléfono

1. En la sección **"Inicio rápido"**, verás un número de prueba de Meta
2. Para usar tu propio número:
   - Ve a **"Configuración de API"**
   - Haz clic en **"Añadir número de teléfono"**
   - Sigue el proceso de verificación

> ⚠️ **Importante**: El número NO debe estar registrado en WhatsApp previamente

### 2.3 Obtener Credenciales

En **"Configuración de API"**, encontrarás:

1. **Phone Number ID**: 
   - Copia este ID
   - Pégalo en `WHATSAPP_PHONE_NUMBER_ID` en tu `.env`

2. **WhatsApp Business Account ID**:
   - Copia este ID
   - Pégalo en `WHATSAPP_BUSINESS_ACCOUNT_ID` en tu `.env`

3. **Token de Acceso Temporal**:
   - Copia el token (válido por 24 horas)
   - Para producción, necesitarás un token permanente (ver Paso 4)

## 🔐 Paso 3: Configurar Webhook

### 3.1 Preparar tu Servidor

Antes de configurar el webhook, tu servidor debe estar:
- ✅ Desplegado y accesible públicamente (usa Render, Railway, etc.)
- ✅ Con HTTPS habilitado
- ✅ Respondiendo en el endpoint `/webhook`

### 3.2 Generar Verify Token

1. Crea un token personalizado (puede ser cualquier string):
   ```bash
   # Ejemplo
   mi_token_secreto_12345
   ```
2. Guárdalo en `WHATSAPP_VERIFY_TOKEN` en tu `.env`

### 3.3 Configurar Webhook en Meta

1. En tu app de Meta, ve a **"WhatsApp" > "Configuración"**
2. En la sección **"Webhook"**, haz clic en **"Configurar"**
3. Completa:
   - **URL de devolución de llamada**: `https://tu-servidor.com/webhook`
   - **Token de verificación**: El token que creaste en 3.2
4. Haz clic en **"Verificar y guardar"**

> ✅ Si todo está bien, verás un mensaje de éxito

### 3.4 Suscribirse a Eventos

1. En la misma sección de Webhook, haz clic en **"Administrar"**
2. Suscríbete a estos campos:
   - ✅ `messages` (obligatorio)
   - ✅ `message_status` (recomendado)
3. Haz clic en **"Guardar"**

## 🔑 Paso 4: Obtener Token de Acceso Permanente

### 4.1 Crear Token del Sistema

1. Ve a **"Configuración" > "Básica"** en tu app
2. Copia el **"App Secret"** y guárdalo en `WHATSAPP_APP_SECRET`
3. Ve a **"Herramientas" > "Tokens de acceso"**
4. Genera un token del sistema:
   - Selecciona tu cuenta de empresa
   - Permisos necesarios:
     - `whatsapp_business_messaging`
     - `whatsapp_business_management`
   - Copia el token generado
5. Guárdalo en `WHATSAPP_ACCESS_TOKEN` en tu `.env`

> ⚠️ **Importante**: Este token NO expira, guárdalo de forma segura

## ✅ Paso 5: Verificar Configuración

### 5.1 Probar Envío de Mensaje

Usa la herramienta de prueba de Meta:

1. Ve a **"Inicio rápido"** en WhatsApp
2. Añade tu número de teléfono como destinatario de prueba
3. Envía un mensaje de prueba desde la consola
4. Deberías recibir el mensaje en WhatsApp

### 5.2 Probar Webhook

1. Envía un mensaje desde WhatsApp al número del bot
2. Verifica los logs de tu servidor
3. Deberías ver el webhook entrante en los logs

```bash
# En los logs deberías ver algo como:
Received message from 1234567890: Hola
```

## 🎯 Paso 6: Configuración Final

### 6.1 Variables de Entorno Completas

Tu archivo `.env` debe tener:

```env
# WhatsApp Meta API
WHATSAPP_API_URL=https://graph.facebook.com/v18.0
WHATSAPP_PHONE_NUMBER_ID=123456789012345
WHATSAPP_BUSINESS_ACCOUNT_ID=123456789012345
WHATSAPP_ACCESS_TOKEN=EAAxxxxxxxxxxxxx
WHATSAPP_VERIFY_TOKEN=mi_token_secreto_12345
WHATSAPP_APP_SECRET=abcdef1234567890
```

### 6.2 Verificar Conexión

Ejecuta este comando para probar la API:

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
      "body": "Hola desde la API!"
    }
  }'
```

## 🚨 Solución de Problemas

### Error: "Webhook verification failed"

- ✅ Verifica que el `WHATSAPP_VERIFY_TOKEN` coincida exactamente
- ✅ Asegúrate de que tu servidor esté respondiendo en `/webhook`
- ✅ Verifica que uses HTTPS

### Error: "Invalid access token"

- ✅ Regenera el token de acceso
- ✅ Verifica que el token tenga los permisos correctos
- ✅ Asegúrate de copiar el token completo

### No recibo webhooks

- ✅ Verifica que estés suscrito a los eventos correctos
- ✅ Revisa los logs de tu servidor
- ✅ Verifica que la URL del webhook sea correcta y accesible

### Error: "Message not sent"

- ✅ Verifica que el número de destino esté en formato internacional
- ✅ Asegúrate de que el número esté registrado como destinatario de prueba
- ✅ Verifica que el `PHONE_NUMBER_ID` sea correcto

## 📚 Recursos Adicionales

- [Documentación oficial de WhatsApp Business API](https://developers.facebook.com/docs/whatsapp)
- [Guía de inicio rápido](https://developers.facebook.com/docs/whatsapp/cloud-api/get-started)
- [Referencia de API](https://developers.facebook.com/docs/whatsapp/cloud-api/reference)
- [Webhooks de WhatsApp](https://developers.facebook.com/docs/whatsapp/cloud-api/webhooks)

## 🎉 ¡Listo!

Si has completado todos los pasos, tu chatbot de WhatsApp está listo para funcionar. 

Ahora puedes:
1. Enviar mensajes desde WhatsApp y recibir respuestas automáticas
2. Ver las conversaciones en el panel administrativo
3. Configurar el comportamiento del bot
4. Gestionar clientes y deudas

¡Felicidades! 🚀
