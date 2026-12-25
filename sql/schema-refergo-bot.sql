-- ReferGo Bot - Base schema for WhatsApp deterministic Plan Básico (n8n + Zernio Coexistence)
-- Target: existing internal PostgreSQL instance in Dokploy (isolated from n8n internal tables)

CREATE SCHEMA IF NOT EXISTS refergo_bot;

-- 1. Conversational state machine and Coexistence human-takeover lock
CREATE TABLE IF NOT EXISTS refergo_bot.bot_sessions (
    phone_number VARCHAR(32) PRIMARY KEY,
    conversation_id VARCHAR(128),
    current_step VARCHAR(40) NOT NULL DEFAULT 'IDLE',
    context_data JSONB NOT NULL DEFAULT '{}'::jsonb,
    human_takeover_until TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Cached agency directory (Shalom / Olva) with curated local references
CREATE TABLE IF NOT EXISTS refergo_bot.agencies (
    id SERIAL PRIMARY KEY,
    brand VARCHAR(20) NOT NULL CHECK (brand IN ('shalom', 'olva')),
    external_code VARCHAR(64),
    name VARCHAR(150) NOT NULL,
    department VARCHAR(80) NOT NULL,
    province VARCHAR(80) NOT NULL,
    district VARCHAR(80) NOT NULL,
    address TEXT NOT NULL,
    reference TEXT NOT NULL DEFAULT '',
    lat DOUBLE PRECISION,
    lng DOUBLE PRECISION,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_agencies_brand_active
    ON refergo_bot.agencies (brand, active);

CREATE INDEX IF NOT EXISTS idx_agencies_district_lower
    ON refergo_bot.agencies (LOWER(district));

-- 3. Validated shipping orders ready for merchant dispatch
CREATE TABLE IF NOT EXISTS refergo_bot.orders (
    id BIGSERIAL PRIMARY KEY,
    customer_phone VARCHAR(32) NOT NULL,
    dni CHAR(8) NOT NULL,
    full_name VARCHAR(200) NOT NULL,
    recipient_phone VARCHAR(15) NOT NULL,
    agency_id INTEGER NOT NULL REFERENCES refergo_bot.agencies(id),
    status VARCHAR(30) NOT NULL DEFAULT 'CONFIRMED',
    raw_payload JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_orders_customer_phone
    ON refergo_bot.orders (customer_phone, created_at DESC);

-- 4. Webhook idempotency log (Zernio X-Zernio-Event-Id deduplication)
CREATE TABLE IF NOT EXISTS refergo_bot.processed_events (
    event_id VARCHAR(128) PRIMARY KEY,
    event_type VARCHAR(64) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_processed_events_created_at
    ON refergo_bot.processed_events (created_at);
