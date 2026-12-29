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
