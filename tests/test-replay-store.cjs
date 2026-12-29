// Check legacy replay extraction, object access and ownership restrictions.
async function runTests() {
    const assert = require('node:assert/strict')
    const fs = require('node:fs')
    const os = require('node:os')
    const path = require('node:path')
    const { gzipSync } = require('node:zlib')
    const { openPostgres } = require('../postgres-store.cjs')
    const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'pyrobots-replays-'))
    process.env.PYROBOTS_REPLAY_DIR = directory
    const store = require('../replay-store.cjs')(directory)
    const db = await openPostgres()
    const id = 'a'.repeat(32)
    try {
        const payload = { match: { obstacles: [] } }
        await db
            .prepare('INSERT INTO agent_runs (id,owner,created,summary,replay) VALUES(?,?,?,?,?)')
            .run(
                id,
                'tester',
                Date.now(),
                JSON.stringify({ id, stats: [] }),
                gzipSync(JSON.stringify(payload)),
            )
        const agents = await require('../agents.cjs')(db, () => ({ premium: false }), 8794)
        const row = await db.prepare('SELECT replay,object_key FROM agent_runs WHERE id=?').get(id)
        assert.equal(row.replay, null)
        assert.equal(row.object_key, 'mcp/' + id + '.json.gz')
        assert.ok(store.get(row.object_key).length)
        await agents.manage('api/agent-view', 'tester', { id }, (status, data) => {
            assert.equal(status, 200)
            assert.deepEqual(data, payload)
        })
        await agents.manage('api/agent-view', 'other', { id }, (status) =>
            assert.equal(status, 404),
        )
        await agents.manage('api/agent-replays', 'tester', {}, (status, data) => {
            assert.equal(status, 200)
            assert.equal(data.items[0].id, id)
            assert.equal(data.next, null)
        })
        await agents.manage('api/agent-replays', 'other', {}, (_, data) =>
            assert.deepEqual(data.items, []),
        )
        assert.throws(() => store.get('../other'), /Invalid/)
        console.log('Replay object storage and legacy migration passed.')
    } finally {
        await db.close()
        store.delete('mcp/' + id + '.json.gz')
        if (fs.existsSync(path.join(directory, 'mcp'))) fs.rmdirSync(path.join(directory, 'mcp'))
        fs.rmdirSync(directory)
    }
}
runTests().catch((error) => {
    console.error(error)
    process.exitCode = 1
})
