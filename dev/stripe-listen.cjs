// Forward local sandbox events without exposing either credential in process arguments or logs.
const { spawn } = require('node:child_process')
const { existsSync } = require('node:fs')
const stripe = require('../stripe-payments.cjs')
const staging = process.argv.includes('--staging')
const settings = staging && require('node:util').parseEnv(require('node:fs').readFileSync(
    process.env.WSL_DISTRO_NAME ? '/mnt/c/Py-Robots/.env.staging' : '.env.staging', 'utf8'))
if (staging && settings.PYROBOTS_ENV !== 'staging') throw Error('Expected staging settings')
const origin = staging ? require('../config.cjs').config(settings).origin : 'http://127.0.0.1:8794'
const secrets = staging ? stripe.settings(settings) : stripe.localSettings()
if (!secrets) throw Error(`Configure Stripe sandbox secrets in ${staging ? '.env.staging' : '.env.local'} first.`)
const cli = '.data/stripe-cli/stripe'
const child = spawn(existsSync(cli) ? cli : 'stripe', [
    'listen', '--events', 'checkout.session.completed',
    '--forward-to', origin + '/api/stripe-webhook',
], { env: { ...process.env, STRIPE_API_KEY: secrets.key, STRIPE_CLI_TELEMETRY_OPTOUT: '1' } })
for (const stream of [child.stdout, child.stderr]) {
    require('node:readline').createInterface({ input: stream }).on('line', line => {
        if (line.includes('whsec_')) {
            if (line.includes(secrets.signing)) console.log(origin, 'listener ready. Signing secret matched.')
            else { console.error('Local webhook signing secret mismatch.'); child.kill() }
        } else if (line.includes('checkout.session.completed')) {
            console.log('Checkout event', line.match(/\[\d{3}\]/)?.[0] || 'received')
        } else if (/error|failed/i.test(line)) console.error('Check Stripe CLI connection.')
    })
}
child.on('exit', code => { process.exitCode = code ?? 1 })
process.on('SIGTERM', () => child.kill())
