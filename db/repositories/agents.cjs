// Bound PostgreSQL statements for agents. Use the caller’s transaction.
module.exports = {
    trimHistory(db, ...params) {
        return db
            .prepare(
                `DELETE FROM agent_runs WHERE id IN
                 (SELECT id FROM agent_runs WHERE owner=? ORDER BY created DESC, id DESC OFFSET 500)
                 RETURNING object_key`,
            )
            .all(...params)
    },
    expireHistory(db, ...params) {
        return db
            .prepare('DELETE FROM agent_runs WHERE created<? RETURNING object_key')
            .all(...params)
    },
    inlineRuns(db) {
        return db
            .prepare('SELECT id FROM agent_runs WHERE object_key IS NULL AND replay IS NOT NULL')
            .all()
    },
    inlinePayload(db, ...params) {
        return db.prepare('SELECT replay FROM agent_runs WHERE id=?').get(...params)
    },
    markStored(db, ...params) {
        return db
            .prepare('UPDATE agent_runs SET object_key=?, replay=NULL WHERE id=?')
            .run(...params)
    },
    revokeKey(db, ...params) {
        return db.prepare('DELETE FROM agent_keys WHERE owner=?').run(...params)
    },
    saveKey(db, ...params) {
        return db.prepare('INSERT OR REPLACE INTO agent_keys VALUES(?,?,?)').run(...params)
    },
    replayPage(db, ...params) {
        return db
            .prepare(
                'SELECT summary FROM agent_runs WHERE owner=? AND created>=? ORDER BY created DESC,id DESC LIMIT 51 OFFSET ?',
            )
            .all(...params)
    },
    replay(db, ...params) {
        return db
            .prepare(
                'SELECT replay, object_key FROM agent_runs WHERE owner=? AND id=? AND created>=?',
            )
            .get(...params)
    },
    keyExpiry(db, ...params) {
        return db
            .prepare('SELECT expires FROM agent_keys WHERE owner=? AND expires>?')
            .get(...params)
    },
    notes(db, ...params) {
        return db
            .prepare('SELECT note,created FROM agent_notes WHERE match_id=? ORDER BY id')
            .all(...params)
    },
    keyOwner(db, ...params) {
        return db
            .prepare(
                'SELECT owner FROM agent_keys k JOIN users u ON u.name=k.owner::citext WHERE k.digest=? AND expires>? AND NOT u.banned',
            )
            .get(...params)
    },
    saveGarage(db, ...params) {
        return db
            .prepare('UPDATE users SET garage=?,revision=revision+1 WHERE name=? AND revision=?')
            .run(...params)
    },
    summaries(db, ...params) {
        return db
            .prepare(
                'SELECT summary FROM agent_runs WHERE owner=? AND created>=? ORDER BY created DESC',
            )
            .all(...params)
    },
    addNote(db, ...params) {
        return db
            .prepare(
                `INSERT INTO agent_notes(match_id,note)
                    SELECT id,? FROM agent_runs WHERE owner=? AND id=? AND created>=?
                    AND (SELECT count(*) FROM agent_notes WHERE match_id=?)<50 RETURNING created`,
            )
            .get(...params)
    },
    summary(db, ...params) {
        return db
            .prepare('SELECT summary FROM agent_runs WHERE owner=? AND id=? AND created>=?')
            .get(...params)
    },
    saveRun(db, ...params) {
        return db
            .prepare(
                `INSERT INTO agent_runs (id,owner,created,summary,object_key)
                 SELECT ?,?,?,?,? FROM users u JOIN agent_keys k ON k.owner=u.name::text
                 WHERE k.digest=? AND k.owner=? AND NOT u.banned FOR SHARE OF u`,
            )
            .run(...params)
    },
}
