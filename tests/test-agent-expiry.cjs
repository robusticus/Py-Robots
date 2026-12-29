// Verify the precise 365-day expiration boundary for MCP bearer keys.
async function runTests() {
    const assert = require('node:assert/strict')
    const db = await require('../postgres-store.cjs').openPostgres()
    await db.exec("INSERT INTO users(name) VALUES('Test')")
    const agents = await require('../agents.cjs')(db, () => ({}), 8794)
    const clock = Date.now

    async function test() {
        const issued = clock()
        Date.now = () => issued
        let key
        await agents.manage('api/agent-key', 'Test', {}, (_, data) => (key = data))
        assert.equal(key.expires, issued + 365 * 86400000)
        const request = { headers: { authorization: 'Bearer ' + key.secret } }
        const message = { jsonrpc: '2.0', id: 1, method: 'initialize' }
        await db.exec("UPDATE users SET banned=true WHERE name='Test'")
        assert.equal(await agents.rpc(request, {}, message, (status) => status),401)
        await db.exec("UPDATE users SET banned=false WHERE name='Test'")
        for (const [offset, expected] of [
            [-1, 200],
            [0, 401],
            [1, 401],
        ]) {
            Date.now = () => key.expires + offset
            assert.equal(await agents.rpc(request, {}, message, (status) => status), expected)
        }
        console.log('MCP key expiration passed.')
    }

    await test().finally(async () => {
        Date.now = clock
        await db.close()
    })
}
runTests().catch((error) => {
    console.error(error)
    process.exitCode = 1
})
