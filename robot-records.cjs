// Reserve unique player robot names and combine eligible Arena and tournament results.
const repository = require('./db/repositories/robot-records.cjs')
const { stock, readGarage } = require('./garage.cjs')
const stockNames = stock.map((bot) => bot.name.toLowerCase())

module.exports = async function robotRecords(db) {
    // Register existing garages without silently renaming older duplicate robots.
    for (const user of await repository.garages(db)) {
        let garage
        try {
            garage = readGarage(user.garage)
        } catch {
            continue
        }
        if (!Array.isArray(garage)) continue
        for (let slot = 6; slot < garage.length; slot++) {
            const name = garage[slot]?.name
            if (!name || stockNames.includes(name.toLowerCase())) continue
            await repository.register(db, user.name, slot, name)
        }
    }
    async function save(owner, garage, commitGarage) {
        const names = new Set(stockNames)
        for (const bot of garage.slice(6)) {
            const name = bot.name.toLowerCase()
            if (names.has(name)) throw Error('Robot names must be unique, including stock names.')
            names.add(name)
        }
        await db.transaction(async () => {
            const previous = new Map(
                (await repository.lockRobots(db, owner)).map((r) => [r.slot, r]),
            )
            const removed = [...previous.values()].filter((r) => garage[r.slot]?.name !== r.name)
            if (removed.length)
                await repository.removeSlots(db, owner, ...removed.map((r) => r.slot))
            const values = []
            garage.slice(6).forEach((bot, index) => {
                const slot = index + 6
                const old = previous.get(slot)
                if (old?.name === bot.name) return
                const aliases = JSON.parse(old?.aliases || '[]')
                if (
                    old &&
                    old.name.toLowerCase() !== bot.name.toLowerCase() &&
                    !aliases.some((name) => name.toLowerCase() === old.name.toLowerCase())
                )
                    aliases.push(old.name)
                values.push([
                    owner,
                    slot,
                    bot.name,
                    old?.wins || 0,
                    old?.losses || 0,
                    JSON.stringify(aliases),
                    old?.pvp_wins || 0,
                    old?.pvp_losses || 0,
                ])
            })
            if (values.length) {
                try {
                    await repository.insertRobots(db, ...values.flat())
                } catch (error) {
                    if (error.code === '23505') throw Error('Robot name already in use.')
                    throw error
                }
            }
            await commitGarage()
        })
    }
    async function participant(owner, slot, name) {
        if (!owner || !Number.isInteger(slot) || slot < 6 || typeof name !== 'string') return null
        return (await repository.recordOwner(db, owner, slot, name)) || null
    }
    async function record(players, winner) {
        if (winner !== 0 && winner !== 1) return
        if (
            !players[0] ||
            !players[1] ||
            players[0].owner.toLowerCase() === players[1].owner.toLowerCase()
        )
            return
        const win = players[winner],
            loss = players[1 - winner]
        await repository.recordWin(
            db,
            win.owner,
            win.slot,
            win.name,
            loss.owner,
            loss.slot,
            loss.name,
        )
    }
    async function records(owner) {
        const rows = await repository.stats(db, owner)
        return Object.fromEntries(rows.map((r) => [r.slot, [Number(r.wins), Number(r.losses), 0]]))
    }
    return { save, participant, record, records }
}
