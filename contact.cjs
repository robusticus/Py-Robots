// Validate support requests and route them to the admin email without disclosing it to the browser.
const repository = require('./db/repositories/contact.cjs')
const endpoint = require('./config.cjs').mailUrl

module.exports = function contact(db, deliver = require('./mail-transport.cjs')) {
    const recent = []
    return async function submit(input, name, address, send) {
        const value = (key) => (typeof input?.[key] === 'string' ? input[key].trim() : '')
        const email = value('email')
        const subject = value('subject')
        const message = value('message')
        if (email.length > 254 || !/^[a-z0-9._%+'-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i.test(email))
            return send(400, { error: 'Enter a valid reply email address.' })
        if (!subject || subject.length > 100 || /[\x00-\x1f\x7f]/.test(subject))
            return send(400, { error: 'Enter a subject of up to 100 characters.' })
        if (!message || message.length > 4000 || message.includes('\0'))
            return send(400, { error: 'Enter a message of up to 4,000 characters.' })

        const now = Date.now()
        while (recent.length && recent[0].time <= now - 600000) recent.shift()
        if (
            recent.length >= 100 ||
            recent.filter((item) => item.address === address || (name && item.name === name))
                .length >= 5
        )
            return send(429, { error: 'Too many messages. Please try again in 10 minutes.' })
        recent.push({ address, name, time: now })

        const recipient = await repository.supportEmail(db, 'robusticus')
        const failed = () =>
            send(503, { error: 'Could not send your message. Please try again later.' })
        if (!recipient?.email) return failed()
        try {
            const response = await deliver(endpoint, {
                method: 'POST',
                redirect: 'error',
                signal: AbortSignal.timeout(6000),
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    From: { Email: 'support@pyrobots.test', Name: 'Py-Robots Support' },
                    To: [{ Email: recipient.email }],
                    ReplyTo: [{ Email: email }],
                    Subject: '[Py-Robots support] ' + subject,
                    Text: [
                        name ? 'Signed in as ' + name : 'Guest message',
                        'Reply email (provided by sender): ' + email,
                        '',
                        message,
                    ].join('\n'),
                }),
            })
            if (!response.ok) return failed()
        } catch {
            return failed()
        }
        return send(200, { ok: true })
    }
}
