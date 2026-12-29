// Exercise hosted project isolation and key handling without using real credentials.
const assert = require('node:assert/strict')
const { config } = require('../config.cjs')
const { localAuth } = require('../supabase-auth.cjs')
const ref = 'abcdefghijklmnopqrst'
const env = {
    PYROBOTS_ENV: 'staging',
    PYROBOTS_STAGING_REF: ref,
    PYROBOTS_SUPABASE_URL: 'https://' + ref + '.supabase.co',
    PYROBOTS_DATABASE_URL: 'postgresql://pyrobots_app.' + ref + ':example@aws-0-us-east-1.pooler.supabase.com:5432/postgres?sslmode=verify-full',
    PYROBOTS_SUPABASE_KEY: 'sb_publishable_test',
    PYROBOTS_SERVICE_KEY: 'sb_secret_test',
}
assert.equal(config(env).origin, 'http://127.0.0.1:8795')
assert.equal(config(env).authUrl, env.PYROBOTS_SUPABASE_URL)
assert.equal(config({}).port, 8794)
for (const change of [
    { NODE_ENV: 'production' }, { PYROBOTS_ENV: 'development' },
    { PYROBOTS_MIGRATION_URL: 'forbidden' },
    { PYROBOTS_DATABASE_URL: env.PYROBOTS_DATABASE_URL.replace('pyrobots_app','postgres') },
    { PYROBOTS_SUPABASE_URL: 'https://other.supabase.co' },
    { PYROBOTS_DATABASE_URL: env.PYROBOTS_DATABASE_URL.replace(ref, 'other') },
    { PYROBOTS_DATABASE_URL: env.PYROBOTS_DATABASE_URL.replace('verify-full', 'disable') },
    { PYROBOTS_SERVICE_KEY: env.PYROBOTS_SUPABASE_KEY },
]) assert.throws(() => config({ ...env, ...change }))

async function test() {
    const calls = []
    global.fetch = async (url, options) => {
        calls.push(options.headers)
        return Response.json({ external: { email: true }, mailer_autoconfirm: true,
            id: '1', user: { id: '1', email_confirmed_at: 'today' }, access_token: 'user.jwt.token' })
    }
    const auth = localAuth(env.PYROBOTS_SUPABASE_KEY, env.PYROBOTS_SERVICE_KEY)
    await auth.check()
    await auth.updateAccount('1', { password: 'example' })
    await auth.login({ auth_id: '1' }, 'example')
    await localAuth('anon', 'legacy.jwt.token').updateAccount('1', {})
    assert.deepEqual(calls.map(h => [h.apikey, h.Authorization]), [
        ['sb_publishable_test', undefined], ['sb_secret_test', undefined],
        ['sb_secret_test', undefined], ['sb_publishable_test', undefined],
        ['sb_publishable_test', 'Bearer user.jwt.token'], ['legacy.jwt.token', 'Bearer legacy.jwt.token'],
    ])
    console.log('Staging isolation and Auth key tests passed.')
}
test().catch(error => { console.error(error); process.exitCode = 1 })
