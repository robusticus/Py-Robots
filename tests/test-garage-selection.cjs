// Verify login defaults and explicit Garage choices across navigation and refresh.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const { stock, markEdits, defaultRobot } = require('../garage.cjs')

const legacy = [...stock, { name: 'One', versions: ['v1'] }, { name: 'Two', versions: ['v1'] }]
assert.equal(stock[defaultRobot(stock)].name, 'Arc')
assert.equal(defaultRobot(legacy), 7)
const edited = structuredClone(legacy)
edited[6].color = '#334455'
edited[7].editedAt = Number.MAX_SAFE_INTEGER
markEdits(edited, legacy, 6)
assert.equal(defaultRobot(edited), 6)
const saved = structuredClone(edited)
markEdits(saved, edited, 7)
assert.equal(defaultRobot(saved), 6)
saved[7].versions.push('v2')
markEdits(saved, edited, 7)
assert.equal(defaultRobot(saved), 7)
saved.pop()
assert.equal(defaultRobot(saved), 6)

const source = fs.readFileSync('app.js', 'utf8')
const selection = source.slice(source.indexOf('let garageSlot = 0'), source.indexOf('async function Rh()'))
const data = new Map()
const sessionStorage = {
    getItem: key => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value),
    removeItem: key => data.delete(key),
}
function page() {
    const context = { sessionStorage, cg: stock, ml: [], _t: { close() {} }, $n() {} }
    context.gl = slot => { context.at = slot }
    vm.runInNewContext(selection, context)
    return context
}
const user = { name: 'Player', garage: edited, defaultRobot: 6 }
let view = page()
view._l({ ...user, token: 'login' })
assert.equal(view.at, 6)
view.chooseRobot(5)
view = page()
view._l(user)
assert.equal(view.at, 5)
view.chooseRobot(7)
view._l({ ...user, garage: saved })
assert.equal(view.at, 6)
view.chooseRobot(5)
view._l(null)
assert.equal(view.at, 0)
view._l({ ...user, token: 'new-login' })
assert.equal(view.at, 6)
console.log('Garage edit ordering, session choices and fallback passed.')
