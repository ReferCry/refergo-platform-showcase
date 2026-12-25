-- ReferGo Bot - Idempotent migration for periodic Shalom/Olva agency sync
-- Target: internal PostgreSQL instance in Dokploy (schema: refergo_bot)

BEGIN;

-- 1. Extend refergo_bot.agencies with sync metadata, curation protection, and soft-deactivation tracking
ALTER TABLE refergo_bot.agencies
    ADD COLUMN IF NOT EXISTS source VARCHAR(30) NOT NULL DEFAULT 'manual',
    ADD COLUMN IF NOT EXISTS source_hash VARCHAR(64),
    ADD COLUMN IF NOT EXISTS last_seen_at TIMESTAMPTZ,
    ADD COLUMN IF NOT EXISTS needs_review BOOLEAN NOT NULL DEFAULT FALSE,
    ADD COLUMN IF NOT EXISTS reference_curated BOOLEAN NOT NULL DEFAULT FALSE,
    ADD COLUMN IF NOT EXISTS metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    ADD COLUMN IF NOT EXISTS missing_streak INTEGER NOT NULL DEFAULT 0;

CREATE UNIQUE INDEX IF NOT EXISTS idx_agencies_external_code
    ON refergo_bot.agencies (external_code)
    WHERE external_code IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_agencies_brand_needs_review
    ON refergo_bot.agencies (brand, needs_review)
    WHERE needs_review = TRUE;

-- 2. Audit log table for every sync execution (dry-run or live)
CREATE TABLE IF NOT EXISTS refergo_bot.agency_sync_runs (
    id BIGSERIAL PRIMARY KEY,
    brand VARCHAR(20) NOT NULL CHECK (brand IN ('shalom', 'olva')),
    provider VARCHAR(50) NOT NULL,
    status VARCHAR(30) NOT NULL CHECK (status IN ('running', 'success', 'aborted_circuit_breaker', 'error')),
    dry_run BOOLEAN NOT NULL DEFAULT FALSE,
    fetched_count INTEGER NOT NULL DEFAULT 0,
    inserted_count INTEGER NOT NULL DEFAULT 0,
    updated_count INTEGER NOT NULL DEFAULT 0,
    deactivated_count INTEGER NOT NULL DEFAULT 0,
    diff_summary JSONB NOT NULL DEFAULT '{}'::jsonb,
    started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    finished_at TIMESTAMPTZ,
    error_message TEXT
);

CREATE INDEX IF NOT EXISTS idx_agency_sync_runs_brand_started
    ON refergo_bot.agency_sync_runs (brand, started_at DESC);

COMMIT;
