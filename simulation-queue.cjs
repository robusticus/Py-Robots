// One FIFO per Node process. Reserve quota only after a worker becomes available.
function setting(name, fallback, max) {
    const n = Number(process.env[name] ?? fallback)
    if (!Number.isInteger(n) || n < 1 || n > max) throw Error('Invalid ' + name)
    return n
}
function createQueue(workers, capacity) {
    let active = 0
    const waiting = []
    const owners = new Map()
    function position(owner) {
        const job = owners.get(owner)
        if (!job) return null
        const index = waiting.indexOf(job)
        return index < 0 ? 0 : index + 1
    }
    function drain() {
        while (active < workers && waiting.length) {
            const job = waiting.shift()
            job.signal?.removeEventListener('abort', job.cancel)
            active++
            const finish = () => {
                if (job.owner) owners.delete(job.owner)
                active--
                drain()
            }
            Promise.resolve().then(job.task).finally(finish).then(job.resolve, job.reject)
        }
    }
    function enqueue(task, owner, signal) {
        return new Promise((resolve, reject) => {
            if (signal?.aborted) throw Error('Battle canceled.')
            if (owner && owners.has(owner))
                throw Error('You already have a battle in progress.')
            if (waiting.length >= capacity) throw Error('Arena busy. Please retry shortly.')
            const job = { task, owner, signal, resolve, reject }
            job.cancel = () => {
                const index = waiting.indexOf(job)
                if (index < 0) return
                waiting.splice(index, 1)
                if (owner) owners.delete(owner)
                reject(Error('Battle canceled.'))
            }
            signal?.addEventListener('abort', job.cancel, { once: true })
            if (owner) owners.set(owner, job)
            waiting.push(job)
            drain()
        })
    }
    return { enqueue, position }
}
module.exports = {
    createQueue,
    ...createQueue(setting('PYROBOTS_WORKERS', 3, 32), setting('PYROBOTS_QUEUE_LIMIT', 150, 1000)),
}
