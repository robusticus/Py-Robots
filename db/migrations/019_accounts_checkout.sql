-- Keep sandbox fulfillment, moderation history and private practice notes separate from live revenue.
ALTER TABLE users ADD COLUMN banned boolean NOT NULL DEFAULT false;
ALTER TABLE users ADD COLUMN premium_override boolean;
CREATE TABLE account_actions (actor citext, target citext, action text, created timestamptz DEFAULT now());
CREATE TABLE sandbox_orders (id text PRIMARY KEY, owner citext REFERENCES users(name), kind text NOT NULL,
    cents integer NOT NULL, paid boolean NOT NULL DEFAULT false, created timestamptz DEFAULT now());
CREATE TABLE agent_notes (id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    match_id text REFERENCES agent_runs(id) ON DELETE CASCADE, note text NOT NULL, created timestamptz DEFAULT now());
CREATE INDEX agent_notes_match ON agent_notes(match_id);
ALTER TABLE account_actions ENABLE ROW LEVEL SECURITY;
ALTER TABLE sandbox_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE agent_notes ENABLE ROW LEVEL SECURITY;
