// Use environment-bound Stripe Checkout. Only a verified paid session can credit its original account once.
const repository = require('./db/repositories/payments.cjs')
const Stripe = require('stripe')
const fs = require('node:fs')
const path = require('node:path')
function settings(env, live = false) {
    const key = env.PYROBOTS_STRIPE_SECRET_KEY
    const signing = env.PYROBOTS_STRIPE_WEBHOOK_SECRET
    if (!live && (!key || key === 'sk_test_REPLACE_ME') && (!signing || signing === 'whsec_REPLACE_ME'))
        return null
    const pattern = live ? /^(?:sk|rk)_live_[A-Za-z0-9]{12,}$/ : /^(?:sk|rk)_test_[A-Za-z0-9]{12,}$/
    if (typeof key !== 'string' || typeof signing !== 'string' || !pattern.test(key) || !/^whsec_[A-Za-z0-9]{12,}$/.test(signing))
        throw Error(live
            ? 'Production requires a live Stripe secret key and endpoint signing secret.'
            : 'Set both Stripe sandbox keys. Live keys are forbidden.')
    return { key, signing }
}
function localSettings() {
    const windows = '/mnt/c/Py-Robots/.env.local'
    const file =
        process.env.WSL_DISTRO_NAME && fs.existsSync(windows)
            ? windows
            : path.join(__dirname, '.env.local')
    return settings(
        fs.existsSync(file) ? require('node:util').parseEnv(fs.readFileSync(file, 'utf8')) : {},
    )
}
function payments(db, cfg, secrets, deliver, stripe) {
    const live = cfg.production === true
    const scope = live ? 'production' : cfg.staging ? 'staging' : 'local'
    if (!settings({
        PYROBOTS_STRIPE_SECRET_KEY: secrets.key,
        PYROBOTS_STRIPE_WEBHOOK_SECRET: secrets.signing,
    }, live)) throw Error('Missing Stripe credentials.')
    stripe ??= new Stripe(secrets.key)
    const matchesMode = session => session?.livemode === live &&
        typeof session.id === 'string' && session.id.startsWith(live ? 'cs_live_' : 'cs_test_')
    async function checkout(name, input, send) {
        const { kind, cents } = input
        if (
            !['education', 'donation'].includes(kind) ||
            !Number.isSafeInteger(cents) ||
            cents < 200 ||
            cents > 99999999
        )
            return send(400, { error: 'Choose a valid amount of at least $2.' })
        if (
            kind === 'education' &&
            (cents !== 2000 || !(await repository.verifiedSchool(db, name)))
        )
            return send(400, { error: 'Verify your school before paying $20.' })
        const session = await stripe.checkout.sessions.create({
            mode: 'payment',
            allowed_payment_method_types: ['card'],
            metadata: { pyrobots: scope },
            line_items: [
                {
                    quantity: 1,
                    price_data: {
                        currency: 'usd',
                        unit_amount: cents,
                        product_data: {
                            name:
                                kind === 'education'
                                    ? 'Py-Robots Education · 365 days'
                                    : 'Py-Robots Supporter · 365 days',
                        },
                    },
                },
            ],
            success_url: cfg.origin + '/?checkout={CHECKOUT_SESSION_ID}',
            cancel_url: cfg.origin + '/?checkout=cancel',
        })
        if (!matchesMode(session) || session.metadata?.pyrobots !== scope)
            throw Error('Unexpected Stripe checkout environment.')
        await repository.createOrder(db, session.id, name, kind, cents)
        return send(200, { url: session.url })
    }
    async function webhook(raw, signature, send) {
        let event
        try {
            event = stripe.webhooks.constructEvent(raw, signature, secrets.signing)
        } catch {
            return send(400, { error: 'Invalid signature' })
        }
        const s = event.data?.object
        if (
            event.livemode !== live ||
            !matchesMode(s) ||
            event.type !== 'checkout.session.completed' ||
            s.metadata?.pyrobots !== scope ||
            s.payment_status !== 'paid' ||
            s.currency !== 'usd' ||
            s.mode !== 'payment'
        )
            return send(200, {})
        let notify
        await db.transaction(async () => {
            const order = await repository.markPaid(db, s.id, s.amount_total)
            if (!order?.owner) return
            const { owner, kind, cents } = order
            const year = 365 * 86400000
            if (kind === 'donation') {
                await repository.donate(db, cents, Date.now(), year, owner)
            } else {
                const school = await repository.activateSchool(
                    db,
                    require('node:crypto').randomBytes(16).toString('hex').toUpperCase(),
                    Date.now(),
                    year,
                    owner,
                )
                if (!school) throw Error('Missing school')
                notify = () =>
                    deliver(school.email, school.license, owner, Number(school.expires_at))
            }
            await repository.recordPayment(db, kind, cents, !live)
        })
        if (notify)
            try {
                await notify()
            } catch {
                console.warn('School key available in profile. Email delivery failed.')
            }
        return send(200, {})
    }
    return { checkout, webhook }
}
module.exports = { settings, localSettings, payments }
