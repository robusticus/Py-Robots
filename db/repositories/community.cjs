// Bound PostgreSQL statements for community. Use the caller’s transaction.
const playerMatch = require('../player-match-sql.cjs')
module.exports = {
    publishedSlots(db, ...params) {
        return db
            .prepare('SELECT slot FROM published_robots WHERE owner=? ORDER BY slot')
            .all(...params)
    },
    unpublishSlots(db, ...params) {
        return db
            .prepare(
                'DELETE FROM published_robots WHERE owner=? AND slot IN (' +
                    params
                        .slice(1)
                        .map(() => '?')
                        .join(',') +
                    ')',
            )
            .run(...params)
    },
    updatePublished(db, ...params) {
        return db
            .prepare(
                `UPDATE published_robots p SET snapshot=v.snapshot,name=v.name,type=v.type
                FROM (VALUES ${Array.from({ length: (params.length - 1) / 4 })
                    .map(() => '(?::int,?::text,?::text,?::int)')
                    .join(',')})
                AS v(slot,snapshot,name,type)
                WHERE p.owner=? AND p.slot=v.slot AND p.snapshot IS DISTINCT FROM v.snapshot`,
            )
            .run(...params)
    },
    byId(db, ...params) {
        return db
            .prepare('SELECT owner,slot,snapshot FROM published_robots WHERE id=?')
            .get(...params)
    },
    publishedPage(db, before, query, types) {
        const typeClause = types.length
            ? ' OR type IN (' + types.map(() => '?').join(',') + ')'
            : ''
        return db
            .prepare(
                `SELECT id,owner,name,type,snapshot::json->>'color' AS color,
             (SELECT json_build_object('id',m.id,'version',m.version,'design',m.design::json)
                FROM robot_models m WHERE m.owner=p.owner AND m.slot=p.slot AND m.status='approved'
                ORDER BY m.id DESC LIMIT 1) AS "customModel"
             FROM published_robots p WHERE id<? AND (instr(lower(name),?)>0 OR instr(lower(owner),?)>0` +
                    typeClause +
                    ') ORDER BY id DESC LIMIT 25',
            )
            .all(before, query, query, ...types)
    },
    leaderboard(db, ...params) {
        return db
            .prepare(
                `WITH games AS (
    SELECT summary::jsonb->'names'->>0 robot, CASE WHEN coalesce(summary::jsonb->>'seriesWinner',summary::jsonb->>'winner')::int=0 THEN 1 ELSE 0 END won
      FROM results JOIN cups ON cups.id=results.cup WHERE cups.visibility='public'
      AND summary::jsonb->>'reason'<>'Forfeit' AND ${playerMatch}
    UNION ALL
    SELECT summary::jsonb->'names'->>1 robot, CASE WHEN coalesce(summary::jsonb->>'seriesWinner',summary::jsonb->>'winner')::int=1 THEN 1 ELSE 0 END won
      FROM results JOIN cups ON cups.id=results.cup WHERE cups.visibility='public'
      AND summary::jsonb->>'reason'<>'Forfeit' AND ${playerMatch}
   ), ranked AS (
     SELECT robot, won::bigint wins, (1-won)::bigint losses FROM games
     UNION ALL
     SELECT p.name || ' · ' || p.owner::text robot, coalesce(r.pvp_wins,0), coalesce(r.pvp_losses,0)
     FROM published_robots p LEFT JOIN robot_registry r ON r.owner=p.owner AND r.slot=p.slot
   ) SELECT robot, coalesce(sum(wins),0)::bigint wins, coalesce(sum(losses),0)::bigint losses FROM ranked
   WHERE robot IS NOT NULL AND instr(lower(robot),' · ')>0 AND instr(lower(robot),?)>0
   GROUP BY robot ORDER BY wins DESC, losses ASC, robot ASC LIMIT 51 OFFSET ?`,
            )
            .all(...params)
    },
    hasResults(db, ...params) {
        return db.prepare('SELECT 1 FROM results WHERE cup=?').get(...params)
    },
    enteredRobot(db, ...params) {
        return db
            .prepare('SELECT 1 FROM entries WHERE cup=? AND member=? AND slot=?')
            .get(...params)
    },
    clearError(db, ...params) {
        return db.prepare('DELETE FROM cup_errors WHERE cup=?').run(...params)
    },
    markRunning(db, ...params) {
        return db.prepare('INSERT INTO unfinished VALUES(?)').run(...params)
    },
    entrants(db, ...params) {
        return db
            .prepare('SELECT member,snapshot FROM entries WHERE cup=? ORDER BY rowid')
            .all(...params)
    },
    approvedModel(db, ...params) {
        return db
            .prepare("SELECT id FROM robot_models WHERE id=? AND status='approved'")
            .get(...params)
    },
    rounds(db, ...params) {
        return db.prepare('SELECT series_rounds FROM cups WHERE id=?').get(...params)
    },
    saveRound(db, ...params) {
        return db
            .prepare('INSERT INTO results(cup,game,summary,object_key) VALUES(?,?,?,?)')
            .run(...params)
    },
    clearRounds(db, ...params) {
        return db.prepare('DELETE FROM results WHERE cup=? RETURNING object_key').all(...params)
    },
    recordError(db, ...params) {
        return db.prepare('INSERT OR REPLACE INTO cup_errors VALUES(?,?)').run(...params)
    },
    markFinished(db, ...params) {
        return db.prepare('DELETE FROM unfinished WHERE cup=?').run(...params)
    },
    lockSchool(db, ...params) {
        return db.prepare('SELECT expires_at FROM schools WHERE owner=? FOR UPDATE').get(...params)
    },
    addSeat(db, ...params) {
        return db
            .prepare(
                'INSERT INTO seats(student,school) SELECT ?,? WHERE (SELECT count(*) FROM seats WHERE school=?)<100',
            )
            .run(...params)
    },
    visibleTournaments(db, name, ids) {
        const restrict = ids ? ' AND id IN (' + ids.map(() => '?').join(',') + ')' : ''
        return db
            .prepare(
                `SELECT c.*, c.host=? AS mine,
                (SELECT message FROM cup_errors WHERE cup=c.id) AS error,
                (SELECT json_agg(summary::json ORDER BY game) FROM results WHERE cup=c.id) AS games,
                CASE WHEN c.host=? THEN
                    (SELECT json_agg(member ORDER BY member) FROM invites WHERE cup=c.id)
                END AS invited,
                (SELECT json_agg(json_build_object('member', member, 'slot', slot, 'robot', robot)
                    ORDER BY entry_order) FROM entries WHERE cup=c.id) AS entries
             FROM cups c WHERE (visibility='public' OR host=? OR id IN
    (SELECT cup FROM invites WHERE member=?))` +
                    restrict +
                    ' ORDER BY id DESC',
            )
            .all(name, name, name, name, ...(ids || []))
    },
    tournamentPage(db, ...params) {
        return db
            .prepare(
                `WITH page AS (
   SELECT * FROM cups WHERE id<? AND
   (visibility='public' OR host=? OR id IN (SELECT cup FROM invites WHERE member=?))
   AND (instr(lower(title),?)>0 OR instr(lower(host),?)>0)
   AND (?='all' OR (?='public' AND visibility='public') OR (?='private' AND visibility='private')
    OR (?='mine' AND host=?) OR (?='invited' AND id IN (SELECT cup FROM invites WHERE member=?)))
   AND (?='all' OR (?='open' AND (runAt IS NULL OR runAt>?) AND id NOT IN (SELECT cup FROM results))
    OR (?='closed' AND (runAt<=? OR id IN (SELECT cup FROM results))))
   ORDER BY id DESC LIMIT 25
   )
   SELECT p.*, p.host=? AS mine, err.message AS error,
          (SELECT count(*) FROM entries WHERE cup=p.id) AS "entryCount",
          EXISTS(SELECT 1 FROM entries WHERE cup=p.id AND member=?) AS entered,
          (SELECT count(*) FROM results WHERE cup=p.id) AS "gameCount",
          (SELECT summary FROM results WHERE cup=p.id ORDER BY game DESC LIMIT 1) AS latest
   FROM page p LEFT JOIN cup_errors err ON err.cup=p.id ORDER BY p.id DESC`,
            )
            .all(...params)
    },
    lockTournament(db, ...params) {
        return db.prepare('SELECT id FROM cups WHERE id=? FOR UPDATE').get(...params)
    },
    tournamentReplay(db, ...params) {
        return db
            .prepare(
                `SELECT r.object_key FROM cups c LEFT JOIN results r ON r.cup=c.id AND r.game=?
                 WHERE c.id=? AND (c.visibility='public' OR c.host=? OR
                    EXISTS(SELECT 1 FROM invites WHERE cup=c.id AND member=?))`,
            )
            .get(...params)
    },
    schoolByKey(db, ...params) {
        return db
            .prepare(
                'SELECT owner FROM schools WHERE license=? AND paid=2000 AND verified=1 AND expires_at>?',
            )
            .get(...params)
    },
    unpublish(db, ...params) {
        return db.prepare('DELETE FROM published_robots WHERE owner=? AND slot=?').run(...params)
    },
    publish(db, ...params) {
        return db
            .prepare(
                `INSERT INTO published_robots(owner,slot,snapshot,name,type) VALUES(?,?,?,?,?)
    ON CONFLICT(owner,slot) DO UPDATE SET snapshot=excluded.snapshot,name=excluded.name,type=excluded.type`,
            )
            .run(...params)
    },
    hostedCup(db, ...params) {
        return db.prepare('SELECT * FROM cups WHERE id=? AND host=?').get(...params)
    },
    hasEntries(db, ...params) {
        return db.prepare('SELECT 1 FROM entries WHERE cup=?').get(...params)
    },
    overCap(db, ...params) {
        return db
            .prepare('SELECT 1 FROM entries WHERE cup=? GROUP BY member HAVING COUNT(*)>?')
            .get(...params)
    },
    ownsPrivateCup(db, ...params) {
        return db
            .prepare("SELECT 1 FROM cups WHERE id=? AND host=? AND visibility='private'")
            .get(...params)
    },
    player(db, ...params) {
        return db.prepare('SELECT name FROM users WHERE name=?').get(...params)
    },
    createCup(db, ...params) {
        return db
            .prepare(
                'INSERT INTO cups(title,host,visibility,cap,runAt,series_rounds) VALUES(?,?,?,?,?,?)',
            )
            .run(...params)
    },
    updateCup(db, ...params) {
        return db
            .prepare(
                'UPDATE cups SET title=?,visibility=?,cap=?,runAt=?,series_rounds=? WHERE id=?',
            )
            .run(...params)
    },
    clearInvites(db, ...params) {
        return db.prepare('DELETE FROM invites WHERE cup=?').run(...params)
    },
    invite(db, ...params) {
        return db.prepare('INSERT OR IGNORE INTO invites VALUES(?,?)').run(...params)
    },
    clearEntries(db, ...params) {
        return db.prepare('DELETE FROM entries WHERE cup=?').run(...params)
    },
    deleteCup(db, ...params) {
        return db.prepare('DELETE FROM cups WHERE id=?').run(...params)
    },
    withdraw(db, ...params) {
        return db.prepare('DELETE FROM entries WHERE cup=? AND member=?').run(...params)
    },
    enter(db, ...params) {
        return db.prepare('INSERT INTO entries VALUES(?,?,?,?,?)').run(...params)
    },
}
