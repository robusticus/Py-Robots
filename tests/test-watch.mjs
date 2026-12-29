// Check playback accounting and the timing of automatic support prompts.
import assert from 'node:assert/strict'
import { watchCounter, shouldPrompt, remainingSeconds } from '../watch.mjs'
const track = watchCounter()
assert.equal(track(0, 10, 100, true), false)
assert.equal(track(99, 100, 100, true), false)
assert.equal(track(0, 100, 100, false), false)
for (let i = 1; i <= 6; i++) {
    for (let n = 0; n < 100; n++) {
        assert.equal(track(n, n, 100, true), false)
        assert.equal(track(n, n + 1, 100, true), n === 99)
    }
    assert.equal(track(99, 100, 100, true), false)
    assert.equal(shouldPrompt(i, false), i === 3 || i === 6)
    assert.equal(shouldPrompt(i, true), false)
}
assert.equal(remainingSeconds(100, 100), 15)
assert.equal(remainingSeconds(100, 15099), 1)
assert.equal(remainingSeconds(100, 15100), 0)
console.log('Playback, seeking, replay cadence, supporter suppression and countdown passed')
