-- Store Arena match metadata and comments while replay frames live in object storage.
CREATE TABLE arena_matches (
    id TEXT PRIMARY KEY,
    created BIGINT NOT NULL,
    left_owner CITEXT NOT NULL,
    left_slot INTEGER NOT NULL,
    right_owner CITEXT NOT NULL,
    right_slot INTEGER NOT NULL,
    left_bot TEXT NOT NULL,
    right_bot TEXT NOT NULL,
    winner INTEGER NOT NULL CHECK (winner IN (0, 1)),
    object_key TEXT NOT NULL UNIQUE,
    CHECK (left_owner <> right_owner),
    FOREIGN KEY (left_owner, left_slot) REFERENCES robot_registry(owner, slot)
        ON UPDATE CASCADE DEFERRABLE INITIALLY DEFERRED,
    FOREIGN KEY (right_owner, right_slot) REFERENCES robot_registry(owner, slot)
        ON UPDATE CASCADE DEFERRABLE INITIALLY DEFERRED
);
CREATE INDEX arena_left_history ON arena_matches(left_owner, created DESC, id DESC);
CREATE INDEX arena_right_history ON arena_matches(right_owner, created DESC, id DESC);
CREATE INDEX arena_all_history ON arena_matches(created DESC, id DESC);

CREATE TABLE arena_comments (
    id BIGSERIAL PRIMARY KEY,
    match_id TEXT NOT NULL REFERENCES arena_matches(id) ON DELETE CASCADE,
    author CITEXT NOT NULL,
    created BIGINT NOT NULL,
    body TEXT NOT NULL CHECK (char_length(body) BETWEEN 1 AND 1000)
);
CREATE INDEX arena_thread ON arena_comments(match_id, id);
ALTER TABLE arena_matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE arena_comments ENABLE ROW LEVEL SECURITY;
