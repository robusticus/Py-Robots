// Check tournament deadlines, owner controls and replay availability after a run.
async function runTests() {
    const assert = require('node:assert/strict')
    const { openPostgres } = require('../db/connection.cjs')
    process.env.PYROBOTS_REPLAY_DIR = require('node:fs').mkdtempSync(require('node:path').join(require('node:os').tmpdir(), 'cup-tests-'))
    const db = await openPostgres()
    let runs = 0
    let finish
    const community = await require('../community.cjs')(db, async (robots, save, rounds) => {
        runs++
        assert.equal(robots.length, 2)
        assert.equal(rounds, 3)
        await new Promise((resolve) => (finish = resolve))
        await save({
            names: ['A · Host', 'B · Guest'],
            gameVersion: 'test',
            match: {
                stage: 'Final',
                winner: 0,
                reason: 'KO',
                frames: [[1]],
                seriesRound: 1,
                seriesTotal: 3,
                seriesWinner: 0,
                seriesScore: [2, 1],
            },
        })
    })
    async function call(file, name, input) {
        let response
        await community.handle(
            'api/' + file,
            name,
            input,
            () => ({ premium: name === 'Host' }),
            (status, data) => {
                response = { status, data }
            },
        )
        return response
    }
    async function main() {
        try {
            await db.prepare('INSERT INTO users(name) VALUES(?)').run('Host')
            const insert = db.prepare(
                'INSERT INTO cups(title,host,visibility,cap,runAt) VALUES(?,?,?,?,?)',
            )
            const open = (await insert.run('Open', 'Host', 'public', 1, Date.now() + 60000))
                .lastInsertRowid
            const closed = (await insert.run('Closed', 'Host', 'public', 1, Date.now() - 60000))
                .lastInsertRowid
            const entry = db.prepare('INSERT INTO entries VALUES(?,?,?,?,?)')
            await entry.run(open, 'Guest', 6, 'B', '{}')
            await entry.run(closed, 'Host', 6, 'A', JSON.stringify({ name: 'A' }))
            await entry.run(closed, 'Guest', 6, 'B', JSON.stringify({ name: 'B' }))
            assert.equal((await call('delete-cup', 'Guest', { id: open })).status, 403)
            assert.equal((await call('start', 'Host', { id: open })).status, 400)
            assert.equal((await call('delete-cup', 'Host', { id: closed })).status, 400)
            assert.equal((await call('start', 'Guest', { id: closed })).status, 403)
            assert.equal(runs, 0)
            assert.equal((await call('delete-cup', 'Host', { id: open })).status, 200)
            assert.equal(
                (await db.prepare('SELECT * FROM entries WHERE cup=?').all(open)).length,
                0,
            )
            const starts = await Promise.all([
                call('start', 'Host', { id: closed }),
                call('start', 'Host', { id: closed }),
            ])
            assert.deepEqual(starts.map((r) => r.status).sort(), [200, 400])
            for (let i = 0; i < 100 && !finish; i++)
                await new Promise((resolve) => setTimeout(resolve, 10))
            assert.equal(runs, 1)
            assert.equal((await call('tournament-budget', 'Host', {})).data.remaining, 491)
            assert.equal((await call('start', 'Host', { id: closed })).status, 400)
            finish()
            for (
                let i = 0;
                i < 100 && (await call('cup-detail', 'Host', { id: closed })).data.running;
                i++
            )
                await new Promise((resolve) => setTimeout(resolve, 10))
            assert.equal((await call('start', 'Host', { id: closed })).status, 400)
            assert.equal(
                (await call('replay', 'Guest', { id: closed, game: 1 })).data.match.stage,
                'Final',
            )
            assert.equal((await call('tournament-budget', 'Host', {})).data.remaining, 500)
            await db.prepare("UPDATE cups SET visibility='private' WHERE id=?").run(closed)
            assert.equal((await call('replay', 'Guest', { id: closed, game: 1 })).status, 403)
            assert.equal((await call('replay', 'Host', { id: closed, game: 1 })).status, 200)
            await db.prepare('INSERT INTO invites VALUES(?,?)').run(closed, 'Guest')
            assert.equal((await call('replay', 'Guest', { id: closed, game: 1 })).status, 200)
            assert.deepEqual((await call('cup-detail', 'Guest', { id: closed })).data.invited, [])
            assert.deepEqual((await call('cup-detail', 'Host', { id: closed })).data.invited, [
                'Guest',
            ])
            console.log('Tournament lifecycle passed.')
        } finally {
            await db.close()
        }
    }
    await main().catch((err) => {
        console.error(err)
        process.exitCode = 1
    })
}
runTests().catch((error) => {
    console.error(error)
    process.exitCode = 1
})
