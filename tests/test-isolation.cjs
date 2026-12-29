// Exercise the host sandbox and verify workers fail closed when isolation is unavailable.
const { execFileSync } = require('node:child_process')
const assert = require('node:assert/strict')
const path = require('node:path')
const { python, config } = require('../runner.cjs')

if (process.platform === 'linux') testLinux()
else if (process.platform === 'win32') testWindows()
else throw Error('Unsupported sandbox platform.')

function testLinux() {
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
}

function testWindows() {
    const data = JSON.parse(
        execFileSync(python, ['-I', '-B', '-S', path.resolve('sandbox_windows.py'), '--probe'], {
            ...config,
            input: path.resolve('local-server.cjs') + '\n',
            encoding: 'utf8',
        }),
    )
    console.log(data)
    assert([10013, 10035, 10060].includes(data.network))
    assert(data.private && data.runtime && data.process && data.memory)
    const control = require('node:net').connect(8794, '127.0.0.1', () => {
        console.log('Control connection succeeded')
        control.destroy()
    })
}
