// Embed the current viewer in a portable replay so viewers need no server or npm install.
const path = require('node:path')
const { execFileSync } = require('node:child_process')
const { python } = require('../runner.cjs')
const root = path.resolve(__dirname, '..')
require('esbuild').buildSync({
    entryPoints: [path.join(root, 'viewer.js')],
    bundle: true,
    minify: true,
    outfile: path.join(__dirname, 'viewer.bundle.js'),
})
if (!process.argv.includes('--viewer-only')) {
    const args = ['battle.py']
    if (!process.argv.includes('--open')) args.push('--headless')
    execFileSync(python, args, { cwd: root, stdio: 'inherit' })
    console.log('Wrote offline/Battle.html')
}
