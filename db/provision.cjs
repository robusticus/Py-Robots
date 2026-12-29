// Operator-only provisioning. The HTTP server never receives this connection.
const { Client } = require('pg')
const fs = require('node:fs/promises')
const path = require('node:path')
const { tables, applyGrants } = require('./permissions.cjs')
const { migrate } = require('./schema.cjs')

function validatePair(operator, runtime) {
    const admin = new URL(operator)
    const app = new URL(runtime)
    const password = decodeURIComponent(app.password)
    if (
        !/^postgres(?:\.[a-z0-9]{20})?$/.test(admin.username) ||
        app.username !== admin.username.replace(/^postgres/, 'pyrobots_app') ||
        !admin.password ||
        password.length < 24 ||
        password === decodeURIComponent(admin.password) ||
        /REPLACE_ME|ENCODED_PASSWORD/.test(password)
    )
        throw Error('Expected separate operator and application logins.')
    admin.username = app.username
    admin.password = app.password
    if (admin.href !== app.href) throw Error('Database targets do not match.')
    return password
}

async function provision(operator, runtime, { dryRun = false } = {}) {
    const password = validatePair(operator, runtime)
    const client = new Client({ connectionString: operator, connectionTimeoutMillis: 10000 })
    await client.connect()
    try {
        await client.query('BEGIN')
        await client.query(
            "SET LOCAL lock_timeout='8s'; SET LOCAL search_path=public,extensions; SELECT pg_advisory_xact_lock(79730702)",
        )
        const {
            rows: [state],
        } = await client.query(`SELECT current_user AS login,
            to_regclass('public.schema_migrations') IS NOT NULL AS initialized,
            to_regclass('auth.users') IS NOT NULL AND to_regclass('auth.sessions') IS NOT NULL AS auth`)
        if (state.login !== 'postgres' || !state.auth)
            throw Error('Expected the Supabase operator.')
        const roles =
            await client.query(`SELECT rolname,rolsuper,rolcreaterole,rolcreatedb,rolreplication,rolbypassrls,
            shobj_description(oid,'pg_authid') AS marker,
            EXISTS(SELECT 1 FROM pg_auth_members m WHERE m.member=r.oid) AS inherited
            FROM pg_roles r WHERE rolname IN ('pyrobots_app','pyrobots_migrator')`)
        if (
            roles.rows.some(
                (r) =>
                    r.marker !== 'Py-Robots managed role' ||
                    r.rolsuper ||
                    r.rolcreatedb ||
                    r.rolcreaterole ||
                    r.rolreplication ||
                    r.rolbypassrls ||
                    r.inherited,
            )
        )
            throw Error('Unexpected pre-existing role or privileges.')
        if (
            !state.initialized &&
            (
                await client.query(
                    "SELECT 1 FROM pg_tables WHERE schemaname='public' AND tablename=ANY($1::text[])",
                    [Object.keys(tables)],
                )
            ).rowCount
        )
            throw Error('Refusing to adopt untracked tables.')
        for (const role of ['pyrobots_migrator', 'pyrobots_app']) {
            if (!roles.rows.some((row) => row.rolname === role))
                await client.query(
                    `CREATE ROLE ${role} NOLOGIN NOINHERIT; COMMENT ON ROLE ${role} IS 'Py-Robots managed role'`,
                )
        }
        await client.query(`
            GRANT pyrobots_migrator TO postgres;
            GRANT USAGE, CREATE ON SCHEMA public TO pyrobots_migrator;
            GRANT USAGE ON SCHEMA public TO pyrobots_app;
            GRANT USAGE ON SCHEMA extensions TO pyrobots_migrator, pyrobots_app;
            CREATE EXTENSION IF NOT EXISTS citext WITH SCHEMA extensions;
            SET LOCAL password_encryption='scram-sha-256';
        `)
        // Bind the password as data, never put it in the client query string or command line.
        await client.query("SELECT set_config('pyrobots.login_secret',$1,true)", [password])
        await client.query(`DO $$ BEGIN
            EXECUTE format('ALTER ROLE pyrobots_app LOGIN PASSWORD %L', current_setting('pyrobots.login_secret'));
        END $$`)
        if (state.initialized) {
            const owned = await client.query(
                "SELECT tablename FROM pg_tables WHERE schemaname='public' AND tableowner=current_user AND tablename=ANY($1::text[])",
                [Object.keys(tables)],
            )
            for (const { tablename } of owned.rows)
                await client.query(
                    'ALTER TABLE public.' + tablename + ' OWNER TO pyrobots_migrator',
                )
            await client.query(`DO $$ BEGIN
                IF to_regprocedure('public.record_account_email()') IS NOT NULL THEN
                    ALTER FUNCTION public.record_account_email() OWNER TO pyrobots_migrator;
                END IF;
            END $$`)
        }
        await client.query(await fs.readFile(path.join(__dirname, 'auth-access.sql'), 'utf8'))
        await client.query('SET LOCAL ROLE pyrobots_migrator')
        await migrate(
            (sql, params) => client.query(sql, params),
            (work) => work(),
        )
        await applyGrants(client)
        const {
            rows: [check],
        } = await client.query(`SELECT has_schema_privilege('pyrobots_app','public','CREATE') OR
            has_schema_privilege('pyrobots_app','extensions','CREATE') OR
            has_database_privilege('pyrobots_app',current_database(),'CREATE') AS elevated`)
        if (check.elevated) throw Error('Application role can create database objects.')
        await client.query(dryRun ? 'ROLLBACK' : 'COMMIT')
    } catch (error) {
        await client.query('ROLLBACK').catch(() => {})
        throw error
    } finally {
        await client.end()
    }
}
module.exports = { provision, validatePair }
