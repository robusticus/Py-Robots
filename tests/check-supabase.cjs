// Exercise the real local pg pool without creating any permanent app records.
const assert = require('node:assert/strict')
const { randomUUID } = require('node:crypto')
const { openRuntime } = require('../db/runtime.cjs')
const { localUrl } = require('../db/local.cjs')

async function check() {
    const db = await openRuntime({ url: localUrl() })
    const owner = 'local-check-' + randomUUID()
    const usage = require('../simulation-usage.cjs')(db)
    const rollback = Error('End of local check')
    const written = Promise.withResolvers()
    const read = Promise.withResolvers()
    try {
        const transaction = db.transaction(async () => {
            await usage.reserve(owner, { premium: false })
            assert.equal(await usage.used(owner), 1)
            written.resolve()
            await read.promise
            throw rollback
        })
        const checkRollback = assert.rejects(transaction, (error) => error === rollback)
        try {
            await Promise.race([written.promise, checkRollback])
            assert.equal(
                await usage.used(owner),
                0,
                'Uncommitted change visible outside transaction',
            )
        } finally {
            read.resolve()
            await checkRollback
        }
        assert.equal(await usage.used(owner), 0, 'Rollback did not undo the write')
        console.log('Local Supabase pool isolation and rollback passed.')
    } finally {
        await db.close()
    }
}

check().catch((error) => {
    console.error(error.message)
    process.exitCode = 1
})
