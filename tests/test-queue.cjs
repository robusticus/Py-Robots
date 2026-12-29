// Exercise admission and cancellation without launching real sandbox workers.
const test = require('node:test')
const assert = require('node:assert/strict')
const { createQueue } = require('../simulation-queue.cjs')

test('FIFO, queue limits, owner deduplication, cancellation and failure recovery', async () => {
    const queue = createQueue(1, 2)
    const gate = Promise.withResolvers()
    const order = []
    const active = queue.enqueue(() => gate.promise, 'first')
    const cancel = new AbortController()
    const waiting = queue.enqueue(() => order.push('canceled'), 'second', cancel.signal)
    const third = queue.enqueue(() => {
        order.push('third')
        throw Error('quota exceeded')
    }, 'third')
    assert.equal(queue.position('first'), 0)
    assert.equal(queue.position('third'), 2)
    await assert.rejects(queue.enqueue(() => {}, 'first'), /in progress/)
    await assert.rejects(queue.enqueue(() => {}, 'second'), /in progress/)
    await assert.rejects(queue.enqueue(() => {}, 'fourth'), /busy/)
    cancel.abort()
    await assert.rejects(waiting, /canceled/)
    assert.equal(queue.position('third'), 1)
    const retry = queue.enqueue(() => order.push('retry'), 'second')
    gate.resolve()
    await active
    await assert.rejects(third, /quota/)
    await retry
    assert.deepEqual(order, ['third', 'retry'])
    assert.equal(queue.position('second'), null)
})

test('under sustained load each lane gets turns and a bracket retains admission', async () => {
    const queue = createQueue(1, 10)
    const gate = Promise.withResolvers()
    const release = queue.admitBracket('cup:3')
    const first = queue.enqueue(() => gate.promise, 'first')
    const order = []
    function add(lane, id) {
        return queue.enqueue(() => order.push(lane), id, undefined, lane)
    }
    const jobs = Array.from({length: 7}, (_, i) => add('arena', 'a' + i))
    jobs.push(add('mcp', 'm1'), add('mcp', 'm2'))
    await assert.rejects(add('arena', 'extra'), /busy/)
    jobs.push(add('tournament', 'cup:3'))
    assert.equal(queue.position('cup:3'), 6)
    gate.resolve()
    await Promise.all([first, ...jobs])
    assert.deepEqual(order.slice(0, 6), ['arena','mcp','arena','arena','mcp','tournament'])
    release()
    assert.equal(queue.stats().active, 0)
})

test('production starts with one worker and accepts explicit capacity changes', () => {
    const { execFileSync } = require('node:child_process')
    function workers(mode, override) {
        const env = { ...process.env, PYROBOTS_ENV: mode }
        delete env.PYROBOTS_WORKERS
        if (override) env.PYROBOTS_WORKERS = override
        return Number(execFileSync(process.execPath,
            ['-p', "require('./simulation-queue.cjs').stats().workers"],
            { cwd: require('node:path').resolve(__dirname, '..'), env }))
    }
    assert.equal(workers('production'), 1)
    assert.equal(workers('production', '2'), 2)
    assert.equal(workers('staging'), 3)
    assert.equal(workers('development'), 3)
})
