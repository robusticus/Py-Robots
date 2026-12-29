// Exercise live-mode guards with fake credentials, a disposable DB and no external requests.
const assert = require('node:assert/strict')
const test = require('node:test')
const { randomUUID } = require('node:crypto')
const Stripe = require('stripe')
const { payments, settings } = require('../stripe-payments.cjs')
const live = {
    PYROBOTS_ENV: 'production',
    PYROBOTS_PUBLIC_URL: 'https://play.example.com',
    PYROBOTS_DATABASE_URL: 'postgresql://pyrobots_app:example@db.example.com/db?sslmode=verify-full',
    PYROBOTS_SUPABASE_URL: 'https://project.example.com',
    PYROBOTS_SUPABASE_KEY: 'mock',
    PYROBOTS_SERVICE_KEY: 'mock',
    PYROBOTS_REPLAY_DIR: require('path').resolve('.data'),
    PYROBOTS_IP_SECRET: 'x'.repeat(40),
    PYROBOTS_STRIPE_SECRET_KEY: 'sk_live_' + 'x'.repeat(24),
    PYROBOTS_STRIPE_WEBHOOK_SECRET: 'whsec_' + 'x'.repeat(24),
    PYROBOTS_RESEND_API_KEY: 're_' + 'x'.repeat(24),
    PYROBOTS_MAIL_FROM: 'support@example.com',
}

test('Stripe server keys stay in their environment and require a signing secret', () => {
    for (const production of [false, true]) {
        const mode = production ? 'live' : 'test'
        const other = production ? 'test' : 'live'
        const key = prefix => prefix + '_' + 'x'.repeat(24)
        const credentials = prefix => ({ ...live, PYROBOTS_STRIPE_SECRET_KEY: key(prefix) })
        for (const type of ['sk', 'rk']) {
            const prefix = type + '_' + mode
            assert.equal(settings(credentials(prefix), production).key, key(prefix))
            assert.throws(() => settings(credentials(type + '_' + other), production))
            assert.throws(() => settings({ ...credentials(prefix), PYROBOTS_STRIPE_WEBHOOK_SECRET: '' }, production))
        }
        assert.throws(() => settings(credentials('pk_' + mode), production))
        assert.throws(() => settings({ ...live, PYROBOTS_STRIPE_SECRET_KEY: 'rk_' + mode + '_short' }, production))
    }
})

test('production Resend sends unprefixed education mail through the fixed API endpoint', async t => {
    const previous = process.env
    process.env = { ...previous, ...live }
    t.after(() => { process.env = previous })
    let sent
    t.mock.method(global, 'fetch', async (url, options) => {
        assert.equal(url, 'https://api.resend.com/emails')
        assert.equal(options.headers.Authorization, 'Bearer ' + live.PYROBOTS_RESEND_API_KEY)
        sent = JSON.parse(options.body)
        return Response.json({ id: 'fake' })
    })
    await require('../education.cjs').mail('school@example.edu', 'example', 'Teacher', Date.now())
    assert.equal(sent.subject, 'Your Py-Robots student key')
    assert.equal(sent.from, 'Py-Robots Education <support@example.com>')
    assert.doesNotMatch(sent.text, /preview|test checkout|no money/i)
})

test('only matching, signed, paid Stripe sessions can grant access once', async t => {
    const db = await require('../db/connection.cjs').openPostgres()
    t.after(() => db.close())
    const send = (status, data) => ({ status, data })
    const prod = settings({ ...live, PYROBOTS_STRIPE_SECRET_KEY: 'rk_live_' + 'x'.repeat(24) }, true)
    const sandbox = { key: 'rk_test_' + 'x'.repeat(24), signing: 'whsec_' + 'y'.repeat(24) }
    assert.throws(() => payments(db, { staging: true }, prod))
    assert.throws(() => payments(db, { production: true }, sandbox))
    for (const production of [false, true]) {
        const origin = production ? live.PYROBOTS_PUBLIC_URL : 'http://127.0.0.1:8795'
        const scope = production ? 'production' : 'staging'
        const secrets = production ? prod : sandbox
        const stripe = new Stripe(secrets.key)
        const prefix = production ? 'cs_live_' : 'cs_test_'
        const other = production ? 'cs_test_' : 'cs_live_'
        const session = {
            id: prefix + randomUUID(), livemode: production, mode: 'payment',
            metadata: { pyrobots: scope }, amount_total: 200, currency: 'usd',
            payment_status: 'paid', url: 'https://checkout.stripe.com/example',
        }
        const provider = payments(db, { origin, production, staging: !production }, secrets, null, stripe)
        await db.prepare('INSERT INTO users(name) VALUES(?)').run(scope)
        const checkout = () => provider.checkout(scope, { kind: 'donation', cents: 200 }, send)
        stripe.checkout.sessions.create = async () => ({ ...session, livemode: !production })
        await assert.rejects(checkout(), /environment/)
        stripe.checkout.sessions.create = async () => ({ ...session, id: other + randomUUID() })
        await assert.rejects(checkout(), /environment/)
        stripe.checkout.sessions.create = async data => {
            assert.equal(data.metadata.pyrobots, scope)
            assert.equal(data.success_url, origin + '/?checkout={CHECKOUT_SESSION_ID}')
            return session
        }
        assert.equal((await checkout()).status, 200)
        async function submit(changes, mode = production, secret = secrets.signing) {
            const payload = JSON.stringify({
                type: 'checkout.session.completed', livemode: mode,
                data: { object: { ...session, ...changes } },
            })
            const signature = stripe.webhooks.generateTestHeaderString({ payload, secret })
            return (await provider.webhook(Buffer.from(payload), signature, send)).status
        }
        assert.equal(await submit({}, production, 'wrong'), 400)
        await submit({}, !production)
        await submit({ livemode: !production })
        await submit({ metadata: { pyrobots: 'local' } })
        await submit({ payment_status: 'unpaid' })
        await submit({ currency: 'eur' })
        await submit({ amount_total: 300 })
        const profile = () => db.prepare('SELECT donationUntil FROM users WHERE name=?').get(scope)
        assert.equal((await profile()).donationUntil, null)
        assert.equal(await submit({}), 200)
        const expires = (await profile()).donationUntil
        assert(expires > Date.now())
        assert.equal(await submit({}), 200)
        assert.equal((await profile()).donationUntil, expires)
        const events = await db.prepare('SELECT cents FROM support_events WHERE simulated=?').all(!production)
        assert.deepEqual(events, [{ cents: 200 }])
    }
})
