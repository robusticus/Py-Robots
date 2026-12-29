// Bound PostgreSQL statements for arena history. Use the caller’s transaction.
const retained = '(m.created > ? OR EXISTS (SELECT 1 FROM arena_comments c WHERE c.match_id=m.id))'
const visible = '(left_owner=? OR right_owner=?)'
module.exports = {
    save(db, ...params) {
        return db
            .prepare(
                `INSERT INTO arena_matches
                     (id,created,left_owner,left_slot,right_owner,right_slot,left_bot,right_bot,winner,object_key)
                     SELECT ?,?,l.owner,l.slot,r.owner,r.slot,l.name,r.name,?,?
                     FROM robot_registry l CROSS JOIN robot_registry r
                     WHERE l.owner=? AND l.slot=? AND l.name=? AND r.owner=? AND r.slot=? AND r.name=?
                     FOR UPDATE OF l,r`,
            )
            .run(...params)
    },
    list(db, all, ...params) {
        return db
            .prepare(
                `SELECT id,created,left_bot,right_bot,left_owner,right_owner,winner,
                 (SELECT count(*) FROM arena_comments WHERE match_id=m.id) AS comments
                 FROM arena_matches m WHERE ${retained} ${all ? '' : 'AND ' + visible}
                 ORDER BY created DESC,id DESC LIMIT 26 OFFSET ?`,
            )
            .all(...params)
    },
    objectKey(db, ...params) {
        return db
            .prepare('SELECT object_key FROM arena_matches m WHERE id=? AND ' + retained)
            .get(...params)
    },
    removeComment(db, ...params) {
        return db
            .prepare(
                `DELETE FROM arena_comments WHERE match_id=? AND id=?
                 AND (author=? OR EXISTS (SELECT 1 FROM users WHERE name=? AND model_admin))`,
            )
            .run(...params)
    },
    addComment(db, ...params) {
        return db
            .prepare(
                `INSERT INTO arena_comments(match_id, author, created, body)
                 SELECT id,?,?,? FROM arena_matches WHERE id=?`,
            )
            .run(...params)
    },
    comments(db, ...params) {
        return db
            .prepare(
                'SELECT id,author,created,body FROM arena_comments WHERE match_id=? AND id<? ORDER BY id DESC LIMIT 26',
            )
            .all(...params)
    },
}
