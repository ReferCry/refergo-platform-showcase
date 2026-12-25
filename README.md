<div align="center">
  <img src="./web/public/brand/logo-full.svg" alt="ReferGo — Automatización Inteligente" width="260" />

  <h3>Plataforma Conversacional B2B y Motor Logístico en WhatsApp para Latinoamérica</h3>

  <p>
    <strong>🇪🇸 Español (Principal)</strong> · <a href="./README.en.md">🇺🇸 Read in English</a>
  </p>

  <p>
    <img alt="Astro 5" src="https://img.shields.io/badge/Astro-5-BC52EE?style=flat-square&logo=astro&logoColor=white" />
    <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5.8-3178C6?style=flat-square&logo=typescript&logoColor=white" />
    <img alt="PostgreSQL" src="https://img.shields.io/badge/PostgreSQL-State%20Machine-4169E1?style=flat-square&logo=postgresql&logoColor=white" />
    <img alt="n8n" src="https://img.shields.io/badge/n8n-Workflow%20Engine-EA4B71?style=flat-square&logo=n8n&logoColor=white" />
    <img alt="Gemini AI" src="https://img.shields.io/badge/Gemini%20API-IA%20%2B%20Audio-4285F4?style=flat-square&logo=googlegemini&logoColor=white" />
    <img alt="Cloudflare Workers" src="https://img.shields.io/badge/Cloudflare-Static%20Edge-F38020?style=flat-square&logo=cloudflare&logoColor=white" />
    <img alt="Licencia MIT" src="https://img.shields.io/badge/Licencia-MIT-10B981?style=flat-square" />
  </p>

  <p>
    <a href="https://refergo.refer-pc.dev/"><strong>🌐 Demo Web en Vivo</strong></a> ·
    <a href="https://wa.me/51901688744?text=Hola%20ReferGo%2C%20quiero%20probar%20la%20automatizaci%C3%B3n%20por%20WhatsApp%20en%20el%20sandbox%20en%20vivo."><strong>💬 Sandbox en WhatsApp</strong></a> ·
    <a href="./sql/README.md"><strong>🗄️ Diseño SQL</strong></a> ·
    <a href="./workflows/README.md"><strong>⚙️ Flujos n8n</strong></a>
  </p>
</div>

> **Modo Portafolio / Caso de Estudio:** La operación comercial se encuentra en pausa. Este repositorio es una **exportación sanitizada** del sistema real en producción: incluye el código fuente web estático, los esquemas y migraciones PostgreSQL y los 8 flujos principales de `n8n` (sin credenciales, tokens, identificadores personales ni datos de infraestructura privada). En el sandbox de WhatsApp las consultas reales de DNI están deshabilitadas por privacidad (Ley N° 29733); usa el botón **Usar datos prueba** (`12345678`).

---

## Vista Previa del Producto

<table>
  <tr>
    <td width="50%" align="center">
      <img src="./docs/assets/01-hero-light.png" alt="ReferGo Hero en modo claro con simulador interactivo" />
      <br /><sub><strong>Landing &amp; Simulador (Modo Claro)</strong> — Flujo de 3 pasos sin saltos de altura</sub>
    </td>
    <td width="50%" align="center">
      <img src="./docs/assets/02-hero-dark.png" alt="ReferGo Hero en modo oscuro" />
      <br /><sub><strong>Modo Oscuro sin FOUC</strong> — Persistencia en <code>localStorage</code> y tokens semánticos</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="./docs/assets/03-modulos-multirubro.png" alt="Cuatro soluciones reales en un solo WhatsApp" />
      <br /><sub><strong>Arquitectura Multirubro</strong> — Módulo Estrella de envíos + 3 verticales IA</sub>
    </td>
    <td width="50%" align="center">
      <img src="./docs/assets/04-arquitectura-launchpad.png" alt="Arquitectura real en producción y Launchpad del Sandbox" />
      <br /><sub><strong>Launchpad de Ingeniería</strong> — Acceso directo al sandbox y decisiones clave</sub>
    </td>
  </tr>
</table>

---

## ¿Qué Problema Real Resuelve? (Contexto Operativo en LATAM)

En el comercio electrónico que vende por WhatsApp en Perú y Latinoamérica, gran parte de la operación se rompe **antes** de despachar el paquete:

