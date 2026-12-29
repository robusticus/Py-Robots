// Verify that the legacy duplicate-name migration changes only the intended robot.
async function runTests() {
    const assert = require('node:assert/strict')
    const fs = require('node:fs')
    const { openPostgres } = require('../postgres-store.cjs')
    const db = await openPostgres()
    try {
        const garage = [
            ...Array(6).fill({ name: 'stock' }),
            { name: 'Baddie', source: 'original code' },
        ]
        const insert = db.prepare('INSERT INTO users(name,garage) VALUES(?,?)')
        await insert.run('Alice', JSON.stringify(garage))
        await insert.run('Bob', JSON.stringify(garage))
        await db
            .prepare(
                'INSERT INTO published_robots(owner,slot,snapshot,name,type) VALUES(?,?,?,?,?)',
            )
            .run('Bob', 6, JSON.stringify(garage[6]), 'Baddie', 0)
        const migration = fs.readFileSync('db/migrations/006_rename_duplicate_baddie.sql', 'utf8')
        await db.exec(migration)
        const read = db.prepare('SELECT garage FROM users WHERE name=?')
        assert.equal(JSON.parse((await read.get('Alice')).garage)[6].name, 'Baddie')
        assert.deepEqual(JSON.parse((await read.get('Bob')).garage)[6], {
            name: 'Baddie1',
            source: 'original code',
        })
        assert.equal(
            (await db.prepare('SELECT name FROM published_robots WHERE owner=?').get('Bob')).name,
            'Baddie1',
        )
        await db.exec(migration)
        assert.equal(JSON.parse((await read.get('Alice')).garage)[6].name, 'Baddie')
        console.log('Duplicate Baddie rename passed.')
    } finally {
        await db.close()
    }
}
runTests().catch((error) => {
    console.error(error)
    process.exitCode = 1
})
