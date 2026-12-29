-- Erase one verified player atomically, without granting the application DELETE on users.
-- A new registration with a recycled name must never match a stale confirmation.
ALTER TABLE users ADD COLUMN deletion_ref uuid NOT NULL DEFAULT gen_random_uuid();
CREATE TABLE deletion_cleanup (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    batch uuid NOT NULL,
    kind text NOT NULL CHECK (kind IN ('auth','object')),
    resource text NOT NULL,
    created timestamptz NOT NULL DEFAULT now(),
    retry_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX deletion_batch ON deletion_cleanup(batch);
ALTER TABLE deletion_cleanup ENABLE ROW LEVEL SECURITY;

CREATE FUNCTION public.erase_player(admin_name text, player_name text, expected uuid)
RETURNS text LANGUAGE plpgsql SECURITY DEFINER
SET search_path = pg_catalog, public, extensions, pg_temp AS $$
DECLARE
    player users%ROWTYPE;
    old_round record;
    labels jsonb;
    anonymous text := 'Deleted player ' || left(gen_random_uuid()::text, 8);
BEGIN
    PERFORM pg_advisory_xact_lock(79730701);
    IF NOT EXISTS (SELECT 1 FROM users WHERE name::text=admin_name AND model_admin AND NOT banned)
    THEN RETURN 'forbidden'; END IF;
    SELECT * INTO player FROM users WHERE name::text=player_name AND deletion_ref=expected FOR UPDATE;
    IF NOT FOUND OR player.model_admin OR admin_name=player_name THEN RETURN 'protected'; END IF;
    IF EXISTS (SELECT 1 FROM unfinished u JOIN cups c ON c.id=u.cup
        WHERE c.host=player.name OR EXISTS (SELECT 1 FROM entries e WHERE e.cup=u.cup AND e.member=player.name))
    THEN RETURN 'running'; END IF;

    IF player.auth_id IS NOT NULL THEN
        INSERT INTO deletion_cleanup(batch,kind,resource) VALUES(expected,'auth',player.auth_id::text);
    END IF;
    DELETE FROM sessions WHERE lower(name)=lower(player_name);
    DELETE FROM agent_keys WHERE lower(owner)=lower(player_name);
    DELETE FROM agent_usage WHERE lower(owner)=lower(player_name);
    DELETE FROM arena_comments WHERE author=player.name;
    WITH removed AS (
        DELETE FROM arena_matches WHERE left_owner=player.name OR right_owner=player.name RETURNING object_key
    ) INSERT INTO deletion_cleanup(batch,kind,resource) SELECT expected,'object',object_key FROM removed;
    WITH removed AS (
        DELETE FROM agent_runs WHERE lower(owner)=lower(player_name) RETURNING object_key
    ) INSERT INTO deletion_cleanup(batch,kind,resource)
        SELECT expected,'object',object_key FROM removed WHERE object_key IS NOT NULL;

    -- Keep the bracket and scores, but remove affected recordings and player labels.
    FOR old_round IN SELECT cup,game,summary,object_key FROM results
        WHERE strpos(lower(summary),lower(player_name))>0 FOR UPDATE
    LOOP
        SELECT jsonb_agg(CASE WHEN lower(split_part(label,' · ',2))=lower(player_name)
            THEN 'Deleted robot ' || left(md5(anonymous || label), 8) ELSE label END ORDER BY position_id)
        INTO labels FROM jsonb_array_elements_text(old_round.summary::jsonb->'names')
            WITH ORDINALITY AS names(label,position_id);
        IF labels IS NOT NULL AND labels <> (old_round.summary::jsonb->'names') THEN
            IF old_round.object_key IS NOT NULL THEN
                INSERT INTO deletion_cleanup(batch,kind,resource) VALUES(expected,'object',old_round.object_key);
            END IF;
            UPDATE results SET summary=jsonb_set(summary::jsonb,'{names}',labels)::text,
                object_key=NULL,replay=NULL WHERE cup=old_round.cup AND game=old_round.game;
        END IF;
    END LOOP;
    DELETE FROM entries WHERE member=player.name;
    DELETE FROM invites WHERE member=player.name;
    DELETE FROM entries WHERE cup IN (SELECT id FROM cups WHERE host=player.name
        AND NOT EXISTS (SELECT 1 FROM results WHERE cup=cups.id));
    DELETE FROM invites WHERE cup IN (SELECT id FROM cups WHERE host=player.name
        AND NOT EXISTS (SELECT 1 FROM results WHERE cup=cups.id));
    DELETE FROM cup_errors WHERE cup IN (SELECT id FROM cups WHERE host=player.name);
    DELETE FROM cups WHERE host=player.name AND NOT EXISTS (SELECT 1 FROM results WHERE cup=cups.id);
    UPDATE cups SET host=anonymous WHERE host=player.name;
    DELETE FROM published_robots WHERE owner=player.name;
    DELETE FROM robot_registry WHERE owner=player.name;
    DELETE FROM model_reports WHERE reporter=player.name OR model IN (SELECT id FROM robot_models WHERE owner=player.name);
    DELETE FROM robot_models WHERE owner=player.name;
    UPDATE robot_models SET reviewer=NULL WHERE reviewer=player.name;
    DELETE FROM seats WHERE student=player.name OR school=player.name;
    DELETE FROM schools WHERE owner=player.name;
    UPDATE sandbox_orders SET owner=NULL WHERE owner=player.name;
    DELETE FROM eula_acceptances WHERE username=player.name;
    UPDATE account_actions SET actor=anonymous WHERE actor=player.name;
    UPDATE account_actions SET target=anonymous WHERE target=player.name;
    INSERT INTO account_actions(actor,target,action) VALUES(admin_name,anonymous,'delete');
    -- Account email history, pending changes and password alerts cascade.
    DELETE FROM users WHERE deletion_ref=expected AND name=player.name;
    RETURN 'deleted';
END $$;
REVOKE ALL ON FUNCTION public.erase_player(text,text,uuid) FROM PUBLIC;
