// Translate the app's Mailpit envelope for Resend in production and configured staging.
const cfg = require('./config.cjs')
module.exports = function deliver(url, options) {
    require('node:diagnostics_channel').channel('pyrobots.mail').publish()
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
                subject: cfg.staging ? '[Staging] ' + message.Subject : message.Subject,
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
    return fetch(url, options)
}
