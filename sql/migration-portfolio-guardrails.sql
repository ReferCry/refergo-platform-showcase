-- Portfolio showcase cost-guardrail migration (idempotent)
-- Extends refergo_bot.rate_limits metric CHECK constraint to support monthly Meta outbound cap tracking.

BEGIN;

DO $$
DECLARE
  v_constraint_name text;
BEGIN
  FOR v_constraint_name IN
    SELECT conname
    FROM pg_constraint
    WHERE conrelid = 'refergo_bot.rate_limits'::regclass
      AND contype = 'c'
      AND pg_get_constraintdef(oid) LIKE '%metric%'
  LOOP
    EXECUTE format('ALTER TABLE refergo_bot.rate_limits DROP CONSTRAINT %I', v_constraint_name);
  END LOOP;

  ALTER TABLE refergo_bot.rate_limits
    ADD CONSTRAINT rate_limits_metric_check
    CHECK (metric IN ('ai_turns', 'audio_turns', 'real_dni_lookups', 'wa_outbound_msgs'));
END $$;

COMMIT;
