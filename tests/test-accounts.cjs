// Exercise account, garage, MCP and competition flows through a disposable server.
const { mkdtempSync } = require('node:fs')
const dir = mkdtempSync(require('node:path').join(require('node:os').tmpdir(), 'pyrobot-test-'))
const assert = require('node:assert/strict')
const origin = 'http://127.0.0.1:18794'
process.env.PYROBOTS_PORT = '18794'
process.env.PYROBOTS_DATA = dir
let schoolCode
let token = ''
async function api(endpoint, data = {}, status = 200) {
    if (endpoint === 'register')
        data = {
            email: data.name + '@example.com',
            confirmEmail: data.name + '@example.com',
            eulaAccepted: true,
            ageConfirmed: true,
            eulaVersion: require('../eula.cjs').EULA_VERSION,
            ...data,
        }
    const response = await fetch(origin + '/api/' + endpoint, {
        method: 'POST',
        headers: { Origin: origin, 'Content-Type': 'application/json', Authorization: token },
        body: JSON.stringify(data),
    })
    assert.equal(response.status, status, endpoint)
    return response.json()
}
async function test(db) {
    for (let i = 0; i < 30; i++) {
        try {
            await fetch(origin)
            break
        } catch {
            await new Promise((r) => setTimeout(r, 100))
        }
    }
    // Preview services can probe metadata and image size before fetching the PNG.
    for (const path of ['/', '/robots.txt', '/social-card.png']) {
        const head = await fetch(origin + path, { method: 'HEAD' })
        const get = await fetch(origin + path)
        assert.equal(head.status, 200)
        assert.equal(get.status, 200)
        assert.equal(head.headers.get('content-type'), get.headers.get('content-type'))
        assert.equal(await head.text(), '')
        const bytes = Buffer.from(await get.arrayBuffer())
        assert.equal(head.headers.get('content-length'), String(bytes.length))
        if (path === '/') {
            assert(bytes.toString().includes('property="og:image" content="' + origin + '/social-card.png"'))
        } else if (path === '/robots.txt') {
            assert.match(bytes.toString(), /User-agent: \*/)
            assert.doesNotMatch(bytes.toString(), /Disallow: \/$/m)
        } else {
            assert.equal(head.headers.get('content-type'), 'image/png')
            assert.equal(bytes.readUInt32BE(16), 1200)
            assert.equal(bytes.readUInt32BE(20), 630)
        }
    }
    const profile = {
        name: 'TestUser',
        password: require('node:crypto').randomBytes(16).toString('hex'),
    }
    const garage = Array.from({ length: 7 }, (_, i) => ({
        name: 'Test' + i,
        versions: ['a'],
        type: 0,
        source: 'a',
    }))
    garage[6].color = '#123456'
    garage[6].source = require('node:fs').readFileSync('bots/Volt.py', 'utf8')
    await api('admin-dashboard', {}, 403)
    await api('admin-players', {}, 401)
    const zip = await fetch(origin + '/sdk/Py-Robots-SDK.zip')
    assert.equal(zip.headers.get('content-type'), 'application/zip')
    assert.deepEqual(Buffer.from(await zip.arrayBuffer()), require('node:fs').readFileSync('sdk/Py-Robots-SDK.zip'))
    assert.equal((await api('guest-usage')).remaining, 50)
    const invalid = await api('duel', { players: [garage[0], garage[6]] })
    assert.equal(invalid.match.reason, 'Forfeit')
    const staleArc = { ...garage[0], name: 'Arc', garageSlot: 0 }
    const current = await api('duel', { players: [staleArc, garage[6]] })
    assert.notEqual(current.match.reason, 'Forfeit')
    assert(current.match.frames.length > 0)
    const practice = await api('duel', { players: [garage[6], garage[6]] })
    assert(practice.match.frames.length > 0)
    assert(!practice.arenaId)
    assert.equal(practice.simulationsRemaining, 47)
    await db.exec("UPDATE agent_usage SET used=50 WHERE owner LIKE 'guest:%'")
    await api('duel', {players:[garage[6],garage[6]]}, 429)
    assert.equal((await api('guest-usage')).remaining, 0)
    assert.deepEqual((await api('arena-replays')).items, [])
    await api('me', {}, 401)
    await api('account-email', {}, 401)
    token = (await api('register', profile)).token
    assert.equal((await api('me')).defaultRobot, 0)
    assert.equal((await api('account-email')).email.toLowerCase(), 'testuser@example.com')
    await api('save', { garage, revision: 0 })
    const stored = async () => JSON.parse(
        (await db.prepare('SELECT garage FROM users WHERE name=?').get(profile.name)).garage,
    )
    const { editedAt, ...firstRobot } = (await stored()).robots[0]
    assert(Number.isSafeInteger(editedAt))
    assert.deepEqual(firstRobot, { ...garage[6], versions: [garage[6].source] })
    assert.equal((await stored()).robots.length, 1)
    const migration = require('node:fs').readFileSync('db/migrations/014_player_garages.sql', 'utf8')
    await db.prepare('UPDATE users SET garage=? WHERE name=?').run(JSON.stringify(garage), profile.name)
    await db.exec(migration)
    await db.exec(migration)
    assert.deepEqual(await stored(), { robots: garage.slice(6) })
    assert.deepEqual((await api('me')).garage, [...require('../garage.cjs').stock, garage[6]])
    await api('save', { garage: garage.concat(garage[0]) }, 400)
    garage[0].versions.push('b')
    await api('save', { garage }, 409)
    for (let n = 1; n <= 3; n++) assert.equal((await api('watch')).watched, n)
    const freeKey = await api('agent-key')
    assert.equal(freeKey.limit, 50)
    await api('agent-revoke')
    await api('demo-support', { cents: 0 }, 400)
    await api('demo-support', { cents: 199 }, 400)
    await api('demo-support', { cents: 200 })
    await api('save', { revision: 1, garage: garage.concat(garage[0]) })
    await api('logout')
    await api('me', {}, 401)
    await api('login', { ...profile, password: 'this-is-incorrect' }, 401)
    const byEmail = { ...profile, name: 'TESTUSER@example.com' }
    assert.equal((await api('login', byEmail)).name, profile.name)
    await db.prepare('INSERT INTO users(name,email) VALUES(?,?)').run('OldUser', byEmail.name)
    await api('login', byEmail, 401)
    token = (await api('login', profile)).token
    const account = await api('me')
    assert.equal(account.donation, 200)
    assert.equal(account.garage.length, 8)
    assert.equal(account.defaultRobot, 7)
    assert.equal(account.watched, 3)
    const host = token
    const { secret, limit } = await api('agent-key')
    assert.equal(limit, 500)
    async function rpc(method, params, status = 200, auth = secret, extra = {}) {
        const res = await fetch(origin + '/mcp', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: 'Bearer ' + auth,
                ...extra,
            },
            body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
        })
        assert.equal(res.status, status)
        return res.json()
    }
    async function tool(name, args = {}, error = false) {
        const { result } = await rpc('tools/call', { name, arguments: args })
        assert.equal(!!result.isError, error, result.content[0].text.slice(0, 100))
        return error ? result.content[0].text : JSON.parse(result.content[0].text)
    }
    await rpc('initialize', {}, 401, host)
    await rpc('initialize', {}, 403, secret, { Origin: 'https://example.com' })
    assert((await rpc('initialize', {})).result.capabilities.tools)
    assert.equal((await rpc('tools/list')).result.tools.length, 16)
    assert((await rpc('tools/call', { name: 'enter_tournament' })).error)
    const list = await tool('list_robots')
    const bot = await tool('create_robot', {
        revision: list.revision,
        name: 'AgentBot',
        model: 'Striker',
        color: '#12ff34',
        source: garage[6].source,
    })
    const editBot = {
        robot: bot.robot,
        source: garage[6].source + '\n# new',
        revision: bot.revision,
    }
    await tool('update_robot', { ...editBot, robot: 0 }, true)
    await tool('update_robot', editBot)
    assert.equal((await api('me')).defaultRobot, bot.robot)
    await tool('update_robot', editBot, true)
    await api('save', { garage: (await api('me')).garage, revision: account.revision }, 409)
    assert.equal((await tool('get_robot', { robot: bot.robot })).source, editBot.source)
    assert.equal((await stored()).robots[bot.robot - 6].source, editBot.source)
    const duel = { robot: bot.robot, opponent: 0 }
    await tool('run_benchmark', { ...duel, count: 11 }, true)
    const batch = await tool('run_benchmark', { ...duel, count: 2 })
    assert.equal(batch.remaining, 498)
    const result = batch.matches[0]
    const repeat = await tool('run_match', { ...duel, layoutFrom: result.id })
    const original = await api('agent-view', { id: result.id })
    const repeated = await api('agent-view', { id: repeat.matches[0].id })
    assert.deepEqual(repeated.match.obstacles, original.match.obstacles)
    assert.deepEqual(repeated.match.frames, original.match.frames)
    const seeded = await tool('run_match', { robot: 2, opponent: 0, layoutSeed: 10 })
    const seededReplay = await api('agent-view', { id: seeded.matches[0].id })
    assert.deepEqual(seededReplay.match.obstacles[2], [137, 95, 9, 10])
    await tool('run_match', { robot: 2, opponent: 0, layoutFrom: result.id, layoutSeed: 10 }, true)
    await tool('run_match', { ...duel, layoutFrom: '0'.repeat(32) }, true)
    assert(result.replay.endsWith('/#agent/' + result.id))
    assert.equal((await api('agent-view', { id: result.id })).colors[0], 0x12ff34)
    assert.equal((await tool('get_match_results', { id: result.id })).stats.length, 2)
    await tool('add_match_note', { id: result.id, note: 'Check the second strafe.' })
    assert.equal((await tool('get_match_results', { id: result.id })).notes[0].note, 'Check the second strafe.')
    await db.prepare('UPDATE agent_usage SET used=500 WHERE owner=?').run(profile.name)
    assert.match(await tool('run_match', duel, true), /limit/)
    await api('agent-revoke')
    await rpc('tools/list', {}, 401)
    console.log(
        'MCP permissions, editing, conflicts, benchmark, replay, quota and revocation passed',
    )
    const cup = { runAt: Date.now() + 3600000, title: 'Open', visibility: 'public', cap: 1 }
    await api('create-cup', { ...cup, runAt: Date.now() - 1 }, 400)
    await api('create-cup', { ...cup, cap: 5 }, 400)
    await api('create-cup', cup)
    await api('create-cup', { ...cup, title: 'Class', visibility: 'private', cap: 4 })
    await api('enter', { id: 1, slots: [6, 7] }, 400)
    const student = (token = (await api('register', { ...profile, name: 'Student' })).token)
    await api('create-cup', cup, 403)
    assert.equal((await api('cups')).length, 1)
    await api('enter', { id: 2, slots: [6] }, 403)
    await api('save', {
        revision: 0,
        garage: garage.map((b) => ({ ...b, name: 'Student' + b.name, versions: ['a'] })),
    })
    await api('enter', { id: 1, slots: [7] }, 400)
    token = host
    await api('publish-robot', { slot: 6, publish: true })
    token = student
    const published = await db.prepare('SELECT id FROM published_robots WHERE owner=?').get(profile.name)
    const mine = { ...(await api('me')).garage[6], garageSlot: 6 }
    const fight = await api('duel', { players: [mine, { publishedId: published.id }] })
    const match = { id: fight.arenaId }
    assert.match(match.id, /^[a-f0-9]{32}$/)
    assert.equal((await api('arena-replays')).items[0].id, match.id)
    await api('arena-comment', { ...match, body: '   ' }, 400)
    await api('arena-comment', { ...match, body: 'x'.repeat(1001) }, 400)
    await api('arena-comment', { ...match, body: '  Great shot!  ', author: 'Teacher' })
    token = host
    const savedFight = await api('arena-view', match)
    assert.deepEqual(savedFight.match.frames, fight.match.frames)
    assert(!JSON.stringify(savedFight).includes('"source"'))
    const thread = await api('arena-comment', { ...match, body: 'Thanks!' })
    assert.deepEqual(thread.comments.map(c => [c.author, c.body]),
        [['Student', 'Great shot!'], [profile.name, 'Thanks!']])
    assert.equal((await api('arena-replays')).items[0].comments, 2)
    token = student
    assert.deepEqual((await api('arena-comments', match)).comments, thread.comments)
    await api('enter', { id: 1, slots: [6] })
    token = host
    await api('invite', { id: 2, players: 'student' })
    token = student
    const entries = await api('enter', { id: 2, slots: [6] })
    assert.equal(entries.length, 2)
    assert.equal(entries[0].entries[0].robot, 'StudentTest6')
    assert(!JSON.stringify(entries).includes('snapshot'))
    const edit = { ...cup, id: 2, visibility: 'private', title: 'Renamed' }
    await api('edit-cup', edit, 403)
    token = host
    await api('start', { id: 2 }, 400)
    await api('enter', { id: 2, slots: [6] })
    await api('edit-cup', { ...edit, runAt: Date.now() - 1 }, 400)
    const changed = await api('edit-cup', { ...edit, runAt: Date.now() + 700 })
    assert.equal(changed[0].title, edit.title)
    await new Promise((r) => setTimeout(r, 850))
    await api('edit-cup', edit, 400)
    await api('invite', { id: 2, players: 'Student' }, 400)
    await api('enter', { id: 2, slots: [] }, 400)
    const before = await api('tournament-budget')
    assert.equal(before.remaining, 500)
    assert.equal(before.created, 2)
    await api('start', { id: 2 })
    await api('start', { id: 2 }, 400)
    token = student
    let event
    for (let i = 0; i < 100; i++) {
        event = (await api('cups'))[0]
        if (!event.running && event.games.length) break
        await new Promise((r) => setTimeout(r, 100))
    }
    assert(!event.running && !event.error)
    assert([6, 9].includes(event.games.length))
    const replay = await api('replay', { id: 2, game: 1 })
    assert(event.closed)
    const recording = await db.prepare('SELECT replay,object_key FROM results WHERE cup=2 AND game=1').get()
    assert.equal(recording.replay,null)
    assert.match(recording.object_key,/^tournament\//)
    assert.deepEqual(replay.colors, [0x123456, 0x123456])
    assert(replay.match.frames.length > 0)
    token = host
    await api('edit-cup', edit, 400)
    await api('enter', { id: 2, slots: [] }, 400)
    assert(!JSON.stringify(replay).includes('source'))
    console.log('Draft execution, forfeits, double elimination and replay passed')
    token = (await api('register', { ...profile, name: 'Teacher' })).token
    assert.deepEqual((await api('arena-replays')).items, [])
    assert.equal((await api('arena-replays', { scope: 'all' })).items[0].id, match.id)
    assert.deepEqual((await api('arena-view', match)).match.frames, fight.match.frames)
    assert.equal((await api('arena-comments', match)).comments.length, 2)
    const spectator = await api('arena-comment', { ...match, body: 'hello' })
    assert.equal(spectator.comments[2].author, 'Teacher')
    const teacher = token
    token = ''
    assert.equal((await api('arena-replays')).items[0].id, match.id)
    assert.deepEqual((await api('arena-view', match)).match.frames, fight.match.frames)
    assert.deepEqual((await api('arena-comments', match)).comments, spectator.comments)
    await api('agent-view', { id: result.id }, 401)
    await api('arena-comment', { ...match, body: 'hello' }, 401)
    const own = { ...match, commentId: spectator.comments[2].id }
    const other = { ...match, commentId: spectator.comments[0].id }
    await api('arena-delete-comment', own, 401)
    token = teacher
    await api('arena-delete-comment', { ...other, model_admin: true, author: 'Student' }, 403)
    await api('arena-delete-comment', own)
    assert.deepEqual((await api('arena-comments', match)).comments, thread.comments)
    await api('admin-players', { model_admin: true }, 403)
    await api('admin-delete-player', { verified: true }, 403)
    await db.prepare('UPDATE users SET model_admin=true WHERE name=?').run('Teacher')
    await db.exec("INSERT INTO users(name) SELECT 'PageUser' || n FROM generate_series(10,32) AS n")
    const page = await api('admin-players', { query: 'pageUSER' })
    assert.equal(page.items.length, 20)
    assert.deepEqual(Object.keys(page.items[0]).sort(), ['banned','deletion_ref','model_admin','name','premium_override'])
    const lastPage = await api('admin-players', { query: 'PageUser', after: page.next })
    assert.deepEqual(lastPage.items.map(row => row.name), ['PageUser30', 'PageUser31', 'PageUser32'])
    assert.equal(lastPage.next, null)
    const target = lastPage.items[2]
    const deletion = { player: target.name, ref: target.deletion_ref, confirmation: target.name }
    await api('admin-delete-player', deletion, 400)
    assert.equal((await api('admin-delete-player', { ...deletion, verified: true })).deleted, true)
    assert.deepEqual((await api('admin-players', { query: target.name })).items, [])
    assert.deepEqual((await api('admin-players', { query: '%' })).items, [])
    await db.exec("DELETE FROM users WHERE name LIKE 'PageUser%'")
    await api('arena-delete-comment', other)
    assert.deepEqual((await api('arena-comments', match)).comments, [thread.comments[1]])
    assert.equal((await api('arena-replays', { scope: 'all' })).items[0].comments, 1)
    await api('replay', { id: 2, game: 1 }, 403)
    await api('school', { institution: 'Test', email: 'teacher@example.com' }, 400)
    await api('school', { institution: 'Test', email: 'teacher@example.edu' })
    await api('demo-school-payment', { cents: 2000 }, 400)
    await api('demo-verify', {}, 404)
    const oldCode = schoolCode
    assert.match(oldCode, /^[A-F0-9]{12}$/)
    const pending = await api('resend-school')
    assert(!JSON.stringify(pending).includes('code_digest'))
    assert(!JSON.stringify(pending).includes(schoolCode))
    await api('verify-school', { code: oldCode }, 400)
    await api('verify-school', { code: schoolCode })
    await api('verify-school', { code: schoolCode }, 400)
    await api('demo-school-payment', { cents: 1999 }, 400)
    const paid = await api('demo-school-payment', { cents: 2000 })
    assert.equal(paid.premium, true)
    const stats = await api('admin-dashboard')
    assert.equal(stats.metrics.guests, 50)
    assert.equal(stats.metrics.tournamentSimulations, event.games.length)
    assert.equal(stats.metrics.reserved, 0)
    assert.equal((await api('tournament-budget')).robots, 128)
    assert.equal(stats.metrics.education, 2000)
    assert.equal(stats.metrics.donations, 200)
    assert(stats.alerts.some(a => a.category === 'Capacity'))
    assert(stats.metrics.registrations >= 3)
    const key = paid.school.license
    assert.equal(key, schoolCode)
    await api('demo-school-payment', { cents: 2000 }, 400)
    token = student
    await api('redeem', { key: 'fake' }, 400)
    assert.equal((await api('redeem', { key })).premium, true)
    await api('redeem', { key }, 400)
    assert.equal((await api('tournament-budget')).robots, 32)
    await api('create-cup', cup)
    const year = 365 * 86400000
    assert.equal((await api('me')).educationUntil, paid.educationUntil)
    token = teacher
    const early = { cents: 2000, renewFrom: paid.educationUntil }
    const extended = await api('demo-school-payment', early)
    assert(extended.educationUntil >= paid.educationUntil && extended.educationUntil <= Date.now() + year)
    await api('demo-school-payment', early, 400)
    const expired = Date.now() - 86400000
    await db.prepare('UPDATE schools SET expires_at=? WHERE owner=?').run(expired, 'Teacher')
    assert.equal((await api('me')).premium, false)
    token = student
    assert.equal((await api('me')).simulationLimit, 50)
    await api('create-cup', cup, 403)
    await api('register', { ...profile, name: 'ExpiredSeat', schoolKey: key }, 400)
    token = teacher
    const start = Date.now()
    const renewed = await api('demo-school-payment', { cents: 2000, renewFrom: expired })
    assert(renewed.educationUntil >= start + year)
    assert.equal(renewed.school.license, key)
    assert.equal(renewed.school.used, 1)
    token = student
    assert.equal((await api('me')).simulationLimit, 500)
    await api('agent-view', { id: result.id }, 404)
    await db.exec("INSERT INTO seats SELECT 'sample' || n, 'Teacher' FROM generate_series(2,99) n")
    const last = await api('register', { ...profile, name: 'LastSeat', schoolKey: key })
    assert.equal(last.premium, true)
    await api('register', { ...profile, name: 'NoSeat', schoolKey: key }, 400)
    token = (await api('register', { ...profile, name: 'NoSeat' })).token
    await api('redeem', { key }, 400)
    await api('register', { ...profile, name: 'FifthPlayer' })
    await api('register', { ...profile, name: 'SixthPlayer' }, 429)
    for (let i = 0; i < 10; i++)
        await api('login', { name: i % 2 ? 'NoSeat@example.com' : 'noseat', password: 'bad' }, 401)
    await api('login', { name: 'NoSeat', password: profile.password }, 429)
    await api('login', { name: 'FifthPlayer', password: profile.password })
    console.log(
        'Tournament access, ownership, invitation, education payment and seat limits passed',
    )
    console.log('Account, watch count, slot limits, version access and persistent support passed')
}
async function main() {
    const db = await require('../db/connection.cjs').openPostgres()
    const server = await require('../local-server.cjs')(db, null, null, async (email, code) => {
        assert.equal(email, 'teacher@example.edu')
        schoolCode = code
    })
    try {
        await test(db)
    } finally {
        server.close()
        await db.close()
    }
}
main().catch((error) => {
    console.error(error)
    process.exitCode = 1
})
