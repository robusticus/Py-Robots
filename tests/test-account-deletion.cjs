// Exercise irreversible removal only in a disposable database and replay directory.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { randomUUID } = require('node:crypto')
const dir = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'pyrobots-erasure-'))
process.env.PYROBOTS_REPLAY_DIR = dir
async function test() {
    const db = await require('../postgres-store.cjs').openPostgres()
    const run = (sql, ...args) => db.prepare(sql).run(...args)
    const get = (sql, ...args) => db.prepare(sql).get(...args)
    const id = randomUUID()
    let attempts = 0
    const service = require('../account-deletion.cjs')(db, {
        async deleteAccount(value) {
            assert.equal(value, id)
            if (++attempts === 1) throw Error('Transient Auth failure')
        },
    })
    try {
        await run("INSERT INTO users(name,model_admin) VALUES('Admin',true),('Other',true),('Bob',false)")
        await run("INSERT INTO users(name,email,auth_id) VALUES('Alice','alice@example.com',?)", id)
        const { deletion_ref: ref } = await get("SELECT deletion_ref FROM users WHERE name='Alice'")
        const send = (status, data) => ({ status, data })
        const erase = (fields = {}, actor = 'Admin') => service.erase(actor, {
            player: 'Alice', confirmation: 'Alice', verified: true, ref, ...fields,
        }, send)
        assert.equal((await erase({}, 'Bob')).status, 403)
        for (const fields of [{ verified: false }, { verified: 'true' }, { confirmation: 'alice' }])
            assert.equal((await erase(fields)).status, 400)
        for (const player of ['Admin', 'Other']) {
            const row = await get('SELECT deletion_ref FROM users WHERE name=?', player)
            assert.equal((await erase({ player, confirmation: player, ref: row.deletion_ref })).status, 409)
        }
        const keys = ['mcp', 'arena', 'tournament'].map((ns, i) =>
            require('../replay-store.cjs')(dir, ns).put(String(i).repeat(32), Buffer.from('test')))
        await run("INSERT INTO sessions VALUES('session','Alice',1)")
        await run("INSERT INTO agent_keys VALUES('Alice','key',1)")
        await run("INSERT INTO agent_runs(id,owner,object_key) VALUES('run','Alice',?)", keys[0])
        await run("INSERT INTO agent_notes(match_id,note) VALUES('run','note')")
        await run("INSERT INTO robot_registry(owner,slot,name) VALUES('Alice',6,'Steel'),('Bob',6,'Tin')")
        await run("INSERT INTO arena_matches VALUES('game',1,'Alice',6,'Bob',6,'Steel','Tin',0,?)", keys[1])
        await run("INSERT INTO arena_comments(match_id,author,created,body) VALUES('game','Bob',1,'Hi')")
        await run("INSERT INTO cups(id,host) VALUES(1,'Alice'),(2,'Alice'),(3,'Bob')")
        await run("INSERT INTO entries(cup,member,slot) VALUES(2,'Bob',6),(3,'Alice',6)")
        await run("INSERT INTO unfinished VALUES(3)")
        assert.equal((await erase()).status, 409)
        await run('DELETE FROM unfinished')
        await run("INSERT INTO results(cup,game,summary,object_key) VALUES(1,1,?,?)",
            JSON.stringify({ names: ['Steel · Alice', 'Tin · Bob'], winner: 1 }), keys[2])
        await run("INSERT INTO schools(owner) VALUES('Alice')")
        await run("INSERT INTO seats VALUES('Bob','Alice')")
        await run("INSERT INTO sandbox_orders(id,owner,kind,cents) VALUES('order','Alice','donation',200)")
        await run("INSERT INTO robot_models(owner,robot,version,design,status,created) VALUES('Alice','Steel',1,'{}','approved',1)")
        await run("INSERT INTO model_reports VALUES(1,'Bob','report',1)")
        assert.deepEqual(await erase(), { status: 200, data: { deleted: true, pending: true } })
        await run('UPDATE deletion_cleanup SET retry_at=now()')
        assert.equal(await service.drain(), true)
        assert.equal(attempts, 2)
        for (const key of keys) assert(!fs.existsSync(path.join(dir, key)))
        for (const table of ['sessions','agent_keys','agent_runs','agent_notes','arena_matches','arena_comments',
            'entries','schools','seats','robot_models','model_reports','account_email_history','deletion_cleanup'])
            assert.equal(await get('SELECT 1 FROM ' + table), undefined, table)
        assert.equal((await get('SELECT owner FROM sandbox_orders')).owner, null)
        assert.equal((await get('SELECT owner FROM robot_registry')).owner, 'Bob')
        assert.equal(await get('SELECT 1 FROM cups WHERE id=2'), undefined)
        const result = await get('SELECT * FROM results')
        assert.equal(result.object_key, null)
        assert.equal(JSON.parse(result.summary).winner, 1)
        assert(!result.summary.includes('Alice'))
        await run("INSERT INTO users(name) VALUES('Alice')")
        assert.equal((await erase()).status, 409)
        console.log('Account removal, access checks, anonymization and cleanup retry passed.')
    } finally {
        service.close()
        await db.close()
    }
}
test().catch(error => { console.error(error.message, error.stack.split('\n').slice(1, 5)); process.exitCode = 1 })
