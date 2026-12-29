// Exercise syntax checks, matches and series in the Linux sandbox.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { test } = require('node:test')
const checkRobot = require('../compile-robot.cjs')
const { duel, runMatch, tournament } = require('../runner.cjs')
const { currentGame } = require('../game-version.cjs')

const linux = { skip: process.platform !== 'linux' }
const players = [
    { name: 'Volt', type: 3 },
    { name: 'Ram', type: 2 },
].map((bot) => ({
    ...bot,
    source: fs.readFileSync(path.join(__dirname, '..', 'bots', bot.name + '.py'), 'utf8'),
}))

function checkMatch({ gameVersion, match }) {
    assert.equal(gameVersion, currentGame().gameVersion)
    assert.equal(match.error, undefined)
    assert.ok([0, 1].includes(match.winner))
    assert.equal(match.obstacles.length, 4)
    assert.ok(match.frames.length > 1)
    assert.equal(match.frames[0][0].length, 2)
}

test('Linux syntax checks report errors without executing submitted code', linux, async () => {
    assert.deepEqual(await checkRobot(players[0].source), { ok: true })
    assert.deepEqual(await checkRobot('raise RuntimeError("must not run")'), { ok: true })
    const invalid = await checkRobot('# π\ndef think(me)\n    pass')
    assert.equal(invalid.ok, false)
    assert.equal(invalid.line, 2)
    assert.ok(invalid.message)
})

test('Linux duels reproduce the same fight on a saved layout', linux, async () => {
    const first = await duel(players)
    checkMatch(first)
    const repeat = await duel(players, 'Practice', [0, 0], first.match.obstacles)
    assert.deepEqual(repeat.match, first.match)
})

test('Linux rejects a forbidden strategy as a forfeit', linux, async () => {
    const draft = { ...players[1], source: 'import os\ndef think(me): pass' }
    const { match } = await duel([players[0], draft])
    assert.equal(match.reason, 'Forfeit')
    assert.equal(match.winner, 0)
    assert.match(match.error, /Only import math is allowed/)
    assert.equal(match.frames, undefined)
})

test('Linux shares configured workers between matches and syntax checks', linux, async () => {
    const batch = Promise.all([duel(players), duel(players), checkRobot('x = 1')])
    let charges = 0
    const waiting = runMatch(players, { reserve: () => charges++ })
    assert.equal(charges, 0)
    const secondCheck = checkRobot('x = 2')
    const { active, workers, waiting: queued } = require('../simulation-queue.cjs').stats()
    assert.equal(active, Math.min(5, workers))
    assert.equal(queued, 5 - active)
    const [first, second, check] = await batch
    checkMatch(await waiting)
    assert.equal(charges, 1)
    assert.deepEqual(await secondCheck, {ok:true})
    checkMatch(first)
    checkMatch(second)
    assert.deepEqual(check, { ok: true })
    const reserve = async () => {
        throw Error('Daily simulation limit exceeded.')
    }
    await assert.rejects(runMatch(players, { reserve }), /Daily simulation limit/)
    assert.deepEqual(await checkRobot('x = 3'), { ok: true })
})

test('Linux tournament plays all three games of each two-robot series', linux, async () => {
    const games = []
    await tournament(players, (data) => {
        checkMatch(data)
        games.push(data.match)
    })
    // Upper round and grand final, plus a reset if the undefeated robot loses.
    assert.equal(games.length, games[3].seriesWinner === 1 ? 9 : 6)
    for (let i = 0; i < games.length; i += 3) {
        const series = games.slice(i, i + 3)
        const score = [0, 0]
        for (const game of series) score[game.winner]++
        for (const [index, game] of series.entries()) {
            assert.equal(game.seriesRound, index + 1)
            assert.equal(game.seriesTotal, 3)
            assert.deepEqual(game.seriesScore, score)
            assert.equal(game.seriesWinner, score[0] >= 2 ? 0 : 1)
        }
    }
})
