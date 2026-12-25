# Guía de Base de Datos (PostgreSQL — esquema `refergo_bot`)

Todos los scripts de esta carpeta son **idempotentes** (seguros de re-ejecutar dentro de transacciones) y separan las tablas del negocio del almacenamiento interno de `n8n`.

## Orden de ejecución recomendado

| Orden | Archivo | Propósito |
|---|---|---|
| `1` | [`schema-refergo-bot.sql`](./schema-refergo-bot.sql) | Crea el esquema `refergo_bot` y las 4 tablas base: `bot_sessions`, `agencies`, `orders` y `processed_events`. |
| `2` | [`seed-agencies-shalom-olva.sql`](./seed-agencies-shalom-olva.sql) | Carga una semilla inicial de agencias Shalom y Olva Courier con coordenadas y referencias locales. |
| `3` | [`migration-agencies-sync.sql`](./migration-agencies-sync.sql) | Agrega columnas de hash, sincronización y auditoría (`agency_sync_runs`) para actualizaciones semanales sin perder referencias curadas. |
| `4` | [`migration-ai-advisor.sql`](./migration-ai-advisor.sql) | Crea `ai_escalations` y prepara el soporte de contexto conversacional del asesor IA. |
| `5` | [`migration-living-showcase.sql`](./migration-living-showcase.sql) | Agrega `is_demo` en `orders`, `rate_limits`, `failed_deliveries`, `system_alerts_throttle` e índices de purga Ley N° 29733. |
| `6` | [`migration-portfolio-guardrails.sql`](./migration-portfolio-guardrails.sql) | Extiende la restricción `CHECK` de `rate_limits.metric` para soportar `'wa_outbound_msgs'` (disyuntor mensual global de `850` mensajes Meta). |

## Tablas clave del diseño

- **`bot_sessions`:** almacena el paso actual (`current_step`), el contexto JSON (`context_data`) y el bloqueo `human_takeover_until` (actualizado con `GREATEST()` para no recortar pausas humanas activas).
- **`agencies`:** catálogo geoespacial propio con coordenadas (`lat`, `lng`), dirección formal y referencia local curada.
- **`rate_limits`:** clave primaria `(phone_number, metric, bucket_date)` que permite cuotas diarias por usuario, globales (`__GLOBAL__`) y mensuales (`__GLOBAL_MONTH__`).
- **`processed_events`:** deduplicación dual de webhooks entrantes y rastreo de ecos salientes (`bot_msg:<id>`) para evitar bucles infinitos.
