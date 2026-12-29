// Test first installation against a disposable database on the loopback Supabase cluster.
const { Client } = require('pg')
const { randomBytes } = require('node:crypto')
const { localConnection } = require('../dev/supabase-server.cjs')
const { localUrl } = require('../db/local.cjs')
const { openRuntime } = require('../db/runtime.cjs')
const { provision } = require('../db/provision.cjs')
const assert = require('node:assert/strict')
async function check() {
    const name = 'pyrobots_test_' + randomBytes(10).toString('hex')
    const operator = new URL(await localConnection())
    const runtime = new URL(localUrl())
    const root = new Client({ connectionString: operator.href })
    await root.connect()
    try {
        // Roles are cluster-wide. Only exercise a cluster already provisioned with the same login.
        const original = await openRuntime({ url: runtime.href })
        await original.close()
        await root.query('CREATE DATABASE ' + name + ' TEMPLATE template0')
        try {
            operator.pathname = runtime.pathname = '/' + name
            const seed = new Client({ connectionString: operator.href })
            await seed.connect()
            try {
                await seed.query(`CREATE SCHEMA extensions; CREATE SCHEMA auth;
                    CREATE TABLE auth.users(id uuid PRIMARY KEY, email_confirmed_at timestamptz);
                    CREATE TABLE auth.sessions(id uuid PRIMARY KEY,user_id uuid);`)
            } finally {
                await seed.end()
            }
            await provision(operator.href, runtime.href)
            const db = await openRuntime({ url: runtime.href })
            try {
                const accounts = require('../db/repositories/accounts.cjs')
                await accounts.create(db, 'Test', null, null, 'test@example.com')
                assert.equal((await accounts.byName(db, 'Test'))[0].name, 'Test')
                assert.equal((await accounts.profile(db, 'Test')).model_admin, false)
                console.log('Clean schema installation and restricted signup passed.')
            } finally {
                await db.close()
            }
        } finally {
            await root.query('DROP DATABASE ' + name)
        }
    } finally {
        await root.end()
    }
}
check().catch((error) => {
    console.error(error.code, error.message?.split('\n')[0].slice(0, 140))
    process.exitCode = 1
})
