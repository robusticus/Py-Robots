// Local WSL uses a generated password kept outside source control, stable across restarts.
const fs = require('node:fs')
const path = require('node:path')
const { randomBytes } = require('node:crypto')
const file = path.join(__dirname, '..', '.data', 'app-password')
function localUrl(create = false) {
    if (create && !fs.existsSync(file)) {
        fs.mkdirSync(path.dirname(file), { recursive: true })
        fs.writeFileSync(file, randomBytes(32).toString('hex'), { mode: 0o600, flag: 'wx' })
    }
    const password = fs.readFileSync(file, 'utf8').trim()
    if (!/^[a-f0-9]{64}$/.test(password)) throw Error('Invalid local database configuration.')
    return 'postgresql://pyrobots_app:' + password + '@127.0.0.1:54322/postgres'
}
module.exports = { localUrl }
