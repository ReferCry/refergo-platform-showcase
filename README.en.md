<div align="center">
  <img src="./web/public/brand/logo-full.svg" alt="ReferGo — Intelligent Automation" width="240" />

  <h3>B2B WhatsApp Conversational Platform &amp; Logistics Engine</h3>

  <p>
    <a href="./README.md">🇪🇸 Leer en Español (Principal)</a> · <strong>🇺🇸 English</strong>
  </p>

  <p>
    <a href="https://refergo.refer-pc.dev/"><strong>Live Web Showcase</strong></a> ·
    <a href="https://wa.me/51901688744?text=Hola%20ReferGo%2C%20quiero%20probar%20la%20automatizaci%C3%B3n%20por%20WhatsApp%20en%20el%20sandbox%20en%20vivo."><strong>Live WhatsApp Sandbox</strong></a> ·
    <a href="./sql/README.md"><strong>SQL Schema</strong></a> ·
    <a href="./workflows/README.md"><strong>n8n Workflows</strong></a>
  </p>

  <img src="./docs/assets/01-hero-light.png" alt="ReferGo live web showcase preview" width="880" />
</div>

> **Portfolio Mode Notice:** Commercial onboarding is currently paused. This repository is a **sanitized engineering snapshot** containing the live static web source, PostgreSQL schemas/migrations, and 8 scrubbed n8n workflow definitions (all credentials, tokens, personal identifiers, and private infrastructure values replaced with placeholders). In the WhatsApp sandbox, real ID lookups are disabled for privacy (use the synthetic fixture button `12345678`).

## Architecture Overview

```mermaid
flowchart LR
    Visitor["Visitor / Recruiter"] -->|"HTTPS + CSP/HSTS"| Web["Cloudflare Workers (Static Astro 5)"]
    Visitor -->|"WhatsApp Sandbox"| Zernio["Zernio WhatsApp Coexistence (Free Tier)"]
    Zernio -->|"HMAC-SHA256 + accountId Guard"| N8N["n8n Workflow Engine (Docker / VPS)"]
    N8N -->|"Zero-LLM Router + 45m TTL"| PG[("PostgreSQL (941 Agencies + State Machine)")]
    N8N -->|"Bounded <untrusted_context>"| Gemini["Gemini API (Capped Output & Fail-Closed Limits)"]
```

## Core Engineering Highlights

- **Atomic PostgreSQL State Machine:** Dual-key webhook deduplication, `ON CONFLICT` 45-minute session expiry, `GREATEST()` 30-minute human takeover lock, and `created_now` order idempotency ([`sql/`](./sql/)).
- **Prompt-Injection Defense & Fail-Closed Cost Caps:** `<untrusted_context>` isolation + deterministic output sanitizer, per-phone-first rate limits (`3` audio / `12` AI per day), global breakers (`80` AI/day, `850` outbound msgs/month under Meta's 1,000-msg free tier), and single-notice spam dropping.
- **Zero-LLM Geospatial Sync (`941` Agencies):** Weekly deterministic sync of `511` Shalom + `430` Olva Courier branches across 25 departments in Peru with `SCHEMA_DRIFT` / `BELOW_MIN_FLOOR` guards, Haversine GPS ranking, and accent-insensitive text fallback.
- **Hardened VPS + Pure Static Edge:** Hardened Debian 13 VPS (`sshd`, `fail2ban` systemd, `ufw-docker`, R2 backups) paired with a pure static Cloudflare Workers site (strict `CSP`/`HSTS`/`X-Frame-Options: DENY` in [`web/public/_headers`](./web/public/_headers)).

## Repository Structure

```text
refergo-platform-showcase/
├── docs/assets/   # Live light/dark product screenshots
├── web/           # Astro 5 + Tailwind v4 static site, _headers, Vitest & Playwright E2E
├── sql/           # Idempotent PostgreSQL schema, migrations, rate-limit guardrails, and seed data
└── workflows/     # 8 sanitized n8n workflow JSONs (placeholders for credentials & private IDs)
```

## Local Verification (`web/`)

```bash
cd web
npm ci
npm run check          # Astro / TypeScript check
npm test               # Vitest unit tests
npm run deploy:dry-run # Build static assets + Wrangler dry-run
npm run test:e2e       # Playwright E2E tests
```

## Production Scaling Roadmap (Multi-Tenant Design)

When reactivating commercial operations, the system scales via **schema-per-tenant isolation**: a central `refergo_bot.tenants` registry maps each store's WhatsApp `accountId` to its own PostgreSQL schema (`client_<slug>`) while sharing the read-only `refergo_bot.agencies` (`941`-office) catalog.

## License

MIT License — see [`LICENSE`](./LICENSE).
