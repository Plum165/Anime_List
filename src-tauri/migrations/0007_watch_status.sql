-- Replaces the binary is_completed flag with a real MAL-style watch status.
-- The binary flag was a deliberate simplification back when the only signal
-- we had was a spreadsheet's Watched 1/0 column; manual entries can now
-- supply real status data directly, so the richer enum is worth having.
ALTER TABLE season_groups ADD COLUMN watch_status TEXT NOT NULL DEFAULT 'plan_to_watch'
  CHECK (watch_status IN ('watching', 'completed', 'plan_to_watch', 'dropped', 'on_hold'));

UPDATE season_groups SET watch_status = 'completed' WHERE is_completed = 1;
UPDATE season_groups SET watch_status = 'plan_to_watch' WHERE is_completed = 0;

ALTER TABLE season_groups DROP COLUMN is_completed;
