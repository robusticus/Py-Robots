// Verify replay cleanup and preserve the identities of robots shifted into lower slots.
async function runTests() {
    const assert = require('node:assert/strict')
    const { openPostgres } = require('../postgres-store.cjs')
    const db = await openPostgres()
    const get = async (sql, ...args) => await db.prepare(sql).get(...args)
    const run = async (sql, ...args) => await db.prepare(sql).run(...args)
    try {
        const registry = await require('../robot-records.cjs')(db)
        const remove = require('../delete-robot.cjs')
        const garage = [...Array(6).fill({ name: 'stock' }), { name: 'Baddie' }, { name: 'Copper' }]
        await registry.save('Alice', garage, () => {})
        await registry.save('Bob', [...Array(6).fill({}), { name: 'Tin' }], () => {})
        for (const slot of [6, 7]) {
            await run(
                `INSERT INTO arena_matches VALUES(?,1,'Alice',?,'Bob',6,?,'Tin',0,?)`,
                'game' + slot, slot, garage[slot].name, 'arena' + slot,
            )
        }
        await run("INSERT INTO arena_comments(match_id,author,created,body) VALUES('game6','Bob',1,'Nice!')")
        garage[6] = { name: 'Baddie1' }
        await registry.save('Alice', garage, () => {})
        await run(
            'INSERT INTO published_robots(owner,slot,snapshot,name,type) VALUES(?,?,?,?,?)',
            'Alice',
            7,
            '{}',
            'Copper',
            0,
        )
        await run(
            'INSERT INTO entries(cup,member,slot,robot,snapshot) VALUES(?,?,?,?,?)',
            1,
            'Alice',
            7,
            'Copper',
            '{}',
        )
        await run(
            'INSERT INTO agent_runs(id,owner,created,summary,object_key) VALUES(?,?,?,?,?)',
            'a',
            'Alice',
            Date.now(),
            JSON.stringify({ stats: [{ name: 'Baddie' }] }),
            'object',
        )
        await run(
            'INSERT INTO results(cup,game,summary,replay) VALUES(?,?,?,?)',
            1,
            1,
            JSON.stringify({ names: ['Baddie1 · Alice', 'Copper · Alice'], winner: 0 }),
            Buffer.from('x'),
        )
        await assert.rejects(async () => await remove(db, 'Alice', 0, garage[0], () => {}), /Stock/)
        const objects = await remove(db, 'Alice', 6, garage[6], () => {})
        assert.deepEqual(objects, [{ object_key: 'arena6' }, { object_key: 'object' }])
        assert.equal(await get('SELECT id FROM arena_comments'), undefined)
        assert.deepEqual(await get('SELECT id,left_slot FROM arena_matches'), { id: 'game7', left_slot: 6 })
        assert.equal(await get('SELECT id FROM agent_runs WHERE id=?', 'a'), undefined)
        assert.equal(
            (await get('SELECT name FROM robot_registry WHERE owner=? AND slot=?', 'Alice', 6))
                .name,
            'Copper',
        )
        assert.equal(
            (await get('SELECT slot FROM published_robots WHERE owner=?', 'Alice')).slot,
            6,
        )
        assert.equal((await get('SELECT slot FROM entries WHERE member=?', 'Alice')).slot, 6)
        const result = await get('SELECT summary,replay FROM results WHERE cup=? AND game=?', 1, 1)
        assert.equal(JSON.parse(result.summary).names[0], 'Deleted robot')
        assert.equal(result.replay, null)
        console.log('Robot deletion, replay removal and slot updates passed.')
    } finally {
        await db.close()
    }
}
runTests().catch((error) => {
    console.error(error)
    process.exitCode = 1
})
