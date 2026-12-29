// Keep game services on named repositories and reject unsafe deployment configurations before connecting.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const { runtimeUrl } = require('../db/runtime.cjs')
const { validatePair } = require('../db/provision.cjs')
for (const file of fs.readdirSync('.').filter((name) => name.endsWith('.cjs'))) {
    const source = fs.readFileSync(file, 'utf8')
    assert.doesNotMatch(
        source,
        /\.prepare\s*\(|\bdb\.exec\s*\(|require\(['"]pg['"]\)/,
        file + ' must use a repository',
    )
}
const runtime =
    'postgresql://pyrobots_app.abcdefghijklmnopqrst:example-application-password@aws-0-us-east-1.pooler.supabase.com:5432/postgres?sslmode=verify-full'
const operator = runtime.replace('pyrobots_app', 'postgres').replace('application', 'migration')
assert.doesNotThrow(() => validatePair(operator, runtime))
assert.throws(() => runtimeUrl(operator))
assert.throws(() => runtimeUrl(runtime + '&user=postgres'))
assert.throws(() => validatePair(operator.replace('us-east', 'us-west'), runtime))
assert.throws(() =>
    validatePair(operator.replace('abcdefghijklmnopqrst', 'abcdefghijklmnopqrsa'), runtime),
)
assert.throws(() => validatePair(operator.replace('migration', 'application'), runtime))
assert.throws(() =>
    validatePair(operator, runtime.replace('example-application-password', 'short')),
)
const slots = require('../db/repositories/delete-robot.cjs')
assert.throws(() => slots.offsetSlots({}, 'users', 'owner'), /Invalid slot table/)
const admin = require('../db/repositories/account-admin.cjs')
assert.equal(admin.validAction('constructor'), false)
assert.equal(admin.validAction(['promote']), false)
console.log('Repository and database login boundaries passed.')
