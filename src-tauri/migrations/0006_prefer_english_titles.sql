-- One-time backfill: earlier imports stored the anime's default (often
-- romaji/Japanese) title as display_title. Prefer the English title where
-- MAL has one, for every season group that already exists.
UPDATE season_groups
SET display_title = (
  SELECT COALESCE(NULLIF(a.title_english, ''), a.title)
  FROM anime a
  WHERE a.anime_id = season_groups.representative_anime_id
)
WHERE representative_anime_id IS NOT NULL
  AND EXISTS (
    SELECT 1 FROM anime a WHERE a.anime_id = season_groups.representative_anime_id
  );
