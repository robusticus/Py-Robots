// Translate the app's Mailpit envelope only for staging with Resend enabled.
const cfg = require('./config.cjs')
module.exports = function deliver(url, options) {
    if (cfg.resend) {
        const message = JSON.parse(options.body)
        const addresses = list => list?.map(item => item.Email)
        return fetch(cfg.mailUrl, {
            method: 'POST',
            redirect: 'error',
            signal: options.signal,
            headers: {
                'Content-Type': 'application/json',
                Authorization: 'Bearer ' + process.env.PYROBOTS_RESEND_API_KEY,
            },
            body: JSON.stringify({
                from: message.From.Name + ' <' + process.env.PYROBOTS_MAIL_FROM + '>',
                to: addresses(message.To),
                reply_to: addresses(message.ReplyTo),
                subject: '[Staging] ' + message.Subject,
                text: message.Text,
                html: message.HTML,
                attachments: message.Attachments?.map(file => ({
                    filename: file.Filename,
                    content: file.Content,
                    content_type: file.ContentType,
                    content_id: file.ContentID,
                })),
            }),
        })
    }
    if (!cfg.production) return fetch(url, options)
    const message = JSON.parse(options.body)
    message.From.Email = process.env.PYROBOTS_MAIL_FROM
    return fetch(cfg.mailUrl, {
        ...options,
        headers: { ...options.headers, Authorization: 'Bearer ' + process.env.PYROBOTS_MAIL_TOKEN },
        body: JSON.stringify(message),
    })
}
