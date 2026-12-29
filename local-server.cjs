// Serve the local game and route browser and MCP requests through shared account and simulation services.
const repository = require('./db/repositories/accounts.cjs')
const cfg = require('./config.cjs')
const http = require('node:http')
const fs = require('node:fs')
const path = require('node:path')
const { openRuntime } = require('./db/runtime.cjs')
const { EULA_VERSION, acceptsEula } = require('./eula.cjs')
const { manifest } = require('./game-version.cjs')
const { randomBytes, scryptSync, timingSafeEqual, createHash } = require('node:crypto')
const { port, origin: publicOrigin, production } = cfg
const dir =
    process.env.PYROBOTS_DATA ||
    path.join(require('node:os').homedir(), 'PyRobots')
fs.mkdirSync(dir, { recursive: true })
async function startServer(database, auth, modelDelivery, schoolDelivery, stripe) {
    if (process.platform !== 'linux') throw Error('The game server requires Linux or WSL2.')
    if (cfg.staging && !auth) throw Error('Staging requires Linux and Supabase Auth')
    if (production && !auth) throw Error('Production requires Linux and Supabase Auth')
    await require('./sandbox-linux.cjs').verifyLinuxSandbox()
    const db =
        database ??
        (await openRuntime({
            directory: process.env.PYROBOTS_DATA
                ? path.join(dir, 'postgres')
                : path.join(__dirname, '.data', 'postgres'),
            url: process.env.PYROBOTS_DATABASE_URL,
        }))
    await require('./replay-store.cjs').initialize(db)
    const simulations = require('./simulation-usage.cjs')(db)
    if (production) stripe = require('./stripe-payments.cjs').settings(process.env, true)
    const payments =
        stripe &&
        require('./stripe-payments.cjs').payments(
            db,
            cfg,
            stripe,
            schoolDelivery || require('./education.cjs').mail,
        )
    const {
        stock: stockBots,
        readGarage,
        writeGarage,
        markEdits,
        defaultRobot,
    } = require('./garage.cjs')
    const hash = (text) => createHash('sha256').update(text).digest('hex')
    const derive = (password, salt) =>
        scryptSync(password, salt, 32, { N: 131072, r: 8, p: 1, maxmem: 160 * 1024 * 1024 })
    const files = [
        'index.html',
        'app.js',
        'demo.js',
        'replay.html',
        'replay.js',
        'replay-versions.js',
        ...Object.values(manifest.versions).map((version) => version.viewer),
        'style.css',
        'favicon.svg',
        'social-card.png',
        'eula.html',
        'privacy.html',
        'refunds.html',
    ]
    const designs = require('./model-store.cjs')(db, port, modelDelivery)
    const community = await require('./community.cjs')(db, undefined, schoolDelivery)
    const robotRecords = await require('./robot-records.cjs')(db)
    const cleanup = require('./cleanup-worker.cjs')(
        db,
        database ? null : process.env.PYROBOTS_DATABASE_URL,
        () => ops.alert('Storage', 'Replay cleanup failed'),
    )
    const arenaHistory = require('./arena-history.cjs')(db, designs, robotRecords, cleanup.schedule)
    const contact = require('./contact.cjs')(db)
    const limits = require('./limits.cjs')
    const { createLimiter, minute, hour } = require('./rate-limit.cjs')
    const limiter = createLimiter()
    const agents = await require('./agents.cjs')(
        db,
        profile,
        port,
        simulations,
        robotRecords,
        saveGarage,
        designs,
        limiter,
    )
    async function commitGarage(name, garage, revision) {
        const stored = writeGarage(garage)
        const result = await repository.saveGarage(db, stored, name, revision)
        if (!result.changes) throw Error('Garage changed. Reload before saving.')
        await community.syncPublished(name, readGarage(stored))
    }
    async function saveGarage(name, garage, revision) {
        await robotRecords.save(name, garage, () => commitGarage(name, garage, revision))
    }
    const ops = require('./operations.cjs')(db)
    const security = auth && require('./account-security.cjs')(db, auth, port)
    const deletion = require('./account-deletion.cjs')(db, auth)
    const securityRoutes = [
        'api/change-password',
        'api/change-email',
        'api/confirm-email',
        'api/cancel-email',
        'api/withdraw-email',
        'api/secure-account',
    ]
    const retries =
        security &&
        setInterval(
            () =>
                security.retry().catch(() => {
                    console.warn('Account mail retry pending')
                }),
            60000,
        ).unref()
    async function accountDetails(name) {
        const row = await repository.profile(db, name)
        const garage = readGarage(row.garage)
        designs.decorate(row.designs || [], garage)
        delete row.designs
        return {
            ...row,
            premium:
                row.premium_override ??
                (row.donationUntil > Date.now() || row.educationUntil > Date.now()),
            garage,
        }
    }
    async function profile(name) {
        const [account, publishedSlots, records, used] = await Promise.all([
            accountDetails(name),
            community.publishedSlots(name),
            robotRecords.records(name),
            simulations.used(name),
        ])
        const simulationLimit = require('./simulation-usage.cjs').dailyLimit(account)
        return {
            ...account,
            defaultRobot: defaultRobot(account.garage),
            publishedSlots,
            robotRecords: records,
            simulationLimit,
            simulationsRemaining: Math.max(0, simulationLimit - used),
        }
    }
    const server = http.createServer(async (req, res) => {
        let client
        try {
            client = cfg.guest(req)
        } catch {
            res.writeHead(400)
            return res.end()
        }
        const send = (status, data) => {
            ops.observe(client, status, data)
            res.writeHead(status, { 'Content-Type': 'application/json' })
            res.end(JSON.stringify(data))
        }
        res.setHeader('Cache-Control', 'no-store')
        res.setHeader('X-Content-Type-Options', 'nosniff')
        res.setHeader('X-Frame-Options', 'SAMEORIGIN')
        if (req.headers.host !== new URL(publicOrigin).host)
            return send(403, { error: 'Invalid host' })
        try {
            const url = new URL(req.url, 'http://' + req.headers.host)
            if (req.method === 'GET' && url.pathname === '/healthz') return send(200, { ok: true })
            if ((production || payments) && url.pathname.startsWith('/api/demo-'))
                return send(404, { error: 'Unavailable' })
            const file = url.pathname === '/' ? 'index.html' : url.pathname.slice(1)
            if (req.method === 'GET' && file === 'sdk/Py-Robots-SDK.zip') {
                const bytes = await fs.promises.readFile(path.join(__dirname, 'sdk', 'Py-Robots-SDK.zip'))
                res.writeHead(200, {
                    'Content-Type': 'application/zip',
                    'Content-Disposition': 'attachment; filename="Py-Robots-SDK.zip"',
                })
                return res.end(bytes)
            }
            // Link preview crawlers may check the image headers before downloading it.
            const readOnly = req.method === 'GET' || req.method === 'HEAD'
            if (readOnly && file === 'robots.txt') {
                const policy = cfg.staging
                    ? 'User-agent: *\nDisallow: /\n'
                    : 'User-agent: *\nDisallow: /api/\nDisallow: /mcp\n'
                res.writeHead(200, {
                    'Content-Type': 'text/plain; charset=utf-8',
                    'Content-Length': Buffer.byteLength(policy),
                })
                return res.end(req.method === 'HEAD' ? undefined : policy)
            }
            if (readOnly && files.includes(file)) {
                const type = {
                    '.html': 'text/html',
                    '.css': 'text/css',
                    '.js': 'text/javascript',
                    '.svg': 'image/svg+xml',
                    '.png': 'image/png',
                }[path.extname(file)]
                let bytes = fs.readFileSync(path.join(__dirname, 'preview', file))
                if (file === 'index.html')
                    bytes = bytes.toString('utf8').replaceAll('__PUBLIC_BASE_URL__', publicOrigin)
                if (cfg.staging && file === 'index.html')
                    bytes = bytes.replace(
                        '<!-- environment badge -->',
                        '<strong class="staging-badge">STAGING</strong>',
                    )
                if (file === 'index.html')
                    bytes = bytes.replace(
                        '<script src="app.js"',
                        auth
                            ? '<script data-auth="supabase" data-env="' +
                                  (production
                                      ? 'production'
                                      : cfg.staging
                                        ? 'staging'
                                        : 'development') +
                                  '" src="app.js"'
                            : '<script data-auth="local" src="app.js"',
                    )
                if (payments && file === 'index.html')
                    bytes = bytes.replace(
                        '<script data-auth=',
                        production ? '<script data-stripe="live" data-auth=' : '<script data-stripe="sandbox" data-auth=',
                    )
                res.writeHead(200, {
                    'Content-Type': type + (file.endsWith('.png') ? '' : '; charset=utf-8'),
                    'Content-Length': Buffer.byteLength(bytes),
                })
                res.end(req.method === 'HEAD' ? undefined : bytes)
                return
            }
            const mcp = file === 'mcp'
            if (payments && file === 'api/stripe-webhook' && req.method === 'POST') {
                const chunks = []
                let size = 0
                for await (const chunk of req) {
                    if ((size += chunk.length) > 512000) return send(413, {})
                    chunks.push(chunk)
                }
                return await payments.webhook(
                    Buffer.concat(chunks),
                    req.headers['stripe-signature'],
                    send,
                )
            }
            if (mcp && req.method !== 'POST') return send(405, { error: 'POST required' })
            if (
                req.method !== 'POST' ||
                ((!mcp || req.headers.origin !== undefined) &&
                    req.headers.origin !== publicOrigin) ||
                req.headers['content-type']?.split(';')[0] !== 'application/json'
            )
                return send(403, { error: 'Invalid request origin or content type' })
            let body = ''
            req.setEncoding('utf8')
            for await (const chunk of req) {
                body += chunk
                if (body.length > (mcp ? 90000 : 2000000))
                    return send(413, { error: 'Garage exceeds preview limit' })
            }
            const input = JSON.parse(body)
            if (mcp) return await agents.rpc(req, res, input, send)
            const now = Date.now()
            const key = hash(req.headers.authorization || '')
            const mailAction =
                auth && ['api/recover', 'api/reset', ...securityRoutes].includes(file)
            if (file === 'api/register' || file === 'api/login' || mailAction) {
                limiter.take('auth', client, limits.authPerNetworkMinute)
                if (mailAction) {
                    if (file === 'api/recover') {
                        limiter.take('recover-ip', client, limits.recoveryPerNetworkHour, hour)
                        try {
                            limiter.take('recover-email', input.email, limits.recoveryPerEmailHour, hour)
                        } catch (error) {
                            if (!error.retryAfter) throw error
                            return send(200, { ok: true })
                        }
                        await auth.recover(db, input.email)
                        return send(200, { ok: true })
                    }
                    limiter.take('settings', key === hash('') ? client : key, limits.securityPerMinute)
                    return send(200, await security.change(file, input, key))
                }
                const registering = file === 'api/register'
                if (registering && !acceptsEula(input))
                    return send(400, {
                        error: 'Confirm you are at least 13, agree to the current EULA and acknowledge the Privacy Policy.',
                    })
                const { password } = input
                const name = typeof input.name === 'string' ? input.name.trim() : ''
                const byEmail = !registering && name.includes('@')
                const invalidLogin = () =>
                    send(401, { error: 'Incorrect username, email or password.' })
                if (
                    (byEmail ? name.length > 254 : !/^[A-Za-z0-9_]{3,20}$/.test(name)) ||
                    typeof password !== 'string' ||
                    password.length < (registering ? 10 : 1) ||
                    password.length > 128
                ) {
                    if (!registering) return invalidLogin()
                    return send(400, {
                        error: 'Use a 3–20 character username and a 10–128 character password.',
                    })
                }
                // Older local accounts may share an email. Never guess between them.
                const matches = byEmail
                    ? await repository.byEmail(db, name)
                    : await repository.byName(db, name)
                const row = matches.length === 1 ? matches[0] : null
                let accountRef = row?.deletion_ref
                if (row?.banned) return send(403, { error: 'Account unavailable.' })
                const release = registering ? null : limiter.take('login', row?.name || name,
                    limits.failedLoginsPerQuarterHour, 15 * minute)
                const legacy = !auth || (file === 'api/login' && row && !row.auth_id)
                const salt = legacy ? row?.salt || randomBytes(16).toString('hex') : null
                const digest = legacy ? derive(password, salt) : null
                if (file === 'api/register') {
                    if (row) return send(409, { error: 'That username is taken.' })
                    const email = typeof input.email === 'string' ? input.email.trim() : ''
                    if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
                        return send(400, { error: 'Enter a valid email address.' })
                    if (!auth && (await repository.emailInUse(db, email)))
                        return send(409, { error: 'Email unavailable. Try logging in.' })
                    if (
                        typeof input.confirmEmail !== 'string' ||
                        email.toLowerCase() !== input.confirmEmail.trim().toLowerCase()
                    )
                        return send(400, { error: 'Email addresses do not match.' })
                    let school
                    if (input.schoolKey) {
                        school = await repository.schoolByKey(
                            db,
                            String(input.schoolKey).trim().toUpperCase(),
                            Date.now(),
                        )
                        if (!school) return send(400, { error: 'Invalid or expired school key.' })
                    }
                    limiter.take(school ? 'school-register' : 'register', client,
                        school ? limits.schoolRegistrationsPerHour : limits.registrationsPerHour, hour)
                    try {
                        await db.transaction(async () => {
                            accountRef = (await repository.create(db, name, salt, digest, email)).deletion_ref
                            await repository.acceptEula(db, name, EULA_VERSION, now)
                            if (school && !(await community.claimSeat(name, school.owner))) {
                                throw Error('All student licenses are in use.')
                            }
                            if (auth) await auth.link(db, name, email, password)
                        })
                    } catch (error) {
                        if (error.code === '23505')
                            return send(409, { error: 'That username is taken.' })
                        if (error.message === 'All student licenses are in use.')
                            return send(400, { error: error.message })
                        throw error
                    }
                } else if (auth && row?.auth_id) {
                    await auth.login(row, password)
                } else {
                    if (!row?.digest || !digest || !timingSafeEqual(digest, row.digest))
                        return invalidLogin()
                    if (auth) {
                        await db.transaction(async () => {
                            await auth.link(db, row.name, row.email, password)
                            await repository.revokeSessions(db, row.name)
                        })
                    }
                }
                release?.()
                const token = randomBytes(32).toString('hex')
                await repository.expireSessions(db, now)
                const session = await repository.startSession(db, hash(token), row?.name || name, now + 86400000, accountRef)
                if (!session.changes) return invalidLogin()
                return send(200, { ...(await profile(row?.name || name)), token })
            }
            const user = req.headers.authorization && await repository.sessionOwner(db, key, now)
            const name = user?.name ?? null
            limiter.take('api', name || client, limits.apiPerMinute)
            if (file === 'api/save') limiter.take('save', name || client, limits.savesPerMinute)
            if (file === 'api/arena-comment') limiter.take('comment', name || client, limits.commentsPerMinute)
            if (file === 'api/leaderboard') return send(200, await community.leaderboard(input))
            if (file === 'api/published-page') return await community.publishedPage(input, send)
            if (file === 'api/compile-robot') {
                limiter.take('compile', name || client, limits.savesPerMinute)
                try {
                    return send(200, await require('./compile-robot.cjs')(input.source))
                } catch (error) {
                    return send(400, { error: error.message })
                }
            }
            if (file === 'api/contact') return await contact(input, name, client, send)
            if (file === 'api/guest-usage')
                return send(200, { remaining: await simulations.remaining(client, {}) })
            if (file === 'api/admin-dashboard') {
                if (!name || !(await repository.isAdmin(db, name)))
                    return send(403, { error: 'Administrator access required.' })
                return send(200, await ops.dashboard())
            }
            if (file === 'api/battle-position')
                return send(200, { position: require('./simulation-queue.cjs').position(name || client) })
            if (file === 'api/duel') {
                const cancellation = new AbortController()
                res.once('close', () => cancellation.abort())
                if (res.destroyed) return
                try {
                    const owned = name ? (await accountDetails(name)).garage : null
                    const players = Array.isArray(input.players)
                        ? await Promise.all(
                              input.players.map(async (p) => {
                                  if (p?.publishedId === undefined) {
                                      const stock = Number.isInteger(p?.garageSlot)
                                          ? stockBots[p.garageSlot]
                                          : stockBots.find((bot) => bot.name === p?.name)
                                      if (stock) return stock
                                      const saved = Number.isInteger(p?.garageSlot)
                                          ? owned?.[p.garageSlot]
                                          : null
                                      return {
                                          ...p,
                                          member: undefined,
                                          customModel: saved?.customModel,
                                      }
                                  }
                                  const bot = await community.resolvePublic(p.publishedId)
                                  if (!bot) throw Error('Published robot is no longer available.')
                                  return bot
                              }),
                          )
                        : input.players
                    if (
                        !Array.isArray(players) ||
                        players.length !== 2 ||
                        !players.every(require('./runner.cjs').valid)
                    )
                        throw Error('Choose two valid robots.')
                    const participants = await Promise.all(
                        players.map(async (player, index) =>
                            input.players[index]?.publishedId !== undefined
                                ? await robotRecords.participant(
                                      player.member,
                                      player.ownerSlot,
                                      player.name,
                                  )
                                : await robotRecords.participant(
                                      name,
                                      input.players[index]?.garageSlot,
                                      player.name,
                                  ),
                        ),
                    )
                    let remaining
                    const result = await require('./runner.cjs').runMatch(players, {
                        owner: name || client,
                        signal: cancellation.signal,
                        async reserve() {
                            if (name && (await repository.sessionOwner(db, key, Date.now()))?.name !== name)
                                throw Error('Session expired. Please log in again.')
                            remaining = await simulations.reserve(
                                name || client,
                                name ? await accountDetails(name) : {},
                            )
                        },
                    })
                    if (!result.match.error) {
                        try {
                            const id = await arenaHistory.save(participants, result)
                            if (id) result.arenaId = id
                        } catch (error) {
                            console.error('Arena history save failed:', error.message)
                            result.historyError = true
                        }
                    }
                    return send(200, {
                        ...result,
                        simulationsRemaining: remaining,
                        robotRecords: name ? await robotRecords.records(name) : undefined,
                    })
                } catch (err) {
                    return send(err.message.includes('limit exceeded') ? 429 : 400, {
                        error: err.message,
                    })
                }
            }
            if (['api/arena-replays', 'api/arena-view', 'api/arena-comments'].includes(file))
                return await arenaHistory.handle(file, name, input, send)
            if (!user) return send(401, { error: 'Log in to continue.' })
            if (file === 'api/admin-players') {
                const access = require('./db/repositories/account-admin.cjs')
                if (!(await access.isActiveAdmin(db, name)))
                    return send(403, { error: 'Administrator access required.' })
                const items = await access.page(db, String(input.query || '').trim().slice(0,64),
                    String(input.after || '').slice(0,64))
                const more = items.length > 20
                return send(200, { items: items.slice(0,20), next: more ? items[19].name : null })
            }
            if (file === 'api/admin-delete-player')
                return await deletion.erase(name, input, send)
            if (file === 'api/admin-player')
                return await require('./account-admin.cjs')(db, name, input, send)
            if (payments && file === 'api/checkout')
                return await payments.checkout(name, input, send)
            if (payments && file === 'api/checkout-status')
                return send(200, (await repository.checkoutStatus(db, input.id, name)) || {})
            if (['api/arena-comment', 'api/arena-delete-comment'].includes(file))
                return await arenaHistory.handle(file, name, input, send)
            if (file === 'api/account-email')
                return send(200, await repository.emailStatus(db, name))
            if (file.startsWith('api/model-')) {
                try {
                    return send(
                        200,
                        file === 'api/model-report'
                            ? await designs.report(name, input)
                            : await designs.api(name, file, input),
                    )
                } catch (error) {
                    return send(400, {
                        error: error.code ? 'Model request failed.' : error.message,
                    })
                }
            }
            if (file === 'api/delete-robot') {
                const account = await accountDetails(name)
                const slot = input.slot
                if (!Number.isInteger(slot) || slot < 6 || !account.garage?.[slot])
                    return send(400, {
                        error: 'Choose a custom robot. Stock robots cannot be deleted.',
                    })
                if (input.revision !== account.revision)
                    return send(409, { error: 'Garage changed. Reload before deleting.' })
                if (await community.robotIsRunning(name, slot))
                    return send(409, {
                        error: 'This robot is in a running tournament. Try again when it finishes.',
                    })
                const garage = account.garage.slice()
                const [bot] = garage.splice(slot, 1)
                try {
                    const objects = await require('./delete-robot.cjs')(db, name, slot, bot, () =>
                        commitGarage(name, garage, account.revision),
                    )
                    await agents.removeObjects(objects)
                    return send(200, await profile(name))
                } catch (error) {
                    return send(400, { error: error.message })
                }
            }
            if (file.startsWith('api/agent-')) return await agents.manage(file, name, input, send)
            if (file === 'api/logout') {
                await repository.endSession(db, key)
                return send(200, {})
            }
            if (file === 'api/watch') await repository.watch(db, name)
            else if (file === 'api/demo-support') {
                if (!Number.isSafeInteger(input.cents) || input.cents < 200)
                    return send(400, { error: 'Minimum donation is $2.' })
                const now = Date.now()
                await db.transaction(async () => {
                    await repository.donate(db, input.cents, now, 365 * 86400000, name)
                    await repository.recordDonation(db, input.cents)
                })
            } else if (file === 'api/save') {
                const { garage } = input
                const account = await accountDetails(name)
                const premium = account.premium
                const previous = account.garage || []
                if (
                    !Array.isArray(garage) ||
                    garage.length < Math.max(6, previous.length) ||
                    garage.length > (premium ? 16 : Math.max(7, previous.length)) ||
                    garage.some(
                        (b) =>
                            (b.color !== undefined &&
                                (typeof b.color !== 'string' ||
                                    !/^#[0-9a-f]{6}$/i.test(b.color))) ||
                            typeof b.name !== 'string' ||
                            !/^[A-Za-z][A-Za-z0-9_]{0,13}$/.test(b.name) ||
                            typeof b.source !== 'string' ||
                            !Number.isInteger(b.type) ||
                            b.type < 0 ||
                            b.type > 5 ||
                            !Array.isArray(b.versions) ||
                            !b.versions.length ||
                            b.versions.some((v) => typeof v !== 'string'),
                    )
                )
                    return send(400, { error: 'Invalid garage or premium limit.' })
                if (input.revision !== account.revision)
                    return send(409, {
                        error: 'Garage changed. Copy any draft and reload before saving.',
                    })
                if (
                    garage.some(
                        (bot, i) =>
                            previous[i]?.review &&
                            (bot.type !== previous[i].type || bot.color !== previous[i].color),
                    )
                )
                    return send(400, {
                        error: 'Custom appearance is locked. Use update_model.',
                    })
                const saved = premium
                    ? garage
                    : garage.map((bot, i) => ({
                          ...bot,
                          versions: [...(previous[i]?.versions || []).slice(0, -1), bot.source],
                      }))
                // Stock robots are always read-only. Deleting custom slots uses the dedicated action.
                saved.splice(0, stockBots.length, ...stockBots)
                markEdits(saved, previous, input.activeSlot)
                try {
                    await saveGarage(name, saved, account.revision)
                } catch (error) {
                    return send(409, { error: error.message })
                }
            } else if (file !== 'api/me')
                return await community.handle(file, name, input, profile, send)
            send(200, await profile(name))
        } catch (error) {
            if (error.retryAfter) {
                res.setHeader('Retry-After', String(error.retryAfter))
                return send(429, { error: error.message })
            }
            if (error instanceof require('./supabase-auth.cjs').LoginError)
                return send(401, { error: error.message })
            if (error instanceof require('./supabase-auth.cjs').AuthError)
                return send(400, { error: error.message })
            send(400, { error: 'Cannot process this request.' })
        }
    })
    server.on('close', cleanup.close)
    server.on('close', deletion.close)
    server.on('close', ops.close)
    if (retries) server.on('close', () => clearInterval(retries))
    return server.listen(port, '127.0.0.1')
}
module.exports = startServer
if (require.main === module)
    startServer().catch((error) => {
        console.error(error)
        process.exitCode = 1
    })
