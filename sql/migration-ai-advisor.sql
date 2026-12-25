-- ReferGo Bot - Idempotent migration for Conversational AI Advisor (Chamba Pro IA)
-- Target: internal PostgreSQL instance in Dokploy

BEGIN;

-- 1. Persistent chat memory table compatible with @n8n/n8n-nodes-langchain.memoryPostgresChat (v1.4)
-- Kept as a single unschemaed identifier in public because LangChain double-quotes tableName.
CREATE TABLE IF NOT EXISTS public.refergo_bot_ai_chat_histories (
    id SERIAL PRIMARY KEY,
    session_id VARCHAR(255) NOT NULL,
    message JSONB NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_refergo_bot_ai_chat_histories_session_id
    ON public.refergo_bot_ai_chat_histories (session_id, id DESC);

-- 2. Escalation & qualified lead handoff audit log (Telegram + SMTP fallback)
CREATE TABLE IF NOT EXISTS refergo_bot.ai_escalations (
    id BIGSERIAL PRIMARY KEY,
    phone_number VARCHAR(32) NOT NULL,
    conversation_id VARCHAR(128),
    sender_name VARCHAR(150) NOT NULL DEFAULT '',
    category VARCHAR(40) NOT NULL CHECK (
        category IN (
            'CLOSING_READY',
            'MEETING_REQUEST',
            'UNKNOWN_BUSINESS_FACT',
            'CUSTOM_INTEGRATION_OR_INVOICE',
            'HUMAN_REQUESTED',
            'FRUSTRATION_OR_RISK',
            'OTHER'
        )
    ),
    reason TEXT NOT NULL DEFAULT '',
    customer_message TEXT NOT NULL DEFAULT '',
    bot_bridge_reply TEXT NOT NULL DEFAULT '',
    lead_profile JSONB NOT NULL DEFAULT '{}'::jsonb,
    telegram_notified BOOLEAN NOT NULL DEFAULT FALSE,
    telegram_message_id BIGINT,
    fallback_email_sent BOOLEAN NOT NULL DEFAULT FALSE,
    status VARCHAR(20) NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN', 'HANDLED', 'DISMISSED')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ai_escalations_phone_created
    ON refergo_bot.ai_escalations (phone_number, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_ai_escalations_status_created
    ON refergo_bot.ai_escalations (status, created_at DESC);

COMMIT;
