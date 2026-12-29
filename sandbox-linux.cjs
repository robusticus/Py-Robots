// Run Python workers in nsjail and verify that filesystem, network and resource restrictions hold.
// Ubuntu 24.04. Run as the unprivileged application user, including on WSL2.
const { execFile } = require('node:child_process')
const os = require('node:os')
const path = require('node:path')
const { promisify } = require('node:util')
const execute = promisify(execFile)

// nsjail opens Python before pivot_root, then uses execveat(AT_EMPTY_PATH).
// The interpreter binary is not mounted in the jail. No execve, socket,
// process creation, mount, namespace management, or writable file opens.
// The only ioctl is FIOCLEX (close on exec), required by Python to open
// the script. The openat mask denies write access, create, truncate and append.
function policy() {
    const arch = process.arch === 'x64' ? 'arch_prctl, access, readlink,' : 'faccessat, readlinkat,'
    return `ALLOW {
        execveat(dir, file, argv, env, flags) { flags == 0x1000 },
        ${arch}
        openat(dir, file, flags) { (flags & 0x643) == 0 },
        read, pread64, write, close, newfstat, newfstatat, getdents64, lseek, getcwd,
        fcntl(fd, cmd) { cmd == 1 || cmd == 3 },
        ioctl(fd, request) { request == 0x5451 },
        mmap(addr, len, prot) { (prot & 6) != 6 }, mprotect(addr, len, prot) { (prot & 4) == 0 },
        munmap, mremap, madvise, brk, futex, set_tid_address, set_robust_list, rseq,
        prlimit64(pid, which, new_limit) { pid == 0 && new_limit == 0 },
        rt_sigaction, rt_sigprocmask, rt_sigreturn, sigaltstack,
        getrandom, getpid, getppid, gettid, getuid, geteuid, getgid, getegid,
        clock_gettime, clock_nanosleep, exit, exit_group
    } DEFAULT ERRNO(1)`
}

// Only these trusted entry points can be selected by the host. Robot source
// and match options are always stdin data, never command or policy arguments.
const workers = {
    duel: ['duel.py', 'battle.py', 'robot_lang.py'],
    compile: ['compile_robot.py'],
    probe: ['sandbox_probe_linux.py', 'battle.py'],
}
function command(kind) {
    if (process.platform !== 'linux' || process.getuid() === 0 || process.geteuid() === 0)
        throw Error('The Linux sandbox requires an unprivileged Linux account.')
    if (!Object.hasOwn(workers, kind)) throw Error('Unknown worker.')
    if (/[:\r\n]/.test(__dirname)) throw Error('Unsupported sandbox project path.')
    const abi = { x64: 'x86_64', arm64: 'aarch64' }[process.arch]
    if (!abi) throw Error('Unsupported sandbox architecture.')
    const loader = abi === 'x86_64' ? '/lib64/ld-linux-x86-64.so.2' : '/lib/ld-linux-aarch64.so.1'
    const mounts = [
        loader,
        ...['libc.so.6', 'libm.so.6', 'libz.so.1', 'libexpat.so.1'].map(
            (file) => '/lib/' + abi + '-linux-gnu/' + file,
        ),
        '/usr/lib/python3.12',
        ...workers[kind].map((file) => path.join(__dirname, file) + ':/app/' + file),
    ]
    const args = [
        '--mode=o',
        '--quiet',
        '--disable_proc',
        '--iface_no_lo',
        '--cwd=/app',
        '--rlimit_as=128',
        '--rlimit_cpu=5',
        '--rlimit_nproc=1',
        '--rlimit_nofile=32',
        '--rlimit_fsize=0',
        '--rlimit_core=0',
        kind === 'compile' ? '--time_limit=3' : '--time_limit=7',
        ...mounts.flatMap((mount) => ['--bindmount_ro', mount]),
        '--seccomp_string',
        policy(),
        '--execute_fd',
        '--',
        '/usr/bin/python3.12',
        '-I',
        '-S',
        '-B',
        '-X',
        'utf8',
        '/app/' + workers[kind][0],
    ]
    return { file: path.join(os.userInfo().homedir, '.local/lib/pyrobots/nsjail-3.6'), args }
}

async function runLinux(kind, input) {
    const { file, args } = command(kind)
    const job = execute(file, args, {
        env: {},
        cwd: '/',
        timeout: kind === 'compile' ? 5000 : 12000,
        maxBuffer: kind === 'compile' ? 100000 : 4000000,
        killSignal: 'SIGKILL',
    })
    job.child.stdin.on('error', () => {})
    job.child.stdin.end(input)
    const { stdout } = await job
    return JSON.parse(stdout)
}

async function verifyLinuxSandbox() {
    try {
        const checks = await runLinux('probe', path.join(__dirname, 'local-server.cjs'))
        if (checks.ok !== true) throw Error('Sandbox checks failed: ' + JSON.stringify(checks))
        // Also verify the actual entry points and their individual read-only mounts.
        // An empty second strategy forfeits before any simulation frames are generated.
        const source = 'def think(me): pass'
        const compiled = await runLinux('compile', source)
        const duel = await runLinux(
            'duel',
            JSON.stringify([
                { name: 'Ready', source },
                { name: 'Missing', source: '' },
            ]),
        )
        if (compiled.ok !== true || duel.reason !== 'Forfeit' || duel.winner !== 0)
            throw Error('Linux worker self-test failed.')
        return checks
    } catch (err) {
        const detail =
            err.code === 'ENOENT' ? 'Run bash dev/install-nsjail.sh.' : err.stderr || err.message
        throw Error('Linux sandbox unavailable. ' + detail, { cause: err })
    }
}

module.exports = { runLinux, verifyLinuxSandbox }
