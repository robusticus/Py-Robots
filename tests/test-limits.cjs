// Check short windows and durable tournament reservations without real accounts.
const test = require('node:test')
const assert = require('node:assert/strict')
const usage = require('../db/repositories/resource-usage.cjs')
const { createLimiter } = require('../rate-limit.cjs')

test('identity windows expire independently and successful logins release slots', () => {
    let now = 0
    const limiter = createLimiter(() => now)
    const take = name => limiter.take('login', name, 1)
    const release = take('Arc')
    assert.throws(() => take(' arc '), { retryAfter: 60 })
    take('Volt')
    release()
    take('ARC')
    now = 59999
    assert.throws(() => take('volt'), { retryAfter: 1 })
    now++
    take('volt')
})

test('concurrent reservations, release, interrupted games and UTC rollover', async () => {
    const db = await require('../db/connection.cjs').openPostgres()
    try {
        await db.prepare('INSERT INTO users(name) VALUES(?)').run('Arc')
        const claim = amount => usage.claim(db, 'Arc', 'held', 500, amount)
        const results = await Promise.all([claim(300), claim(300)])
        assert.equal(results.filter(Boolean).length, 1)
        await usage.play(db, 'Arc', usage.day())
        await usage.release(db, 'Arc', usage.day())
        assert.equal(await claim(500), false)
        assert.equal(await claim(499), true)
        await usage.recover(db)
        assert.equal((await usage.host(db, 'Arc')).used, 1)
        assert.equal(await usage.claim(db, 'Arc', 'held', 500, 500, usage.day()+1), true)
        for (const key of ['comments','email_changes','created_cups']) {
            assert.equal(await usage.claim(db, 'Arc', key, 1), true)
            assert.equal(await usage.claim(db, 'Arc', key, 1), false)
        }
    } finally {
        await db.close()
    }
})

test('long series stay within budget and deleting a cup cannot restore its creation', async () => {
    const db = await require('../db/connection.cjs').openPostgres()
    try {
        const community = await require('../community.cjs')(db)
        await db.prepare('INSERT INTO users(name) VALUES(?)').run('Host')
        const bot = { name: 'New', type: 0, source: 'def think(me): pass' }
        const profile = () => ({ premium: true, garage: { 6: bot } })
        const call = (file, input) => community.handle('api/' + file, 'Host', input,
            profile, (status, body) => ({ status, body }))
        const settings = { title: 'Long', visibility: 'public', cap: 1, runAt: Date.now()+60000, rounds: 9 }
        for (let i = 0; i < 5; i++)
            assert.equal((await call('create-cup', settings)).status, 200)
        assert.equal((await call('create-cup', settings)).status, 429)
        assert.equal((await call('delete-cup', { id: 5 })).status, 200)
        assert.equal((await call('create-cup', settings)).status, 429)
        await db.exec("INSERT INTO entries(cup,member,slot,robot,snapshot) SELECT 1,'player'||n,6,'Bot'||n,'{}' FROM generate_series(1,28) n")
        assert.equal((await call('enter', {id: 1, slots: [6]})).status, 400)
        assert.equal((await call('edit-cup', {...settings, id: 1, rounds: 3})).status, 200)
        assert.equal((await call('enter', {id: 1, slots: [6]})).status, 200)
        assert.equal((await call('edit-cup', {...settings, id: 1})).status, 400)
        await db.prepare('UPDATE cups SET runAt=0 WHERE id=?').run(1)
        await usage.claim(db, 'Host', 'held', 500, 400)
        assert.equal((await call('start', {id: 1})).status, 429)
    } finally {
        await db.close()
    }
})
