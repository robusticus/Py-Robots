// Bound PostgreSQL statements for operations. Use the caller’s transaction.
module.exports = {
    alert(db, ...params) {
        return db.prepare('INSERT INTO admin_alerts(category,detail) VALUES(?,?)').run(...params)
    },
    metrics(db, ...params) {
        return db
            .prepare(
                `SELECT (SELECT count(*) FROM users) AS accounts,
             (SELECT count(*) FROM users WHERE registered_at >= now()-interval '24 hours') AS registrations,
             (SELECT count(*) FROM users WHERE "donationUntil">?) AS supporters,
             (SELECT count(*) FROM schools WHERE expires_at>?) AS schools,
             (SELECT count(*) FROM seats JOIN schools ON school=owner WHERE expires_at>?) AS students,
             (SELECT count(*) FROM robot_registry) AS robots,
             (SELECT count(*) FROM robot_models WHERE status='pending') AS pending,
             (SELECT count(*) FROM arena_matches) AS replays,
             (SELECT count(*) FROM cups) AS tournaments,
             (SELECT coalesce(sum(used),0) FROM agent_usage WHERE date=?) AS simulations,
             (SELECT coalesce(sum(used),0) FROM agent_usage WHERE date=? AND owner LIKE 'guest:%') AS guests,
             (SELECT coalesce(sum(premium_used),0) FROM agent_usage WHERE date=?) AS premium,
             (SELECT coalesce(sum(cents),0) FROM support_events WHERE kind='donation' AND simulated=?) AS donations,
             (SELECT coalesce(sum(cents),0) FROM support_events WHERE kind='education' AND simulated=?) AS education`,
            )
            .get(...params)
    },
    recentAlerts(db) {
        return db
            .prepare('SELECT category,detail,created FROM admin_alerts ORDER BY id DESC LIMIT 50')
            .all()
    },
}
