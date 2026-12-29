// Bound PostgreSQL statements for account security. Use the caller’s transaction.
module.exports = {
    lockTokenOwner(db, confirm, hash) {
        return confirm
            ? db
                  .prepare(
                      'SELECT u.name,u.email,u.auth_id FROM users u JOIN account_email_changes c ON u.name=c.owner WHERE c.old_digest=? OR c.new_digest=? FOR UPDATE OF u',
                  )
                  .get(hash, hash)
            : db
                  .prepare(
                      'SELECT u.name,u.email,u.auth_id FROM users u JOIN password_alerts a ON u.name=a.owner WHERE a.digest=? FOR UPDATE OF u',
                  )
                  .get(hash)
    },
    confirmAddress(db, old, owner) {
        return db
            .prepare(
                old
                    ? 'UPDATE account_email_changes SET old_digest=NULL WHERE owner=?'
                    : 'UPDATE account_email_changes SET new_digest=NULL WHERE owner=?',
            )
            .run(owner)
    },
    revokeSessions(db, ...params) {
        return db.prepare('DELETE FROM sessions WHERE name=?').run(...params)
    },
    cancelChange(db, ...params) {
        return db.prepare('DELETE FROM account_email_changes WHERE owner=?').run(...params)
    },
    clearAlerts(db, ...params) {
        return db.prepare('DELETE FROM password_alerts WHERE owner=?').run(...params)
    },
    revokeAgentKey(db, ...params) {
        return db.prepare('DELETE FROM agent_keys WHERE owner=?').run(...params)
    },
    queueAlert(db, ...params) {
        return db
            .prepare('INSERT INTO password_alerts(owner,email,expires) VALUES(?,?,?)')
            .run(...params)
    },
    lockAlert(db, ...params) {
        return db
            .prepare('SELECT * FROM password_alerts WHERE owner=? AND NOT delivered FOR UPDATE')
            .get(...params)
    },
    markDelivered(db, ...params) {
        return db
            .prepare('UPDATE password_alerts SET delivered=true,digest=? WHERE owner=?')
            .run(...params)
    },
    updateEmail(db, ...params) {
        return db.prepare('UPDATE users SET email=? WHERE name=?').run(...params)
    },
    dueChanges(db, ...params) {
        return db
            .prepare(
                'SELECT owner FROM account_email_changes WHERE activate_at<=? ORDER BY activate_at LIMIT 50',
            )
            .all(...params)
    },
    lockPlayer(db, ...params) {
        return db
            .prepare('SELECT name,email,auth_id FROM users WHERE name=? FOR UPDATE')
            .get(...params)
    },
    lockChange(db, ...params) {
        return db
            .prepare(
                'SELECT * FROM account_email_changes WHERE owner=? AND delayed AND activate_at<=? FOR UPDATE',
            )
            .get(...params)
    },
    emailInUse(db, ...params) {
        return db.prepare('SELECT 1 FROM users WHERE lower(email)=?').get(...params)
    },
    expireChanges(db, ...params) {
        return db
            .prepare('DELETE FROM account_email_changes WHERE activate_at IS NULL AND expires<=?')
            .run(...params)
    },
    expireAlerts(db, ...params) {
        return db
            .prepare('DELETE FROM password_alerts WHERE delivered AND expires<=?')
            .run(...params)
    },
    pendingAlerts(db) {
        return db.prepare('SELECT owner FROM password_alerts WHERE NOT delivered LIMIT 20').all()
    },
    sessionOwner(db, ...params) {
        return db
            .prepare(
                'SELECT u.name,u.email,u.auth_id FROM users u JOIN sessions s ON u.name=s.name::citext WHERE s.digest=? AND s.expires>? FOR UPDATE OF u',
            )
            .get(...params)
    },
    validSession(db, ...params) {
        return db.prepare('SELECT 1 FROM sessions WHERE digest=? AND expires>?').get(...params)
    },
    cancelDelayed(db, ...params) {
        return db
            .prepare('DELETE FROM account_email_changes WHERE owner=? AND delayed')
            .run(...params)
    },
    scheduledChange(db, ...params) {
        return db
            .prepare(
                'SELECT 1 FROM account_email_changes WHERE owner=? AND activate_at IS NOT NULL',
            )
            .get(...params)
    },
    requestChange(db, ...params) {
        return db
            .prepare(
                'INSERT INTO account_email_changes(owner,previous,proposed,old_digest,new_digest,expires,delayed) VALUES(?,?,?,?,?,?,?)',
            )
            .run(...params)
    },
    lockRequest(db, ...params) {
        return db
            .prepare(
                'SELECT * FROM account_email_changes WHERE owner=? AND previous=? AND (activate_at IS NOT NULL OR expires>?) AND (old_digest=? OR new_digest=?) FOR UPDATE',
            )
            .get(...params)
    },
    scheduleChange(db, ...params) {
        return db
            .prepare(
                'UPDATE account_email_changes SET old_digest=?,new_digest=NULL,activate_at=? WHERE owner=?',
            )
            .run(...params)
    },
    validAlert(db, ...params) {
        return db
            .prepare(
                'SELECT 1 FROM password_alerts WHERE owner=? AND email=? AND digest=? AND expires>?',
            )
            .get(...params)
    },
}
