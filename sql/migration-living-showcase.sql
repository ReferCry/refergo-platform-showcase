-- ReferGo Bot - Idempotent migration for Living Showcase Multi-Rubro, Rate Limits, Error Throttling & Ley N° 29733 Hygiene
-- Target: internal PostgreSQL instance in Dokploy (schema: refergo_bot + public.refergo_bot_ai_chat_histories)

BEGIN;

-- 1. Demo isolation flag on refergo_bot.orders
ALTER TABLE refergo_bot.orders
    ADD COLUMN IF NOT EXISTS is_demo BOOLEAN NOT NULL DEFAULT FALSE;

CREATE INDEX IF NOT EXISTS idx_orders_is_demo_created
    ON refergo_bot.orders (created_at)
    WHERE is_demo = TRUE;

-- 2. Daily per-phone rate limits (America/Lima day bucket)
CREATE TABLE IF NOT EXISTS refergo_bot.rate_limits (
    phone_number VARCHAR(64) NOT NULL,
    metric VARCHAR(32) NOT NULL CHECK (metric IN ('ai_turns', 'audio_turns', 'real_dni_lookups')),
    bucket_date DATE NOT NULL DEFAULT (NOW() AT TIME ZONE 'America/Lima')::date,
    count INTEGER NOT NULL DEFAULT 0 CHECK (count >= 0),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (phone_number, metric, bucket_date)
);

CREATE INDEX IF NOT EXISTS idx_rate_limits_bucket_date
    ON refergo_bot.rate_limits (bucket_date);

-- 3. Failed deliveries & LLM error audit log
CREATE TABLE IF NOT EXISTS refergo_bot.failed_deliveries (
    id BIGSERIAL PRIMARY KEY,
    workflow_id VARCHAR(64) NOT NULL,
    phone_number VARCHAR(64) NOT NULL,
    conversation_id VARCHAR(128),
    error_code VARCHAR(64) NOT NULL,
    error_summary TEXT NOT NULL DEFAULT '',
    payload_meta JSONB NOT NULL DEFAULT '{}'::jsonb,
    resolved BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_failed_deliveries_phone_created
    ON refergo_bot.failed_deliveries (phone_number, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_failed_deliveries_created_at
    ON refergo_bot.failed_deliveries (created_at);

-- 4. 15-minute alert storm throttle table
CREATE TABLE IF NOT EXISTS refergo_bot.system_alerts_throttle (
    alert_key VARCHAR(128) PRIMARY KEY,
    last_sent_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    suppressed_count INTEGER NOT NULL DEFAULT 0,
    last_error_summary TEXT NOT NULL DEFAULT ''
);

-- 5. Purge index on LangChain Postgres chat histories
CREATE INDEX IF NOT EXISTS idx_refergo_bot_ai_chat_histories_created_at
    ON public.refergo_bot_ai_chat_histories (created_at);

-- 6. Safely widen phone_number / customer_phone from VARCHAR(32) to VARCHAR(64) for Meta BSUIDs
DO $$
BEGIN
    IF EXISTS (
        SELECT 1
        FROM information_schema.columns
        WHERE table_schema = 'refergo_bot'
          AND table_name = 'bot_sessions'
          AND column_name = 'phone_number'
          AND character_maximum_length IS NOT NULL
          AND character_maximum_length < 64
    ) THEN
        ALTER TABLE refergo_bot.bot_sessions
            ALTER COLUMN phone_number TYPE VARCHAR(64);
    END IF;

    IF EXISTS (
        SELECT 1
        FROM information_schema.columns
        WHERE table_schema = 'refergo_bot'
          AND table_name = 'orders'
          AND column_name = 'customer_phone'
          AND character_maximum_length IS NOT NULL
          AND character_maximum_length < 64
    ) THEN
        ALTER TABLE refergo_bot.orders
            ALTER COLUMN customer_phone TYPE VARCHAR(64);
    END IF;

    IF EXISTS (
        SELECT 1
        FROM information_schema.columns
        WHERE table_schema = 'refergo_bot'
          AND table_name = 'ai_escalations'
          AND column_name = 'phone_number'
          AND character_maximum_length IS NOT NULL
          AND character_maximum_length < 64
    ) THEN
        ALTER TABLE refergo_bot.ai_escalations
            ALTER COLUMN phone_number TYPE VARCHAR(64);
    END IF;
END $$;

COMMIT;
