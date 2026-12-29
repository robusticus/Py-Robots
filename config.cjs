// Validate the deployment boundary before any database, mail or payment operations.
const { isIP } = require('node:net')
const { createHmac } = require('node:crypto')
function config(env = process.env) {
    const mode = env.PYROBOTS_ENV || env.NODE_ENV || 'development'
    if (
        !['development', 'test', 'production', 'staging'].includes(mode) ||
        (env.NODE_ENV === 'production' && mode !== 'production')
    )
        throw Error('Invalid environment')
    const production = mode === 'production'
    const staging = mode === 'staging'
    require('./stripe-payments.cjs').settings(env, production)
    const resend = production || Boolean(staging && env.PYROBOTS_RESEND_API_KEY &&
        env.PYROBOTS_RESEND_API_KEY !== 're_REPLACE_ME')
    if (resend && (env.PYROBOTS_RESEND_API_KEY === 're_REPLACE_ME' || !/^re_[a-zA-Z0-9_-]{16,}$/.test(env.PYROBOTS_RESEND_API_KEY) ||
        !/^[a-z0-9._+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(env.PYROBOTS_MAIL_FROM || '')))
        throw Error('Check the Resend key and sender address.')
    if ((production || staging) && env.PYROBOTS_MIGRATION_URL)
        throw Error('Keep operator credentials outside the web process.')
    if (
        !production &&
        !staging &&
        env.PYROBOTS_DATABASE_URL &&
        !['127.0.0.1', 'localhost', '[::1]'].includes(new URL(env.PYROBOTS_DATABASE_URL).hostname)
    )
        throw Error('Development requires a local database')
    const port = Number(env.PYROBOTS_PORT || (staging ? 8795 : 8794))
    if (!Number.isInteger(port) || port < 1 || port > 65535) throw Error('Invalid port')
    const required = (key) => {
        if (!env[key]?.trim()) throw Error('Missing ' + key)
        return env[key].trim()
    }
    const https = (key) => {
        const url = new URL(required(key))
        if (
            url.protocol !== 'https:' ||
            url.username ||
            url.password ||
            url.search ||
            url.hash ||
            ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)
        )
            throw Error('Invalid ' + key)
        return url
    }
    const local = 'http://127.0.0.1:' + port
    if (staging) {
        const ref = required('PYROBOTS_STAGING_REF')
        if (
            !/^[a-z0-9]{20}$/.test(ref) ||
            required('PYROBOTS_SUPABASE_URL').replace(/\/$/, '') !==
                'https://' + ref + '.supabase.co'
        )
            throw Error('Check the staging project reference and Auth URL.')
        const db = new URL(required('PYROBOTS_DATABASE_URL'))
        const direct =
            db.hostname === 'db.' + ref + '.supabase.co' && db.username === 'pyrobots_app'
        const pooled =
            /^[a-z0-9-]+\.pooler\.supabase\.com$/.test(db.hostname) &&
            db.username === 'pyrobots_app.' + ref
        if (
            (!direct && !pooled) ||
            !['postgres:', 'postgresql:'].includes(db.protocol) ||
            db.port !== '5432' ||
            !db.password ||
            db.pathname !== '/postgres' ||
            db.search !== '?sslmode=verify-full' ||
            db.hash
        )
            throw Error('Check the staging PostgreSQL URI, project reference and SSL mode.')
        for (const [name, prefix] of [
            ['PYROBOTS_SUPABASE_KEY', 'sb_publishable_'],
            ['PYROBOTS_SERVICE_KEY', 'sb_secret_'],
        ]) {
            if (!required(name).startsWith(prefix) || env[name].includes('REPLACE_ME'))
                throw Error('Check ' + name)
        }
    }
    const origin = production ? https('PYROBOTS_PUBLIC_URL').origin : local
    const secret = production ? required('PYROBOTS_IP_SECRET') : 'local-development-only'
    if (production) {
        if (secret.length < 32) throw Error('IP secret must have at least 32 characters')
        const db = require('./db/runtime.cjs').runtimeUrl(required('PYROBOTS_DATABASE_URL'))
        if (
            !['postgres:', 'postgresql:'].includes(db.protocol) ||
            db.searchParams.get('sslmode') !== 'verify-full'
        )
            throw Error('Production requires PostgreSQL with sslmode=verify-full')
        for (const key of [
            'PYROBOTS_SUPABASE_KEY',
            'PYROBOTS_SERVICE_KEY',
            'PYROBOTS_RESEND_API_KEY',
            'PYROBOTS_MAIL_FROM',
            'PYROBOTS_REPLAY_DIR',
        ])
            required(key)
        if (!require('node:path').isAbsolute(env.PYROBOTS_REPLAY_DIR))
            throw Error('Use an absolute replay path')
    }
    return {
        staging,
        production,
        port,
        origin,
        authUrl:
            production || staging
                ? https('PYROBOTS_SUPABASE_URL').origin
                : 'http://127.0.0.1:54321',
        resend,
        mailUrl: resend ? 'https://api.resend.com/emails' : 'http://127.0.0.1:54324/api/v1/send',
        guest(req) {
            // The production loopback proxy must overwrite X-Real-IP, never append to it.
            const ip = production ? req.headers['x-real-ip'] : req.socket.remoteAddress
            if (!isIP(ip)) throw Error('Missing client IP')
            const normalized = isIP(ip) === 6 ? new URL('http://[' + ip + ']').hostname : ip
            return 'guest:' + createHmac('sha256', secret).update(normalized).digest('hex')
        },
    }
}
module.exports = { config, ...config() }
