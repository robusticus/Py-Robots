-- Record which agreement each player accepted at registration.
CREATE TABLE IF NOT EXISTS eula_acceptances (
 username CITEXT NOT NULL,
 version TEXT NOT NULL,
 accepted_at DOUBLE PRECISION NOT NULL,
 PRIMARY KEY (username, version)
);
