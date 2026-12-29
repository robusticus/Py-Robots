// Shared daily allowance for web matches and agent matches. Days use UTC.
const repository = require('./db/repositories/simulation-usage.cjs')
const DAY = 86400000
const dailyLimit = (account) => (account.premium ? 500 : 50)

module.exports = function simulationUsage(db) {
    const day = () => Math.floor(Date.now() / DAY)
    async function used(name) {
        return (await repository.used(db, name, day()))?.used || 0
    }
    async function remaining(name, account) {
        return Math.max(0, dailyLimit(account) - (await used(name)))
    }
    async function reserve(name, account, count = 1) {
        if (!Number.isSafeInteger(count) || count < 1 || count > dailyLimit(account))
            throw Error('Daily simulation limit exceeded.')
        const row = await repository.reserve(db, name, day(), count, dailyLimit(account))
        if (!row) throw Error('Daily simulation limit exceeded.')
        return dailyLimit(account) - row.used
    }
    return { used, remaining, reserve }
}

module.exports.dailyLimit = dailyLimit
