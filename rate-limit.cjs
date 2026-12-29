// Bounded sliding windows for one app instance. A successful login releases its provisional slot.
const { createHash } = require('node:crypto')
const minute = 60000
const hour = minute * 60
function createLimiter(clock = Date.now) {
    const windows = new Map()
    let nextSweep = 0
    function take(group, identity, limit, duration = minute) {
        const now = clock()
        if (now >= nextSweep) {
            for (const [key, bucket] of windows) if (bucket.expires <= now) windows.delete(key)
            nextSweep = now + minute
        }
        const key = group + ':' + createHash('sha256').update(String(identity).trim().toLowerCase()).digest('hex')
        const bucket = windows.get(key) || { times: [] }
        while (bucket.times.length && bucket.times[0] <= now - duration) bucket.times.shift()
        if (bucket.times.length >= limit || (windows.size >= 50000 && !windows.has(key))) {
            const seconds = Math.ceil(((bucket.times[0] ?? now) + duration - now) / 1000)
            throw Object.assign(Error('Too many requests. Retry in ' + seconds + ' seconds.'), { retryAfter: seconds })
        }
        bucket.times.push(now)
        bucket.expires = now + duration
        windows.set(key, bucket)
        return () => {
            const index = bucket.times.indexOf(now)
            if (index !== -1) bucket.times.splice(index, 1)
        }
    }
    return { take }
}
module.exports = { createLimiter, minute, hour }
