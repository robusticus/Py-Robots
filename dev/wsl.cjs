// Bootstrap the private PyRobots WSL2 development environment from Windows.
// Run from the Windows checkout after Virtual Machine Platform is active.
const { spawnSync } = require('node:child_process')
const path = require('node:path')
const distro = 'PyRobots'
function wsl(args, capture = false) {
    const result = spawnSync('wsl.exe', args, {
        env: { ...process.env, WSL_UTF8: '1' },
        encoding: 'utf8',
        stdio: capture ? 'pipe' : 'inherit',
    })
    if (result.error) throw result.error
    if (!capture && result.status !== 0) throw Error('WSL command failed. Check the output above.')
    return (result.stdout || '').replaceAll('\0', '')
}
function installed() {
    return wsl(['--list', '--quiet'], true)
        .split(/\r?\n/)
        .some((name) => name.trim() === distro)
}
function main() {
    if (process.platform !== 'win32') throw Error('Run npm run dev:wsl from Windows.')
    if (!installed()) {
        wsl(['--install', 'Ubuntu-24.04', '--name', distro, '--version', '2', '--no-launch'])
        if (!installed())
            throw Error(
                'Ubuntu is not registered yet. If Windows requested a restart, reboot and run this command again.',
            )
    }
    const args = ['--distribution', distro, '--cd', path.resolve(__dirname, '..'), '--exec']
    // Let Ubuntu complete its first-run setup before installing dependencies.
    wsl([...args, 'true'])
    wsl([...args, 'bash', 'dev/setup-wsl.sh'])
    wsl([...args, 'bash', '-c', 'cd "$HOME/py-robots" && exec npm run dev:linux'])
}
try {
    main()
} catch (error) {
    console.error(error.message)
    process.exitCode = 1
}
