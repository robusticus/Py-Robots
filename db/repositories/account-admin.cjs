// Bound PostgreSQL statements for account admin. Use the caller’s transaction.
const actions = {
    grant: 'premium_override=true',
    revoke: 'premium_override=false',
    automatic: 'premium_override=NULL',
    ban: 'banned=true',
    unban: 'banned=false',
    promote: 'model_admin=true',
    demote: 'model_admin=false',
}
module.exports = {
    validAction: (action) => typeof action === 'string' && Object.hasOwn(actions, action),
    lockActions(db) {
        return db.prepare('SELECT pg_advisory_xact_lock(79730701)').get()
    },
    isActiveAdmin(db, ...params) {
        return db
            .prepare('SELECT 1 FROM users WHERE name=? AND model_admin AND NOT banned')
            .get(...params)
    },
    page(db, query, after) {
        return db.prepare(`SELECT name,model_admin,banned,premium_override FROM users
            WHERE name > ?::citext AND strpos(lower(name::text),lower(?::text)) > 0
            ORDER BY name LIMIT 21`).all(after, query)
    },
    access(db, ...params) {
        return db
            .prepare('SELECT name,model_admin,banned,premium_override FROM users WHERE name=?')
            .get(...params)
    },
    updateAccess(db, action, ...params) {
        if (!Object.hasOwn(actions, action)) throw Error('Invalid account action')
        return db.prepare('UPDATE users SET ' + actions[action] + ' WHERE name=?').run(...params)
    },
    revokeSessions(db, ...params) {
        return db.prepare('DELETE FROM sessions WHERE name=?').run(...params)
    },
    revokeAgentKey(db, ...params) {
        return db.prepare('DELETE FROM agent_keys WHERE owner=?').run(...params)
    },
    logAction(db, ...params) {
        return db
            .prepare('INSERT INTO account_actions(actor,target,action) VALUES(?,?,?)')
            .run(...params)
    },
}
