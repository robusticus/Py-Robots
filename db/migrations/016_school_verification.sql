-- Pending requests must not reserve someone else's institutional address.
ALTER TABLE schools DROP CONSTRAINT IF EXISTS schools_email_key;
CREATE UNIQUE INDEX verified_school_email ON schools(lower(email)) WHERE verified=1;
ALTER TABLE schools ADD COLUMN code_digest TEXT,
    ADD COLUMN code_expires BIGINT,
    ADD COLUMN code_attempts INTEGER NOT NULL DEFAULT 0;
UPDATE schools SET verified=0 WHERE paid=0 AND verified=1;
