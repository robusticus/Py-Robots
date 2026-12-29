// Launch an isolated staging server with the Linux sandbox and a single private settings file.
const fs = require('node:fs')
const path = require('node:path')
const { parseEnv } = require('node:util')
const { spawnSync } = require('node:child_process')
const root = path.resolve(__dirname, '..')
let step = 'reading .env.staging'

async function main() {
    const check = process.argv.includes('--check')
    const env = process.env
    if (env.NODE_ENV === 'production' || env.PYROBOTS_ENV === 'production')
        throw Error('Refusing to use a production shell.')
    if (process.platform === 'win32') {
        const args = ['-d', 'PyRobots', '--cd', '/home/pyrobots/py-robots', '--exec',
            'node', 'dev/staging.cjs', '--windows']
        if (check) args.push('--check')
        const child = spawnSync('wsl.exe', args, { stdio: 'inherit', windowsHide: true })
        process.exitCode = child.status ?? 1
        return
    }
    const windows = '/mnt/c/Py-Robots'
    const directory = process.argv.includes('--windows') ||
        (env.WSL_DISTRO_NAME && fs.existsSync(path.join(windows, '.env.staging'))) ? windows : root
    const settings = parseEnv(fs.readFileSync(path.join(directory, '.env.staging'), 'utf8'))
    for (const key of Object.keys(env)) if (key.startsWith('PYROBOTS_')) delete env[key]
    for (const name of ['ENV', 'PORT', 'WORKERS', 'QUEUE_LIMIT', 'STAGING_REF', 'DATABASE_URL', 'SUPABASE_URL', 'SUPABASE_KEY', 'SERVICE_KEY', 'RESEND_API_KEY', 'MAIL_FROM']) {
        const key = 'PYROBOTS_' + name
        if (settings[key]) env[key] = settings[key]
    }
    if (env.PYROBOTS_ENV !== 'staging') throw Error('Expected PYROBOTS_ENV=staging.')
    const cfg = require('../config.cjs')
    console.log('Staging application mail: ' + (cfg.resend ? 'Resend' : 'Mailpit'))
    const stripe = require('../stripe-payments.cjs').settings(settings)
    for (const dir of new Set([directory, root])) {
        const file = path.join(dir, '.env.production')
        if (!fs.existsSync(file)) continue
        const prod = parseEnv(fs.readFileSync(file, 'utf8'))
        if (prod.PYROBOTS_SUPABASE_URL?.includes(env.PYROBOTS_STAGING_REF) ||
            prod.PYROBOTS_DATABASE_URL?.includes(env.PYROBOTS_STAGING_REF) ||
            prod.PYROBOTS_SERVICE_KEY === env.PYROBOTS_SERVICE_KEY)
            throw Error('Staging matches production settings.')
    }
    env.PYROBOTS_DATA = path.join(root, '.data', 'staging', env.PYROBOTS_STAGING_REF)
    env.PYROBOTS_REPLAY_DIR = path.join(env.PYROBOTS_DATA, 'replays')
    step = 'checking Supabase Auth keys and email signup settings'
    const auth = require('../supabase-auth.cjs').localAuth(env.PYROBOTS_SUPABASE_KEY, env.PYROBOTS_SERVICE_KEY)
    await auth.check()
    step = 'checking PostgreSQL credentials, TLS and Auth schema access'
    const db = await require('../db/runtime.cjs').openRuntime({ url: env.PYROBOTS_DATABASE_URL })
    await db.close()
    console.log('Staging Auth and PostgreSQL checks passed for ' + env.PYROBOTS_STAGING_REF)
    if (check) return
    step = 'starting the Linux sandbox and listening on ' + cfg.origin
    // The disk monitor samples replay storage before the first match is saved.
    fs.mkdirSync(env.PYROBOTS_REPLAY_DIR, { recursive: true })
    const server = await require('../local-server.cjs')(undefined, auth, undefined, undefined, stripe)
    if (!server.listening) await require('node:events').once(server, 'listening')
    console.log('STAGING ready at ' + cfg.origin)
}

main().catch((error) => {
    // Database and URL exceptions may include credentials.
    const detail = step === 'reading .env.staging' && error.constructor === Error ? error.message :
        error.code === 'ENOENT' ? 'Missing file.' : ''
    console.error('Staging failed while ' + step + '.', detail)
    process.exit(1)
})
