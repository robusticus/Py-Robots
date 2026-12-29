// Exercise model validation, review permissions, rendering and replay visibility.
const assert = require('node:assert/strict')
const { createHash, randomBytes } = require('node:crypto')
const { openPostgres } = require('../db/connection.cjs')
const { renders } = require('../model-mail.cjs')
process.env.PYROBOTS_PORT = '18796'
process.env.PYROBOTS_DATA = require('node:fs').mkdtempSync(
    require('node:path').join(require('node:os').tmpdir(), 'model-tests-'),
)
const origin = 'http://127.0.0.1:18796'
const secret = () => randomBytes(32).toString('hex')
const hash = (s) => createHash('sha256').update(s).digest('hex')
const member = secret(),
    reviewer = secret(),
    key = 'pyr_' + secret()
async function post(route, body, token = member, ok = true) {
    const r = await fetch(origin + route, {
        method: 'POST',
        headers: { Origin: origin, Authorization: token, 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
    })
    const data = await r.json()
    assert.equal(r.ok, ok, route + ' ' + data.error)
    return data
}
async function tool(name, args = {}, error = false) {
    const { result } = await post(
        '/mcp',
        { jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: args } },
        'Bearer ' + key,
    )
    assert.equal(!!result.isError, error, name + ' ' + result.content[0].text.slice(0, 90))
    if (!error) return JSON.parse(result.content[0].text)
}
async function main() {
    const db = await openPostgres()
    let deliveries = 0
    const server = await require('../local-server.cjs')(db, null, async (row, to, url) => {
        assert.deepEqual(to, ['admin@example.com'])
        assert(url.endsWith('/#model/' + row.id))
        assert.equal((await renders(row.design)).length, 6)
        deliveries++
    })
    try {
        for (const [name, token, admin] of [
            ['Player', member, false],
            ['Admin', reviewer, true],
        ]) {
            await db
                .prepare('INSERT INTO users(name,email,model_admin) VALUES(?,?,?)')
                .run(name, name.toLowerCase() + '@example.com', admin)
            await db
                .prepare('INSERT INTO sessions VALUES(?,?,?)')
                .run(hash(token), name, Date.now() + 60000)
        }
        await db
            .prepare('INSERT INTO agent_keys(owner,digest,expires) VALUES(?,?,?)')
            .run('Player', hash(key), Date.now() + 60000)
        const design = (await tool('get_model_api')).example
        await tool('validate_model', { design })
        design.pivot = [-2.26, 6.4, 1.47]
        await tool('validate_model', { design })
        for (const invalid of [
            { ...design, pivot: [0, 9, 0] },
            { ...design, pivot: [0, 4] },
            { ...design, pivot: [0, 4, '0'] },
            { ...design, url: 'bad' },
            { ...design, barrel: [] },
            { ...design, body: Array(81).fill(design.body[0]) },
            { ...design, body: [{ ...design.body[0], at: [0, 50, 0] }] },
        ])
            await tool('validate_model', { design: invalid }, true)
        const source = 'def think(me): pass'
        const robot = await tool('create_robot', {
            revision: 0,
            source,
            name: 'Comet',
            model: 'Striker',
            color: '#eeeeee',
        })
        const args = { robot: 6, revision: robot.revision, design }
        await tool('upload_model', args, true)
        await db
            .prepare('UPDATE users SET donationUntil=? WHERE name=?')
            .run(Date.now() + 86400000, 'Player')
        await tool('preview_model', { ...args, robot: 1 }, true)
        const draft = await tool('preview_model', args)
        await post('/api/model-view', { id: draft.id }, reviewer, false)
        const first = await tool('upload_model', args)
        assert(first.mailed)
        const id = first.id
        await tool('upload_model', args, true)
        await post('/api/model-review', { id, action: 'approve' }, member, false)
        await post('/api/publish-robot', { slot: 6, publish: true }, member, false)
        await tool(
            'update_robot',
            { robot: 6, revision: first.revision, color: '#ff0000', source },
            true,
        )
        const account = await post('/api/me', {})
        assert.equal(account.garage[6].customModel.id, id)
        account.garage[6].type = 4
        await post('/api/save', { revision: first.revision, garage: account.garage }, member, false)
        const result = await tool('run_match', { robot: 6, opponent: 0 })
        const replay = () => post('/api/agent-view', { id: result.matches[0].id })
        assert.equal((await replay()).customModels[0].id, id)
        assert.equal((await post('/api/model-list', { queue: true }, reviewer)).items[0].id, id)
        const review = (id, action, reason = '') =>
            post('/api/model-review', { id, action, reason }, reviewer)
        await review(id, 'approve')
        await post('/api/model-review', { id, action: 'reject', reason: 'old' }, reviewer, false)
        await post('/api/publish-robot', { slot: 6, publish: true })
        const visible = async () => (await post('/api/published-page', {}, '')).items[0]
        assert.equal((await visible()).customModel.id, id)
        const next = async () =>
            tool('update_model', { ...args, revision: (await tool('list_robots')).revision })
        const second = await next()
        assert.equal((await visible()).customModel.id, id)
        await review(second.id, 'warn', 'Please revise')
        assert((await tool('get_model', { robot: 6 })).warned)
        const third = await next()
        await review(third.id, 'approve')
        assert.equal((await visible()).customModel.id, third.id)
        assert.equal((await replay()).customModels[0].id, id)
        await post('/api/model-report', { id: third.id, reason: 'test' }, reviewer)
        assert.equal((await post('/api/model-view', { id: third.id }, reviewer)).reports.length, 1)
        await review(third.id, 'suspend', 'test')
        assert.equal((await visible()).customModel.id, id)
        await review(id, 'suspend', 'test')
        assert.equal((await replay()).customModels[0], null)
        assert.equal((await visible()).customModel, null)
        for (let i = 0; i < 2; i++) {
            const revision = await next()
            await review(revision.id, 'reject', 'quota test')
        }
        await tool(
            'update_model',
            { ...args, revision: (await tool('list_robots')).revision },
            true,
        )
        assert.equal(deliveries, 5)
        console.log(
            'Private drafts, validation, MCP uploads, renders, review permissions, reports, replacement, suspension, quota and replay checks passed.',
        )
    } finally {
        server.close()
        await db.close()
    }
}
main().catch((e) => {
    console.error(e)
    process.exitCode = 1
})
