// Load shared stock strategies and persist only player robots while keeping garage slots stable.
const fs = require('node:fs')
const path = require('node:path')

// Slots 0–5 are shared with Arena, MCP, model approvals and the robot registry.
const stock = ['Arc', 'Ghost', 'Ram', 'Volt', 'Warden', 'LongBow'].map((name, type) => {
    const source = fs.readFileSync(path.join(__dirname, 'bots', name + '.py'), 'utf8')
        .replace(/\r\n/g, '\n')
    return { name, type, source, versions: [source] }
})

function readGarage(json) {
    const saved = JSON.parse(json || 'null')
    // Legacy arrays include stock slots. The object format contains only player robots.
    const robots = Array.isArray(saved) ? saved.slice(stock.length) : saved?.robots ?? []
    return [...stock, ...robots]
}

// A web save includes every robot, even when the player changed only one.
function markEdits(garage, previous, activeSlot) {
    const now = Math.max(Date.now(), ...previous.map(bot => (bot.editedAt || 0) + 1))
    for (let slot = stock.length; slot < garage.length; slot++) {
        const bot = garage[slot]
        const old = previous[slot]
        const changed = !old || ['name', 'type', 'color', 'source'].some(key => bot[key] !== old[key]) ||
            bot.versions.length !== old.versions.length ||
            bot.versions.some((source, index) => source !== old.versions[index])
        bot.editedAt = changed ? now + (slot === activeSlot ? 1 : 0) : old.editedAt
    }
}

function defaultRobot(garage) {
    let selected = 0
    let latest = 0
    for (let slot = stock.length; slot < garage.length; slot++) {
        const bot = garage[slot]
        const edited = Math.max(bot.editedAt || 0, bot.review?.created || 0)
        // Old garages lack timestamps. Later slots were created more recently.
        if (edited >= latest) {
            selected = slot
            latest = edited
        }
    }
    return selected
}

function writeGarage(garage) {
    const robots = garage.slice(stock.length).map(({ name, type, color, source, versions, editedAt }) => ({
        name, type, color, source, versions, editedAt,
    }))
    return JSON.stringify({ robots })
}

module.exports = { stock, readGarage, writeGarage, markEdits, defaultRobot }
