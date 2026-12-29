// Run suites in separate processes so their ports, mocks and test databases stay isolated.
const { execFileSync } = require('node:child_process')
const { readdirSync } = require('node:fs')
const path = require('node:path')
const { python } = require('../runner.cjs')
const cwd = path.resolve(__dirname, '..')
const env = { ...process.env }
for (const key of ['PYROBOTS_DATABASE_URL', 'PYROBOTS_DATA', 'PYROBOTS_REPLAY_DIR']) delete env[key]
function run(program, args) {
    console.log('Running', ...args)
    execFileSync(program, args, { cwd, env, stdio: 'inherit' })
}
run(python, ['-B', '-m', 'unittest', 'discover', '-s', 'tests'])
for (const file of readdirSync(__dirname).sort()) {
    if (!/^test-.*\.[cm]js$/.test(file)) continue
    // Mailpit exercises a running Supabase stack and has a separate setup.
    if (file === 'test-auth-mailpit.cjs') continue
    run(process.execPath, ['tests/' + file])
}
