// Weighted service, FIFO within each lane.
const turns = require('./limits.cjs').queueTurns
function setting(name, fallback, max) {
    const n = Number(process.env[name] ?? fallback)
    if (!Number.isInteger(n) || n < 1 || n > max) throw Error('Invalid ' + name)
    return n
}
function createQueue(workers, capacity) {
    let active = 0
    let cursor = 0
    const waiting = []
    function next(jobs, from) {
        for (let i = 0; i < turns.length; i++) {
            const turn = (from + i) % turns.length
            const index = jobs.findIndex(job => job.lane === turns[turn])
            if (index >= 0) return [index, (turn + 1) % turns.length]
        }
        throw Error('Invalid queue lane')
    }
    // A running bracket submits one game at a time. Keep room for its next turn.
    const brackets = new Set()
    function admitBracket(owner) {
        if (brackets.has(owner) || brackets.size >= Math.max(1, Math.min(8, Math.floor(capacity / 4))) ||
            waiting.filter(job => !brackets.has(job.owner)).length + brackets.size >= capacity) return null
        brackets.add(owner)
        return () => brackets.delete(owner)
    }
    const owners = new Map()
    function position(owner) {
        const job = owners.get(owner)
        if (!job) return null
        if (!waiting.includes(job)) return 0
        const jobs = waiting.slice()
        let from = cursor
        while (jobs.length) {
            const [index, after] = next(jobs, from)
            if (jobs.splice(index, 1)[0] === job) return waiting.length - jobs.length
            from = after
        }
    }
    function drain() {
        while (active < workers && waiting.length) {
            const [index, after] = next(waiting, cursor)
            const [job] = waiting.splice(index, 1)
            cursor = after
            job.signal?.removeEventListener('abort', job.cancel)
            active++
            const finish = () => {
                if (job.owner) owners.delete(job.owner)
                active--
                if (!waiting.length) cursor = 0
                drain()
            }
            Promise.resolve().then(job.task).finally(finish).then(job.resolve, job.reject)
        }
    }
    function enqueue(task, owner, signal, lane = 'arena') {
        return new Promise((resolve, reject) => {
            if (signal?.aborted) throw Error('Battle canceled.')
            if (owner && owners.has(owner))
                throw Error('You already have a battle in progress.')
            if (!turns.includes(lane)) throw Error('Unknown queue lane.')
            if (!brackets.has(owner) &&
                waiting.filter(job => !brackets.has(job.owner)).length + brackets.size >= capacity) throw Error('Arena busy. Please retry shortly.')
            const job = { task, owner, signal, lane, resolve, reject }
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
    function stats() {
        return { active, workers, waiting: waiting.length, capacity }
    }
    return { enqueue, position, stats, admitBracket }
}
module.exports = {
    createQueue,
    ...createQueue(
        setting('PYROBOTS_WORKERS', process.env.PYROBOTS_ENV === 'production' ? 1 : 3, 32),
        setting('PYROBOTS_QUEUE_LIMIT', 150, 1000),
    ),
}
