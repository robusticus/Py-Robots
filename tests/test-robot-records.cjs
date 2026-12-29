// Test name uniqueness, record eligibility and preservation across robot renames.
async function runTests() {
    const assert = require('node:assert/strict')
    const { openPostgres } = require('../postgres-store.cjs')
    const db = await openPostgres()
    try {
        const registry = await require('../robot-records.cjs')(db)
        const community = await require('../community.cjs')(db)
        const garage = [...Array(6).fill({}), { name: 'Copper' }]
        await registry.save('Alice', garage, () => {})
        await assert.rejects(
            async () =>
                await registry.save('Bob', [...Array(6).fill({}), { name: 'copper' }], () => {}),
            /already in use/,
        )
        await assert.rejects(
            async () =>
                await registry.save('Bob', [...Array(6).fill({}), { name: 'Volt' }], () => {}),
            /unique/,
        )
        await registry.record([await registry.participant('Alice', 6, 'Copper'), null], 0)
        assert.deepEqual((await registry.records('Alice'))[6], [0, 0, 0])
        await registry.save('Bob', [...Array(6).fill({}), { name: 'Tin' }], () => {})
        await registry.record(
            [
                await registry.participant('Alice', 6, 'Copper'),
                await registry.participant('Bob', 6, 'Tin'),
            ],
            0,
        )
        assert.deepEqual((await registry.records('Alice'))[6], [1, 0, 0])
        assert.deepEqual((await registry.records('Bob'))[6], [0, 1, 0])
        await db
            .prepare(
                'INSERT INTO published_robots(owner,slot,snapshot,name,type) VALUES(?,?,?,?,?)',
            )
            .run('Alice', 6, '{}', 'Copper', 0)
        assert.equal((await community.leaderboard({})).items[0].wins, 1)
        await registry.save('Alice', [...Array(6).fill({}), { name: 'CopperTwo' }], () => {})
        assert.deepEqual((await registry.records('Alice'))[6], [1, 0, 0])
        await assert.rejects(
            async () =>
                await registry.save('Alice', garage, () => {
                    throw Error('rollback')
                }),
            /rollback/,
        )
        assert.ok(await registry.participant('Alice', 6, 'CopperTwo'))
        console.log('Unique names and robot records passed.')
    } finally {
        await db.close()
    }
}
runTests().catch((error) => {
    console.error(error)
    process.exitCode = 1
})
