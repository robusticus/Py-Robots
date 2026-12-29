// Simulate a slow server deterministically without requiring a hosted database.
const assert = require('node:assert/strict')
const { test } = require('node:test')
const pg = require('pg')
const { openPostgres } = require('../postgres-store.cjs')

test(
    'overlapping PostgreSQL requests keep separate transaction clients',
    { timeout: 5000 },
    async (t) => {
        const clients = []
        const outside = []
        const started = Promise.withResolvers()
        const resume = Promise.withResolvers()
        t.mock.method(pg.Pool.prototype, 'connect', async () => {
            const log = []
            clients.push(log)
            return {
                async query(sql) {
                    log.push(sql)
                    if (sql === 'SELECT 1') {
                        started.resolve()
                        await resume.promise
                    }
                    return { rows: [] }
                },
                release(discard) {
                    log.push(discard ? 'discard' : 'release')
                },
            }
        })
        t.mock.method(pg.Pool.prototype, 'query', async (sql) => {
            outside.push(sql)
            return { rows: [] }
        })
        const db = await openPostgres({ url: 'postgresql://localhost/test', schema: false })
        try {
            const slow = db.transaction(async () => {
                await db.prepare('SELECT 1').get()
                await db.prepare('SELECT 2').get()
            })
            await started.promise
            await db.prepare('SELECT 3').get()
            await assert.rejects(
                db.transaction(async () => {
                    await db.prepare('SELECT 4').get()
                    throw Error('cancel')
                }),
                /cancel/,
            )
            assert.deepEqual(outside, ['SELECT 3'])
            assert.deepEqual(clients[1], ['BEGIN', 'SELECT 4', 'ROLLBACK', 'release'])
            resume.resolve()
            await slow
            assert.deepEqual(clients[0], ['BEGIN', 'SELECT 1', 'SELECT 2', 'COMMIT', 'release'])
        } finally {
            resume.resolve()
            await db.close()
        }
    },
)
