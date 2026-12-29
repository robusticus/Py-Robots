// Keep pending designs private and expose approved model versions to other players.
const repository = require('./db/repositories/models.cjs')
const { guide, validateModel } = require('./model-schema.cjs')
const { notify } = require('./model-mail.cjs')
const day = 86400000

function visual(row) {
    return row ? { id: row.id, version: row.version, design: JSON.parse(row.design) } : null
}
module.exports = function modelStore(db, port = 8794, deliver = notify) {
    const link = (id) => require('./config.cjs').origin + '/#model/' + id
    function decorate(records, garage) {
        if (!garage?.length) return
        for (const row of records) {
            const bot = garage[row.slot]
            if (!bot) continue
            if (!bot.review) {
                const { design, ...info } = row
                bot.review = info
                if (row.status === 'pending') bot.customModel = visual(row)
            }
            if (row.status === 'approved' && !bot.approvedModel) {
                bot.approvedModel = visual(row)
                bot.customModel ??= bot.approvedModel
            }
        }
    }
    async function approved(owner, slot) {
        return visual(await repository.approved(db, owner, slot))
    }
    async function replay(data, owner) {
        if (!data?.customModels) return data
        for (const [i, model] of data.customModels.entries()) {
            if (!model) continue
            const row = await repository.canView(db, model.id, owner || null)
            if (!row) data.customModels[i] = null
        }
        return data
    }
    async function mail(id) {
        const row = await repository.pending(db, id)
        if (!row) throw Error('Pending model unavailable.')
        const admins = await repository.reviewers(db)
        await deliver(
            { ...row, design: JSON.parse(row.design) },
            admins.map((x) => x.email),
            link(id),
        )
        await repository.markMailed(db, id)
    }
    async function tool(account, action, a) {
        if (action === 'get_model_api') return guide
        if (action === 'validate_model') return validateModel(a.design)
        const owner = account.name,
            slot = a.robot,
            bot = account.garage?.[slot]
        if (slot < 6 || !bot) throw Error('Choose your own saved robot.')
        if (action === 'get_model') {
            const row = await repository.bySlot(
                db,
                Boolean(a.id),
                owner,
                slot,
                ...(a.id ? [a.id] : []),
            )
            if (!row) throw Error('Model unavailable.')
            return {
                ...row,
                design: JSON.parse(row.design),
                preview: link(row.id),
                revision: account.revision,
            }
        }
        if (!account.premium && !account.model_admin)
            throw Error('Custom model creation requires premium.')
        const draft = action === 'preview_model'
        validateModel(a.design)
        const now = Date.now()
        const result = await db.transaction(async () => {
            const user = await repository.lockRevision(db, owner)
            if (user.revision !== a.revision)
                throw Error('Garage changed. Read current revision first.')
            const prior = await repository.latest(db, owner, slot)
            if (!draft) {
                if (prior?.status === 'pending') throw Error('Awaiting administrator review.')
                if (Boolean(prior) !== (action === 'update_model'))
                    throw Error(prior ? 'Use update_model.' : 'Use upload_model first.')
                const usage = await repository.submissions(db, owner, now - (now % day))
                if (usage.n >= require('./limits.cjs').modelsPerDay) throw Error('Five submissions per UTC day.')
                await repository.bumpRevision(db, owner)
            }
            await repository.removeDraft(db, owner, slot)
            const row = await repository.save(
                db,
                owner,
                slot,
                bot.name,
                (prior?.version || 0) + 1,
                JSON.stringify(a.design),
                draft ? 'draft' : 'pending',
                now,
            )
            return { ...row, preview: link(row.id), revision: user.revision + (draft ? 0 : 1) }
        })
        if (!draft) {
            try {
                await mail(result.id)
                result.mailed = true
            } catch {
                result.notice =
                    'Saved to review queue. Email delivery failed. An administrator can retry.'
            }
        }
        return result
    }
    async function api(name, route, input) {
        const admin = (await repository.admin(db, name))?.model_admin
        const { id, action } = input
        if (route === 'api/model-list') {
            const offset =
                Number.isSafeInteger(input.offset) && input.offset >= 0 ? input.offset : 0
            const queue = admin && input.queue

            const rows = await repository.list(db, queue, ...(queue ? [] : [name]), offset)
            return { items: rows.slice(0, 20), more: rows.length > 20 }
        }
        if (!Number.isSafeInteger(id)) throw Error('Invalid model.')
        const row = await repository.byId(db, id)
        if (
            !row ||
            row.status === 'deleted' ||
            (row.owner !== name && (!admin || row.status === 'draft'))
        )
            throw Error('Model unavailable.')
        if (route === 'api/model-view') {
            const reports = admin ? await repository.reports(db, id) : []
            return { ...row, design: JSON.parse(row.design), reports }
        }
        if (!admin || route !== 'api/model-review') throw Error('Administrator access required.')
        if (action === 'retry') {
            await mail(id)
            return { ok: true }
        }
        const reason = typeof input.reason === 'string' ? input.reason.trim() : ''
        if (
            !['approve', 'reject', 'warn', 'suspend', 'dismiss'].includes(action) ||
            reason.length > 500 ||
            (!reason && ['reject', 'warn', 'suspend'].includes(action))
        )
            throw Error('Give a reason of up to 500 characters.')
        if (action === 'dismiss') {
            await repository.clearReports(db, id)
            return { ok: true }
        }
        const status =
            action === 'approve' ? 'approved' : action === 'suspend' ? 'suspended' : 'rejected'
        await db.transaction(async () => {
            const result = await repository.review(
                db,
                status,
                name,
                Date.now(),
                reason,
                action === 'warn',
                id,
                status === 'suspended' ? 'approved' : 'pending',
            )
            if (!result.changes) throw Error('This version has already been reviewed.')
            await repository.bumpRevision(db, row.owner)
        })
        return { ok: true, status }
    }
    async function report(name, { id, reason }) {
        if (
            !Number.isSafeInteger(id) ||
            typeof reason !== 'string' ||
            !reason.trim() ||
            reason.length > 500
        )
            throw Error('Enter a report of up to 500 characters.')
        const row = await repository.approvedOwner(db, id)
        if (!row || row.owner === name) throw Error('Select another player’s approved model.')
        await repository.report(db, id, name, reason.trim(), Date.now())
        return { ok: true }
    }
    return { tool, api, decorate, approved, replay, report }
}
