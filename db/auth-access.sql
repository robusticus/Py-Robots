-- Return only the facts needed for recovery. No direct reads of auth.users or auth.sessions.
CREATE SCHEMA IF NOT EXISTS pyrobots_private AUTHORIZATION postgres;
REVOKE ALL ON SCHEMA pyrobots_private FROM PUBLIC, pyrobots_app, anon, authenticated, service_role;
GRANT USAGE ON SCHEMA pyrobots_private TO pyrobots_app;
CREATE OR REPLACE FUNCTION pyrobots_private.confirmed(uid uuid) RETURNS boolean
    LANGUAGE sql STABLE STRICT SECURITY DEFINER SET search_path = pg_catalog, pg_temp
    AS $$ SELECT EXISTS (SELECT 1 FROM auth.users WHERE id=uid AND email_confirmed_at IS NOT NULL) $$;
CREATE OR REPLACE FUNCTION pyrobots_private.active_session(sid uuid, uid uuid) RETURNS boolean
    LANGUAGE sql STABLE STRICT SECURITY DEFINER SET search_path = pg_catalog, pg_temp
    AS $$ SELECT EXISTS (SELECT 1 FROM auth.sessions WHERE id=sid AND user_id=uid) $$;
REVOKE ALL ON FUNCTION pyrobots_private.confirmed(uuid), pyrobots_private.active_session(uuid,uuid)
    FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION pyrobots_private.confirmed(uuid), pyrobots_private.active_session(uuid,uuid) TO pyrobots_app;
