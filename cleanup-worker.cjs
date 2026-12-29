// Coalesce replay activity into background work. PostgreSQL workers own a separate connection.
const repository = require('./db/repositories/cleanup.cjs')
const { isMainThread, Worker, parentPort, workerData } = require('node:worker_threads')
const maintenance = require('./replay-maintenance.cjs')

if (!isMainThread) {
    async function sweep() {
        if (!workerData.url) {
            // Embedded PGlite can only be queried through its original process.
            const [rows] = await require('node:events').once(parentPort, 'message')
            await maintenance.discard(rows)
            return
        }
        const db = await require('./db/runtime.cjs').openRuntime({
            url: workerData.url,
            schema: false,
        })
        try {
            await maintenance.expire(db)
            await repository.expireUsage(db, Math.floor(Date.now() / 86400000))
            await repository.expireAlerts(db)
        } finally {
            await db.close()
        }
    }
    sweep().catch(() => {
        process.exitCode = 1
    })
} else {
    module.exports = function scheduler(db, url, onError) {
        let worker,
            timer,
            pending = false,
            closed = false
        function schedule() {
            if (closed) return
            pending = true
            if (worker || timer) return
            timer = setTimeout(async () => {
                timer = null
                pending = false
                try {
                    // The worker needs replay paths, not API keys, mail or payment credentials.
                    const env = {}
                    for (const key of ['PYROBOTS_DATA', 'PYROBOTS_REPLAY_DIR'])
                        if (process.env[key]) env[key] = process.env[key]
                    worker = new Worker(__filename, { workerData: { url }, env })
                    worker.on('error', () => onError())
                    worker.once('exit', (code) => {
                        worker = null
                        if (code) onError()
                        if (pending) schedule()
                    })
                    if (!url) worker.postMessage(await maintenance.takeExpired(db))
                } catch {
                    onError()
                    worker?.terminate()
                }
            }, 2000)
            timer.unref()
        }
        return {
            schedule,
            close() {
                closed = true
                clearTimeout(timer)
            },
        }
    }
}
