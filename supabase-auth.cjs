// Handle Supabase login and recovery on the server so privileged credentials stay out of the browser.
const repository = require('./db/repositories/auth.cjs')
const base = require('./config.cjs').authUrl + '/auth/v1/'
const invalidLink = 'This email link is invalid or has expired. Request a new one.'
class AuthError extends Error {}
class LoginError extends AuthError {
    constructor() {
        super('Incorrect username, email or password.')
    }
}

function localAuth(key, serviceKey) {
    if (!key) throw Error('Missing Supabase API key.')
    async function request(path, data, token, method = 'POST') {
        const admin = path.startsWith('admin/')
        // Opaque API keys belong in apikey. Only JWTs can be bearer credentials.
        const bearer = admin ? (serviceKey.startsWith('sb_') ? null : serviceKey) : token
        const response = await fetch(base + path, {
            method,
            redirect: 'error',
            signal: AbortSignal.timeout(10000),
            headers: {
                apikey: admin ? serviceKey : key,
                'Content-Type': 'application/json',
                ...(bearer ? { Authorization: 'Bearer ' + bearer } : {}),
            },
            body: data === undefined ? undefined : JSON.stringify(data),
        }).catch(() => {
            throw new AuthError('Supabase Auth is unavailable.')
        })
        const result = await response.json().catch(() => ({}))
        if (admin && method === 'DELETE' && response.status === 404 && result.error_code === 'user_not_found')
            return {}
        if (response.status === 429) throw new AuthError('Please wait a minute and try again.')
        if (!response.ok) {
            if (result.error_code === 'user_already_exists' || result.error_code === 'email_exists')
                throw new AuthError('Email unavailable. Try logging in or resetting your password.')
            if (result.error_code === 'same_password')
                throw new AuthError('Choose a different password.')
            if (path.startsWith('token')) throw new LoginError()
            if (token) throw new AuthError(invalidLink)
            throw new AuthError('Could not complete the request. Check the email and try again.')
        }
        return result
    }
    return {
        async deleteAccount(id) {
            if (!serviceKey || !/^[a-f0-9-]{36}$/i.test(id)) throw new AuthError('Invalid deletion request.')
            await request('admin/users/' + id, { should_soft_delete: false }, null, 'DELETE')
        },
        async updateAccount(id, changes) {
            if (!serviceKey) throw new AuthError('Account changes are unavailable.')
            const user = await request('admin/users/' + id, changes, null, 'PUT')
            if (user.id !== id || (changes.email && user.email.toLowerCase() !== changes.email))
                throw new AuthError('Account update could not be verified.')
        },
        async check() {
            const settings = await request('settings', undefined, null, 'GET')
            if (
                !settings.external?.email ||
                !settings.mailer_autoconfirm ||
                settings.disable_signup
            )
                throw Error('Enable email signup with automatic confirmation in Supabase.')
            if (serviceKey) await request('admin/users?page=1&per_page=1', undefined, null, 'GET')
        },
        async link(db, name, email, password) {
            if (!email || (await repository.emailTaken(db, email, name)))
                throw new AuthError('Email unavailable. Try logging in or resetting your password.')
            const session = await request('signup', { email, password })
            if (
                !session.access_token ||
                !session.user?.id ||
                session.user.email?.toLowerCase() !== email.toLowerCase()
            )
                throw new AuthError('Could not create your account. Please retry.')
            await request('logout?scope=local', undefined, session.access_token)
            await repository.link(db, session.user.id, name)
        },
        async login(row, password) {
            const session = await request('token?grant_type=password', {
                email: row.email,
                password,
            })
            if (session.user?.id !== row.auth_id || !session.user.email_confirmed_at)
                throw new LoginError()
            // Only the game's opaque session is retained.
            await request('logout?scope=local', undefined, session.access_token)
        },
        async recover(db, email) {
            if (
                typeof email !== 'string' ||
                email.length > 254 ||
                !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
            )
                throw new AuthError('Enter a valid email address.')
            const account = await repository.recoveryAccount(db, email)
            if (account?.email_confirmed_at) await request('recover', { email: account.email })
        },
        async finish(db, token, password) {
            if (typeof token !== 'string' || token.length > 4096 || !token)
                throw new AuthError(invalidLink)
            const user = await request('user', undefined, token, 'GET')
            const row = await repository.lockProfile(db, user.id)
            if (
                !row ||
                !user.email_confirmed_at ||
                row.email.toLowerCase() !== user.email?.toLowerCase()
            )
                throw new AuthError(invalidLink)
            if (typeof password !== 'string' || password.length < 10 || password.length > 128)
                throw new AuthError('Use a 10–128 character password.')
            // The token was authenticated above. Require its Supabase session to still exist.
            const claims = JSON.parse(Buffer.from(token.split('.')[1], 'base64url'))
            if (claims.email?.toLowerCase() !== row.email.toLowerCase())
                throw new AuthError(invalidLink)
            const active = await repository.activeSession(db, claims.session_id, user.id)
            if (!active) throw new AuthError(invalidLink)
            await request('user', { password }, token, 'PUT')
            // A password update can already have invalidated the session.
            await request('logout', undefined, token).catch(() => {})
            return row
        },
    }
}
module.exports = { localAuth, AuthError, LoginError }
