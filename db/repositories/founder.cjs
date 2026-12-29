// Transfer just the current strategy and approved model to a verified empty founder profile.
const { readGarage, writeGarage, stock } = require('../../garage.cjs')
async function extract(db) {
    const row = await db
        .prepare(
            `SELECT u.garage,r.slot,m.design FROM users u
        JOIN robot_registry r ON r.owner=u.name JOIN robot_models m ON m.owner=u.name AND m.slot=r.slot
        WHERE u.name='robusticus' AND u.model_admin AND r.name='Baddie' AND m.status='approved'
        ORDER BY m.id DESC LIMIT 1`,
        )
        .get()
    if (!row) throw Error('Missing approved Baddie')
    const { name, type, color, source } = readGarage(row.garage)[row.slot]
    if (name !== 'Baddie') throw Error('Wrong slot')
    return { name, type, color, source, design: row.design }
}
async function install(db, uid, bot) {
    if (bot.name !== 'Baddie' || !bot.source || !bot.design || !uid)
        throw Error('Missing founder data')
    await db.transaction(async () => {
        const row = await db
            .prepare(
                `SELECT garage FROM users WHERE name='robusticus'
            AND auth_id=?::uuid AND NOT banned FOR UPDATE`,
            )
            .get(uid)
        if (
            !row ||
            readGarage(row.garage).length !== 6 ||
            (await db.prepare('SELECT 1 FROM users WHERE model_admin').get())
        )
            throw Error('Expected an empty founder account and no existing admins')
        const robot = {
            name: bot.name,
            type: bot.type,
            color: bot.color,
            source: bot.source,
            versions: [bot.source],
        }
        await db
            .prepare(
                "UPDATE users SET model_admin=true,premium_override=true,garage=?,revision=revision+1 WHERE name='robusticus'",
            )
            .run(writeGarage([...stock, robot]))
        await db.exec("INSERT INTO robot_registry(owner,slot,name) VALUES('robusticus',6,'Baddie')")
        await db
            .prepare(
                `INSERT INTO robot_models(owner,slot,robot,version,design,status,created,reviewer,reviewed)
            VALUES('robusticus',6,'Baddie',1,?,'approved',?,'robusticus',?)`,
            )
            .run(bot.design, Date.now(), Date.now())
        await db
            .prepare(
                `INSERT INTO published_robots(owner,slot,snapshot,name,type)
            VALUES('robusticus',6,?,'Baddie',?)`,
            )
            .run(JSON.stringify(robot), robot.type)
    })
}
module.exports = { extract, install }
