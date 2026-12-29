// Expose robot editing, model review submissions and practice matches over authenticated MCP.
const repository = require('./db/repositories/agents.cjs')
const { randomBytes, createHash } = require('node:crypto')
const { gzipSync, gunzipSync } = require('node:zlib')
const fs = require('node:fs'),
    path = require('node:path')
const { runMatch } = require('./runner.cjs')
const day = 86400000
const { dailyLimit } = require('./simulation-usage.cjs')
const digest = (s) => createHash('sha256').update(s).digest('hex')
const models = ['Circler', 'Sniper', 'Brawler', 'Striker', 'Sentinel', 'Artillery']
const { stock, writeGarage } = require('./garage.cjs')
const string = { type: 'string' },
    integer = { type: 'integer', minimum: 0 }
const robot = { ...integer, description: 'Garage slot from list_robots' }
const source = { ...string, maxLength: 12000, minLength: 1 }
const appearance = {
    model: { ...string, enum: models },
    color: { ...string, pattern: '^#[0-9a-fA-F]{6}$' },
}
const fight = {
    robot,
    opponent: robot,
    version: { ...integer, minimum: 1 },
    opponentVersion: { ...integer, minimum: 1 },
}
function tool(name, description, properties = {}, required = [], write = false) {
    return {
        name,
        description,
        inputSchema: { type: 'object', properties, required, additionalProperties: false },
        annotations: {
            readOnlyHint: !write,
            destructiveHint: name === 'update_robot',
            openWorldHint: false,
        },
    }
}
const tools = [
    tool('get_model_api', 'Custom 3D model format, limits, workflow and example.'),
    tool('validate_model', 'Check a design without uploading it.', { design: { type: 'object' } }, [
        'design',
    ]),
    tool(
        'get_model',
        'Read an owned model, review status and preview link.',
        { robot, id: integer },
        ['robot'],
    ),
    ...['preview_model', 'upload_model', 'update_model'].map((name, i) =>
        tool(
            name,
            [
                'Save a private draft preview without submitting it.',
                'Submit a first model for administrator review.',
                'Submit a replacement design. The approved version stays public until approval.',
            ][i] + ' See get_model_api for the design format.',
            {
                robot,
                revision: integer,
                design: {
                    type: 'object',
                    description: 'body, turret and barrel part arrays from get_model_api',
                },
            },
            ['robot', 'revision', 'design'],
            true,
        ),
    ),
    tool('get_robot_api', 'Robot programming guide, models and limits.'),
    tool(
        'list_robots',
        'List stock and owned robots, versions, revision and simulation allowance.',
    ),
    tool(
        'get_robot',
        'Read source by slot. Version is 1-based, defaults to current.',
        { robot, version: fight.version },
        ['robot'],
    ),
    tool(
        'create_robot',
        'Save a new custom robot. Use revision from list_robots.',
        {
            name: { ...string, pattern: '^[A-Za-z][A-Za-z0-9_]{0,13}$' },
            source,
            ...appearance,
            revision: integer,
        },
        ['name', 'source', 'model', 'color', 'revision'],
        true,
    ),
    tool(
        'update_robot',
        'Append a version to an owned custom robot. Supply current garage revision.',
        { robot, source, ...appearance, revision: integer },
        ['robot', 'source', 'revision'],
        true,
    ),
    tool(
        'run_match',
        'Simulate once. Optional draft replaces first strategy for this test only. Returns analysis and private replay link.',
        {
            ...fight,
            draft: source,
            layoutSeed: {
                ...integer,
                maximum: 2147483647,
                description:
                    'Generate a repeatable standard layout for a stock-bot test. Excludes layoutFrom.',
            },
            layoutFrom: {
                type: 'string',
                description: 'Reuse obstacles from your own recent match ID',
                pattern: '^[a-f0-9]{32}$',
            },
        },
        ['robot', 'opponent'],
        true,
    ),
    tool(
        'run_benchmark',
        'Run 2–10 randomized duels. Use the same robot with different versions to compare strategies. Each duel costs one simulation.',
        { ...fight, count: { type: 'integer', minimum: 2, maximum: 10 } },
        ['robot', 'opponent', 'count'],
        true,
    ),
    tool(
        'get_match_results',
        'Retrieve analysis and replay link for one of your recent matches.',
        { id: string },
        ['id'],
    ),
    tool('list_matches', 'Recent agent simulations, newest first.'),
    tool(
        'add_match_note',
        'Append a private note to your saved simulation. Notes expire with the replay.',
        { id: string, note: string },
        ['id', 'note'],
    ),
]
function validate(spec, args) {
    const { required, properties } = spec.inputSchema
    if (
        !args ||
        typeof args !== 'object' ||
        Array.isArray(args) ||
        required.some((k) => !Object.hasOwn(args, k))
    )
        throw Error('Missing required arguments')
    for (const [key, v] of Object.entries(args)) {
        if (!Object.hasOwn(properties, key)) throw Error('Unknown argument')
        const s = properties[key]
        if (
            s.type === 'object'
                ? !v || typeof v !== 'object' || Array.isArray(v)
                : s.type === 'integer'
                  ? !Number.isSafeInteger(v) || v < s.minimum || v > s.maximum
                  : typeof v !== 'string' ||
                    v.length < s.minLength ||
                    v.length > s.maxLength ||
                    (s.enum && !s.enum.includes(v)) ||
                    (s.pattern && !new RegExp(s.pattern).test(v))
        )
            throw Error('Invalid ' + key)
    }
}
function analyze(data, players) {
    const m = data.match
    const stats = players.map((b) => ({
        name: b.name,
        version: b.version,
        damageDealt: 0,
        selfDamage: 0,
        mgShots: 0,
        stationarySeconds: 0,
    }))
    for (const [i, [units, , hits, tracers]] of m.frames.entries()) {
        for (const [victim, owner, amount] of hits)
            stats[owner][victim === owner ? 'selfDamage' : 'damageDealt'] += amount
        for (const t of tracers) stats[t[4]].mgShots++
        units.forEach(([x, y, , , hp], j) => {
            const prev = m.frames[i - 1]?.[0][j]
            if (prev && prev[0] === x && prev[1] === y) stats[j].stationarySeconds += 1 / 30
            stats[j].hp = hp
        })
    }
    for (const b of stats)
        for (const k of ['damageDealt', 'selfDamage', 'stationarySeconds']) b[k] = +b[k].toFixed(2)
    return {
        winnerSlot: m.winner,
        winner: data.names[m.winner],
        reason: m.reason,
        seconds: +(m.frames.length / 30).toFixed(2),
        stats,
    }
}

