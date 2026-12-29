// Commit removal first. Retry Auth and object deletion from a durable, server-only queue.
const path = require('node:path')
const repository = require('./db/repositories/account-admin.cjs')
module.exports = function accountDeletion(db, auth) {
    const directory = process.env.PYROBOTS_REPLAY_DIR ||
        path.join(process.env.PYROBOTS_DATA || path.join(__dirname, '.data'), 'replays')
    const stores = new Map()
    let draining = false
    async function drain(batch = null) {
        if (draining) return false
        draining = true
        try {
            const jobs = await repository.pending(db, batch)
            if (!jobs.length && !batch) return true
            const deadline = Date.now() + 4000
            for (const job of jobs) {
                if (batch && Date.now() > deadline) break
                try {
                    if (job.kind === 'auth') await auth.deleteAccount(job.resource)
                    else {
                        const namespace = job.resource.split('/')[0]
                        if (!stores.has(namespace))
                            stores.set(namespace, require('./replay-store.cjs')(directory, namespace))
                        await stores.get(namespace).delete(job.resource)
                    }
                    await repository.completed(db, job.id)
                } catch {
                    await repository.defer(db, job.id)
                    console.warn('Account cleanup will retry:', job.kind, job.id)
                }
            }
            return !(await repository.outstanding(db, batch))
        } catch {
            console.warn('Account cleanup queue unavailable. Retrying shortly.')
            return false
        } finally {
            draining = false
        }
    }
    const timer = setInterval(() => drain(), 60000)
    timer.unref()
    async function erase(actor, input, send) {
        if (!(await repository.isActiveAdmin(db, actor)))
            return send(403, { error: 'Administrator access required.' })
        const { player, confirmation, verified, ref } = input
        if (verified !== true || typeof player !== 'string' || confirmation !== player ||
            !/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(ref || ''))
            return send(400, { error: 'Verify the request and type the exact username.' })
        const { status } = await repository.erase(db, actor, player, ref)
        if (status === 'running')
            return send(409, { error: 'Wait for the active tournament to finish before deleting this player.' })
        if (status !== 'deleted')
            return send(409, { error: 'This account changed or is protected. Refresh the player list.' })
        const complete = await drain(ref)
        return send(200, { deleted: true, pending: !complete })
    }
    return { erase, drain, close: () => clearInterval(timer) }
}
