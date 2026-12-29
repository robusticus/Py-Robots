// Exercise signed sandbox deliveries, private admin actions and clean founder import without external services.
const assert = require('node:assert/strict')
const { settings, payments } = require('../stripe-payments.cjs')
const manage = require('../account-admin.cjs')
const founder = require('../dev/founder.cjs')
async function test() {
    assert.throws(() => settings({ PYROBOTS_STRIPE_SECRET_KEY: 'sk_live_invalid' }))
    const db = await require('../postgres-store.cjs').openPostgres()
    const send = (status, data) => ({ status, data })
    try {
        const uid = require('node:crypto').randomUUID()
        await db.prepare("INSERT INTO users(name,auth_id) VALUES('robusticus',?)").run(uid)
        const bot = {
            name: 'Baddie',
            type: 1,
            color: 123,
            source: 'def think(me): pass',
            design: '{}',
        }
        await assert.rejects(founder.install(db, require('node:crypto').randomUUID(), bot))
        await founder.install(db, uid, bot)
        const owner = await db.prepare("SELECT model_admin,premium_override FROM users WHERE name='robusticus'").get()
        assert.equal(owner.model_admin, true)
        assert.equal(owner.premium_override, true)
        assert.deepEqual(await founder.extract(db), bot)
        assert.equal((await db.prepare('SELECT name FROM published_robots').get()).name, 'Baddie')
        await db.exec("INSERT INTO users(name) VALUES('tester')")
        const change = (actor, action, player = 'tester') =>
            manage(db, actor, { action, player }, send)
        assert.equal((await change('tester', 'promote')).status, 400)
        assert.equal((await change('robusticus', 'ban', 'robusticus')).status, 400)
        for (const action of ['promote', 'demote', 'grant', 'revoke', 'automatic', 'ban', 'unban'])
            assert.equal((await change('robusticus', action)).status, 200)
        const secrets = { key: 'sk_test_example123456', signing: 'whsec_example123456' }
        const stripe = new (require('stripe'))(secrets.key)
        let session
        stripe.checkout.sessions.create = async (data) =>
            (session = {
                id: 'cs_test_' + Math.random(),
                metadata: data.metadata,
                methods: data.allowed_payment_method_types,
                livemode: false,
                mode: data.mode,
                currency: 'usd',
                payment_status: 'paid',
                amount_total: data.line_items[0].price_data.unit_amount,
            })
        let mails = 0
        const p = payments(
            db,
            { origin: 'http://127.0.0.1:8794' },
            secrets,
            async () => {
                mails++
            },
            stripe,
        )
        const checkout = (kind, cents) => p.checkout('tester', { kind, cents }, send)
        assert.equal((await checkout('donation', 199)).status, 400)
        assert.equal((await checkout('education', 2000)).status, 400)
        await db.exec(
            "INSERT INTO schools(owner,verified,email,institution) VALUES('tester',1,'a@example.edu','Example')",
        )
        for (const kind of ['donation', 'education']) {
            const year = 365 * 86400000
            const before = Date.now()
            const table = kind === 'donation' ? 'users' : 'schools'
            const column = kind === 'donation' ? 'donationUntil' : 'expires_at'
            const owner = kind === 'donation' ? 'name' : 'owner'
            await db.prepare(`UPDATE ${table} SET ${column}=? WHERE ${owner}=?`).run(before + year / 2, 'tester')
            await checkout(kind, 2000)
            assert.deepEqual(session.methods, ['card'])
            const payload = JSON.stringify({
                type: 'checkout.session.completed',
                livemode: false,
                data: { object: session },
            })
            const signature = stripe.webhooks.generateTestHeaderString({
                payload,
                secret: secrets.signing,
            })
            assert.equal((await p.webhook(payload, 'invalid', send)).status, 400)
            for (let i = 0; i < 2; i++)
                assert.equal((await p.webhook(payload, signature, send)).status, 200)
            const row = await db.prepare(`SELECT ${column} AS expiry FROM ${table} WHERE ${owner}=?`).get('tester')
            assert(row.expiry >= before + year && row.expiry <= Date.now() + year)
            assert.equal(
                (
                    await db
                        .prepare('SELECT count(*)::int AS n FROM support_events WHERE kind=?')
                        .get(kind)
                ).n,
                1,
            )
        }
        assert.equal(mails, 1)
        console.log('Checkout, founder import and moderation passed.')
    } finally {
        await db.close()
    }
}
test().catch((error) => {
    console.error(error.message, error.stack.split('\n').slice(1, 4))
    process.exitCode = 1
})
