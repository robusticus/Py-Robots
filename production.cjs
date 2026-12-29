// Start the hosted application only with verified production dependencies.
const cfg = require('./config.cjs')
async function main() {
    if (!cfg.production || process.platform !== 'linux')
        throw Error('Production requires Linux and PYROBOTS_ENV=production')
    const auth = require('./supabase-auth.cjs').localAuth(
        process.env.PYROBOTS_SUPABASE_KEY,
        process.env.PYROBOTS_SERVICE_KEY,
    )
    await auth.check()
    await require('./local-server.cjs')(undefined, auth)
    console.log('Py-Robots ready for ' + cfg.origin)
}
main().catch((error) => {
    console.error('Production startup failed', error.message)
    process.exit(1)
})
