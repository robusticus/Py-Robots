// Carry only the current Baddie strategy and approved design to a separately authenticated founder.
const fs = require('node:fs')
const { extract, install } = require('../db/repositories/founder.cjs')
const { openRuntime } = require('../db/runtime.cjs')
const file = '.data/founder.json'
async function main() {
    const [mode, uid] = process.argv.slice(2)
    const exporting = mode === 'export'
    let url
    if (exporting) url = require('../db/local.cjs').localUrl()
    else {
        if (!['staging', 'production'].includes(mode) || !uid)
            throw Error('Specify environment and verified Supabase user ID')
        const envPath =
            mode === 'staging' && process.env.WSL_DISTRO_NAME
                ? '/mnt/c/Py-Robots/.env.staging'
                : '.env.' + mode
        const env = require('node:util').parseEnv(fs.readFileSync(envPath, 'utf8'))
        if (mode !== env.PYROBOTS_ENV) throw Error('Wrong environment')
        require('../config.cjs').config(env)
        url = env.PYROBOTS_DATABASE_URL
    }
    const db = await openRuntime({ url })
    try {
        if (exporting) {
            const bot = await extract(db)
            fs.mkdirSync('.data', { recursive: true })
            fs.writeFileSync(file, JSON.stringify(bot), { mode: 0o600 })
            console.log('Exported Baddie code and approved model only.')
        } else {
            await install(db, uid, JSON.parse(fs.readFileSync(file)))
            console.log('Founder and Baddie installed.')
        }
    } finally {
        await db.close()
    }
}
module.exports = { extract, install }
if (require.main === module)
    main().catch(() => {
        console.error(
            'Founder operation failed. Verify configuration, migrations, account UUID and empty garage.',
        )
        process.exitCode = 1
    })
