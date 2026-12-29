// Explicit access matrix for the trusted server. Browser roles never query game tables directly.
const tables = {
    schema_migrations: 'r',
    users: 'r',
    sessions: 'rid',
    schools: 'riw',
    seats: 'ri',
    cups: 'riwd',
    entries: 'riwd',
    results: 'riwd',
    invites: 'rid',
    unfinished: 'rid',
    cup_errors: 'riwd',
    published_robots: 'riwd',
    robot_registry: 'riwd',
    robot_models: 'riwd',
    model_reports: 'riwd',
    arena_matches: 'rid',
    arena_comments: 'rid',
    agent_keys: 'riwd',
    resource_usage: 'riwd',
    agent_usage: 'riwd',
    agent_runs: 'riwd',
    agent_notes: 'ri',
    eula_acceptances: 'i',
    account_actions: 'i',
    account_email_history: 'i',
    account_email_changes: 'riwd',
    password_alerts: 'riwd',
    admin_alerts: 'rid',
    support_events: 'ri',
    sandbox_orders: 'riw',
    deletion_cleanup: 'rd',
}
const privileges = { r: 'SELECT', i: 'INSERT', w: 'UPDATE', d: 'DELETE' }
async function applyGrants(client) {
    const revoke = 'PUBLIC,pyrobots_app,anon,authenticated,service_role'
    for (const [name, rights] of Object.entries(tables)) {
        const table = 'public.' + name
        const grants = [...rights].map((letter) => privileges[letter]).join(',')
        await client.query(`
            REVOKE ALL ON TABLE ${table} FROM ${revoke};
            ALTER TABLE ${table} ENABLE ROW LEVEL SECURITY;
            DROP POLICY IF EXISTS pyrobots_backend ON ${table};
            CREATE POLICY pyrobots_backend ON ${table} TO pyrobots_app USING (true) WITH CHECK (true);
            GRANT ${grants} ON TABLE ${table} TO pyrobots_app;
        `)
    }
    await client.query(`
        GRANT INSERT(name,email,salt,digest),
              UPDATE(email,auth_id,salt,digest,watched,donation,"donationUntil",garage,revision,model_admin,banned,premium_override)
              ON public.users TO pyrobots_app;
        REVOKE ALL ON FUNCTION public.record_account_email() FROM ${revoke};
        REVOKE ALL ON FUNCTION public.erase_player(text,text,uuid) FROM ${revoke};
        GRANT EXECUTE ON FUNCTION public.erase_player(text,text,uuid) TO pyrobots_app;
        GRANT UPDATE(retry_at) ON public.deletion_cleanup TO pyrobots_app;
    `)
    // Only sequences owned by game tables, never unrelated public sequences.
    const sequences = await client.query(
        `
        SELECT quote_ident(seq.relname) AS name
        FROM pg_class seq JOIN pg_depend d ON d.objid=seq.oid AND d.classid='pg_class'::regclass
        JOIN pg_class tab ON tab.oid=d.refobjid AND d.refclassid='pg_class'::regclass
        WHERE seq.relkind='S' AND d.deptype IN ('a','i') AND tab.relnamespace='public'::regnamespace
        AND seq.relnamespace=tab.relnamespace AND tab.relname=ANY($1::text[])`,
        [Object.keys(tables)],
    )
    for (const { name } of sequences.rows) {
        await client.query(`REVOKE ALL ON SEQUENCE public.${name} FROM ${revoke};
            GRANT USAGE ON SEQUENCE public.${name} TO pyrobots_app`)
    }
}
module.exports = { tables, applyGrants }
