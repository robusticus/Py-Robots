// Bound PostgreSQL statements for simulation usage. Use the caller’s transaction.
module.exports = {
    used(db, ...params) {
        return db.prepare('SELECT used FROM agent_usage WHERE owner=? AND date=?').get(...params)
    },
    reserve(db, ...params) {
        return db
            .prepare(
                `INSERT INTO agent_usage (owner, date, used) VALUES (?, ?, ?)
                 ON CONFLICT (owner) DO UPDATE SET
                     date=EXCLUDED.date,
                     used=CASE WHEN agent_usage.date=EXCLUDED.date
                         THEN agent_usage.used+EXCLUDED.used ELSE EXCLUDED.used END
                 WHERE agent_usage.date<>EXCLUDED.date OR agent_usage.used+EXCLUDED.used<=?
                 RETURNING used`,
            )
            .get(...params)
    },
}
