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
        return db.prepare(`SELECT name,model_admin,banned,premium_override,deletion_ref FROM users
            WHERE name > ?::citext AND strpos(lower(name::text),lower(?::text)) > 0
            ORDER BY name LIMIT 21`).all(after, query)
    },
    access(db, ...params) {
        return db
            .prepare('SELECT name,model_admin,banned,premium_override,deletion_ref FROM users WHERE name=?')
            .get(...params)
    },
    erase(db, actor, player, ref) {
        return db.prepare('SELECT public.erase_player(?,?,?::uuid) AS status').get(actor, player, ref)
    },
    pending(db, batch) {
        return db.prepare(`SELECT id,kind,resource FROM deletion_cleanup
            WHERE (?::uuid IS NULL OR batch=?::uuid) AND retry_at<=now()
            ORDER BY kind,retry_at,id LIMIT 100`).all(batch, batch)
    },
    outstanding(db, batch) {
        return db.prepare('SELECT 1 FROM deletion_cleanup WHERE (?::uuid IS NULL OR batch=?::uuid) LIMIT 1')
            .get(batch, batch)
    },
    defer(db, id) {
        return db.prepare("UPDATE deletion_cleanup SET retry_at=now()+interval '1 minute' WHERE id=?::uuid").run(id)
    },
    completed(db, id) {
        return db.prepare('DELETE FROM deletion_cleanup WHERE id=?::uuid').run(id)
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
