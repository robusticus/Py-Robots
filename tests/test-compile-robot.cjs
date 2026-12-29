// Check syntax diagnostics and ensure compilation does not run the submitted code.
const assert = require('node:assert/strict')
const check = require('../compile-robot.cjs')

async function test() {
    assert.deepEqual(await check('def think(me):\n    pass\n'), { ok: true })
    const invalid = await check('def think(me)\n    pass\n')
    assert.equal(invalid.ok, false)
    assert.equal(invalid.line, 1)
    assert.ok(invalid.message)
    assert.deepEqual(await check('raise RuntimeError("must not run")'), { ok: true })
    await assert.rejects(check('x'.repeat(12001)), /12,000/)
    console.log('Robot syntax checks passed.')
}
test().catch((error) => {
    console.error(error)
    process.exitCode = 1
})
