// Bound PostgreSQL statements for delete robot. Use the caller’s transaction.
module.exports = {
    aliases(db, ...params) {
        return db
            .prepare('SELECT aliases FROM robot_registry WHERE owner=? AND slot=?')
            .get(...params)
    },
    deleteMatches(db, ...params) {
        return db
            .prepare(
                `DELETE FROM arena_matches WHERE (left_owner=? AND left_slot=?)
             OR (right_owner=? AND right_slot=?) RETURNING object_key`,
            )
            .all(...params)
    },
    agentHistory(db, ...params) {
        return db
            .prepare('SELECT id,summary,object_key FROM agent_runs WHERE owner=?')
            .all(...params)
    },
    deleteRun(db, ...params) {
        return db.prepare('DELETE FROM agent_runs WHERE id=?').run(...params)
    },
    rounds(db) {
        return db.prepare('SELECT cup,game,summary,object_key FROM results').all()
    },
    clearRound(db, ...params) {
        return db
            .prepare(
                'UPDATE results SET summary=?,replay=NULL,object_key=NULL WHERE cup=? AND game=?',
            )
            .run(...params)
    },
    removeEntries(db, ...params) {
        return db.prepare('DELETE FROM entries WHERE member=? AND slot=?').run(...params)
    },
    unpublish(db, ...params) {
        return db.prepare('DELETE FROM published_robots WHERE owner=? AND slot=?').run(...params)
    },
    unregister(db, ...params) {
        return db.prepare('DELETE FROM robot_registry WHERE owner=? AND slot=?').run(...params)
    },
    removeDraft(db, ...params) {
        return db
            .prepare("DELETE FROM robot_models WHERE owner=? AND slot=? AND status='draft'")
            .run(...params)
    },
    archiveModel(db, ...params) {
        return db
            .prepare(
                "UPDATE robot_models SET slot=NULL,status='deleted',design='{}' WHERE owner=? AND slot=?",
            )
            .run(...params)
    },
    offsetSlots(db, table, column, ...params) {
        if (
            !['entries', 'published_robots', 'robot_registry', 'robot_models'].includes(table) ||
            column !== (table === 'entries' ? 'member' : 'owner')
        )
            throw Error('Invalid slot table')
        return db
            .prepare('UPDATE ' + table + ' SET slot=slot+100 WHERE ' + column + '=? AND slot>?')
            .run(...params)
    },
    compactSlots(db, table, column, ...params) {
        if (
            !['entries', 'published_robots', 'robot_registry', 'robot_models'].includes(table) ||
            column !== (table === 'entries' ? 'member' : 'owner')
        )
            throw Error('Invalid slot table')
        return db
            .prepare('UPDATE ' + table + ' SET slot=slot-101 WHERE ' + column + '=? AND slot>=100')
            .run(...params)
    },
}
