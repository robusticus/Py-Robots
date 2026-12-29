// Archive the built viewer for the current game version. Published snapshots are immutable.
const fs = require('node:fs')
const path = require('node:path')
const { manifest } = require('../game-version.cjs')
const current = manifest.versions[manifest.current]
const battle = fs.readFileSync(path.join(__dirname, '..', 'battle.py'), 'utf8')
for (const [name, value] of [
    ['SIZE', current.arenaSize],
    ['FPS', current.framesPerSecond],
]) {
    const match = battle.match(new RegExp('^' + name + ' = (\\d+)', 'm'))
    if (!match || Number(match[1]) !== value)
        throw Error(name + ' differs from the current game version manifest.')
}
const destination = path.join(__dirname, '..', 'preview', current.viewer)
const viewer = fs.readFileSync(path.join(__dirname, '..', 'preview', 'replay.js'))
if (fs.existsSync(destination)) {
    if (!fs.readFileSync(destination).equals(viewer))
        throw Error(
            'Snapshot already exists. Create a new game version before replacing the viewer.',
        )
} else {
    fs.mkdirSync(path.dirname(destination), { recursive: true })
    fs.writeFileSync(destination, viewer, { flag: 'wx' })
}
fs.writeFileSync(
    path.join(__dirname, '..', 'preview', 'replay-versions.js'),
    'window.replayVersions = ' + JSON.stringify(manifest) + ';\n',
)
