// Exercise public deployment guards, replay migration and asynchronous cleanup in isolation.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { config } = require('../config.cjs')
const { openPostgres } = require('../postgres-store.cjs')
const { setTimeout: wait } = require('node:timers/promises')
const env = {
    PYROBOTS_ENV: 'production',
    PYROBOTS_PORT: '8794',
    PYROBOTS_PUBLIC_URL: 'https://play.example.com',
    PYROBOTS_DATABASE_URL: 'postgresql://pyrobots_app:example@db.example.com/db?sslmode=verify-full',
    PYROBOTS_SUPABASE_URL: 'https://project.example.com',
    PYROBOTS_SUPABASE_KEY: 'test',
    PYROBOTS_SERVICE_KEY: 'test',
    PYROBOTS_REPLAY_DIR: path.resolve('.data'),
    PYROBOTS_IP_SECRET: 'a'.repeat(40),
    PYROBOTS_RESEND_API_KEY: 're_' + 'x'.repeat(20),
    PYROBOTS_STRIPE_SECRET_KEY: 'sk_live_' + 'x'.repeat(20),
    PYROBOTS_STRIPE_WEBHOOK_SECRET: 'whsec_' + 'x'.repeat(20),
    PYROBOTS_MAIL_FROM: 'test@example.com',
}
assert.throws(() => config({ PYROBOTS_ENV: 'production' }))
assert.throws(() => config({ ...env, PYROBOTS_PUBLIC_URL: 'http://example.com' }))
assert.throws(() => config({ ...env, PYROBOTS_ENV: 'development', NODE_ENV: 'production' }))
const prod = config(env)
assert(prod.resend)
assert.equal(prod.mailUrl, 'https://api.resend.com/emails')
for (const field of ['RESEND_API_KEY', 'MAIL_FROM', 'STRIPE_SECRET_KEY', 'STRIPE_WEBHOOK_SECRET'])
    assert.throws(() => config({ ...env, ['PYROBOTS_' + field]: '' }))
assert.throws(() => config({ ...env, PYROBOTS_STRIPE_SECRET_KEY: 'sk_test_' + 'x'.repeat(20) }))
for (const mode of ['development', 'staging'])
    assert.throws(() => config({ ...env, PYROBOTS_ENV: mode }), /Live keys are forbidden/)
assert.throws(() => prod.guest({ headers: {} }))
const req = { socket: { remoteAddress: '127.0.0.1' }, headers: { 'x-real-ip': '192.0.2.4' } }
assert.notEqual(prod.guest(req), config({}).guest(req))
assert(!prod.guest(req).includes('192.0.2.4'))
const directory = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'replay-cleanup-'))
process.env.PYROBOTS_REPLAY_DIR = directory
const maintenance = require('../replay-maintenance.cjs')
async function test() {
    const db = await openPostgres()
    let failed = false
    const cleanup = require('../cleanup-worker.cjs')(db, null, () => {
        failed = true
    })
    try {
        const bytes = Buffer.from('legacy')
        await db.prepare('INSERT INTO results(cup,game,replay) VALUES(1,1,?)').run(bytes)
        await maintenance.migrate(db)
        const migrated = await db.prepare('SELECT replay,object_key FROM results').get()
        assert.equal(migrated.replay, null)
        assert.deepEqual(maintenance.store.get(migrated.object_key), bytes)
        await db.exec(
            "INSERT INTO robot_registry(owner,slot,name) VALUES('Alice',6,'Red'),('Bob',6,'Blue')",
        )
        const ids = ['1', '2', '3'].map((n) => n.repeat(32))
        const store = require('../replay-store.cjs')(directory, 'arena')
        for (const id of ids) {
            const created = Date.now() - (id === ids[2] ? 29 : 31) * 86400000
            await db
                .prepare("INSERT INTO arena_matches VALUES(?,?,'Alice',6,'Bob',6,'Red','Blue',0,?)")
                .run(id, created, store.put(id, bytes))
        }
        await db
            .prepare(
                "INSERT INTO arena_comments(match_id,author,created,body) VALUES(?,'Alice',1,'Nice')",
            )
            .run(ids[1])
        const api = require('../arena-history.cjs')(db, null, null, cleanup.schedule)
        const list = await api.handle('api/arena-replays', null, {}, (_, v) => v)
        assert.deepEqual(
            list.items.map((v) => v.id),
            [ids[2], ids[1]],
        )
        cleanup.schedule()
        cleanup.schedule()
        for (
            let n = 0;
            n < 60 && fs.existsSync(path.join(directory, 'arena', ids[0] + '.json.gz'));
            n++
        )
            await wait(100)
        assert(!failed)
        assert.throws(() => store.get('arena/' + ids[0] + '.json.gz'), /ENOENT/)
        for (const id of ids.slice(1))
            assert.deepEqual(store.get('arena/' + id + '.json.gz'), bytes)
        console.log('Environment guards, tournament migration and worker retention passed.')
    } finally {
        cleanup.close()
        await db.close()
        fs.rmSync(directory, { recursive: true, force: true })
    }
}
test().catch((e) => {
    console.error(e)
    process.exitCode = 1
})
