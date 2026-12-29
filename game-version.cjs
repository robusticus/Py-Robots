// Stamp each recording with the game settings needed to select its compatible replay viewer.
const manifest = require('./game-versions.json')

function currentGame() {
    const version = manifest.versions[manifest.current]
    if (!version) throw Error('Unknown current game version')
    return {
        gameVersion: manifest.current,
        arenaSize: version.arenaSize,
        framesPerSecond: version.framesPerSecond,
    }
}

module.exports = { manifest, currentGame }
