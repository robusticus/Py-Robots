// Verify Linux isolation, resource limits and failure handling under WSL2 or native Linux.
const assert = require('node:assert/strict')
const { test } = require('node:test')
const { runLinux, verifyLinuxSandbox } = require('../sandbox-linux.cjs')
const { runWorker } = require('../runner.cjs')

test('Linux isolates the worker and enforces hard resource limits', async () => {
    const checks = await verifyLinuxSandbox()
    for (const [check, passed] of Object.entries(checks)) assert.equal(passed, true, check)
    await assert.rejects(runWorker('probe', 'cpu'), /Unknown worker/)
})

test('Missing nsjail blocks startup, matches and syntax checks', async (t) => {
    t.mock.method(require('node:os'), 'userInfo', () => ({ homedir: '/dev/null' }))
    await assert.rejects(verifyLinuxSandbox(), /Linux sandbox unavailable/)
    const players = ['A', 'B'].map((name) => ({ name, source: 'def think(me): pass', type: 0 }))
    await assert.rejects(require('../runner.cjs').duel(players), /worker unavailable/)
    await assert.rejects(require('../compile-robot.cjs')('x = 1'), /unavailable/)
})

for (const mode of ['cpu', 'wall']) {
    test('Linux terminates the worker at its ' + mode + ' limit', async () => {
        const start = performance.now()
        // nsjail returns 128 + SIGKILL. The Node watchdog must not have fired.
        await assert.rejects(runLinux('probe', mode), { code: 137, killed: false })
        const elapsed = performance.now() - start
        // CPU accounting and the wall clock can advance at different rates in a VM.
        // The startup probe checks the exact hard CPU limit using getrlimit.
        assert(elapsed >= (mode === 'cpu' ? 2500 : 5500) && elapsed < 12000, elapsed)
    })
}
test('A fresh worker is healthy after the timeouts', async () => {
    assert.deepEqual(await runWorker('compile', 'x = 1'), { ok: true })
})
