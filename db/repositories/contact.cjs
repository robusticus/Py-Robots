// Bound PostgreSQL statements for contact. Use the caller’s transaction.
module.exports = {
    supportEmail(db, ...params) {
        return db.prepare('SELECT email FROM users WHERE name=? AND model_admin').get(...params)
    },
}
