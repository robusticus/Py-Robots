// Remove a custom robot and its saved recordings, keeping tournament outcomes.
const repository = require('./db/repositories/delete-robot.cjs')
module.exports = async function deleteRobot(db, owner, slot, bot, commitGarage) {
    if (!Number.isInteger(slot) || slot < 6) throw Error('Stock robots cannot be deleted.')
    const row = await repository.aliases(db, owner, slot)
    const names = new Set(
        [bot.name, ...JSON.parse(row?.aliases || '[]')].map((n) => n.toLowerCase()),
    )
    const fullNames = new Set([...names].map((n) => n + ' · ' + owner.toLowerCase()))
    const objects = []
    await db.transaction(async () => {
        objects.push(...(await repository.deleteMatches(db, owner, slot, owner, slot)))
        for (const replay of await repository.agentHistory(db, owner)) {
            const summary = JSON.parse(replay.summary)
            if (!(summary.stats || []).some((bot) => names.has(String(bot.name).toLowerCase())))
                continue
            await repository.deleteRun(db, replay.id)
            objects.push({ object_key: replay.object_key })
        }
        for (const result of await repository.rounds(db)) {
            const summary = JSON.parse(result.summary)
            if (!Array.isArray(summary.names)) continue
            let changed = false
            summary.names = summary.names.map((name) => {
                if (!fullNames.has(String(name).toLowerCase())) return name
                changed = true
                return 'Deleted robot'
            })
            if (changed && result.object_key) objects.push({ object_key: result.object_key })
            if (changed)
                await repository.clearRound(db, JSON.stringify(summary), result.cup, result.game)
        }
        await repository.removeEntries(db, owner, slot)
        await repository.unpublish(db, owner, slot)
        await repository.unregister(db, owner, slot)
        await repository.removeDraft(db, owner, slot)
        await repository.archiveModel(db, owner, slot)
        // Move later slots through a temporary range to avoid primary-key collisions.
        for (const [table, column] of [
            ['entries', 'member'],
            ['published_robots', 'owner'],
            ['robot_registry', 'owner'],
            ['robot_models', 'owner'],
        ]) {
            await repository.offsetSlots(db, table, column, owner, slot)
            await repository.compactSlots(db, table, column, owner)
        }
        await commitGarage()
    })
    return objects
}