| Fricción Operativa Real | Qué Ocurre en la Práctica | Cómo lo Resuelve ReferGo |
|---|---|---|
| **Errores de identidad en mostrador** | Un dígito mal escrito en el DNI o un nombre incompleto bloquea el recojo en agencia | Flujo guiado con validación estricta de formato y adaptador intercambiable de identidad (en sandbox usa fixture sintético `12345678`) |
| **Referencias coloquiales de ubicación** | Los clientes escriben *"vivo a dos cuadras del óvalo"* o desconocen qué sucursal sigue abierta | Catálogo propio de **941 sedes activas** (`511` Shalom + `430` Olva Courier en 25 departamentos) con ranking GPS Haversine y búsqueda sin tildes |
| **Comprobantes editados (Yape / Plin)** | Aprobar pedidos automáticamente solo leyendo una captura de imagen expone a estafas | Control antifraude: la captura se adjunta ordenada a la ficha para verificación humana del abono real antes de despachar |
| **Bots que interrumpen al dueño** | Cuando una persona responde manualmente en WhatsApp, un bot sin control pisa la conversación | Pausa automática de **30 minutos** con bloqueo `GREATEST()` en PostgreSQL e inyección del contexto humano en la memoria IA |

### Ejemplo Real de Salida en WhatsApp (Doble Vista)

```text
Pedido de prueba confirmado (#RG-DEMO-108)
• Destinatario: CARLOS DEMO PEREZ (DNI 12345678 — Datos de prueba)
• Sede: Shalom Trujillo América Sur
• Dirección: Av. América Sur 2145, Trujillo

[VISTA DUEÑO — Ficha lista para despacho]
• Celular: 999000111
• Courier: Shalom
• Referencia: A 2 cdas. del Óvalo Papal
• Estado: Pausa humana de 30 min activa al responder manualmente
```

---

## Arquitectura del Sistema

```mermaid
flowchart LR
    Visitor["Visitante / Reclutador"] -->|"HTTPS + CSP / HSTS"| Web["Cloudflare Workers (Astro 5 Estático)"]
    Visitor -->|"Chat en WhatsApp"| Zernio["Zernio WhatsApp Coexistence (Free Tier)"]
    Zernio -->|"HMAC-SHA256 + Guard accountId"| Router["n8n Router Turn-1 (0 tokens LLM)"]
    Router -->|"Estado Atómico + TTL 45 min"| PG[("PostgreSQL (941 Sedes + Cuotas)")]
    Router -->|"Frontera untrusted_context"| Gemini["Gemini API (Tope Fail-Closed)"]
    PG -->|"Purga diaria 04:00 (Ley 29733)"| Cron["Mantenimiento Automático"]
```

---

## 4 Decisiones de Ingeniería Destacadas

### 1. Máquina de Estados Transaccional en PostgreSQL + Pausa Humana (`GREATEST()`)
En lugar de depender de la memoria volátil de un LLM para capturar datos críticos, el flujo determinista vive en PostgreSQL con deduplicación dual de webhooks, expiración automática de sesiones abandonadas a los 45 minutos, creación idempotente de pedidos (`created_now`) y un candado de pausa humana que **jamás** acorta una pausa activa más larga.

<details>
<summary><strong>Ver fragmento SQL real (control atómico de cuotas por teléfono y global)</strong></summary>

```sql
phone_audio AS (
    INSERT INTO refergo_bot.rate_limits (phone_number, metric, bucket_date, count)
    SELECT $1, 'audio_turns', (NOW() AT TIME ZONE 'America/Lima')::date, 1
    WHERE $5::boolean = TRUE
    ON CONFLICT (phone_number, metric, bucket_date) DO UPDATE
    SET count = refergo_bot.rate_limits.count + 1,
        updated_at = NOW()
    RETURNING count AS cnt
)
```
</details>

