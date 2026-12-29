-- Record how many rounds to play for each tournament matchup.
ALTER TABLE cups ADD COLUMN IF NOT EXISTS series_rounds INTEGER NOT NULL DEFAULT 3
    CHECK (series_rounds IN (1,3,5,7,9));
