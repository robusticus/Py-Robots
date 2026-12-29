// Keep public Arena replays and comments separate from private MCP practice sessions.
const repository = require('./db/repositories/arena-history.cjs')
const { randomBytes } = require('node:crypto')
const { gzip, gunzip } = require('node:zlib')
const { promisify } = require('node:util')
const path = require('node:path')

module.exports = function arenaHistory(db, designs, records, schedule) {
    const store = require('./replay-store.cjs')(
        process.env.PYROBOTS_REPLAY_DIR ||
            path.join(process.env.PYROBOTS_DATA || path.join(__dirname, '.data'), 'replays'),
        'arena',
    )

    const missing = { error: 'Arena replay unavailable.' }
    async function save(players, result) {
        const [left, right] = players
        if (!left || !right || left.owner.toLowerCase() === right.owner.toLowerCase()) return
        const id = randomBytes(16).toString('hex')
        const key = await store.put(id, await promisify(gzip)(JSON.stringify(result)))
        try {
            await db.transaction(async () => {
                const inserted = await repository.save(
                    db,
                    id,
                    Date.now(),
                    result.match.winner,
                    key,
                    left.owner,
                    left.slot,
                    left.name,
                    right.owner,
                    right.slot,
                    right.name,
                )
                if (!inserted.changes) throw Error('A robot changed during the match.')
                await records.record(players, result.match.winner)
            })
            schedule()
            return id
        } catch (error) {
            await store.delete(key)
            throw error
        }
    }
    async function handle(file, name, input, send) {
        const cutoff = Date.now() - 30 * 86400000
        if (file === 'api/arena-replays') {
            const all = !name || input.scope === 'all'
            const offset = Number.isSafeInteger(input.offset) && input.offset > 0 ? input.offset : 0
            const rows = await repository.list(
                db,
                all,
                cutoff,
                ...(all ? [offset] : [name, name, offset]),
            )
            return send(200, {
                items: rows.slice(0, 25),
                next: rows.length > 25 ? offset + 25 : null,
            })
        }
        const { id } = input
        if (typeof id !== 'string' || !/^[a-f0-9]{32}$/.test(id)) return send(404, missing)
        const row = await repository.objectKey(db, id, cutoff)
        if (!row) return send(404, missing)
        if (file === 'api/arena-view') {
            const result = JSON.parse(await promisify(gunzip)(await store.get(row.object_key)))
            return send(200, { ...(await designs.replay(result, name)), arenaId: id })
        }
        if (file === 'api/arena-delete-comment') {
            if (!Number.isSafeInteger(input.commentId) || input.commentId < 1)
                return send(400, { error: 'Choose a comment to delete.' })
            const removed = await repository.removeComment(db, id, input.commentId, name, name)
            if (!removed.changes) return send(403, { error: 'You cannot delete this comment.' })
            schedule()
            return send(200, { ok: true })
        }
        if (file === 'api/arena-comment') {
            const body = typeof input.body === 'string' ? input.body.trim() : ''
            if (!body || body.length > 1000 || body.includes('\0'))
                return send(400, { error: 'Enter a comment of up to 1,000 characters.' })
            if (!await require('./db/repositories/resource-usage.cjs').claim(
                db, name, 'comments', require('./limits.cjs').commentsPerDay))
                return send(429, { error: 'Daily comment limit reached.' })
            const inserted = await repository.addComment(db, name, Date.now(), body, id)
            if (!inserted.changes) return send(404, missing)
        }
        const before =
            Number.isSafeInteger(input.before) && input.before > 0
                ? input.before
                : Number.MAX_SAFE_INTEGER
        const rows = await repository.comments(db, id, before)
        return send(200, { comments: rows.slice(0, 25).reverse(), more: rows.length > 25 })
    }
    return { save, handle }
}
