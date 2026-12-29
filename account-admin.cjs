// Require current admin rights inside the transaction, including after a concurrent demotion.
const repository = require('./db/repositories/account-admin.cjs')
module.exports = async function manage(db, actor, input, send) {
    const target = String(input.player || '').trim()

    const action = input.action
    if (action && !repository.validAction(action)) return send(400, { error: 'Unknown action.' })
    const result = await db.transaction(async () => {
        if (action) await repository.lockActions(db)
        if (!(await repository.isActiveAdmin(db, actor)))
            return { error: 'Administrator access required.' }
        const read = () => repository.access(db, target)
        const row = await read()
        if (!row) return { error: 'Player not found.' }
        if (!action) return row
        if (row.name === actor && ['ban', 'demote'].includes(action))
            return { error: 'Another admin must make that change.' }
        await repository.updateAccess(db, action, row.name)
        if (action === 'ban') {
            await repository.revokeSessions(db, row.name)
            await repository.revokeAgentKey(db, row.name)
        }
        await repository.logAction(db, actor, row.name, action)
        return read()
    })
    return send(result.error ? 400 : 200, result)
}
