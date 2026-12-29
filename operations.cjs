// Persist significant host pressure and request bursts for administrator review.
const repository = require('./db/repositories/operations.cjs')
const os = require('node:os')
const fs = require('node:fs')
const { production } = require('./config.cjs')
module.exports = function operations(db) {
    const cooldown = new Map()
    const counters = new Map()
    function alert(category, detail) {
        const key = category + detail
        if (Date.now() < cooldown.get(key)) return
        cooldown.set(key, Date.now() + 300000)
        repository
            .alert(db, category, detail)
            .catch(() => console.warn('Could not persist operations alert'))
    }
    function observe(client, status, data) {
        if (status === 429 || String(data?.error).includes('limit exceeded'))
            alert('Capacity', 'Request or daily simulation limit reached')
        if (/busy|worker unavailable/i.test(data?.error || ''))
            alert('Capacity', 'Simulation worker unavailable or at capacity')
        if (![401, 403, 429].includes(status)) return
        const now = Date.now()
        if (counters.size > 5000) counters.clear()
        const entry = counters.get(client)
        if (!entry || now - entry.start >= 60000) counters.set(client, { start: now, count: 1 })
        else if (++entry.count === 10)
            alert(
                'Possible abuse',
                '10 rejected requests from network ' + client.slice(-10) + ' in one minute',
            )
    }
    let previous = os.cpus()
    function sample() {
        const current = os.cpus()
        const total = (cores) =>
            cores.reduce((n, c) => n + Object.values(c.times).reduce((a, b) => a + b, 0), 0)
        const idle = (cores) => cores.reduce((n, c) => n + c.times.idle, 0)
        const delta = total(current) - total(previous)
        const cpu =
            delta > 0 ? Math.round(100 * (1 - (idle(current) - idle(previous)) / delta)) : null
        previous = current
        const memory = Math.round(100 * (1 - os.freemem() / os.totalmem()))
        const stat = fs.statfsSync(process.env.PYROBOTS_DATA || __dirname)
        const disk = Math.round(100 * (1 - stat.bavail / stat.blocks))
        if (cpu >= 90) alert('Resource', 'Host CPU at least 90%')
        if (memory >= 90) alert('Resource', 'Host memory at least 90%')
        if (disk >= 85) alert('Resource', 'Host disk at least 85% full')
        return { cpu, memory, disk }
    }
    let resources = sample()
    const timer = setInterval(() => {
        try {
            resources = sample()
        } catch {
            alert('Resource', 'Could not read host utilization')
        }
    }, 30000).unref()
    async function dashboard() {
        const metrics = await repository.metrics(
            db,
            Date.now(),
            Date.now(),
            Date.now(),
            Math.floor(Date.now() / 86400000),
            Math.floor(Date.now() / 86400000),
            !production,
            !production,
        )
        const alerts = await repository.recentAlerts(db)
        return { metrics, resources, alerts, simulated: !production }
    }
    return { observe, dashboard, alert, close: () => clearInterval(timer) }
}
