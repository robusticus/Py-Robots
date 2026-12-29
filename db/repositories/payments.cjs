// Bound PostgreSQL statements for payments. Use the caller’s transaction.
module.exports = {
    verifiedSchool(db, ...params) {
        return db.prepare('SELECT 1 FROM schools WHERE owner=? AND verified=1').get(...params)
    },
    createOrder(db, ...params) {
        return db
            .prepare('INSERT INTO sandbox_orders(id,owner,kind,cents) VALUES(?,?,?,?)')
            .run(...params)
    },
    markPaid(db, ...params) {
        return db
            .prepare(
                'UPDATE sandbox_orders SET paid=true WHERE id=? AND cents=? AND NOT paid RETURNING owner,kind,cents',
            )
            .get(...params)
    },
    donate(db, ...params) {
        return db
            .prepare(
                'UPDATE users SET donation=?,donationUntil=?::bigint+?::bigint WHERE name=?',
            )
            .run(...params)
    },
    activateSchool(db, ...params) {
        return db
            .prepare(
                'UPDATE schools SET paid=2000,license=COALESCE(license,?),expires_at=?::bigint+?::bigint WHERE owner=? AND verified=1 RETURNING email,license,expires_at',
            )
            .get(...params)
    },
    recordPayment(db, ...params) {
        return db
            .prepare('INSERT INTO support_events(kind,cents,simulated) VALUES(?,?,true)')
            .run(...params)
    },
}
