# Guía de Flujos de Automatización (`n8n`)

Esta carpeta contiene las **8 definiciones JSON sanitizadas** que conforman el motor conversacional y logístico de ReferGo. Todos los IDs de credenciales, tokens, identificadores de cuenta y hashes privados fueron reemplazados por marcadores `{{PLACEHOLDER}}`.

## Mapa de flujos

| Archivo JSON | Rol en la Arquitectura |
|---|---|
| [`receive-zernio-whatsapp-events.json`](./receive-zernio-whatsapp-events.json) | **Punto de entrada (Webhook):** valida HMAC-SHA256, filtro estricto de `accountId`, deduplicación, pausa humana de 30 min, router Turn-1 con 0 tokens LLM, expiración de 45 min y límites *fail-closed* (`3` audio / `12` IA día por teléfono; `20` / `80` global) con aviso único anti-spam. |
| [`process-shipping-turn.json`](./process-shipping-turn.json) | **Máquina de estados determinista de envíos:** en modo portafolio usa exclusivamente datos sintéticos (`12345678 / CARLOS DEMO PEREZ`, 0 llamadas externas a proveedores DNI), permite buscar entre las 941 sedes y crea pedidos demo idempotentes (`created_now`). |
| [`process-ai-advisor-turn.json`](./process-ai-advisor-turn.json) | **Asesor IA multirubro:** micro-simulaciones `#CITA-DEMO`, `#PED-DEMO` y `#LEAD-DEMO`, límite de audio de `1 MB`, frontera `<untrusted_context>` contra *prompt injection*, sanitizador determinista de salida y topes de tokens (`maxOutputTokens: 1024`, `maxIterations: 2`). |
| [`validate-peruvian-dni.json`](./validate-peruvian-dni.json) | **Adaptador intercambiable `IdentityValidator`:** devuelve fixture sintético cuando `useFixture === true` o `dni === '12345678'`, valida formato de 8 dígitos y evita reintentos ante errores HTTP 4xx. |
| [`find-nearest-agencies.json`](./find-nearest-agencies.json) | **Buscador geoespacial híbrido:** ordenamiento por distancia **Haversine** en SQL cuando llega ubicación GPS y fallback de búsqueda por palabras clave sin tildes para texto libre. |
| [`send-zernio-whatsapp-message.json`](./send-zernio-whatsapp-message.json) | **Emisor saliente con disyuntor mensual:** incrementa de forma atómica `__GLOBAL_MONTH__ / wa_outbound_msgs` (corte *fail-closed* en `850/mes`), desactiva reintentos automáticos en `POST` y registra `bot_msg:<id>` para evitar falsos *takeovers*. |
| [`purge-expired-demo-data.json`](./purge-expired-demo-data.json) | **Higiene diaria (04:00 `America/Lima`):** purga pedidos demo y PII en sesiones abandonadas (`> 7 días`), historiales de chat y logs de error (`> 30 días`), y conserva el contador mensual `__GLOBAL_MONTH__` durante `45 días`. |
| [`sync-agencies-to-postgres.json`](./sync-agencies-to-postgres.json) | **Sincronizador atómico de sedes:** upsert transaccional que protege referencias locales curadas, aplica desactivación en 2 strikes y registra auditoría en `agency_sync_runs`. |

## Placeholders que debes reemplazar si importas los flujos

| Marcador | Valor real al importar en tu instancia `n8n` |
|---|---|
| `{{N8N_CREDENTIAL_ID}}` | ID de cada credencial creada en tu `n8n` (Postgres, Zernio API, Gemini API, Telegram, SMTP) |
| `{{ZERNIO_WHATSAPP_ACCOUNT_ID}}` | `accountId` de tu canal de WhatsApp Business conectado |
| `{{TELEGRAM_ALERT_CHAT_ID}}` | ID de chat de Telegram para alertas operativas |
| `{{WORKFLOW_ID_*}}` | IDs asignados por tu instancia `n8n` tras importar los subflujos |
