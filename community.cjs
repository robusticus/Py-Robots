// Manage published robots, leaderboard results and tournament registration, brackets and replays.
const repository = require('./db/repositories/community.cjs')
const { randomBytes } = require('node:crypto')
const maintenance = require('./replay-maintenance.cjs')
const { gzipSync, gunzipSync } = require('node:zlib')
const { tournament } = require('./runner.cjs')

module.exports = async function community(db, runTournament = tournament, schoolDelivery) {
    const education = require('./education.cjs')(db, schoolDelivery)
    const designs = require('./model-store.cjs')(db)
    function publicBot(bot) {
        const { review, approvedModel, customModel, ...base } = bot
        return { ...base, customModel: approvedModel || null }
    }
    await maintenance.migrate(db)
    async function publishedSlots(name) {
        return (await repository.publishedSlots(db, name)).map((r) => r.slot)
    }
    async function syncPublished(name, garage) {
        const updates = []
        const removed = []
        for (const slot of await publishedSlots(name)) {
            const bot = garage[slot]
            if (!bot) removed.push(slot)
            else updates.push([slot, JSON.stringify(bot), bot.name, bot.type])
        }
        if (removed.length) await repository.unpublishSlots(db, name, ...removed)
        if (updates.length) await repository.updatePublished(db, ...updates.flat(), name)
    }
    async function resolvePublic(id) {
        if (!Number.isSafeInteger(id)) return null
        const row = await repository.byId(db, id)
        return row
            ? {
                  ...JSON.parse(row.snapshot),
                  member: row.owner,
                  ownerSlot: row.slot,
                  customModel: await designs.approved(row.owner, row.slot),
              }
            : null
    }
    async function publishedPage(input, send) {
        const q = String(input.query || '')
            .trim()
            .slice(0, 100)
            .toLowerCase()
        const before =
            Number.isSafeInteger(input.before) && input.before > 0 ? input.before : 9007199254740991
        const models = ['circler', 'sniper', 'brawler', 'striker', 'sentinel', 'artillery']
        const types = models.flatMap((model, i) => (q && model.includes(q) ? [i] : []))
        const rows = await repository.publishedPage(db, before, q, types)
        return send(200, { items: rows.slice(0, 24), next: rows.length > 24 ? rows[23].id : null })
    }
    async function leaderboard(input) {
        const query = String(input.query || '')
            .trim()
            .slice(0, 100)
            .toLowerCase()
        const offset = Number.isSafeInteger(input.offset) && input.offset >= 0 ? input.offset : 0
        const rows = await repository.leaderboard(db, query, offset)
        return { items: rows.slice(0, 50), next: rows.length > 50 ? offset + 50 : null }
    }
    let running = null
    const closed = async (c) =>
        running === c.id || (await completed(c.id)) || (c.runAt !== null && c.runAt <= Date.now())
    async function completed(id) {
        return !!(await repository.hasResults(db, id))
    }
    async function robotIsRunning(owner, slot) {
        return running !== null && Boolean(await repository.enteredRobot(db, running, owner, slot))
    }
    async function start(id) {
        running = id

        try {
            await repository.clearError(db, id)
            await repository.markRunning(db, id)
            const robots = (await repository.entrants(db, id)).map((r) => ({
                ...JSON.parse(r.snapshot),
                member: r.member,
            }))
            for (const robot of robots) {
                if (
                    robot.customModel &&
                    !(await repository.approvedModel(db, robot.customModel.id))
                )
                    robot.customModel = null
            }
            if (robots.length < 2) throw Error('Cancelled · fewer than two robots entered')
            const seriesRounds = (await repository.rounds(db, id)).series_rounds
            let game = 0
            await runTournament(
                robots,
                async (data) => {
                    const {
                        names,
                        match: {
                            stage,
                            winner,
                            reason,
                            frames,
                            seriesRound,
                            seriesTotal,
                            seriesWinner,
                            seriesScore,
                        },
                    } = data
                    const summary = JSON.stringify({
                        names,
                        stage,
                        winner,
                        reason,
                        seriesRound,
                        seriesTotal,
                        seriesWinner,
                        seriesScore,
                        gameVersion: data.gameVersion,
                    })
                    const key = frames
                        ? await maintenance.store.put(
                              randomBytes(16).toString('hex'),
                              gzipSync(JSON.stringify(data)),
                          )
                        : null
                    try {
                        await repository.saveRound(db, id, ++game, summary, key)
                    } catch (error) {
                        if (key) await maintenance.store.delete(key)
                        throw error
                    }
                },
                seriesRounds,
            )
        } catch (err) {
            await maintenance.discard(await repository.clearRounds(db, id))
            await repository.recordError(db, id, err.message)
        } finally {
            try {
                await repository.markFinished(db, id)
            } finally {
                running = null
            }
        }
    }
    async function claimSeat(name, owner) {
        const school = await repository.lockSchool(db, owner)
        if (!(school?.expires_at > Date.now())) return false
        return (await repository.addSeat(db, name, owner, owner)).changes
    }
    async function visible(name, ids = null) {
        if (ids && ids.length === 0) return []
        return (
            await repository.visibleTournaments(db, name, ids)
        ).map((c) => ({
            ...c,
            rounds: c.series_rounds,
            running: running === c.id,
            closed:
                running === c.id ||
                !!c.games?.length ||
                (c.runAt !== null && c.runAt <= Date.now()),
            games: c.games || [],
            invited: c.invited || [],
            entries: c.entries || [],
        }))
    }
    async function cupPage(name, input) {
        const status = ['open', 'closed', 'all'].includes(input.status) ? input.status : 'open'
        const scope = ['public', 'private', 'mine', 'invited', 'all'].includes(input.scope)
            ? input.scope
            : 'all'
        const query = String(input.query || '')
            .trim()
            .slice(0, 100)
            .toLowerCase()
        const before =
            Number.isSafeInteger(input.before) && input.before > 0 ? input.before : 9007199254740991
        const now = Date.now()
        const rows = await repository.tournamentPage(
            db,
            before,
            name,
            name,
            query,
            query,
            scope,
            scope,
            scope,
            scope,
            name,
            scope,
            name,
            status,
            status,
            now,
            status,
            now,
            name,
            name,
        )
        const items = rows.slice(0, 24).map(({ latest, ...c }) => ({
            ...c,
            rounds: c.series_rounds,
            running: running === c.id,
            closed: running === c.id || c.gameCount > 0 || (c.runAt !== null && c.runAt <= now),
            games: latest ? [JSON.parse(latest)] : [],
            entries: [],
            invited: [],
        }))
        return { items, next: rows.length > 24 ? items.at(-1).id : null }
    }
    async function handle(file, name, input, profile, send) {
        // Lock one bracket through validation and commit. Simulations run outside transactions.
        if (
            [
                'api/create-cup',
                'api/edit-cup',
                'api/delete-cup',
                'api/invite',
                'api/enter',
            ].includes(file)
        ) {
            const response = await db.transaction(async () => {
                if (file !== 'api/create-cup') await repository.lockTournament(db, input.id)
                return dispatch(file, name, input, profile, (...args) => args)
            })
            return send(...response)
        }
        return dispatch(file, name, input, profile, send)
    }
    async function dispatch(file, name, input, profile, send) {
        const fail = (message, status = 400) => send(status, { error: message })
        if (file === 'api/cups-page') return send(200, await cupPage(name, input))
        if (file === 'api/cups') return send(200, await visible(name))
        if (file === 'api/cup-detail') {
            const cup = (await visible(name, [input.id]))[0]
            return cup ? send(200, cup) : fail('Tournament unavailable.', 403)
        }
        if (file === 'api/replay') {
            const data = await repository.tournamentReplay(db, input.game, input.id, name, name)
            if (!data) return fail('Tournament unavailable.', 403)
            if (!data.object_key) return fail('Replay unavailable.')
            return send(
                200,
                await designs.replay(
                    JSON.parse(gunzipSync(await maintenance.store.get(data.object_key))),
                ),
            )
        }
        const account = ['api/start', 'api/delete-cup'].includes(file) ? {} : await profile(name)
        const { school } = account
        if (
            [
                'api/school',
                'api/resend-school',
                'api/verify-school',
                'api/demo-school-payment',
            ].includes(file)
        ) {
            const error = await education(file, name, input, account)
            if (error?.deliveryFailed)
                return send(200, { ...(await profile(name)), deliveryFailed: true })
            if (error) return fail(error)
        } else if (file === 'api/redeem') {
            const target = await repository.schoolByKey(
                db,
                String(input.key || '')
                    .trim()
                    .toUpperCase(),
                Date.now(),
            )
            if (!target) return fail('Invalid or expired school key.')
            if (school || account.studentOf) return fail('You already have a school affiliation.')
            if (!(await db.transaction(() => claimSeat(name, target.owner))))
                return fail('All 100 student licenses are in use.')
        } else if (file === 'api/published-page') {
            return await publishedPage(input, send)
        } else if (file === 'api/publish-robot') {
            const slot = input.slot
            if (!Number.isInteger(slot) || slot < 6 || !account.garage?.[slot])
                return fail('Choose a saved custom robot.')
            if (
                input.publish !== false &&
                account.garage[slot].review &&
                !account.garage[slot].approvedModel
            )
                return fail('Model approval is required before publishing.')
            const bot = publicBot(account.garage[slot])
            if (input.publish === false) await repository.unpublish(db, name, slot)
            else await repository.publish(db, name, slot, JSON.stringify(bot), bot.name, bot.type)
            return send(200, { ok: true, publishedSlots: await publishedSlots(name) })
        } else if (['api/create-cup', 'api/edit-cup', 'api/invite'].includes(file)) {
            if (!account.premium) return fail('Premium is required to host tournaments.', 403)
            const { title, visibility, cap, runAt } = input
            const rounds = input.rounds ?? 3
            let id = input.id
            const current =
                file === 'api/create-cup' ? null : await repository.hostedCup(db, id, name)
            if (file !== 'api/create-cup') {
                if (!current) return fail('Only the host can manage this tournament.', 403)
                if (await closed(current)) return fail('Registration closed.')
            }
            if (file !== 'api/invite') {
                if (!Number.isSafeInteger(runAt) || runAt <= Date.now() || runAt > 8640000000000000)
                    return fail('Choose a future registration closing time.')
                if (![1, 3, 5, 7, 9].includes(rounds))
                    return fail('Choose 1, 3, 5, 7 or 9 games per match.')
                if (
                    current &&
                    current.visibility !== visibility &&
                    (await repository.hasEntries(db, id))
                )
                    return fail('Visibility is locked once robots enter.')
                if (current && (await repository.overCap(db, id, cap)))
                    return fail('An existing entry exceeds that limit.')
                if (
                    typeof title !== 'string' ||
                    !title.trim() ||
                    title.length > 60 ||
                    !['public', 'private'].includes(visibility) ||
                    !Number.isInteger(cap) ||
                    cap < 1 ||
                    cap > 4
                )
                    return fail('Choose a tournament name, visibility and limit from 1 to 4.')
            } else if (!(await repository.ownsPrivateCup(db, id, name)))
                return fail('Only the host can invite players.', 403)
            const members = []
            if (file === 'api/invite' || visibility === 'private') {
                for (const entry of String(input.players || '')
                    .split(/[\s,]+/)
                    .filter(Boolean)) {
                    const player = await repository.player(db, entry)
                    if (!player) return fail('Unknown registered player: ' + entry.slice(0, 24))
                    members.push(player.name)
                }
            }
            if (file === 'api/create-cup')
                id = (
                    await repository.createCup(
                        db,
                        title.trim(),
                        name,
                        visibility,
                        cap,
                        runAt,
                        rounds,
                    )
                ).lastInsertRowid
            if (current && file === 'api/edit-cup') {
                await repository.updateCup(db, title.trim(), visibility, cap, runAt, rounds, id)
                if (visibility === 'public') await repository.clearInvites(db, id)
            }
            for (const member of members) await repository.invite(db, id, member)
            return send(200, input.compact ? { ok: true } : await visible(name))
        } else if (file === 'api/delete-cup') {
            const cup = await repository.hostedCup(db, input.id, name)
            if (!cup) return fail('Only the host can delete this tournament.', 403)
            if (await closed(cup))
                return fail('Registration has closed. This tournament cannot be deleted.')
            await repository.clearEntries(db, cup.id)
            await repository.clearInvites(db, cup.id)
            await repository.clearError(db, cup.id)
            await repository.deleteCup(db, cup.id)

            return send(200, { ok: true })
        } else if (['api/enter', 'api/start'].includes(file)) {
            const cup = (await visible(name, [input.id]))[0]
            if (!cup) return fail('Tournament unavailable.', 403)
            if (file === 'api/start') {
                if (!cup.mine) return fail('Only the host can run this tournament.', 403)
                if (!cup.closed) return fail('Registration must close before running.')
                if (cup.running || (await completed(cup.id)))
                    return fail('Tournament already started or completed.')
                if (running !== null)
                    return fail('Another tournament is running. Try again shortly.')
                if (cup.entries.length < 2) return fail('At least two robots must be entered.')
                start(cup.id).catch((error) =>
                    console.error('Tournament cleanup failed', error.message),
                )
                return send(200, { ok: true })
            }
            if (cup.closed) return fail('Registration closed.')
            const slots = input.slots
            if (
                !Array.isArray(slots) ||
                slots.length > cup.cap ||
                new Set(slots).size !== slots.length ||
                slots.some((i) => !Number.isInteger(i) || i < 6 || !account.garage?.[i])
            )
                return fail('Choose your own saved robots within the tournament limit.')
            if (slots.some((i) => account.garage[i].source.length > 12000))
                return fail('Limit each robot to 12,000 characters.')
            if (slots.some((i) => account.garage[i].review && !account.garage[i].approvedModel))
                return fail('Model approval is required before tournament entry.')
            await repository.withdraw(db, cup.id, name)
            for (const i of slots) {
                const bot = publicBot(account.garage[i])
                await repository.enter(db, cup.id, name, i, bot.name, JSON.stringify(bot))
            }

            return send(200, input.compact ? { ok: true } : await visible(name))
        } else return fail('Unknown request', 404)
        return send(200, await profile(name))
    }
    return {
        handle,
        claimSeat,
        resolvePublic,
        publishedPage,
        robotIsRunning,
        leaderboard,
        publishedSlots,
        syncPublished,
    }
}
