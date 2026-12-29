// Bound PostgreSQL statements for cleanup. Use the caller’s transaction.
module.exports = {
    expireUsage(db, ...params) {
        return db
            .prepare("DELETE FROM agent_usage WHERE owner LIKE 'guest:%' AND date<?")
            .run(...params)
    },
    expireAlerts(db) {
        return db.exec("DELETE FROM admin_alerts WHERE created < now()-interval '30 days'")
    },
}
