// Bound the number of queries for common requests and catch conflicting garage writes.
async function runTests() {
    // Exercise the request handler against an isolated in-memory database.
    const assert = require('node:assert/strict')
    const http = require('node:http')
    const store = require('../postgres-store.cjs')
    const db = await store.openPostgres()
    let queries = 0
    const measured = {
        transaction(work) {
            queries += 2
            return db.transaction(work)
        },
        async exec(sql) {
            queries++
            return await db.exec(sql)
        },
        prepare(sql) {
            const statement = db.prepare(sql)
            return Object.fromEntries(
                Object.entries(statement).map(([method, execute]) => [
                    method,
                    (...args) => {
                        queries++
                        return execute(...args)
                    },
                ]),
            )
        },
    }
    let handler
    const createServer = http.createServer
    http.createServer = (callback) => ({
        on() {},
        listen() {
            handler = callback
        },
    })
    process.env.PYROBOTS_PORT = '8794'
    process.env.PYROBOTS_DATA = require('node:fs').mkdtempSync(
        require('node:path').join(require('node:os').tmpdir(), 'pyrobots-queries-'),
    )
    await require('../local-server.cjs')(measured)
    http.createServer = createServer
    const host = '127.0.0.1:8794'
    const token = require('node:crypto').randomUUID()
    async function api(route, input, budget) {
        let status, body
        queries = 0
        await handler(
            {
                socket: { remoteAddress: '127.0.0.1' },
                method: 'POST',
                url: '/api/' + route,
                headers: {
                    host,
                    origin: 'http://' + host,
                    'content-type': 'application/json',
                    authorization: token,
                },
                setEncoding() {},
                async *[Symbol.asyncIterator]() {
                    yield JSON.stringify(input)
                },
            },
            {
                setHeader() {},
                writeHead(code) {
                    status = code
                },
                end(json) {
                    body = JSON.parse(json)
                },
            },
        )
        if (budget === undefined) return status
        assert.equal(status, 200, route + ' ' + (body?.error || ''))
        console.log(route, queries)
        assert.ok(queries <= budget, route + ' exceeded its query budget')
        return body
    }
    async function test() {
        await db.prepare('INSERT INTO users(name) VALUES(?)').run('Alice')
        await db
            .prepare('INSERT INTO sessions VALUES(?,?,?)')
            .run(
                require('node:crypto').createHash('sha256').update(token).digest('hex'),
                'alice',
                Date.now() + 60000,
            )
        const user = await api('me', {}, 5)
        assert.equal(user.name, 'Alice')
        assert.equal(user.premium, false)
        const garage = Array.from({ length: 7 }, (_, i) => ({
            name: 'Bot' + i,
            type: 0,
            source: 'pass',
            versions: ['pass'],
        }))
        const saved = await api('save', { garage, revision: 0 }, 12)
        assert.equal(saved.revision, 1)
        assert.equal(saved.garage[6].name, 'Bot6')
        await db
            .prepare('INSERT INTO schools(owner,institution,paid,verified,expires_at) VALUES(?,?,?,1,?)')
            .run('Alice', 'School', 2000, Date.now() + 365 * 86400000)
        await db.prepare('INSERT INTO seats VALUES(?,?)').run('Student', 'Alice')
        const teacher = await api('me', {}, 5)
        assert.equal(teacher.school.used, 1)
        assert.equal(teacher.premium, true)
        for (let i = 7; i < 16; i++) garage.push({ ...garage[6], name: 'Bot' + i })
        await api('save', { garage, revision: 1 }, 12)
        for (const slot of [6, 7]) await api('publish-robot', { slot, publish: true }, 7)
        garage[6].source = 'updated'
        garage[7].source = 'second'
        await api('save', { garage, revision: 2 }, 12)
        const published = await db
            .prepare('SELECT snapshot FROM published_robots ORDER BY slot')
            .all()
        assert.deepEqual(
            published.map((r) => JSON.parse(r.snapshot).source),
            ['updated', 'second'],
        )
        await db.exec(`INSERT INTO cups(title,host,visibility,cap,"runAt")
        SELECT 'Cup ' || i, 'Alice','public',1,0 FROM generate_series(1,25) i`)
        await db.prepare('INSERT INTO entries VALUES(?,?,?,?,?)').run(25, 'Alice', 6, 'Bot6', '{}')
        for (let i = 1; i <= 3; i++)
            await db
                .prepare('INSERT INTO results(cup,game,summary) VALUES(?,?,?)')
                .run(25, i, JSON.stringify({ seriesRound: i }))
        const page = await api('cups-page', { status: 'all' }, 2)
        assert.equal(page.items.length, 24)
        assert.equal(page.next, 2)
        const cup = page.items[0]
        assert.ok(cup.mine && cup.closed && cup.entered)
        assert.equal(cup.entryCount, 1)
        assert.equal(cup.gameCount, 3)
        assert.deepEqual(cup.games, [{ seriesRound: 3 }])
        const detail = await api('cup-detail', { id: 25 }, 2)
        assert.equal(detail.games.length, 3)
        assert.equal(detail.entries.length, 1)
        assert.equal(detail.entries[0].snapshot, undefined)
        assert.equal((await api('cups', {}, 2)).length, 25)
        const saves = await Promise.all(
            ['First', 'Second'].map((name) => {
                const draft = structuredClone(garage)
                draft[6].name = name
                return api('save', { garage: draft, revision: 3 })
            }),
        )
        assert.deepEqual(saves.slice().sort(), [200, 409])
        const winner = saves[0] === 200 ? 'First' : 'Second'
        assert.equal((await api('me', {}, 5)).garage[6].name, winner)
        assert.equal(
            (await db.prepare('SELECT name FROM robot_registry WHERE slot=6').get()).name,
            winner,
        )
    }
    await test().finally(async () => await db.close())
}
runTests().catch((error) => {
    console.error(error)
    process.exitCode = 1
})
