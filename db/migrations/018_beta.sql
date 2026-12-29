-- Track new account dates and payment events without inventing historical timestamps.
ALTER TABLE users ADD COLUMN registered_at TIMESTAMPTZ;
ALTER TABLE users ALTER COLUMN registered_at SET DEFAULT now();
ALTER TABLE results ADD COLUMN object_key TEXT;
CREATE TABLE support_events (
    id BIGSERIAL PRIMARY KEY, created TIMESTAMPTZ DEFAULT now(),
    kind TEXT NOT NULL, cents INTEGER NOT NULL, simulated BOOLEAN NOT NULL
);
CREATE TABLE admin_alerts (
    id BIGSERIAL PRIMARY KEY, created TIMESTAMPTZ DEFAULT now(),
    category TEXT NOT NULL, detail TEXT NOT NULL
);
CREATE INDEX alerts_by_date ON admin_alerts(created DESC);
CREATE INDEX arena_expiry ON arena_matches(created);
ALTER TABLE support_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_alerts ENABLE ROW LEVEL SECURITY;
