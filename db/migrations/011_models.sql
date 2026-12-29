-- Store model submissions, reviewer decisions and reports separately from garage data.
ALTER TABLE users ADD COLUMN model_admin BOOLEAN NOT NULL DEFAULT false;
CREATE TABLE robot_models (
 id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 owner CITEXT NOT NULL REFERENCES users(name), slot INTEGER,
 robot TEXT NOT NULL, version INTEGER NOT NULL, design TEXT NOT NULL,
 status TEXT NOT NULL CHECK (status IN ('draft','pending','approved','rejected','suspended','deleted')),
 created DOUBLE PRECISION NOT NULL, reviewer CITEXT, reviewed DOUBLE PRECISION,
 reason TEXT, warned BOOLEAN NOT NULL DEFAULT false, mailed BOOLEAN NOT NULL DEFAULT false
);
CREATE INDEX models_robot ON robot_models(owner,slot,id DESC);
CREATE INDEX models_queue ON robot_models(status,id DESC);
CREATE UNIQUE INDEX one_pending_model ON robot_models(owner,slot) WHERE status='pending';
CREATE UNIQUE INDEX one_draft_model ON robot_models(owner,slot) WHERE status='draft';
CREATE TABLE model_reports (
 model INTEGER REFERENCES robot_models(id), reporter CITEXT REFERENCES users(name),
 reason TEXT NOT NULL, created DOUBLE PRECISION NOT NULL,
 PRIMARY KEY (model,reporter)
);
