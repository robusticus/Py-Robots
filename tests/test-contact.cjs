// Check support routing, validation, delivery failures and rate limits without sending email.
const assert = require('node:assert/strict')
const contact = require('../contact.cjs')
const { openPostgres } = require('../postgres-store.cjs')

async function test() {
    const db = await openPostgres()
    try {
        let mail
        const submit = contact(db, async (_, options) => {
            mail = JSON.parse(options.body)
            return { ok: true }
        })
        const send = (status, result) => ({ status, result })
        const data = {
            email: 'user@example.com',
            subject: 'A question',
            message: 'Line one\nLine two',
            to: 'wrong@example.com',
            name: 'robusticus',
        }
        const call = (change, name = null) => submit({ ...data, ...change }, name, 'local', send)
        assert.equal((await call({})).status, 503)
        await db.prepare('INSERT INTO users(name,email,model_admin) VALUES(?,?,true)')
            .run('Robusticus', 'support@example.com')
        for (const invalid of [
            { subject: 'abc\r\nBcc: example@example.com' },
            { email: 'user@example.com,second@example.com' },
            { message: '  ' },
            { message: 'x'.repeat(4001) },
        ]) assert.equal((await call(invalid)).status, 400)
        assert.equal(mail, undefined)
        assert.deepEqual(await call({}), { status: 200, result: { ok: true } })
        assert.deepEqual(mail.To, [{ Email: 'support@example.com' }])
        assert.deepEqual(mail.ReplyTo, [{ Email: data.email }])
        assert.match(mail.Text, /^Guest message/)
        assert.ok(mail.Text.endsWith(data.message))
        assert.equal((await call({}, 'Player')).status, 200)
        assert.match(mail.Text, /^Signed in as Player/)
        await call({})
        await call({})
        assert.equal((await call({})).status, 429)
        const unavailable = contact(db, async () => { throw Error('offline') })
        assert.equal((await unavailable(data, null, 'local', send)).status, 503)
        console.log('Support routing, validation, delivery errors and throttling passed.')
    } finally {
        await db.close()
    }
}
test().catch((error) => {
    console.error(error)
    process.exitCode = 1
})
