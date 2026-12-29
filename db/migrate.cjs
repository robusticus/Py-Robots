// Run separately from the game. Only this short-lived command reads the operator secret.
const fs = require('node:fs')
const path = require('node:path')
const { parseEnv } = require('node:util')
const { provision } = require('./provision.cjs')
const { openRuntime } = require('./runtime.cjs')
const mode = process.argv[2]
const dryRun = process.argv.includes('--dry-run')
async function main() {
    if (!['local', 'staging', 'production'].includes(mode)) throw Error('Unknown migration target.')
    if (process.platform === 'win32' && mode === 'local')
        throw Error('Use WSL for local migrations.')
    let operator, runtime
    if (mode === 'local') {
        operator = await require('../dev/supabase-server.cjs').localConnection()
        runtime = require('./local.cjs').localUrl(true)
    } else {
        const root =
            mode === 'staging' &&
            process.env.WSL_DISTRO_NAME &&
            fs.existsSync('/mnt/c/Py-Robots/.env.staging')
                ? '/mnt/c/Py-Robots'
                : path.resolve(__dirname, '..')
        const read = (name) => parseEnv(fs.readFileSync(path.join(root, '.env.' + name), 'utf8'))
        const env = read(mode)
        if (
            env.PYROBOTS_ENV !== mode ||
            (mode === 'staging' &&
                [process.env.PYROBOTS_ENV, process.env.NODE_ENV].includes('production'))
        )
            throw Error('Unexpected target.')
        require('../config.cjs').config(env)
        if (mode === 'staging' && fs.existsSync(path.join(root, '.env.production'))) {
            const prod = read('production')
            if (
                prod.PYROBOTS_DATABASE_URL?.includes(env.PYROBOTS_STAGING_REF) ||
                prod.PYROBOTS_SUPABASE_URL?.includes(env.PYROBOTS_STAGING_REF) ||
                prod.PYROBOTS_SERVICE_KEY === env.PYROBOTS_SERVICE_KEY
            )
                throw Error('Staging matches production.')
        }
        runtime = env.PYROBOTS_DATABASE_URL
        operator = read('migrate.' + mode).PYROBOTS_MIGRATION_URL
    }
    await provision(operator, runtime, { dryRun })
    if (dryRun) return console.log('Provisioning dry run rolled back.')
    const db = await openRuntime({ url: runtime })
    await db.close()
    console.log('Verified restricted database login for ' + mode + '.')
}
main().catch((error) => {
    // PostgreSQL error details can contain SQL, credentials or private records.
    console.error(
        'Database setup failed.',
        error.code || '',
        error.constructor === Error ? error.message : 'Check the migration target and role grants.',
    )
    process.exitCode = 1
})
