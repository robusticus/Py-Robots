// Bound counter updates keep concurrent requests inside the same account budget.
const day = () => Math.floor(Date.now() / 86400000)
async function claim(db, owner, field, limit, amount = 1, date = day()) {
    if (!['email_changes','comments','created_cups','held'].includes(field)) throw Error('Invalid resource')
    if (!Number.isSafeInteger(amount) || amount < 1 || amount > limit) return false
    const spent = field === 'held' ? ' + resource_usage.played' : ''
    return Boolean(await db.prepare(`INSERT INTO resource_usage(owner,day,${field}) VALUES(?,?,?)
        ON CONFLICT(owner,day) DO UPDATE SET ${field}=resource_usage.${field}+EXCLUDED.${field}
        WHERE resource_usage.${field}${spent}+EXCLUDED.${field}<=? RETURNING day`)
        .get(owner, date, amount, limit))
}
module.exports = {
    day, claim,
    lockHost(db, owner) {
        return db.prepare('SELECT name FROM users WHERE name=? FOR UPDATE').get(owner)
    },
    host(db, owner) {
        const now = Date.now()
        return db.prepare(`SELECT EXISTS (SELECT 1 FROM unfinished f JOIN cups c ON c.id=f.cup WHERE c.host=u.name) AS busy,
            s.expires_at > ? AND s.paid=2000 AND s.verified=1 AS organizer,
            (SELECT count(*)::int FROM cups WHERE host=u.name AND ("runAt" IS NULL OR "runAt">?)
                AND NOT EXISTS (SELECT 1 FROM results WHERE cup=cups.id)) AS open_count,
            COALESCE(r.held+r.played,0) AS used,COALESCE(r.created_cups,0) AS created
            FROM users u LEFT JOIN schools s ON s.owner=u.name
            LEFT JOIN resource_usage r ON r.owner=u.name AND r.day=? WHERE u.name=?`)
            .get(now, now, day(), owner)
    },
    async play(db, owner, date) {
        const result = await db.prepare(`UPDATE resource_usage SET held=held-1,played=played+1
            WHERE owner=? AND day=? AND held>0`).run(owner, date)
        if (!result.changes) throw Error('Tournament reservation unavailable.')
    },
    release(db, owner, date) {
        return db.prepare('UPDATE resource_usage SET held=0 WHERE owner=? AND day=?').run(owner, date)
    },
    recover(db) {
        return db.prepare('UPDATE resource_usage SET held=0 WHERE held>0').run()
    },
    prune(db) {
        return db.prepare('DELETE FROM resource_usage WHERE day<? AND held=0').run(day()-1)
    },
    totals(db) {
        return db.prepare(`SELECT COALESCE(sum(played),0) AS tournaments,COALESCE(sum(held),0) AS held
            FROM resource_usage WHERE day=?`).get(day())
    },
}
