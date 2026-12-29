// Bound PostgreSQL statements for education. Use the caller’s transaction.
module.exports = {
    simulatePayment(db, ...params) {
        return db
            .prepare(
                `WITH payment AS (UPDATE schools SET paid=2000,license=?,expires_at=?
                 WHERE owner=? AND verified=1 AND expires_at IS NOT DISTINCT FROM ?::bigint RETURNING owner) INSERT INTO support_events(kind,cents,simulated) SELECT 'education',2000,true FROM payment`,
            )
            .run(...params)
    },
    verify(db, ...params) {
        return db
            .prepare(
                `UPDATE schools SET code_attempts=code_attempts+1,
                     verified=CASE WHEN code_digest=? THEN 1 ELSE 0 END,
                     code_digest=CASE WHEN code_digest=? THEN NULL ELSE code_digest END
                     WHERE owner=? AND verified=0 AND code_expires>? AND code_attempts<5 RETURNING verified`,
            )
            .get(...params)
    },
    verifiedAddress(db, ...params) {
        return db
            .prepare('SELECT 1 FROM schools WHERE lower(email)=? AND verified=1')
            .get(...params)
    },
    apply(db, ...params) {
        return db
            .prepare(
                `INSERT INTO schools(owner,email,institution,code_digest,code_expires) VALUES(?,?,?,?,?)
                 ON CONFLICT(owner) DO UPDATE SET email=excluded.email,institution=excluded.institution,
                 code_digest=excluded.code_digest,code_expires=excluded.code_expires,code_attempts=0
                 WHERE schools.verified=0 AND schools.paid=0`,
            )
            .run(...params)
    },
}
