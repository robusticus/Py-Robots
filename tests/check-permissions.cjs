// Check the local Supabase ACLs and real application operations without persisting test records.
const assert = require('node:assert/strict')
const { randomUUID } = require('node:crypto')
const { localUrl } = require('../db/local.cjs')
const { openRuntime } = require('../db/runtime.cjs')
const { tables } = require('../db/permissions.cjs')
const accounts = require('../db/repositories/accounts.cjs')
const agents = require('../db/repositories/agents.cjs')
const community = require('../db/repositories/community.cjs')
const auth = require('../db/repositories/auth.cjs')
const payments = require('../db/repositories/payments.cjs')
async function main() {
    const db = await openRuntime({ url: localUrl() })
    try {
        const roles = await db
            .prepare(
                `SELECT rolname,rolcanlogin,rolcreatedb,rolcreaterole,rolsuper,rolbypassrls,rolreplication
            FROM pg_roles WHERE rolname IN ('pyrobots_migrator','pyrobots_app')`,
            )
            .all()
        assert.equal(roles.length, 2)
        for (const role of roles) {
            assert.equal(role.rolcanlogin, role.rolname === 'pyrobots_app')
            assert(
                !role.rolcreatedb &&
                    !role.rolcreaterole &&
                    !role.rolsuper &&
                    !role.rolbypassrls &&
                    !role.rolreplication,
            )
        }
        for (const [table, rights] of Object.entries(tables)) {
            const rows = await db
                .prepare(
                    `SELECT role_name,privilege,
                has_table_privilege(role_name::name,?::text,privilege) AS granted
                FROM unnest(ARRAY['anon','authenticated','service_role','pyrobots_app']) role_name
                CROSS JOIN unnest(ARRAY['SELECT','INSERT','UPDATE','DELETE','TRUNCATE','TRIGGER','REFERENCES']) privilege`,
                )
                .all('public.' + table)
            for (const row of rows) {
                const code = { SELECT: 'r', INSERT: 'i', UPDATE: 'w', DELETE: 'd' }[row.privilege]
                assert.equal(
                    row.granted,
                    row.role_name === 'pyrobots_app' && Boolean(code && rights.includes(code)),
                    table + ' ' + row.role_name + ' ' + row.privilege,
                )
            }
        }
        for (const sql of [
            'SELECT id FROM auth.users LIMIT 0',
            'SELECT id FROM auth.sessions LIMIT 0',
            'SELECT email FROM account_email_history LIMIT 0',
            'DELETE FROM users WHERE false',
            'UPDATE schema_migrations SET version=version WHERE false',
            'UPDATE support_events SET cents=0 WHERE false',
        ]) {
            await assert.rejects(db.prepare(sql).run(), { code: '42501' })
        }
        const stop = Error('roll back temporary application data')
        await assert.rejects(
            db.transaction(async () => {
                const id = randomUUID(),
                    email = id + '@example.com'
                await accounts.create(db, id, null, null, email)
                const usage = require('../db/repositories/resource-usage.cjs')
                await usage.lockHost(db, id)
                assert.equal(await usage.claim(db, id, 'held', 500, 9), true)
                await usage.play(db, id, usage.day())
                await usage.release(db, id, usage.day())
                assert.equal((await usage.host(db, id)).used, 1)
                await accounts.acceptEula(db, id, 'test', Date.now())
                assert.equal((await accounts.profile(db, id)).name, id)
                assert.equal((await auth.recoveryAccount(db, email)).email, email)
                assert.equal(await auth.activeSession(db, id, id), undefined)
                await agents.saveKey(db, id, id, Date.now() + 10000)
                assert.equal((await agents.keyOwner(db, id, Date.now())).owner, id)
                const title = "O'Brien's competition"
                const cup = await community.createCup(
                    db,
                    title,
                    id,
                    'public',
                    2,
                    Date.now() + 60000,
                    3,
                )
                assert.equal(
                    (await community.visibleTournaments(db, id, [cup.lastInsertRowid]))[0].title,
                    title,
                )
                await payments.createOrder(db, id, id, 'donation', 200)
                assert.equal((await payments.markPaid(db, id, 200)).owner, id)
                await payments.recordPayment(db, 'donation', 200, true)
                await require('../db/repositories/account-admin.cjs').logAction(db, id, id, 'test')
                throw stop
            }),
            (error) => error === stop,
        )
        console.log(
            'Verified role restrictions, all table grants, Auth boundaries and rollback-only game writes.',
        )
    } finally {
        await db.close()
    }
}
main().catch((error) => {
    console.error(error.message, error.code)
    process.exitCode = 1
})
