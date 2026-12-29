-- Keep former names so robot deletion can locate recordings made before a rename.
ALTER TABLE robot_registry ADD COLUMN IF NOT EXISTS aliases TEXT NOT NULL DEFAULT '[]';
