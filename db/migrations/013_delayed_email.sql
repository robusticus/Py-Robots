-- Support delayed email changes when the player has lost access to the previous address.
ALTER TABLE account_email_changes
    ADD COLUMN delayed BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN activate_at DOUBLE PRECISION,
    ADD CONSTRAINT verified_before_activation CHECK (
        activate_at IS NULL OR (delayed AND new_digest IS NULL AND old_digest IS NOT NULL)
    );
CREATE INDEX pending_email_activation ON account_email_changes(activate_at)
    WHERE activate_at IS NOT NULL;
