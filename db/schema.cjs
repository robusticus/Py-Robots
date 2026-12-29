// Apply versioned SQL once, in order. Embedded tests and the operator share this path.
const fs = require('node:fs/promises')
const path = require('node:path')
const directory = path.join(__dirname, 'migrations')
async function versions() {
    return (await fs.readdir(directory)).filter((file) => file.endsWith('.sql')).sort()
}
async function migrate(execute, transaction) {
    await execute('CREATE TABLE IF NOT EXISTS schema_migrations (version TEXT PRIMARY KEY)')
    const applied = new Set(
        (await execute('SELECT version FROM schema_migrations')).rows.map((row) => row.version),
    )
    for (const file of await versions()) {
        if (applied.has(file)) continue
        const sql = await fs.readFile(path.join(directory, file), 'utf8')
        await transaction(async () => {
            await execute(sql, [], true)
            await execute('INSERT INTO schema_migrations(version) VALUES($1)', [file])
        })
    }
}
module.exports = { migrate, versions }
