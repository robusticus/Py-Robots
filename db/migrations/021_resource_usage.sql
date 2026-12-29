-- Keep daily limits independent of deleted cups/comments and track reservations separately from work done.
CREATE TABLE resource_usage (
    owner citext NOT NULL REFERENCES users(name) ON DELETE CASCADE,
    day integer NOT NULL,
    email_changes integer NOT NULL DEFAULT 0,
    comments integer NOT NULL DEFAULT 0,
    created_cups integer NOT NULL DEFAULT 0,
    held integer NOT NULL DEFAULT 0 CHECK (held >= 0),
    played integer NOT NULL DEFAULT 0,
    PRIMARY KEY(owner,day)
);
ALTER TABLE resource_usage ENABLE ROW LEVEL SECURITY;
ALTER TABLE agent_usage ADD COLUMN premium_used integer NOT NULL DEFAULT 0;
