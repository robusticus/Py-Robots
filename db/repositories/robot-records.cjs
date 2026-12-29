// Bound PostgreSQL statements for robot records. Use the caller’s transaction.
const playerMatch = require('../player-match-sql.cjs')
module.exports = {
    garages(db) {
        return db.prepare('SELECT name,garage FROM users').all()
    },
    register(db, ...params) {
        return db
            .prepare(
                'INSERT INTO robot_registry(owner,slot,name) VALUES(?,?,?) ON CONFLICT DO NOTHING',
            )
            .run(...params)
    },
    lockRobots(db, ...params) {
        return db.prepare('SELECT * FROM robot_registry WHERE owner=? FOR UPDATE').all(...params)
    },
    removeSlots(db, ...params) {
        return db
            .prepare(
                'DELETE FROM robot_registry WHERE owner=? AND slot IN (' +
                    params
                        .slice(1)
                        .map(() => '?')
                        .join(',') +
                    ')',
            )
            .run(...params)
    },
    insertRobots(db, ...params) {
        return db
            .prepare(
                'INSERT INTO robot_registry(owner,slot,name,wins,losses,aliases,pvp_wins,pvp_losses) VALUES ' +
                    Array.from({ length: params.length / 8 })
                        .map(() => '(?,?,?,?,?,?,?,?)')
                        .join(','),
            )
            .run(...params)
    },
    recordOwner(db, ...params) {
        return db
            .prepare(
                'SELECT owner,slot,name FROM robot_registry WHERE owner=? AND slot=? AND name=?',
            )
            .get(...params)
    },
    recordWin(db, ...params) {
        return db
            .prepare(
                `UPDATE robot_registry r
             SET pvp_wins=r.pvp_wins+b.wins, pvp_losses=r.pvp_losses+b.losses
             FROM (VALUES (?::citext, ?::int, ?::citext, 1, 0),
                          (?::citext, ?::int, ?::citext, 0, 1)) AS b(owner,slot,name,wins,losses)
             WHERE r.owner=b.owner AND r.slot=b.slot AND r.name=b.name`,
            )
            .run(...params)
    },
    stats(db, ...params) {
        return db
            .prepare(
                `WITH games AS (
            SELECT summary::jsonb->'names'->>0 robot, (coalesce(summary::jsonb->>'seriesWinner',summary::jsonb->>'winner')::int=0) won FROM results
            WHERE summary::jsonb->>'reason' <> 'Forfeit' AND ${playerMatch}
            UNION ALL
            SELECT summary::jsonb->'names'->>1 robot, (coalesce(summary::jsonb->>'seriesWinner',summary::jsonb->>'winner')::int=1) won FROM results
            WHERE summary::jsonb->>'reason' <> 'Forfeit' AND ${playerMatch}
        ), totals AS (
            SELECT robot, count(*) FILTER (WHERE won) wins, count(*) FILTER (WHERE NOT won) losses
            FROM games GROUP BY robot
        ) SELECT r.slot,r.pvp_wins+coalesce(t.wins,0) wins,r.pvp_losses+coalesce(t.losses,0) losses
          FROM robot_registry r LEFT JOIN totals t ON t.robot=r.name || ' · ' || r.owner::text
          WHERE r.owner=?`,
            )
            .all(...params)
    },
}
