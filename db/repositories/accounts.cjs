// Bound PostgreSQL statements for accounts. Use the caller’s transaction.
module.exports = {
    saveGarage(db, ...params) {
        return db
            .prepare('UPDATE users SET garage=?,revision=revision+1 WHERE name=? AND revision=?')
            .run(...params)
    },
    profile(db, ...params) {
        return db
            .prepare(
                `SELECT u.name,u.model_admin,u.premium_override,u.watched,u.donation,u.donationUntil,u.garage,u.revision,
                (SELECT json_agg(v ORDER BY v.id DESC) FROM (
                    SELECT DISTINCT ON (slot, (status='approved')) *
                    FROM robot_models WHERE owner=u.name AND slot IS NOT NULL
                    AND status NOT IN ('draft','deleted')
                    ORDER BY slot, (status='approved'), id DESC
                ) v) AS designs,
                CASE WHEN s.owner IS NOT NULL THEN jsonb_build_object(
                    'institution',s.institution,'email',s.email,'verified',s.verified,'paid',s.paid,'license',s.license,
                    'used', (SELECT count(*) FROM seats WHERE school=s.owner)
                ) END AS school, institution_owner.institution AS "studentOf",
                coalesce(s.expires_at, institution_owner.expires_at) AS "educationUntil"
             FROM users u
             LEFT JOIN schools s ON s.owner=u.name
             LEFT JOIN seats seat ON seat.student=u.name
             LEFT JOIN schools institution_owner ON institution_owner.owner=seat.school
             WHERE u.name=?`,
            )
            .get(...params)
    },
    byEmail(db, ...params) {
        return db
            .prepare(
                'SELECT name,email,auth_id,salt,digest,banned,deletion_ref FROM users WHERE lower(email)=lower(?) LIMIT 2',
            )
            .all(...params)
    },
    byName(db, ...params) {
        return db
            .prepare('SELECT name,email,auth_id,salt,digest,banned,deletion_ref FROM users WHERE name=?')
            .all(...params)
    },
    emailInUse(db, ...params) {
        return db.prepare('SELECT name FROM users WHERE lower(email)=lower(?)').get(...params)
    },
    schoolByKey(db, ...params) {
        return db
            .prepare(
                'SELECT owner FROM schools WHERE license=? AND verified=1 AND paid=2000 AND expires_at>?',
            )
            .get(...params)
    },
    create(db, ...params) {
        return db
            .prepare('INSERT INTO users(name,salt,digest,email) VALUES (?,?,?,?) RETURNING deletion_ref')
            .get(...params)
    },
    acceptEula(db, ...params) {
        return db
            .prepare('INSERT INTO eula_acceptances(username,version,accepted_at) VALUES (?,?,?)')
            .run(...params)
    },
    revokeSessions(db, ...params) {
        return db.prepare('DELETE FROM sessions WHERE lower(name)=lower(?)').run(...params)
    },
    expireSessions(db, ...params) {
        return db.prepare('DELETE FROM sessions WHERE expires<=?').run(...params)
    },
    startSession(db, digest, name, expires, ref) {
        return db.prepare(`INSERT INTO sessions SELECT ?,name::text,? FROM users
            WHERE name=? AND deletion_ref=?::uuid AND NOT banned FOR SHARE`).run(digest, expires, name, ref)
    },
    sessionOwner(db, ...params) {
        return db
            .prepare(
                `SELECT u.name FROM sessions s JOIN users u ON u.name=s.name::citext
                      WHERE s.digest=? AND s.expires>? AND NOT u.banned`,
            )
            .get(...params)
    },
    isAdmin(db, ...params) {
        return db.prepare('SELECT 1 FROM users WHERE name=? AND model_admin').get(...params)
    },
    checkoutStatus(db, ...params) {
        return db
            .prepare('SELECT kind,paid FROM sandbox_orders WHERE id=? AND owner=?')
            .get(...params)
    },
    emailStatus(db, ...params) {
        return db
            .prepare(
                'SELECT u.email,c.proposed,c.activate_at FROM users u LEFT JOIN account_email_changes c ON c.owner=u.name AND c.activate_at IS NOT NULL WHERE u.name=?',
            )
            .get(...params)
    },
    endSession(db, ...params) {
        return db.prepare('DELETE FROM sessions WHERE digest=?').run(...params)
    },
    watch(db, ...params) {
        return db.prepare('UPDATE users SET watched=watched+1 WHERE name=?').run(...params)
    },
    donate(db, ...params) {
        return db
            .prepare(
                'UPDATE users SET donation=?,donationUntil=?::bigint+?::bigint WHERE name=?',
            )
            .run(...params)
    },
    recordDonation(db, ...params) {
        return db
            .prepare("INSERT INTO support_events(kind,cents,simulated) VALUES('donation',?,true)")
            .run(...params)
    },
}
