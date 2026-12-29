-- Reserve robot names globally and track results by owner and garage slot.
CREATE TABLE IF NOT EXISTS robot_registry (
    owner CITEXT NOT NULL,
    slot INTEGER NOT NULL,
    name CITEXT NOT NULL UNIQUE,
    wins INTEGER NOT NULL DEFAULT 0,
    losses INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (owner, slot)
);
