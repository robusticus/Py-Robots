// Exercise staging mail conversion with synthetic credentials and no external requests.
const assert = require('node:assert/strict')
const test = require('node:test')
const ref = 'abcdefghijklmnopqrst'
Object.assign(process.env, {
    PYROBOTS_ENV: 'staging',
    PYROBOTS_STAGING_REF: ref,
    PYROBOTS_SUPABASE_URL: 'https://' + ref + '.supabase.co',
    PYROBOTS_DATABASE_URL:
        'postgresql://pyrobots_app.' +
        ref +
        ':example@aws-0-us-east-1.pooler.supabase.com:5432/postgres?sslmode=verify-full',
    PYROBOTS_SUPABASE_KEY: 'sb_publishable_test',
    PYROBOTS_SERVICE_KEY: 'sb_secret_test',
    PYROBOTS_RESEND_API_KEY: 're_mocktestmocktestmocktest',
    PYROBOTS_MAIL_FROM: 'noreply@example.com',
})
const cfg = require('../config.cjs')
test('Resend is opt-in for staging and preserves reply addresses and inline model renders', async (t) => {
    assert.equal(
        cfg.config({ ...process.env, PYROBOTS_RESEND_API_KEY: 're_REPLACE_ME' }).resend,
        false,
    )
    assert.equal(
        cfg.config({ PYROBOTS_RESEND_API_KEY: process.env.PYROBOTS_RESEND_API_KEY }).resend,
        false,
    )
    assert.throws(() => cfg.config({ ...process.env, PYROBOTS_RESEND_API_KEY: 'invalid' }))
    let sent
    t.mock.method(global, 'fetch', async (url, options) => {
        assert.equal(url, 'https://api.resend.com/emails')
        assert.equal(options.redirect, 'error')
        assert.equal(options.headers.Authorization, 'Bearer ' + process.env.PYROBOTS_RESEND_API_KEY)
        sent = JSON.parse(options.body)
        return Response.json({ id: 'mock' })
    })
    await require('../mail-transport.cjs')('http://unused', {
        body: JSON.stringify({
            From: { Name: 'Support' },
            To: [{ Email: 'admin@example.com' }],
            ReplyTo: [{ Email: 'player@example.com' }],
            Subject: 'Support',
            Text: 'Test',
        }),
    })
    assert.deepEqual(sent.reply_to, ['player@example.com'])
    assert.deepEqual(sent.to, ['admin@example.com'])
    assert.equal(sent.from, 'Support <noreply@example.com>')
    assert.equal(sent.subject, '[Staging] Support')
    await require('../model-mail.cjs').notify(
        {
            robot: 'Baddie',
            owner: 'Test',
            version: 1,
            created: Date.now(),
            design: require('../tools/baddie.json'),
        },
        ['admin@example.com'],
        'http://127.0.0.1:8795/#model/1',
    )
    assert.equal(sent.attachments.length, 6)
    for (const file of sent.attachments) {
        assert(sent.html.includes('cid:' + file.content_id))
        assert.equal(file.content_type, 'image/png')
        assert(Buffer.from(file.content, 'base64').length > 100)
    }
})
