// Explicit integration test. Only local and staging buckets may receive disposable probes.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const { randomBytes } = require('node:crypto')
const { gzipSync } = require('node:zlib')
async function run() {
    const env = process.env
    assert(env.NODE_ENV !== 'production' && env.PYROBOTS_ENV !== 'production')
    const mode = process.argv[2]
    if (mode === 'staging') {
        const file = env.WSL_DISTRO_NAME ? '/mnt/c/Py-Robots/.env.staging' : '.env.staging'
        const settings = require('node:util').parseEnv(fs.readFileSync(file, 'utf8'))
        assert.equal(settings.PYROBOTS_ENV, mode)
        for (const key of [
            'ENV',
            'STAGING_REF',
            'DATABASE_URL',
            'SUPABASE_URL',
            'SUPABASE_KEY',
            'SERVICE_KEY',
        ]) {
            env['PYROBOTS_' + key] = settings['PYROBOTS_' + key]
        }
    } else {
        assert.equal(mode, 'local')
        env.PYROBOTS_ENV = 'development'
        const status = require('node:child_process').execFileSync(
            './node_modules/.bin/supabase',
            ['status', '-o', 'env'],
            { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] },
        )
        const key = require('node:util').parseEnv(status).SERVICE_ROLE_KEY
        assert(key)
        env.PYROBOTS_LOCAL_STORAGE_KEY = key
    }
    const make = require('../replay-store.cjs')
    await make.initialize()
    for (const namespace of ['arena', 'mcp', 'tournament']) {
        const store = make(null, namespace)
        const id = randomBytes(16).toString('hex')
        const bytes = gzipSync(JSON.stringify({ test: id }))
        const key = await store.put(id, bytes)
        try {
            assert.deepEqual(await store.get(key), bytes)
            const url =
                require('../config.cjs').authUrl +
                '/storage/v1/object/public/pyrobots-replays-' +
                mode +
                '/' +
                key
            const response = await fetch(url, { redirect: 'error' })
            assert([400, 401, 403, 404].includes(response.status))
            await response.body.cancel()
        } finally {
            await store.delete(key)
        }
        await assert.rejects(store.get(key), (error) => error.status === 404)
        console.log(mode, namespace, 'verified private write/read/delete')
    }
}
run().catch((error) => {
    console.error('Storage test failed', error.status || error.code, error.stack.split('\n')[1])
    process.exitCode = 1
})
