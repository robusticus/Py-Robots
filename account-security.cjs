// Manage password alerts, recovery and delayed email changes so owners can dispute unauthorized updates.
const repository = require('./db/repositories/account-security.cjs')
const { randomBytes, createHash } = require('node:crypto')
const { AuthError } = require('./supabase-auth.cjs')
const digest = (value) => createHash('sha256').update(value).digest('hex')
const secret = () => randomBytes(32).toString('hex')
const hour = 3600000
const waitingPeriod = 48 * hour
const expired = 'This link has expired or was already used. Request a new one.'

module.exports = function accountSecurity(db, auth, port) {
    const link = (action, token) => require('./config.cjs').origin + '/#' + action + '=' + token
    async function mail(email, subject, message, label, url) {
        const response = await require('./mail-transport.cjs')(require('./config.cjs').mailUrl, {
            method: 'POST',
            redirect: 'error',
            signal: AbortSignal.timeout(6000),
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                From: { Email: 'security@pyrobots.test', Name: 'Py-Robots' },
                To: [{ Email: email }],
                Subject: subject,
                Text: message + '\n\n' + label + ' ' + url,
                HTML:
                    '<h2>Py-Robots</h2><p>' +
                    message +
                    '</p><p><a href="' +
                    url +
                    '">' +
                    label +
                    '</a></p>',
            }),
        }).catch(() => null)
        if (!response?.ok) throw new AuthError('Email delivery failed. Please try again.')
    }
    async function invalidate(owner) {
        await repository.revokeSessions(db, owner)
        await repository.cancelChange(db, owner)
        await repository.clearAlerts(db, owner)
    }
    async function queueAlert(row, recovery) {
        await invalidate(row.name)
        if (recovery) await repository.revokeAgentKey(db, row.name)
        await repository.queueAlert(db, row.name, row.email, Date.now() + hour)
        return { name: row.name }
    }
    // Only the digest persists. A failed delivery gets a new link on retry.
    async function deliver(owner) {
        return db.transaction(async () => {
            const row = await repository.lockAlert(db, owner)
            if (!row) return
            const token = secret()
            const remaining = Math.ceil((row.expires - Date.now()) / 60000)
            await mail(
                row.email,
                'Your Py-Robots password changed',
                'Your Py-Robots password was changed. If you made this change, no action is needed. ' +
                    (remaining > 0
                        ? 'Otherwise, set a new password and revoke all sessions and agent keys. This link expires in ' +
                          remaining +
                          ' minutes.'
                        : 'Use Forgot password to secure your account.'),
                'This was not me',
                remaining > 0
                    ? link('secure-account', token)
                    : require('./config.cjs').origin + '/#recover',
            )
            await repository.markDelivered(db, digest(token), owner)
        })
    }
    async function activate(row, proposed) {
        await repository.updateEmail(db, proposed, row.name)
        await invalidate(row.name)
        await auth.updateAccount(row.auth_id, { email: proposed, email_confirm: true })
    }
    async function processDue() {
        const due = await repository.dueChanges(db, Date.now())
        for (const { owner } of due) {
            try {
                await db.transaction(async () => {
                    const row = await repository.lockPlayer(db, owner)
                    const pending = await repository.lockChange(db, owner, Date.now())
                    if (!pending) return
                    if (
                        !row?.auth_id ||
                        row.email !== pending.previous ||
                        (await repository.emailInUse(db, pending.proposed))
                    ) {
                        await repository.cancelChange(db, owner)
                        return
                    }
                    await activate(row, pending.proposed)
                })
            } catch {
                console.warn('Delayed email update failed. Will retry.')
            }
        }
    }
    async function retry() {
        await processDue()
        await repository.expireChanges(db, Date.now())
        await repository.expireAlerts(db, Date.now())
        const rows = await repository.pendingAlerts(db)
        for (const row of rows) await deliver(row.owner)
    }
    async function change(file, input, session) {
        const result = await db.transaction(async () => {
            if (file === 'api/reset')
                return queueAlert(await auth.finish(db, input.accessToken, input.password), true)
            const cancel = file === 'api/cancel-email'
            const confirm = file === 'api/confirm-email' || cancel
            const secure = file === 'api/secure-account'
            let row, hash
            if (confirm || secure) {
                if (typeof input.token !== 'string' || !/^[a-f0-9]{64}$/.test(input.token))
                    throw new AuthError(expired)
                hash = digest(input.token)
                // Lock the account first, then check the still-current token under that lock.
                row = await repository.lockTokenOwner(db, confirm, hash)
                if (!row) throw new AuthError(expired)
            } else {
                row = await repository.sessionOwner(db, session, Date.now())
                if (!row?.auth_id || !(await repository.validSession(db, session, Date.now())))
                    throw new AuthError('Log in again to continue.')
                if (
                    typeof input.currentPassword !== 'string' ||
                    !input.currentPassword ||
                    input.currentPassword.length > 128
                )
                    throw new AuthError('Enter your current password.')
                await auth.login(row, input.currentPassword)
            }
            const owner = row.name
            if (file === 'api/withdraw-email') {
                await repository.cancelDelayed(db, owner)
                return { cancelled: true }
            }
            if (file === 'api/change-email') {
                const delayed = input.lostAccess === true
                if (await repository.scheduledChange(db, owner))
                    throw new AuthError('Cancel your scheduled change before requesting another.')
                const email =
                    typeof input.email === 'string' ? input.email.trim().toLowerCase() : ''
                if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
                    throw new AuthError('Enter a valid email address.')
                if (email === row.email.toLowerCase())
                    throw new AuthError('Enter a different email address.')
                if (await repository.emailInUse(db, email))
                    throw new AuthError('Email unavailable.')
                if (!await require('./db/repositories/resource-usage.cjs').claim(
                    db, owner, 'email_changes', require('./limits.cjs').emailChangesPerDay))
                    throw new AuthError('Daily email change limit reached.')
                const oldKey = secret(),
                    newKey = secret()
                await repository.cancelChange(db, owner)
                await repository.requestChange(
                    db,
                    owner,
                    row.email,
                    email,
                    delayed ? null : digest(oldKey),
                    digest(newKey),
                    Date.now() + hour,
                    delayed,
                )
                const safe = email
                    .replaceAll('&', '&amp;')
                    .replaceAll('<', '&lt;')
                    .replaceAll('>', '&gt;')
                if (!delayed)
                    await mail(
                        row.email,
                        'Approve your Py-Robots email change',
                        'You requested a change to ' +
                            safe +
                            '. Only approve if you requested this. Otherwise reset your password immediately. Both inboxes must confirm within one hour.',
                        'Approve email change',
                        link('confirm-email', oldKey),
                    )
                await mail(
                    email,
                    'Confirm your new Py-Robots email',
                    'Confirm this address for your Py-Robots account within one hour. ' +
                        (delayed
                            ? 'Confirmation starts a 48-hour wait. Your current inbox will receive a cancellation link. '
                            : '') +
                        'If you did not request this, ignore this message.',
                    'Confirm new email',
                    link(delayed ? 'verify-fallback' : 'confirm-email', newKey),
                )
                return { pending: true }
            }
            if (confirm) {
                const pending = await repository.lockRequest(
                    db,
                    owner,
                    row.email,
                    Date.now(),
                    hash,
                    hash,
                )
                if (!pending) throw new AuthError(expired)
                if (cancel) {
                    if (!pending.delayed || !pending.activate_at || hash !== pending.old_digest)
                        throw new AuthError(expired)
                    await repository.cancelChange(db, owner)
                    return { cancelled: true }
                }
                if (pending.delayed) {
                    if (pending.activate_at || hash !== pending.new_digest)
                        throw new AuthError(expired)
                    const token = secret()
                    const activateAt = Date.now() + waitingPeriod
                    const safe = pending.proposed
                        .replaceAll('&', '&amp;')
                        .replaceAll('<', '&lt;')
                        .replaceAll('>', '&gt;')
                    await mail(
                        row.email,
                        'Py-Robots email change scheduled',
                        'Your account email will change to ' +
                            safe +
                            ' after ' +
                            new Date(activateAt).toUTCString() +
                            '. If you did not request this, cancel within 48 hours and reset your password immediately.',
                        'Cancel this change',
                        link('cancel-email', token),
                    )
                    await repository.scheduleChange(db, digest(token), activateAt, owner)
                    return { pending: true, activateAt }
                }
                if (pending.old_digest && pending.new_digest) {
                    await repository.confirmAddress(db, hash === pending.old_digest, owner)
                    return { pending: true }
                }
                if (await repository.emailInUse(db, pending.proposed))
                    throw new AuthError('Email unavailable.')
                await activate(row, pending.proposed)
                return { pending: false }
            }
            if (secure && !(await repository.validAlert(db, owner, row.email, hash, Date.now())))
                throw new AuthError(expired)
            const password = input.password
            if (typeof password !== 'string' || password.length < 10 || password.length > 128)
                throw new AuthError('Use a 10–128 character password.')
            if (password === input.currentPassword)
                throw new AuthError('Choose a different password.')
            const response = await queueAlert(row, secure)
            await auth.updateAccount(row.auth_id, { password })
            return response
        })
        if (result.name)
            await deliver(result.name).catch(() => {
                result.mailPending = true
            })
        return result
    }
    return { change, retry }
}
