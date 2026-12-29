-- Link local profiles to Supabase Auth while retaining legacy login migration support.
ALTER TABLE users ADD COLUMN auth_id UUID UNIQUE;
CREATE UNIQUE INDEX users_auth_email ON users (lower(email)) WHERE auth_id IS NOT NULL;
