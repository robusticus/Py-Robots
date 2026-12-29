// Reject missing or outdated consent and check the corresponding agreement file exists.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const { EULA_VERSION, acceptsEula } = require('../eula.cjs')
assert.equal(acceptsEula({}), false)
assert.equal(acceptsEula({ ageConfirmed: true, eulaAccepted: false, eulaVersion: EULA_VERSION }), false)
assert.equal(acceptsEula({ ageConfirmed: true, eulaAccepted: true, eulaVersion: 'old' }), false)
assert.equal(acceptsEula({ ageConfirmed: true, eulaAccepted: true, eulaVersion: EULA_VERSION }), true)
assert.ok(fs.readFileSync('preview/eula.html', 'utf8').includes(EULA_VERSION))
for (const ageConfirmed of [undefined, false, 'true', 1, null])
    assert.equal(acceptsEula({ ageConfirmed, eulaAccepted: true, eulaVersion: EULA_VERSION }), false)
for (const page of ['privacy', 'refunds'])
    assert.ok(fs.existsSync('preview/' + page + '.html'))

async function checkRegistration() {
    process.env.PYROBOTS_PORT = '18793'
    process.env.PYROBOTS_DATA = fs.mkdtempSync(require('path').join(require('os').tmpdir(), 'consent-'))
    const origin = 'http://127.0.0.1:18793'
    const db = await require('../postgres-store.cjs').openPostgres()
    const server = await require('../local-server.cjs')(db)
    try {
        if (!server.listening) await require('events').once(server, 'listening')
        for (const page of ['eula', 'privacy', 'refunds']) {
            const response = await fetch(origin + '/' + page + '.html')
            assert.equal(response.status, 200)
            assert.match(await response.text(), /PathCast AI/)
        }
        for (const fields of [
            { ageConfirmed: false },
            { ageConfirmed: undefined, schoolKey: 'example' },
            { eulaAccepted: false },
            { eulaVersion: '2026-12-26-v1' },
        ]) {
            const response = await fetch(origin + '/api/register', {
                method: 'POST',
                headers: { Origin: origin, 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: 'PolicyTest',
                    password: require('crypto').randomBytes(10).toString('hex'),
                    email: 'policy@example.com',
                    confirmEmail: 'policy@example.com',
                    ageConfirmed: true,
                    eulaAccepted: true,
                    eulaVersion: EULA_VERSION,
                    ...fields,
                }),
            })
            assert.equal(response.status, 400)
            assert.match((await response.json()).error, /at least 13/)
        }
    } finally {
        server.close()
        await db.close()
    }
}
checkRegistration().catch(error => {
    console.error(error)
    process.exitCode = 1
})
