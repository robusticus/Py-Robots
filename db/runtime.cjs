// Refuse to serve with a schema owner, privileged login or incomplete migrations.
const { openPostgres } = require('./connection.cjs')
const { versions } = require('./schema.cjs')
const { tables } = require('./permissions.cjs')
function runtimeUrl(value) {
    const url = new URL(value)
    if (
        !['postgresql:', 'postgres:'].includes(url.protocol) ||
        !/^pyrobots_app(?:\.[a-z0-9]{20})?$/.test(url.username) ||
        !url.password ||
        url.hash ||
        (url.search && url.search !== '?sslmode=verify-full')
    )
        throw Error('Expected the restricted pyrobots_app database login.')
    return url
}
async function openRuntime(options) {
    if (!options.url) return openPostgres(options)
    runtimeUrl(options.url)
    const db = await openPostgres({ url: options.url })
    try {
        const role = await db
            .prepare(
                `SELECT current_user AS login,
            rolsuper OR rolbypassrls OR rolcreaterole OR rolcreatedb OR rolreplication
            OR EXISTS (SELECT 1 FROM pg_auth_members WHERE member=r.oid)
            OR has_schema_privilege('public','CREATE')
            OR has_schema_privilege('extensions','CREATE')
            OR has_database_privilege(current_database(),'CREATE') AS elevated
            FROM pg_roles r WHERE rolname=current_user`,
            )
            .get()
        if (role?.login !== 'pyrobots_app' || role.elevated)
            throw Error('Unsafe runtime permissions.')
        const objects = await db
            .prepare(
                `SELECT relname FROM pg_class
            WHERE relnamespace='public'::regnamespace AND relkind='r' AND relrowsecurity
            AND relowner='pyrobots_migrator'::regrole AND NOT has_table_privilege(oid,'TRUNCATE')`,
            )
            .all()
        const protectedTables = new Set(objects.map((row) => row.relname))
        if (!Object.keys(tables).every((table) => protectedTables.has(table)))
            throw Error('Apply database permissions before starting.')
        const applied = new Set(
            (await db.prepare('SELECT version FROM public.schema_migrations').all()).map(
                (row) => row.version,
            ),
        )
        if (!(await versions()).every((file) => applied.has(file)))
            throw Error('Run the database migration command first.')
        return db
    } catch (error) {
        await db.close()
        throw error
    }
}
module.exports = { openRuntime, runtimeUrl }
