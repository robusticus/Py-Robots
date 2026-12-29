// Check viewer selection and ensure custom designs do not recolor an opponent.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const { manifest, currentGame } = require('../game-version.cjs')

const html = fs.readFileSync(path.join(__dirname, '..', 'preview/replay.html'), 'utf8')
const setup = html.match(/<script>\s*([\s\S]*?)<\/script>/)[1]
for (const version of Object.values(manifest.versions))
    assert.ok(fs.existsSync(path.join(__dirname, '..', 'preview', version.viewer)))

function playback(result) {
    const label = {}
    let script
    const window = { replayVersions: manifest }
    const document = {
        body: { append: (element) => (script = element) },
        querySelector: () => label,
        createElement: () => ({}),
    }
    vm.runInNewContext(setup, {
        window,
        document,
        URLSearchParams,
        location: { search: '?type=live' },
        parent: { liveReplay: result, demo: {} },
    })
    return { window, document, label, script }
}
const current = currentGame()
const result = { ...current, names: ['A', 'B'], models: [0, 1], colors: [], match: {} }
const recorded = playback(result)
const healthLabels = [{textContent:'A · 0L'}, {textContent:'B · 1L'}]
let replayAgain
recorded.document.querySelectorAll = () => healthLabels
recorded.label.addEventListener = (event, listener) => {
    assert.equal(event, 'click')
    replayAgain = listener
}
recorded.script.onload()
assert.deepEqual(healthLabels.map(label => label.textContent), result.names)
healthLabels[0].textContent = 'A · 0L'
replayAgain()
assert.equal(healthLabels[0].textContent, 'A')
assert.equal(recorded.script.src, manifest.versions[current.gameVersion].viewer)
assert.equal(recorded.window.arenaSize, current.arenaSize)
const pair = { ...result, models: [2, 2], colors: [null, null] }
const mech = { id: 4, design: {} }
const duel = { ...pair, names: ['Baddie', 'Ram'], customModels: [mech, null] }
for (const fight of [duel, pair, duel]) {
    const view = playback(fight).window
    assert.equal(view.robotColors[1], fight === duel ? 0xffa31a : null)
    assert.equal(view.modelIds[1], 2)
    assert.equal(view.customModels?.[1] ?? null, null)
}
assert.deepEqual(pair.colors, [null, null])
assert.equal(playback({ ...pair, colors: [0x800080, null] }).window.robotColors[1], 0xffa31a)
assert.equal(playback({ ...duel, colors: [0x800080, 0] }).window.robotColors[1], 0)
assert.equal(playback({ ...pair, customModels: [null, mech] }).window.robotColors[0], null)
const legacy = playback({ ...result, gameVersion: undefined, arenaSize: undefined })
assert.match(legacy.label.textContent, /LEGACY/)
assert.equal(legacy.script.src, manifest.versions[manifest.legacy].viewer)
assert.equal(playback({ ...result, gameVersion: 'unknown' }).script, undefined)
console.log('Versioned replay playback passed.')
