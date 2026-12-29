// Verify tournament discovery, robot publication and standings across result pages.
async function runTests() {
    const { openPostgres } = require('../postgres-store.cjs')
    const assert = require('node:assert/strict')
    const db = await openPostgres()
    const community = await require('../community.cjs')(db)
    const insert = db.prepare('INSERT INTO cups(title,host,visibility,cap,runAt) VALUES(?,?,?,?,?)')
    for (let i = 0; i < 60; i++)
        await insert.run('Cup ' + i, 'Host', 'public', 2, Date.now() + 3600000)
    await insert.run('Private event', 'Other', 'private', 1, Date.now() + 3600000)
    await insert.run('Past event', 'Host', 'public', 1, Date.now() - 3600000)
    await db.prepare('INSERT INTO invites VALUES(?,?)').run(61, 'Guest')
    async function page(input) {
        let result
        await community.handle(
            'api/cups-page',
            'Guest',
            input,
            () => ({}),
            (_, data) => (result = data),
        )
        return result
    }
    const first = await page({ status: 'open' })
    assert.equal(first.items.length, 24)
    const second = await page({ status: 'open', before: first.next })
    const third = await page({ status: 'open', before: second.next })
    const ids = [...first.items, ...second.items, ...third.items].map((c) => c.id)
    assert.equal(ids.length, 61)
    assert.equal(new Set(ids).size, 61)
    assert.equal(third.next, null)
    assert.equal((await page({ status: 'closed' })).items[0].title, 'Past event')
    assert.equal((await page({ status: 'all', scope: 'invited' })).items[0].title, 'Private event')
    assert.equal(
        (await page({ status: 'all', scope: 'private', query: 'Private' })).items.length,
        1,
    )
    assert.equal((await page({ status: 'all', scope: 'mine' })).items.length, 0)
    let bot = { name: 'TestBot', type: 3, color: '#ee2233', source: 'def think(me): pass' }
    async function call(file, input) {
        let result
        await community.handle(
            file,
            'Guest',
            input,
            () => ({ garage: [, , , , , , bot] }),
            (status, data) => {
                assert.equal(status, 200)
                result = data
            },
        )
        return result
    }
    await call('api/publish-robot', { slot: 6, publish: true })
    const publishedRank = (await community.leaderboard({})).items
    assert.equal(publishedRank.length, 1)
    assert.equal(publishedRank[0].robot, 'TestBot · Guest')
    assert.equal(publishedRank[0].wins, 0)
    assert.equal(publishedRank[0].losses, 0)
    let listing = (await call('api/published-page', { query: 'striker' })).items
    assert.equal(listing.length, 1)
    assert.equal(listing[0].color, bot.color)
    assert.equal(listing[0].snapshot, undefined)
    assert.equal(listing[0].source, undefined)
    assert.equal((await community.resolvePublic(listing[0].id)).source, bot.source)
    assert.deepEqual(await community.publishedSlots('Guest'), [6])
    await community.syncPublished('Guest', [
        ,
        ,
        ,
        ,
        ,
        ,
        { ...bot, source: 'updated', color: '#4466cc' },
    ])
    assert.equal((await call('api/published-page', {})).items[0].color, '#4466cc')
    assert.equal((await community.resolvePublic(listing[0].id)).source, 'updated')
    await call('api/publish-robot', { slot: 6, publish: false })
    assert.equal(await community.resolvePublic(listing[0].id), null)
    assert.deepEqual(await community.publishedSlots('Guest'), [])
    const result = db.prepare('INSERT INTO results(cup,game,summary) VALUES(?,?,?)')
    await result.run(
        1,
        1,
        JSON.stringify({ names: ['Baddie · Guest', 'OtherBot · Host'], winner: 0, reason: 'KO' }),
    )
    await result.run(
        61,
        1,
        JSON.stringify({
            names: ['PrivateBot · Other', 'Baddie · Guest'],
            winner: 0,
            reason: 'KO',
        }),
    )
    await result.run(2, 1, JSON.stringify({ names: ['Volt', 'Warden'], winner: 0, reason: 'KO' }))
    await result.run(
        2,
        2,
        JSON.stringify({ names: ['Baddie · Guest', 'Volt'], winner: 0, reason: 'KO' }),
    )
    await result.run(
        2,
        3,
        JSON.stringify({ names: ['Baddie · Guest', 'Sibling · Guest'], winner: 0, reason: 'KO' }),
    )
    const ranks = await community.leaderboard({})
    assert.equal(ranks.items.length, 2)
    assert.equal(ranks.items[0].robot, 'Baddie · Guest')
    assert.equal(ranks.items[0].wins, 1)
    assert.equal(ranks.items[0].losses, 0)
    for (let round = 1; round <= 3; round++) {
        await result.run(
            3,
            round,
            JSON.stringify({
                names: ['SeriesA · Guest', 'SeriesB · Host'],
                winner: round === 3 ? 1 : 0,
                seriesRound: round,
                seriesTotal: 3,
                seriesWinner: 0,
                seriesScore: [2, 1],
                reason: 'KO',
            }),
        )
    }
    const seriesRanks = (await community.leaderboard({ query: 'Series' })).items
    assert.equal(seriesRanks.length, 2)
    assert.deepEqual(
        seriesRanks.map((r) => [r.wins, r.losses]),
        [
            [1, 0],
            [0, 1],
        ],
    )
    console.log('Tournament pagination and filters passed')
    await db.close()
}
runTests().catch((error) => {
    console.error(error)
    process.exitCode = 1
})
