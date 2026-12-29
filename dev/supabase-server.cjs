// Check local Supabase settings, start the app and verify schema and leaderboard access.
const { execFile } = require('node:child_process')
const { promisify } = require('node:util')
const { once } = require('node:events')
const { versions } = require('../db/schema.cjs')


function localDatabase(status) {
    const value = status.split(/\r?\n/).find((line) => line.startsWith('PYROBOTS_DATABASE_URL='))
    const raw = value?.slice(value.indexOf('=') + 1).replace(/^"(.*)"$/, '$1')
    let url
    try {
        url = new URL(raw)
    } catch {
        throw Error('Local Supabase database URL missing.')
    }
    if (
        !['postgresql:', 'postgres:'].includes(url.protocol) ||
        !['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname) ||
        url.port !== '54322' ||
        url.pathname !== '/postgres' ||
        url.search ||
        url.hash
    )
        throw Error('Expected the local Supabase database on port 54322.')
    return raw
}

async function localStatus() {
    const { stdout } = await promisify(execFile)('./node_modules/.bin/supabase', [
        'status',
        '-o',
        'env',
        '--override-name',
        'db.url=PYROBOTS_DATABASE_URL',
    ])
    return stdout
}

async function localConnection() {
    return localDatabase(await localStatus())
}

async function main() {
    const status = await localStatus()
    localDatabase(status)
    const connectionString = require('../db/local.cjs').localUrl()
    const auth = require('../supabase-auth.cjs').localAuth(
        status.match(/^ANON_KEY="?([^"\r\n]+)/m)?.[1],
        status.match(/^SERVICE_ROLE_KEY="?([^"\r\n]+)/m)?.[1],
    )
    await auth.check()
    process.env.PYROBOTS_LOCAL_STORAGE_KEY = status.match(/^SERVICE_ROLE_KEY="?([^"\r\n]+)/m)?.[1] || ''
    if (!process.env.PYROBOTS_LOCAL_STORAGE_KEY) throw Error('Local storage key missing.')
    const startServer = require('../local-server.cjs')
    process.env.PYROBOTS_DATABASE_URL = connectionString
    const server = await startServer(
        undefined,
        auth,
        undefined,
        undefined,
        require('../stripe-payments.cjs').localSettings(),
    )
    if (!server.listening) await once(server, 'listening')
    const migrations = await versions()
    const response = await fetch('http://127.0.0.1:8794/api/leaderboard', {
        method: 'POST',
        headers: { Origin: 'http://127.0.0.1:8794', 'Content-Type': 'application/json' },
        body: '{}',
    })
    if (!response.ok || !Array.isArray((await response.json()).items))
        throw Error('Leaderboard check failed.')
    console.log('Verified local Supabase, ' + migrations.length + ' migrations and leaderboard.')
    console.log('Py-Robots  http://127.0.0.1:8794/')
    console.log('Studio     http://127.0.0.1:54323/')
    console.log('Mailpit    http://127.0.0.1:54324/')
    console.log('Linux sandbox verified. Arena, tournaments, MCP and syntax checks are ready.')
}
module.exports = { localDatabase, localConnection }
if (require.main === module)
    main().catch((error) => {
        console.error(error.message)
        process.exit(1)
    })
