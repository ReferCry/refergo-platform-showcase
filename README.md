# ReferGo — Platform Engineering Showcase

B2B WhatsApp conversational automation platform and Peruvian logistics engine combining a **zero-LLM Turn-1 router**, an **atomic PostgreSQL state machine**, a **weekly-synced catalog of 941 active pickup agencies** (511 Shalom + 430 Olva Courier across 25 departments), **AI voice/text handling with prompt-injection defenses**, and a **100% static Cloudflare Edge showcase frontend**.

> **Portfolio Mode Notice:** Commercial onboarding is currently paused. This repository is a **sanitized engineering snapshot** containing the live static web source, PostgreSQL schemas/migrations, and scrubbed n8n workflow definitions (all credentials, tokens, personal identifiers, and infrastructure secrets replaced with placeholders).

## Live Links

| Surface | URL |
|---|---|
| **Live Web Showcase** | https://refergo.refer-pc.dev/ |
| **Live WhatsApp Sandbox** | https://wa.me/51901688744 *(use synthetic fixture `12345678` — zero real DNI lookups)* |
| **Privacy & Sandbox Terms** | https://refergo.refer-pc.dev/privacidad/ · https://refergo.refer-pc.dev/terminos/ |

---

## Architecture Overview

```mermaid
flowchart LR
    Visitor["Visitor / Recruiter"] -->|"HTTPS + CSP/HSTS"| Web["Cloudflare Workers (Static Astro 5)"]
    Visitor -->|"WhatsApp Sandbox"| Zernio["Zernio WhatsApp Coexistence (Free Tier)"]
    Zernio -->|"HMAC-SHA256 + accountId Guard"| N8N["n8n Workflow Engine (Docker / VPS)"]
    N8N -->|"Zero-LLM Router + 45m TTL"| PG[("PostgreSQL (941 Agencies + State Machine)")]
    N8N -->|"Bounded <untrusted_context>"| Gemini["Gemini API (Capped Output & Fail-Closed Limits)"]
```

---

## Core Systems Engineering Highlights

| Decision | Problem Solved | Implementation |
|---|---|---|
| **Atomic PostgreSQL State Machine** | Webhook retries, stale sessions, and bots talking over human agents | Dual-key webhook deduplication (`processed_events`), `ON CONFLICT` 45-minute auto-expiry, `GREATEST()` 30-minute human takeover lock, and `created_now` order idempotency in [`sql/`](./sql/) |
| **Prompt-Injection Defense & Cost Caps** | Unbounded LLM bills, spam drains, and prompt injection via voice/text | `<untrusted_context>` isolation + deterministic output sanitizer, per-phone-first fail-closed rate limits (`3` audio / `12` AI per day), global daily/monthly breakers (`80` AI/day, `850` outbound msgs/month under Meta's 1,000-msg free tier), and single-notice spam dropping |
| **Zero-LLM Geospatial Agency Sync** | Hallucinated agency addresses and broken external APIs | Weekly deterministic sync of **941 active agencies** (511 Shalom + 430 Olva Courier across 25 departments) with `SCHEMA_DRIFT` / `BELOW_MIN_FLOOR` circuit breakers preserving curated local references, Haversine GPS ranking, and accent-insensitive text fallback |
| **Hardened VPS + Pure Static Edge** | Unnecessary server surface and silent backup corruption | Hardened Debian 13 VPS (`sshd` first-match-wins fix, `fail2ban` systemd backend, `ufw-docker`, consistent volume backups to R2) paired with a pure static Cloudflare Workers site (0 runtime bindings, strict `CSP`/`HSTS`/`X-Frame-Options` in `web/public/_headers`) |

---

## Repository Structure

```text
refergo-platform-showcase/
├── web/          # Astro 5 + Tailwind v4 static site, security headers, Vitest & Playwright E2E
├── sql/          # Idempotent PostgreSQL schema, migrations, rate-limit guardrails, and seed data
└── workflows/    # 8 sanitized n8n workflow JSONs (credentials & private IDs replaced with placeholders)
```

| Workflow JSON | Responsibility |
|---|---|
| `receive-zernio-whatsapp-events.json` | HMAC-SHA256 + `accountId` gate, idempotency, human takeover lock, zero-LLM Turn-1 opener, fail-closed rate limits |
| `process-shipping-turn.json` | Deterministic shipping state machine, fixture-only DNI sandbox (`12345678`), agency selection, idempotent demo order creation |
| `process-ai-advisor-turn.json` | Multi-vertical AI simulations (`#CITA-DEMO`, `#PED-DEMO`, `#LEAD-DEMO`), `<untrusted_context>`, audio size cap, output sanitizer |
| `validate-peruvian-dni.json` | Interchangeable `IdentityValidator` adapter with synthetic fixture mode and zero retries on HTTP 4xx |
| `find-nearest-agencies.json` | Haversine GPS ranking + accent-insensitive tokenized text fallback over `refergo_bot.agencies` |
| `send-zernio-whatsapp-message.json` | Fail-closed 850/month global Meta outbound counter, non-retrying `POST`, and `bot_msg:<id>` echo tracking |
| `purge-expired-demo-data.json` | Daily automated cleanup aligned with Peru Ley N° 29733 (7-day demo/PII purge, 30-day chat purge, 45-day monthly counter retention) |
| `sync-agencies-to-postgres.json` | Atomic upsert core protecting curated local references with 2-strike deactivation and sync audit logs |

---

## Local Verification (`web/`)

```bash
cd web
npm ci
npm run check          # Astro / TypeScript check
npm test               # Vitest unit tests (data integrity & privacy scrub)
npm run deploy:dry-run # Build static assets + Wrangler dry-run
npm run test:e2e       # Playwright E2E (desktop 1440px, mobile 375px, headers, JSON-LD)
```

---

## Production Scaling Roadmap (Multi-Tenant Design)

When reactivating commercial operations, the architecture scales cleanly without rewriting core flows via **schema-per-tenant isolation**: a central `refergo_bot.tenants` registry maps each store's WhatsApp `accountId` to an isolated PostgreSQL schema (`client_<slug>`) containing its own sessions, orders, rate limits, and chat memory, while sharing the read-only `refergo_bot.agencies` (941-office) catalog.

---

## License

MIT License — see [`LICENSE`](./LICENSE). Brand mentions (`Shalom`, `Olva Courier`, `WhatsApp`, `Yape`, `Plin`) denote technical compatibility only.
