// Run isolated Python matches and organize their results into replay data and tournament series.
const { execFile } = require('node:child_process')
const execute = require('node:util').promisify(execFile)
const fs = require('node:fs')
const path = require('node:path')
const { currentGame } = require('./game-version.cjs')
const cached = path.join(
    require('node:os').homedir(),
    '.cache/codex-runtimes/codex-primary-runtime/dependencies/python/python.exe',
)
const python =
    process.env.PYROBOTS_PYTHON ||
    (fs.existsSync(cached) ? cached : process.platform === 'win32' ? 'python' : 'python3')
const config = {
    windowsHide: true,
    timeout: 12000,
    maxBuffer: 4000000,
    env: Object.fromEntries(
        [
            'SystemRoot',
            'PATH',
            'APPDATA',
            'LOCALAPPDATA',
            'TEMP',
            'TMP',
            'USERPROFILE',
            'WINDIR',
        ].map((k) => [k, process.env[k]]),
    ),
}
const queue = require('./simulation-queue.cjs')

function valid(b) {
    return (
        b &&
        typeof b.name === 'string' &&
        /^[A-Za-z][A-Za-z0-9_]{0,13}$/.test(b.name) &&
        Number.isInteger(b.type) &&
        b.type >= 0 &&
        b.type < 6 &&
        typeof b.source === 'string' &&
        b.source.length <= 12000
    )
}

async function runWorker(kind, input, reserve, owner, signal) {
    if (kind !== 'compile' && kind !== 'duel') throw Error('Unknown worker.')
    return queue.enqueue(async () => {
        if (reserve) await reserve()
        return executeWorker(kind, input)
    }, owner, signal)
}

async function executeWorker(kind, input) {
    try {
        if (process.platform === 'linux')
            return await require('./sandbox-linux.cjs').runLinux(kind, input)
        if (process.platform !== 'win32') throw Error('Unsupported platform.')
        const compile = kind === 'compile'
        const script = compile ? 'compile_robot.py' : 'sandbox_windows.py'
        const job = execute(
            python,
            ['-I', '-B', '-S', '-X', 'utf8', path.join(__dirname, script)],
            compile ? { ...config, timeout: 5000, maxBuffer: 100000 } : config,
        )
        job.child.stdin.on('error', () => {})
        job.child.stdin.end(input)
        return JSON.parse((await job).stdout)
    } catch (cause) {
        // Never expose worker stderr, arguments or local paths to players.
        if (kind === 'compile') throw Error('Python syntax check is unavailable.', { cause })
        if (cause.killed || cause.code === 137)
            throw Error('Match exceeded its time limit.', { cause })
        throw Error('Isolated match worker unavailable. Check the sandbox installation.', { cause })
    }
}

function duel(players, stage, losses, obstacles) {
    return runMatch(players, { stage, losses, obstacles })
}

async function runMatch(players, { stage = 'Practice', losses = [0, 0], obstacles, layoutSeed, reserve, owner, signal } = {}) {
    if (!Array.isArray(players) || players.length !== 2 || !players.every(valid))
        throw Error('Choose two robots with at most 12,000 characters of code each.')
    const bots = players.map(({ name, source }) => ({ name, source }))
    const result = await runWorker(
        'duel',
        JSON.stringify(obstacles || layoutSeed !== undefined ? { players: bots, obstacles, layoutSeed } : bots),
        reserve, owner, signal,
    )
    return {
        ...currentGame(),
        names: players.map((b) => (b.member ? b.name + ' · ' + b.member : b.name)),
        models: players.map((b) => b.type),
        customModels: players.map((b) => b.customModel || null),
        colors: players.map((b) =>
            typeof b.color === 'string' && /^#[0-9a-f]{6}$/i.test(b.color)
                ? parseInt(b.color.slice(1), 16)
                : null,
        ),
        match: { ...result, stage, losses, pair: [0, 1] },
    }
}

// Each round pairs undefeated robots and one-loss robots separately.
// Rotate byes to the back. A loss in the grand final can force a reset.
async function tournament(robots, save, seriesRounds = 3, runDuel = duel) {
    if (![1, 3, 5, 7, 9].includes(seriesRounds)) throw Error('Invalid series length.')
    let upper = robots.map((_, i) => i),
        lower = [],
        round = 0
    const losses = robots.map(() => 0)
    async function fight(a, b, stage) {
        const games = []
        const score = [0, 0]
        for (let index = 0; index < seriesRounds; index++) {
            const data = await runDuel(
                [robots[a], robots[b]],
                stage + ' · Game ' + (index + 1) + '/' + seriesRounds,
                [losses[a], losses[b]],
            )
            score[data.match.winner]++
            games.push(data)
        }
        const seriesWinner = score[0] > score[1] ? 0 : 1
        for (const [index, data] of games.entries()) {
            data.match.seriesRound = index + 1
            data.match.seriesTotal = seriesRounds
            data.match.seriesWinner = seriesWinner
            data.match.seriesScore = score
            await save(data)
        }
        const winner = seriesWinner ? b : a,
            loser = winner === a ? b : a
        losses[loser]++
        return [winner, loser]
    }
    while (upper.length > 1 || lower.length > 1) {
        round++
        const drops = []
        for (const [group, label] of [
            [upper, 'Upper'],
            [lower, 'Lower'],
        ]) {
            const playing = group.splice(0)
            if (playing.length % 2) group.push(playing.pop())
            for (let i = 0; i < playing.length; i += 2) {
                const [win, lose] = await fight(
                    playing[i],
                    playing[i + 1],
                    label + ' round ' + round,
                )
                group.push(win)
                if (losses[lose] === 1) drops.push(lose)
            }
        }
        lower.push(...drops)
    }
    const [win, lose] = await fight(upper[0], lower[0], 'Grand final')
    if (losses[lose] === 1) await fight(win, lose, 'Final reset')
}
module.exports = { duel, runMatch, tournament, python, config, valid, runWorker }
