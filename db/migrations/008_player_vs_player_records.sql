-- Earlier practice totals include stock opponents and cannot be reliably separated.
ALTER TABLE robot_registry ADD COLUMN IF NOT EXISTS pvp_wins INTEGER NOT NULL DEFAULT 0;
ALTER TABLE robot_registry ADD COLUMN IF NOT EXISTS pvp_losses INTEGER NOT NULL DEFAULT 0;
