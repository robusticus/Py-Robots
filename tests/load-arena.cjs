// Run a bounded Arena burst and a client-queued comparison on an isolated WSL server.
const assert = require('node:assert/strict')
const { randomBytes, createHash } = require('node:crypto')
const { availableParallelism } = require('node:os')
const { once } = require('node:events')
const { performance } = require('node:perf_hooks')
for (const key of Object.keys(process.env)) if (key.startsWith('PYROBOTS_')) delete process.env[key]
Object.assign(process.env, { PYROBOTS_ENV: 'test', NODE_ENV: 'test', PYROBOTS_PORT: '18975' })
const base = 'http://127.0.0.1:18975'
const clients = Array.from({ length: 100 }, (_, id) => ({
    name: 'LoadPlayer' + id,
    token: randomBytes(32).toString('hex'),
    body: JSON.stringify({
        players: [{ garageSlot: id % 6 }, { garageSlot: (id + 1 + (Math.floor(id / 6) % 5)) % 6 }],
    }),
}))
function stats(times) {
    times.sort((a, b) => a - b)
    const pct = (n) => Math.round(times[Math.ceil(n * times.length) - 1])
    return times.length ? { p50: pct(0.5), p95: pct(0.95), max: pct(1) } : null
}
async function run(limit) {
    let index = 0,
        busy = 0,
        errors = 0,
        bytes = 0
    const completed = [],
        latency = [],
        rejected = []
    const start = performance.now()
    async function worker() {
        while (index < clients.length) {
            const client = clients[index++]
            const sent = performance.now()
            try {
                const response = await fetch(base + '/api/duel', {
                    method: 'POST',
                    headers: {
                        Origin: base,
                        Authorization: client.token,
                        'Content-Type': 'application/json',
                    },
                    body: client.body,
                    signal: AbortSignal.timeout(30000),
                })
                const raw = await response.text()
                const data = JSON.parse(raw)
                if (response.status === 400 && data.error === 'Arena busy. Please retry shortly.') {
                    busy++
                    rejected.push(performance.now() - sent)
                } else if (
                    response.ok &&
                    data.match?.frames?.length > 1 &&
                    !data.match.error &&
                    [0, 1].includes(data.match.winner) &&
                    data.robotRecords
                ) {
                    completed.push(performance.now() - start)
                    latency.push(performance.now() - sent)
                    bytes += Buffer.byteLength(raw)
                } else {
                    if (!errors++)
                        console.log(
                            'Unexpected reply',
                            response.status,
                            data.error,
                            data.match?.reason,
                        )
                }
            } catch (e) {
                if (!errors++) console.log(e.name, e.cause?.code)
            }
        }
    }
    await Promise.all(Array.from({ length: limit }, worker))
    const seconds = (performance.now() - start) / 1000
    console.log(
        JSON.stringify({
            limit,
            completed: completed.length,
            busy,
            errors,
            seconds: +seconds.toFixed(3),
            matchesPerSecond: +(completed.length / seconds).toFixed(2),
            responseMs: stats(latency),
            includingQueueMs: stats(completed),
            busyMs: stats(rejected),
            bytes,
        }),
    )
    assert((await fetch(base + '/healthz')).ok)
    assert.equal(errors, 0)
    return completed.length
}
async function main() {
    assert.equal(process.platform, 'linux')
    console.log('WSL logical CPUs', availableParallelism())
    const db = await require('../db/connection.cjs').openPostgres()
    let server
    try {
        for (const { name, token } of clients) {
            await db.prepare('INSERT INTO users(name) VALUES(?)').run(name)
            await db
                .prepare('INSERT INTO sessions VALUES(?,?,?)')
                .run(createHash('sha256').update(token).digest('hex'), name, Date.now() + 600000)
        }
        server = await require('../local-server.cjs')(db)
        if (!server.listening) await once(server, 'listening')
        assert((await fetch(base + '/healthz')).ok)
        const burst = await run(100)
        assert.equal(burst, 100)
        const queued = await run(3)
        assert.equal(queued, 100)
        const usage = await db
            .prepare('SELECT count(*) AS players,sum(used) AS charged FROM agent_usage')
            .get()
        assert.equal(Number(usage.players), 100)
        assert.equal(Number(usage.charged), burst + queued)
        console.log('Health checks and per-player quota totals passed', usage)
    } finally {
        server?.close()
        await db.close()
    }
}
main().catch((e) => {
    console.error(e.message)
    process.exitCode = 1
})
