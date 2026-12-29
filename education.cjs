// Verify control of a school mailbox before allowing the local education checkout.
const repository = require('./db/repositories/education.cjs')
const { randomBytes, createHash } = require('node:crypto')
const digest = (code) => createHash('sha256').update(code).digest('hex')

async function mail(email, code, owner, license = false) {
    const response = await require('./mail-transport.cjs')(require('./config.cjs').mailUrl, {
        method: 'POST',
        redirect: 'error',
        signal: AbortSignal.timeout(6000),
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            From: { Name: 'Py-Robots Education', Email: 'education@pyrobots.test' },
            To: [{ Email: email }],
            Subject: license ? 'Your Py-Robots student key' : 'Verify your Py-Robots school email',
            Text: (license
                ? [
                      'Education is active for ' + owner + '. Your student key is ' + code,
                      'Share this key privately with up to 100 students. They can enter it during registration or under Profile → Education → Redeem a key.',
                      'Organizer and student access expires on ' +
                          new Date(license).toUTCString() +
                          '. Renew under Profile → Education for $20 per year.',
                      ...(require('./config.cjs').production ? [] : ['Test checkout. No money was charged.']),
                  ]
                : [
                      'Your Py-Robots Education verification code is ' + code,
                      'Sign in as ' +
                          owner +
                          ' and enter it under Profile → Education within 15 minutes.',
                      'Do not share this code. It is not a student key.',
                      'If you did not apply, you can ignore this email.',
                  ]
            ).join('\n\n'),
        }),
    })
    if (!response.ok) throw Error('School email failed')
}

module.exports = function education(db, deliver = mail) {
    const recent = []
    return async function apply(action, name, input, account) {
        const { school, studentOf } = account
        if (action === 'api/demo-school-payment') {
            if (
                !school?.verified ||
                input.cents !== 2000 ||
                (input.renewFrom ?? null) !== account.educationUntil
            )
                return 'Check the current license and confirm the $20 annual payment.'
            const key = school.license || randomBytes(16).toString('hex').toUpperCase()
            const expires = Date.now() + 365 * 86400000
            const paid = await repository.simulatePayment(
                db,
                key,
                expires,
                name,
                account.educationUntil,
            )
            if (!paid.changes) return 'Refresh your school registration.'
            // A delivery outage must not revoke seats or cause a second checkout.
            try {
                await deliver(school.email, key, name, expires)
            } catch {
                return { deliveryFailed: true }
            }
            return
        }
        if (studentOf || school?.verified || school?.paid)
            return 'This account already has a school affiliation.'
        const now = Date.now()
        if (action === 'api/verify-school') {
            const code = String(input.code || '')
                .trim()
                .toUpperCase()
            if (!/^[0-9A-F]{12}$/.test(code)) return 'Enter the 12-character code from your email.'
            try {
                const result = await repository.verify(db, digest(code), digest(code), name, now)
                if (result?.verified) return
                return 'Invalid or expired code. Check the latest email or request a new code.'
            } catch (error) {
                if (error.code === '23505')
                    return 'This school email is already verified on another account.'
                throw error
            }
        }
        const source = action === 'api/resend-school' ? school : input
        const email = String(source?.email || '')
            .trim()
            .toLowerCase()
        const institution = String(source?.institution || '').trim()
        if (
            !institution ||
            institution.length > 80 ||
            email.length > 254 ||
            !/^[-a-z0-9._+]+@(?:[a-z0-9][-a-z0-9]*\.)+edu$/.test(email)
        )
            return 'Enter a school name and a .edu email address.'
        while (recent.length && recent[0].time <= now - 600000) recent.shift()
        if (
            recent.length >= 100 ||
            recent.filter((r) => r.name === name || r.email === email).length >= 5
        )
            return 'Too many requests. Try again in 10 minutes.'
        if (await repository.verifiedAddress(db, email))
            return 'This school email is already registered.'
        recent.push({ name, email, time: now })
        const code = randomBytes(6).toString('hex').toUpperCase()
        // Roll back on delivery failure so a previous working code is still usable.
        return db
            .transaction(async () => {
                const saved = await repository.apply(
                    db,
                    name,
                    email,
                    institution,
                    digest(code),
                    now + 900000,
                )
                if (!saved.changes) return 'Refresh your school registration.'
                await deliver(email, code, name)
            })
            .catch(() => 'Could not send a code. Please check the address and try again.')
    }
}

module.exports.mail = mail