### 2. Defensa contra Prompt Injection y Control de Costos *Fail-Closed* (`\$0/mes`)
Todo mensaje libre, nombre visible o transcripción de nota de voz se encapsula dentro de etiquetas `<untrusted_context>...</untrusted_context>` antes de llegar al agente IA, seguido de un sanitizador determinista de salida. Para garantizar costo **\$0** en APIs externas:
- **Evaluación por teléfono primero:** máximo `3` audios y `12` turnos IA/día por usuario (`20`/`80` global), evitando que un único usuario sature la cuota de todos.
- **Aviso único anti-spam:** el bot envía solo **1** notificación cuando un usuario alcanza el límite; cualquier mensaje repetido se descarta en silencio.
- **Disyuntor mensual Meta (`850/mes`):** bloquea envíos salientes antes de alcanzar los `1,000` mensajes de servicio gratuitos mensuales de Meta Cloud API, con ramas de error en modo *fail-closed* y `retryOnFail: false` en `POST`.

### 3. Sincronización Geoespacial sin Alucinaciones (`941` Sedes en `25` Departamentos)
Un LLM no debe memorizar direcciones físicas que cambian o cierran. El catálogo se actualiza con un proceso semanal determinista (`511` Shalom + `430` Olva Courier en los 25 departamentos del Perú) protegido por guardias `SCHEMA_DRIFT` y `BELOW_MIN_FLOOR` que preservan las referencias locales curadas, con ranking **Haversine por GPS** y búsqueda textual sin tildes como alternativa para WhatsApp Web.

### 4. VPS Endurecido y Frontend 100 % Estático en el Borde
El backend corre sobre un VPS Debian 13 endurecido (OpenSSH con llaves `Ed25519`, `Fail2Ban` en `systemd-journald`, `UFW` + `ufw-docker`, aislamiento de red Docker y backups consistentes en Cloudflare R2 validados con simulacro real de restauración). El sitio web se despliega como **assets estáticos puros** en Cloudflare Workers (0 invocaciones de runtime, cabeceras `CSP` / `HSTS` / `X-Frame-Options: DENY` en [`web/public/_headers`](./web/public/_headers) y pruebas automatizadas con `Vitest` + `Playwright E2E`).

---

## Recorrido por el Repositorio

```text
refergo-platform-showcase/
├── docs/assets/   # Capturas reales de la aplicación en modo claro y oscuro
├── web/           # Sitio estático Astro 5 + Tailwind v4, _headers, Vitest y Playwright E2E
├── sql/           # Esquema, migraciones idempotentes y datos semilla de PostgreSQL
└── workflows/     # 8 definiciones n8n sanitizadas (sin credenciales ni IDs privados)
```

| Carpeta | Guía Detallada | Contenido Principal |
|---|---|---|
| [`./web/`](./web/) | — | Landing, simulador de 3 pasos, Launchpad `#demo`, páginas `/privacidad/` (`D.S. N° 016-2024-JUS`) y `/terminos/`, tests |
| [`./sql/`](./sql/) | [`sql/README.md`](./sql/README.md) | Orden exacto de ejecución de los 6 scripts SQL, tablas y restricciones de `rate_limits` |
| [`./workflows/`](./workflows/) | [`workflows/README.md`](./workflows/README.md) | Mapa de los 8 flujos de `n8n` sanitizados y tabla de placeholders para importación |

---

## Ejecución Local del Frontend (`web/`)

```bash
cd web
npm ci
npm run check          # Validación estática de Astro y TypeScript
npm test               # Pruebas unitarias (Vitest)
npm run deploy:dry-run # Build estático + empaquetado Wrangler
npm run test:e2e       # Pruebas E2E en Playwright (desktop, móvil, cabeceras, JSON-LD)
```

---

## Roadmap de Escalabilidad Multi-Tenant

Al reactivar operaciones comerciales, la arquitectura escala sin reescribir los flujos principales mediante aislamiento **schema-per-tenant**: una tabla central `refergo_bot.tenants` vincula el `accountId` de WhatsApp de cada comercio con su propio esquema aislado en PostgreSQL (`client_<slug>`) para sesiones, pedidos, cuotas y memoria IA, compartiendo en solo-lectura el catálogo central de `941` agencias (`refergo_bot.agencies`).

---

## Licencia

Distribuido bajo **Licencia MIT** — ver [`LICENSE`](./LICENSE). Las marcas mencionadas (`Shalom`, `Olva Courier`, `WhatsApp`, `Yape`, `Plin`) pertenecen a sus respectivos titulares y se citan únicamente con fines de compatibilidad técnica.
