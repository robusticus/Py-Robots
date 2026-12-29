// Keep replay keys stable across private Supabase buckets and standalone filesystem tests.
const fs = require('node:fs')
const path = require('node:path')
const { randomBytes } = require('node:crypto')

const { staging, production, authUrl } = require('./config.cjs')
const hosted = staging || production
const secret = hosted ? process.env.PYROBOTS_SERVICE_KEY : process.env.PYROBOTS_LOCAL_STORAGE_KEY
const bucket = 'pyrobots-replays-' + (production ? 'production' : staging ? 'staging' : 'local')
const validKey = /^(mcp|arena|tournament)\/[a-f0-9]{32}\.json\.gz$/

async function request(path, method = 'GET', data) {
    const binary = Buffer.isBuffer(data)
    const response = await fetch(authUrl + '/storage/v1/' + path, {
        method,
        redirect: 'error',
        signal: AbortSignal.timeout(20000),
        headers: {
            apikey: secret,
            ...(secret.startsWith('sb_') ? {} : { Authorization: 'Bearer ' + secret }),
            'Content-Type': binary ? 'application/gzip' : 'application/json',
        },
        body: binary ? data : JSON.stringify(data),
    })
    if (!response.ok) {
        const detail = await response.json().catch(() => ({}))
        const error = Error('Replay storage request failed (' + response.status + ')')
        error.status = Number(detail.statusCode || response.status)
        throw error
    }
    return response
}

function remote(namespace) {
    function check(key) {
        if (typeof key !== 'string' || !validKey.test(key)) throw Error('Invalid replay object key')
    }
    return {
        async put(id, bytes) {
            const key = namespace + '/' + id + '.json.gz'
            check(key)
            const result = await request('object/' + bucket + '/' + key, 'POST', bytes)
            await result.arrayBuffer()
            return key
        },
        async get(key) {
            check(key)
            const response = await request('object/authenticated/' + bucket + '/' + key)
            return Buffer.from(await response.arrayBuffer())
        },
        async delete(key) {
            check(key)
            const response = await request('object/' + bucket, 'DELETE', { prefixes: [key] })
            await response.arrayBuffer()
        },
    }
}

module.exports = function replayStore(directory, namespace = 'mcp') {
    if (!['mcp', 'arena', 'tournament'].includes(namespace)) throw Error('Invalid replay namespace')
    if (hosted || secret) return remote(namespace)
    function location(key) {
        if (!validKey.test(key)) throw Error('Invalid replay object key')
        return path.join(directory, ...key.split('/'))
    }
    function put(id, bytes) {
        const key = namespace + '/' + id + '.json.gz'
        const file = location(key)
        fs.mkdirSync(path.dirname(file), { recursive: true })
        const temporary = file + '.' + randomBytes(8).toString('hex') + '.tmp'
        try {
            fs.writeFileSync(temporary, bytes, { flag: 'wx' })
            fs.renameSync(temporary, file)
        } catch (error) {
            fs.rmSync(temporary, { force: true })
            throw error
        }
        return key
    }
    return {
        put,
        get: (key) => fs.readFileSync(location(key)),
        delete: (key) => fs.rmSync(location(key), { force: true }),
    }
}

// Refuse public buckets. Import only DB-referenced local objects, leaving originals as backups.
module.exports.initialize = async function initialize(db) {
    if (!hosted && !secret) return
    const list = await (await request('bucket')).json()
    if (!list.some((item) => item.id === bucket)) {
        await (await request('bucket', 'POST', { id: bucket, name: bucket, public: false })).json()
    }
    const info = await (await request('bucket/' + bucket)).json()
    if (info.public !== false || info.id !== bucket) throw Error('Expected a private replay bucket')
    if (!db) return
    const directory =
        process.env.PYROBOTS_REPLAY_DIR ||
        path.join(process.env.PYROBOTS_DATA || path.join(__dirname, '.data'), 'replays')
    const marker = path.join(directory, '.imported-' + bucket)
    if (!fs.existsSync(directory) || fs.existsSync(marker)) return
    const rows = await require('./db/repositories/replay-maintenance.cjs').storedKeys(db)
    let verified = 0
    for (const { object_key: key } of rows) {
        if (!validKey.test(key)) throw Error('Invalid replay object key')
        const file = path.join(directory, key)
        if (!fs.existsSync(file)) continue
        const data = await fs.promises.readFile(file)
        const store = remote(key.split('/')[0])
        let copy
        try {
            copy = await store.get(key)
        } catch (error) {
            if (error.status !== 404) throw error
            await store.put(key.split('/')[1].slice(0, 32), data)
            copy = await store.get(key)
        }
        if (!data.equals(copy)) throw Error('Replay verification failed')
        verified++
    }
    await fs.promises.writeFile(marker, String(verified))
    console.log('Verified migrated replay objects:', verified)
}
