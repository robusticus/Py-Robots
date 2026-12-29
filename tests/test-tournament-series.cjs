// Check how a series winner advances through double elimination.
const assert = require('node:assert/strict')
const { tournament } = require('../runner.cjs')

async function check(rounds, outcomes) {
    const games = []
    let calls = 0
    await tournament(
        [{ name: 'A' }, { name: 'B' }],
        (game) => games.push(game),
        rounds,
        async (_, stage, losses) => ({
            match: { stage, losses, winner: outcomes[calls++ % outcomes.length] },
        }),
    )
    assert.equal(games.length, calls)
    assert.equal(calls % rounds, 0)
    for (let i = 0; i < games.length; i += rounds) {
        const series = games.slice(i, i + rounds).map((g) => g.match)
        const score = [0, 0]
        for (const game of series) score[game.winner]++
        const winner = score[0] > score[1] ? 0 : 1
        series.forEach((game, index) => {
            assert.equal(game.seriesRound, index + 1)
            assert.equal(game.seriesTotal, rounds)
            assert.equal(game.seriesWinner, winner)
            assert.deepEqual(game.seriesScore, score)
        })
    }
    return games
}

async function main() {
    assert.equal((await check(3, [0, 0, 1])).length, 6)
    assert.equal((await check(5, [0, 1, 0, 1, 0])).length, 10)
    await assert.rejects(
        tournament([], () => {}, 2),
        /Invalid series length/,
    )
    console.log('Tournament series passed.')
}
main().catch((err) => {
    console.error(err)
    process.exitCode = 1
})
