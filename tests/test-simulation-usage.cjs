// Verify daily simulation accounting for free and premium players.
async function runTests() {
    const assert = require('node:assert/strict')
    const { openPostgres } = require('../postgres-store.cjs')
    const db = await openPostgres()
    try {
        const usage = require('../simulation-usage.cjs')(db)
        const free = { premium: false }
        const premium = { premium: true }
        assert.equal(await usage.remaining('free', free), 50)
        assert.equal(await usage.reserve('free', free), 49)
        const concurrent = await Promise.allSettled([
            usage.reserve('race', free, 30),
            usage.reserve('race', free, 30),
        ])
        assert.equal(concurrent.filter((result) => result.status === 'fulfilled').length, 1)
        assert.equal(await usage.remaining('race', free), 20)
        assert.equal(await usage.reserve('free', free, 48), 1)
        assert.equal(await usage.reserve('free', free), 0)
        await assert.rejects(async () => await usage.reserve('free', free), /limit/)
        assert.equal(await usage.remaining('free', free), 0)
        assert.equal(await usage.reserve('premium', premium, 500), 0)
        await assert.rejects(async () => await usage.reserve('premium', premium), /limit/)
        await db.prepare('UPDATE agent_usage SET date=? WHERE owner=?').run(0, 'free')
        assert.equal(await usage.reserve('free', free), 49)
        console.log('Shared simulation allowances passed.')
    } finally {
        await db.close()
    }
}
runTests().catch((error) => {
    console.error(error)
    process.exitCode = 1
})
