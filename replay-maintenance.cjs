// Move historical tournament recordings out of PostgreSQL and expire uncommented Arena games.
const repository = require('./db/repositories/replay-maintenance.cjs')
const path = require('node:path')
const { randomBytes } = require('node:crypto')
const directory =
    process.env.PYROBOTS_REPLAY_DIR ||
    path.join(process.env.PYROBOTS_DATA || path.join(__dirname, '.data'), 'replays')
const store = require('./replay-store.cjs')(directory, 'tournament')
async function discard(rows) {
    for (const row of rows)
        if (row.object_key) {
            try {
                await store.delete(row.object_key)
            } catch {
                console.warn('Replay file cleanup failed')
            }
        }
}
async function takeExpired(db, now = Date.now()) {
    return repository.expireArena(db, now - 30 * 86400000)
}
async function expire(db, now) {
    await require('./db/repositories/resource-usage.cjs').prune(db)
    const rows = await takeExpired(db, now)
    await discard(rows)
    return rows.length
}
async function migrate(db) {
    await discard(await repository.interruptedRounds(db))
    await repository.clearInterrupted(db)
    for (;;) {
        const row = await repository.inlineRounds(db)
        if (!row) return
        const key = await store.put(randomBytes(16).toString('hex'), row.replay)
        try {
            const result = await repository.markStored(db, key, row.cup, row.game)
            if (!result.changes) await store.delete(key)
        } catch (error) {
            await store.delete(key)
            throw error
        }
    }
}
module.exports = { store, expire, migrate, discard, takeExpired }
