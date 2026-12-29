-- Existing paid schools have no recorded purchase date. Give them one full year.
ALTER TABLE schools ADD COLUMN expires_at BIGINT;
UPDATE schools SET expires_at = floor(extract(epoch FROM now()) * 1000)::bigint + 31536000000
WHERE paid=2000 AND verified=1;
