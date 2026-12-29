-- Only successful assignments go into history. The initial observation
-- of an existing address is not necessarily the account creation time.
CREATE TABLE account_email_history (
    id BIGSERIAL PRIMARY KEY,
    owner CITEXT NOT NULL REFERENCES users(name) ON DELETE CASCADE,
    email TEXT NOT NULL,
    recorded_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX account_addresses ON account_email_history(owner,id);
INSERT INTO account_email_history(owner,email)
    SELECT name,email FROM users WHERE email IS NOT NULL;
CREATE FUNCTION record_account_email() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    IF NEW.email IS NOT NULL AND (TG_OP='INSERT' OR lower(OLD.email) IS DISTINCT FROM lower(NEW.email)) THEN
        INSERT INTO account_email_history(owner,email) VALUES(NEW.name,NEW.email);
    END IF;
    RETURN NEW;
END;
$$;
CREATE TRIGGER track_account_email AFTER INSERT OR UPDATE OF email ON users
    FOR EACH ROW EXECUTE FUNCTION record_account_email();

CREATE TABLE account_email_changes (
    owner CITEXT PRIMARY KEY REFERENCES users(name) ON DELETE CASCADE,
    previous TEXT NOT NULL, proposed TEXT NOT NULL,
    old_digest TEXT UNIQUE, new_digest TEXT UNIQUE, expires DOUBLE PRECISION NOT NULL
);
CREATE TABLE password_alerts (
    owner CITEXT PRIMARY KEY REFERENCES users(name) ON DELETE CASCADE,
    email TEXT NOT NULL, digest TEXT UNIQUE, expires DOUBLE PRECISION NOT NULL,
    delivered BOOLEAN NOT NULL DEFAULT false
);
ALTER TABLE account_email_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE account_email_changes ENABLE ROW LEVEL SECURITY;
ALTER TABLE password_alerts ENABLE ROW LEVEL SECURITY;
