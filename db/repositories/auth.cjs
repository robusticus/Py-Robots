// Bound PostgreSQL statements for auth. Use the caller’s transaction.
module.exports = {
    emailTaken(db, ...params) {
        return db
            .prepare('SELECT name FROM users WHERE lower(email)=lower(?) AND name<>?')
            .get(...params)
    },
    link(db, ...params) {
        return db
            .prepare('UPDATE users SET auth_id=?, salt=NULL, digest=NULL WHERE name=?')
            .run(...params)
    },
    recoveryAccount(db, ...params) {
        return db
            .prepare(
                'SELECT email, pyrobots_private.confirmed(auth_id) AS email_confirmed_at FROM users WHERE lower(email)=lower(?)',
            )
            .get(...params)
    },
    lockProfile(db, ...params) {
        return db.prepare('SELECT name,email FROM users WHERE auth_id=? FOR UPDATE').get(...params)
    },
    activeSession(db, ...params) {
        return db.prepare('SELECT 1 WHERE pyrobots_private.active_session(?,?)').get(...params)
    },
}
