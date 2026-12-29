// Exercise only this project's loopback app, Supabase and Mailpit.
const assert = require('node:assert/strict')
const { randomBytes } = require('node:crypto')
const { Client } = require('pg')
const { localConnection } = require('../dev/supabase-server.cjs')
const origin = 'http://127.0.0.1:8794'
const mail = 'http://127.0.0.1:54324/api/v1/'
const name = 'Auth' + randomBytes(6).toString('hex')
const email = name.toLowerCase() + '@example.com'
const password = randomBytes(5).toString('hex')
const messages = new Set()
const proposed = 'new-' + email
async function securityLink(address, action) {
    const inbox = await (await fetch(mail + 'search?query=to:' + address)).json()
    for (const item of inbox.messages) {
        if (messages.has(item.ID) || item.To[0].Address.toLowerCase() !== address) continue
        const body = await (await fetch(mail + 'message/' + item.ID)).json()
        if (!body.HTML.includes('#' + action + '=')) continue
        messages.add(item.ID)
        if (action === 'secure-account') assert(body.HTML.includes('This was not me'))
        const url = new URL(body.HTML.match(/href="([^"]+)"/)[1])
        assert.equal(url.origin, origin)
        const token = new URLSearchParams(url.hash.slice(1)).get(action)
        assert.match(token, /^[a-f0-9]{64}$/)
        return token
    }
    throw Error('Missing ' + action + ' message')
}
async function fallbackTest(client, input) {
    const { token } = await api('register', { ...input, confirmEmail: email })
    const change = { email: proposed, currentPassword: password, lostAccess: true }
    const status = () => api('account-email', {}, true, token)
    async function schedule() {
        await api('change-email', change, true, token)
        const verify = await securityLink(proposed, 'verify-fallback')
        assert.equal((await status()).activate_at, null)
        const start = Date.now()
        const { activateAt } = await api('confirm-email', { token: verify })
        assert(activateAt >= start + 48 * 3600000 && activateAt <= Date.now() + 48 * 3600000)
        const cancel = await securityLink(email, 'cancel-email')
        const current = await status()
        assert.equal(current.email, email)
        assert.equal(current.activate_at, activateAt)
        assert.equal(current.proposed, proposed)
        return { verify, cancel }
    }
    await api('change-email', { ...change, currentPassword: 'wrong' }, false, token)
    const first = await schedule()
    await api('confirm-email', { token: first.verify }, false)
    await api('confirm-email', { token: first.cancel }, false)
    await api('cancel-email', { token: first.cancel })
    await api('cancel-email', { token: first.cancel }, false)
    assert.equal((await status()).activate_at, null)
    await schedule()
    await api('withdraw-email', { currentPassword: password }, true, token)
    assert.equal((await status()).activate_at, null)
    await schedule()
    await api('change-email', change, false, token)
    // Advance only this disposable user's deadline. Let the live worker pick it up.
    const updated = await client.query(
        'UPDATE account_email_changes SET activate_at=$1 WHERE owner=$2 AND proposed=$3 AND activate_at IS NOT NULL',
        [Date.now() - 1, name, proposed],
    )
    assert.equal(updated.rowCount, 1)
    for (let i = 0; i < 80; i++) {
        if (
            (await client.query('SELECT email FROM public.users WHERE name=$1', [name])).rows[0]
                .email === proposed
        )
            break
        await new Promise((resolve) => setTimeout(resolve, 1000))
    }
    await api('me', {}, false, token)
    await api('login', { name: email, password }, false)
    assert.equal((await api('login', { name: proposed, password })).name, name)
    const rows = await client.query(
        'SELECT email FROM account_email_history WHERE owner=$1 ORDER BY id',
        [name],
    )
    assert.deepEqual(
        rows.rows.map((r) => r.email),
        [email, proposed],
    )
    console.log(
        'Verified fallback verification, 48-hour deadline, single-use cancellation, profile withdrawal, background activation, session revocation and history',
    )
}
async function securityTest(client, input) {
    const { token } = await api('register', { ...input, confirmEmail: email })
    const changed = randomBytes(10).toString('hex')
    const recovered = randomBytes(10).toString('hex')
    await api('change-password', { currentPassword: 'wrong', password: changed }, false, token)
    await api('change-password', { currentPassword: password, password: changed }, true, token)
    await api('me', {}, false, token)
    const alert = await securityLink(email, 'secure-account')
    const second = await api('login', { name, password: changed })
    await api('agent-key', {}, true, second.token)
    await api('secure-account', { token: alert, password: recovered })
    await api('secure-account', { token: alert, password: changed }, false)
    await api('me', {}, false, second.token)
    assert.equal(
        (await client.query('SELECT 1 FROM agent_keys WHERE owner=$1', [name])).rowCount,
        0,
    )
    const newAlert = await securityLink(email, 'secure-account')
    const third = await api('login', { name, password: recovered })
    assert.equal((await api('account-email', {}, true, third.token)).email, email)
    await api('change-email', { currentPassword: recovered, email: proposed }, true, third.token)
    const oldKey = await securityLink(email, 'confirm-email')
    const newKey = await securityLink(proposed, 'confirm-email')
    assert.equal((await api('confirm-email', { token: newKey })).pending, true)
    assert.equal((await api('account-email', {}, true, third.token)).email, email)
    await api('confirm-email', { token: newKey }, false)
    assert.equal((await api('confirm-email', { token: oldKey })).pending, false)
    await api('me', {}, false, third.token)
    assert.equal((await api('login', { name: proposed, password: recovered })).name, name)
    const history = await client.query(
        'SELECT email FROM account_email_history WHERE owner=$1 ORDER BY id',
        [name],
    )
    assert.deepEqual(
        history.rows.map((r) => r.email),
        [email, proposed],
    )
    assert.equal(
        (await client.query('SELECT 1 FROM password_alerts WHERE owner=$1', [name])).rowCount,
        0,
    )
    console.log(
        'Verified profile changes, security emails, single-use recovery, key revocation, dual confirmation and address history',
    )
}
async function api(route, body, ok = true, token = '') {
    const response = await fetch(origin + '/api/' + route, {
        method: 'POST',
        headers: { Origin: origin, Authorization: token, 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
    })
    const result = await response.json()
    assert.notEqual(response.status, 429, 'Local auth rate limit reached. Retry in one minute.')
    assert.equal(response.ok, ok, route + ' ' + response.status + ' ' + (result.error || ''))
    return result
}
async function link(type) {
    for (let i = 0; i < 40; i++) {
        const inbox = await (await fetch(mail + 'search?query=to:' + email)).json()
        for (const item of inbox.messages) {
            if (messages.has(item.ID) || item.To[0].Address.toLowerCase() !== email) continue
            messages.add(item.ID)
            const body = await (await fetch(mail + 'message/' + item.ID)).json()
            const href = body.HTML.match(/href="([^"]*\/verify\?[^"]+)"/)?.[1]
            assert(href, 'Verification link missing')
            const url = new URL(href.replaceAll('&amp;', '&'))
            assert.equal(url.origin, 'http://127.0.0.1:54321')
            const response = await fetch(url, { redirect: 'manual' })
            const redirect = new URL(response.headers.get('location'))
            assert.equal(redirect.origin, origin)
            const params = new URLSearchParams(redirect.hash.slice(1))
            assert.equal(params.get('type'), type, params.get('error_code') || 'wrong email type')
            assert(params.get('access_token'))
            return params.get('access_token')
        }
        await new Promise((r) => setTimeout(r, 250))
    }
    throw Error('Mailpit delivery timed out')
}
async function main() {
    const client = new Client({ connectionString: await localConnection() })
    await client.connect()
    try {
        const html = await (await fetch(origin)).text()
        assert(html.includes('data-auth="supabase"'))
        if (process.argv.includes('--legacy')) {
            const salt = randomBytes(16).toString('hex')
            const digest = require('node:crypto').scryptSync(password, salt, 32, {
                N: 131072,
                r: 8,
                p: 1,
                maxmem: 160 * 1024 * 1024,
            })
            await client.query(
                'INSERT INTO public.users(name,email,salt,digest,garage) VALUES($1,$2,$3,$4,$5)',
                [name, email, salt, digest, '[]'],
            )
            await api('login', { name, password: password + 'x' }, false)
            const account = await api('login', { name, password })
            assert(account.token)
            assert.deepEqual(account.garage, require('../garage.cjs').stock)
            const migrated = await client.query(
                'SELECT 1 FROM public.users WHERE name=$1 AND digest IS NULL AND salt IS NULL AND auth_id IS NOT NULL',
                [name],
            )
            assert.equal(migrated.rowCount, 1)
            console.log(
                'Verified legacy login migration, password hash removal and garage preservation',
            )
            return
        }
        const input = {
            name,
            email,
            password,
            eulaAccepted: true,
            ageConfirmed: true,
            eulaVersion: require('../eula.cjs').EULA_VERSION,
        }
        if (process.argv.includes('--fallback')) {
            await fallbackTest(client, input)
            return
        }
        if (process.argv.includes('--security')) {
            await securityTest(client, input)
            return
        }
        for (const confirmEmail of [undefined, 'different@example.com']) {
            const result = await api('register', { ...input, confirmEmail }, false)
            assert.match(result.error, /do not match/)
        }
        const short = await api(
            'register',
            { ...input, confirmEmail: email, password: password.slice(1) },
            false,
        )
        assert.match(short.error, /10–128/)
        const signup = await api('register', { ...input, confirmEmail: email.toUpperCase() })
        assert(signup.token)
        assert.equal((await api('me', {}, true, signup.token)).name, name)
        const session = await api('login', { name, password })
        assert(session.token)
        const byEmail = await api('login', { name: ' ' + email.toUpperCase() + ' ', password })
        assert.equal(byEmail.name, name)
        const inbox = await (await fetch(mail + 'search?query=to:' + email)).json()
        assert.equal(inbox.messages.length, 0)
        console.log('Email matching, immediate login and no signup mail passed')
        await api('recover', { email })
        const accessToken = await link('recovery')
        const next = randomBytes(5).toString('hex')
        const weak = await api('reset', { accessToken, password: next.slice(1) }, false)
        assert.match(weak.error, /10–128/)
        await api('reset', { accessToken, password: next })
        await securityLink(email, 'secure-account')
        await api('reset', { accessToken, password }, false)
        await api('me', {}, false, session.token)
        await api('login', { name, password }, false)
        assert.equal((await api('login', { name: email, password: next })).name, name)
        console.log('Recovery, one-use reset, prior session revocation and new password passed')
    } finally {
        try {
            await client.query('DELETE FROM public.sessions WHERE name=$1', [name])
            await client.query('DELETE FROM public.eula_acceptances WHERE username=$1', [name])
            await client.query('DELETE FROM public.agent_keys WHERE owner=$1', [name])
            await client.query('DELETE FROM public.users WHERE name=$1 AND email IN ($2,$3)', [
                name,
                email,
                proposed,
            ])
            await client.query('DELETE FROM auth.users WHERE email IN ($1,$2)', [email, proposed])
            for (const id of messages)
                await fetch(mail + 'messages', {
                    method: 'DELETE',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ IDs: [id] }),
                })
        } finally {
            await client.end()
        }
    }
}
main().catch((e) => {
    console.error(e.message)
    process.exitCode = 1
})
