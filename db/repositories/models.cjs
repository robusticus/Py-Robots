// Bound PostgreSQL statements for models. Use the caller’s transaction.
const fields = 'id,owner,slot,robot,version,status,reason,reviewer,reviewed,created,warned,mailed'
module.exports = {
    approved(db, ...params) {
        return db
            .prepare(
                "SELECT id,version,design FROM robot_models WHERE owner=? AND slot=? AND status='approved' ORDER BY id DESC LIMIT 1",
            )
            .get(...params)
    },
    canView(db, ...params) {
        return db
            .prepare(
                "SELECT id FROM robot_models WHERE id=? AND (status='approved' OR (owner=? AND status='pending'))",
            )
            .get(...params)
    },
    pending(db, ...params) {
        return db
            .prepare("SELECT * FROM robot_models WHERE id=? AND status='pending'")
            .get(...params)
    },
    reviewers(db) {
        return db.prepare('SELECT email FROM users WHERE model_admin AND email IS NOT NULL').all()
    },
    markMailed(db, ...params) {
        return db.prepare('UPDATE robot_models SET mailed=true WHERE id=?').run(...params)
    },
    bySlot(db, byId, ...params) {
        return db
            .prepare(
                'SELECT * FROM robot_models WHERE owner=? AND slot=?' +
                    (byId ? ' AND id=?' : '') +
                    ' ORDER BY id DESC LIMIT 1',
            )
            .get(...params)
    },
    lockRevision(db, ...params) {
        return db.prepare('SELECT revision FROM users WHERE name=? FOR UPDATE').get(...params)
    },
    latest(db, ...params) {
        return db
            .prepare(
                "SELECT version,status FROM robot_models WHERE owner=? AND slot=? AND status<>'draft' ORDER BY id DESC LIMIT 1",
            )
            .get(...params)
    },
    submissions(db, ...params) {
        return db
            .prepare(
                "SELECT count(*) AS n FROM robot_models WHERE owner=? AND status<>'draft' AND created>=?",
            )
            .get(...params)
    },
    bumpRevision(db, ...params) {
        return db.prepare('UPDATE users SET revision=revision+1 WHERE name=?').run(...params)
    },
    removeDraft(db, ...params) {
        return db
            .prepare("DELETE FROM robot_models WHERE owner=? AND slot=? AND status='draft'")
            .run(...params)
    },
    save(db, ...params) {
        return db
            .prepare(
                'INSERT INTO robot_models(owner,slot,robot,version,design,status,created) VALUES(?,?,?,?,?,?,?) RETURNING ' +
                    fields,
            )
            .get(...params)
    },
    admin(db, ...params) {
        return db.prepare('SELECT model_admin FROM users WHERE name=?').get(...params)
    },
    list(db, queue, ...params) {
        const filter = queue ? "status NOT IN ('draft','deleted')" : "owner=? AND status<>'deleted'"
        return db
            .prepare(
                'SELECT ' +
                    fields +
                    ', (SELECT count(*) FROM model_reports r WHERE r.model=m.id) AS reports FROM robot_models m WHERE ' +
                    filter +
                    " ORDER BY (status='pending') DESC,reports DESC,id DESC LIMIT 21 OFFSET ?",
            )
            .all(...params)
    },
    byId(db, ...params) {
        return db.prepare('SELECT * FROM robot_models WHERE id=?').get(...params)
    },
    reports(db, ...params) {
        return db
            .prepare(
                'SELECT reporter,reason FROM model_reports WHERE model=? ORDER BY created DESC LIMIT 20',
            )
            .all(...params)
    },
    clearReports(db, ...params) {
        return db.prepare('DELETE FROM model_reports WHERE model=?').run(...params)
    },
    review(db, ...params) {
        return db
            .prepare(
                'UPDATE robot_models SET status=?,reviewer=?,reviewed=?,reason=?,warned=? WHERE id=? AND status=?',
            )
            .run(...params)
    },
    approvedOwner(db, ...params) {
        return db
            .prepare("SELECT owner FROM robot_models WHERE id=? AND status='approved'")
            .get(...params)
    },
    report(db, ...params) {
        return db
            .prepare(
                'INSERT INTO model_reports VALUES(?,?,?,?) ON CONFLICT(model,reporter) DO UPDATE SET reason=EXCLUDED.reason,created=EXCLUDED.created',
            )
            .run(...params)
    },
}