module.exports = async function agents(
    db,
    profile,
    port,
    simulations = require('./simulation-usage.cjs')(db),
    robotRecords = null,
    saveGarage = null,
    designs = require('./model-store.cjs')(db, port),
    limiter = require('./rate-limit.cjs').createLimiter(),
) {
    const limits = require('./limits.cjs')
    const busy = new Set()
    const used = simulations.used
    const store = require('./replay-store.cjs')(
        process.env.PYROBOTS_REPLAY_DIR ||
            path.join(process.env.PYROBOTS_DATA || path.join(__dirname, '.data'), 'replays'),
    )
    async function removeObjects(rows) {
        for (const row of rows) {
            if (!row.object_key) continue
            try {
                await store.delete(row.object_key)
            } catch (error) {
                console.error('Could not remove replay object:', error.message)
            }
        }
    }
    async function readReplay(row) {
        return JSON.parse(gunzipSync(row.object_key ? await store.get(row.object_key) : row.replay))
    }
    async function trim(owner) {
        await removeObjects(await repository.trimHistory(db, owner))
    }
    async function purge() {
        await removeObjects(await repository.expireHistory(db, Date.now() - 7 * day))
    }
    await purge()
    // Move existing compressed payloads without changing replay IDs or links.
    for (const { id } of await repository.inlineRuns(db)) {
        const row = await repository.inlinePayload(db, id)
        const key = await store.put(id, row.replay)
        await repository.markStored(db, key, id)
    }
    setInterval(() => purge().catch(console.error), 3600000).unref()
    async function manage(file, name, input, send) {
        if (file === 'api/agent-revoke') await repository.revokeKey(db, name)
        let secret
        if (file === 'api/agent-key') {
            secret = 'pyr_' + randomBytes(32).toString('hex')
            await repository.saveKey(db, name, digest(secret), Date.now() + 365 * day)
        } else if (file === 'api/agent-replays') {
            const offset =
                Number.isSafeInteger(input.offset) && input.offset >= 0 ? input.offset : 0
            const rows = await repository.replayPage(db, name, Date.now() - 7 * day, offset)
            return send(200, {
                items: rows.slice(0, 50).map((row) => JSON.parse(row.summary)),
                next: rows.length > 50 ? offset + 50 : null,
            })
        } else if (file === 'api/agent-view') {
            const row = await repository.replay(db, name, input.id, Date.now() - 7 * day)
            if (!row) return send(404, { error: 'Replay unavailable or expired.' })
            const replay = await designs.replay(await readReplay(row), name)
            const items = await notes(input.id)
            return send(200, items.length ? { ...replay, notes: items } : replay)
        } else if (!['api/agent-revoke', 'api/agent-status'].includes(file))
            return send(404, { error: 'Unknown request' })
        const account = await profile(name),
            limit = dailyLimit(account)
        send(200, {
            secret,
            limit,
            expires: (await repository.keyExpiry(db, name, Date.now()))?.expires,
            remaining: Math.max(0, limit - (await used(name))),
        })
    }
    const notes = (id) => repository.notes(db, id)
    const authorized = async (hash) => (await repository.keyOwner(db, hash, Date.now()))?.owner
    async function call(name, hash, action, a) {
        const account = await profile(name)
        const limit = dailyLimit(account)
        const garage = account.garage || stock.slice()
        const roster = [...stock, ...garage.slice(6)]
        const revision = account.revision
        const info = (b, i) => ({
            robot: i,
            name: b.name,
            model: models[b.type],
            modelReview: b.review,
            color: b.color,
            stock: i < 6,
            versions: b.versions.length,
        })
        function read(i, v) {
            const b = roster[i]
            if (!b || (v && !b.versions[v - 1])) throw Error('Robot or version unavailable')
            return {
                ...info(b, i),
                type: b.type,
                customModel: b.customModel,
                source: v ? b.versions[v - 1] : b.source,
                version: v || b.versions.length,
            }
        }
        switch (action) {
            case 'get_model_api':
            case 'validate_model':
            case 'preview_model':
            case 'upload_model':
            case 'update_model':
            case 'get_model':
                return designs.tool(account, action, a)
            case 'get_robot_api':
                return {
                    models,
                    guide:
                        'Every 0.1' +
                        fs
                            .readFileSync(path.join(__dirname, 'README.md'), 'utf8')
                            .split('Every 0.1')[1]
                            .split('##')[0]
                            .replace(
                                'the earlier alphabetical seed',
                                'the first robot in the request',
                            ),
                    rules: 'Define think(me). Basic Python, math, bounded for loops, flat tuples. 4000 steps per decision, 12000 characters. No other imports, files or network. Use run_match with draft to test before saving.',
                }
            case 'list_robots':
                return {
                    revision,
                    robots: roster.map(info),
                    limit,
                    remaining: Math.max(0, limit - (await used(name))),
                }
            case 'get_robot':
                return { ...read(a.robot, a.version), revision }
            case 'create_robot':
            case 'update_robot': {
                if (a.revision !== revision)
                    throw Error('Garage changed. Read current code before editing.')
                const create = action === 'create_robot',
                    i = create ? garage.length : a.robot
                if (
                    create &&
                    (i >= 16 || roster.some((b) => b.name.toLowerCase() === a.name.toLowerCase()))
                )
                    throw Error('Garage full or name taken')
                if (!create && (i < 6 || !garage[i])) throw Error('Select an owned custom robot')
                const b = create ? { name: a.name, versions: [] } : garage[i]
                if (b.review && (a.model || a.color))
                    throw Error('Custom appearance is locked. Use update_model.')
                if (a.model) b.type = models.indexOf(a.model)
                if (a.color) b.color = a.color
                b.source = a.source
                b.versions.push(a.source)
                b.editedAt = Date.now()
                garage[i] = b
                const json = writeGarage(garage)
                if (json.length > 1900000) throw Error('Garage storage limit reached')
                if (saveGarage) await saveGarage(name, garage, revision)
                else if (!(await repository.saveGarage(db, json, name, revision)).changes)
                    throw Error('Garage changed. Read current code before editing.')
                return { ...info(b, i), revision: revision + 1 }
            }
            case 'list_matches':
                return (await repository.summaries(db, name, Date.now() - 7 * day)).map((r) =>
                    JSON.parse(r.summary),
                )
            case 'add_match_note': {
                if (!a.note.trim() || a.note.length > 1000) throw Error('Enter 1–1000 characters.')
                const added = await repository.addNote(
                    db,
                    a.note.trim(),
                    name,
                    a.id,
                    Date.now() - 7 * day,
                    a.id,
                )
                if (!added) throw Error('Match unavailable or note limit reached.')
                return added
            }
            case 'get_match_results': {
                const row = await repository.summary(db, name, a.id, Date.now() - 7 * day)
                if (!row) throw Error('Match unavailable')
                return { ...JSON.parse(row.summary), notes: await notes(a.id) }
            }
            case 'run_match':
            case 'run_benchmark':
                break
            default:
                throw Error('Unsupported tool')
        }
        const players = [read(a.robot, a.version), read(a.opponent, a.opponentVersion)]
        if (a.layoutSeed !== undefined && (a.layoutFrom || (a.robot >= 6 && a.opponent >= 6)))
            throw Error('Use a seed only with a stock robot and without layoutFrom.')
        let obstacles
        if (a.layoutFrom) {
            const row = await repository.replay(db, name, a.layoutFrom, Date.now() - 7 * day)
            if (!row) throw Error('Match unavailable')
            obstacles = (await readReplay(row)).match.obstacles
            if (!Array.isArray(obstacles) || obstacles.length !== 4)
                throw Error('Layout unavailable')
        }
        if (a.draft) {
            players[0].source = a.draft
            players[0].version = 'draft'
        }
        const count = a.count || 1
        if (busy.has(name)) throw Error('Agent runner busy')
        busy.add(name)
        const matches = []
        try {
            if ((await used(name)) + count > limit) throw Error('Daily simulation limit exceeded')
            for (let i = 0; i < count; i++) {
                if ((await authorized(hash)) !== name) throw Error('Access revoked')
                const data = await runMatch(players, {
                    obstacles,
                    layoutSeed: a.layoutSeed,
                    lane: 'mcp',
                    owner: name,
                    async reserve() {
                        if ((await authorized(hash)) !== name) throw Error('Access revoked')
                        await simulations.reserve(name, account)
                    },
                })
                if ((await authorized(hash)) !== name) throw Error('Access revoked')
                const participants = robotRecords
                    ? await Promise.all(
                          players.map(
                              async (bot) =>
                                  await robotRecords.participant(name, bot.robot, bot.name),
                          ),
                      )
                    : []
                if (robotRecords && players.some((bot, i) => bot.robot >= 6 && !participants[i]))
                    throw Error('A robot changed or was deleted during the match.')
                if (data.match.error)
                    throw Error(
                        'Robot ' +
                            players[1 - data.match.winner].name +
                            ' forfeited: ' +
                            data.match.error,
                    )
                if (robotRecords) await robotRecords.record(participants, data.match.winner)
                const id = randomBytes(16).toString('hex'),
                    created = Date.now()
                const summary = {
                    id,
                    created,
                    gameVersion: data.gameVersion,
                    replay: require('./config.cjs').origin + '/#agent/' + id,
                    ...analyze(data, players),
                }
                const objectKey = await store.put(id, gzipSync(JSON.stringify(data)))
                try {
                    const saved = await repository.saveRun(
                        db,
                        id,
                        name,
                        created,
                        JSON.stringify(summary),
                        objectKey,
                        hash,
                        name,
                    )
                    if (!saved.changes) throw Error('Access revoked')
                } catch (error) {
                    await removeObjects([{ object_key: objectKey }])
                    throw error
                }
                await trim(name)
                matches.push(summary)
            }
            const wins = matches.filter((m) => m.winnerSlot === 0).length
            return {
                wins,
                losses: count - wins,
                winPercent: (100 * wins) / count,
                remaining: limit - (await used(name)),
                matches,
            }
        } finally {
            busy.delete(name)
        }
    }
    async function rpc(req, res, msg, send) {
        const auth = req.headers.authorization || ''
        const hash = digest(auth.slice(7))
        const name = /^Bearer pyr_[a-f0-9]{64}$/.test(auth) && (await authorized(hash))
        if (!name) return send(401, { error: 'Valid agent key required' })
        limiter.take('mcp', name, limits.mcpPerMinute)
        const { id, method, params = {} } = msg || {}
        const reply = (result, error) =>
            send(200, { jsonrpc: '2.0', id: id ?? null, result, error })
        if (msg?.jsonrpc !== '2.0' || typeof method !== 'string')
            return reply(undefined, { code: -32600, message: 'Invalid request' })
        if (id === undefined) {
            res.writeHead(202)
            return res.end()
        }
        if (method === 'initialize')
            return reply({
                protocolVersion: ['2025-03-26', '2025-06-18', '2025-11-25'].includes(
                    params.protocolVersion,
                )
                    ? params.protocolVersion
                    : '2025-11-25',
                capabilities: { tools: {} },
                serverInfo: { name: 'py-robots', version: '1.0.0' },
            })
        if (method === 'ping') return reply({})
        if (method === 'tools/list') return reply({ tools })
        if (method !== 'tools/call')
            return reply(undefined, { code: -32601, message: 'Method not found' })
        const spec = tools.find((t) => t.name === params.name)
        if (!spec) return reply(undefined, { code: -32602, message: 'Unknown tool' })
        try {
            const args = params.arguments ?? {}
            validate(spec, args)
            if (['create_robot', 'update_robot'].includes(spec.name))
                limiter.take('save', name, limits.savesPerMinute)
            const value = await call(name, hash, spec.name, args)
            return reply({ content: [{ type: 'text', text: JSON.stringify(value) }] })
        } catch (err) {
            if (err.retryAfter) throw err
            return reply({
                isError: true,
                content: [{ type: 'text', text: err.code ? 'Server error' : err.message }],
            })
        }
    }
    return { manage, rpc, removeObjects }
}
