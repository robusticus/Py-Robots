// Bound PostgreSQL statements for replay maintenance. Use the caller’s transaction.
module.exports = {
    storedKeys(db) {
        return db.prepare(`SELECT object_key FROM arena_matches WHERE object_key IS NOT NULL
            UNION ALL SELECT object_key FROM agent_runs WHERE object_key IS NOT NULL
            UNION ALL SELECT object_key FROM results WHERE object_key IS NOT NULL`).all()
    },
    expireArena(db, ...params) {
        return db
            .prepare(
                `DELETE FROM arena_matches m WHERE created<=?
         AND NOT EXISTS (SELECT 1 FROM arena_comments c WHERE c.match_id=m.id)
         RETURNING object_key`,
            )
            .all(...params)
    },
    interruptedRounds(db) {
        return db
            .prepare(
                'DELETE FROM results WHERE cup IN (SELECT cup FROM unfinished) RETURNING object_key',
            )
            .all()
    },
    clearInterrupted(db) {
        return db.exec('DELETE FROM unfinished')
    },
    inlineRounds(db) {
        return db
            .prepare('SELECT cup,game,replay FROM results WHERE replay IS NOT NULL LIMIT 1')
            .get()
    },
    markStored(db, ...params) {
        return db
            .prepare(
                'UPDATE results SET object_key=?, replay=NULL WHERE cup=? AND game=? AND replay IS NOT NULL',
            )
            .run(...params)
    },
}
