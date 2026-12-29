"""Trusted Windows launcher. Never import or parse player strategies here."""
import ctypes as c
from ctypes import wintypes as w
import msvcrt
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import threading
import uuid
import zipfile

ROOT = Path(__file__).resolve().parent
MEMORY = 128 * 1024 * 1024
kernel = c.WinDLL('kernel32', use_last_error=True)
envapi = c.WinDLL('userenv', use_last_error=True)
adv = c.WinDLL('advapi32', use_last_error=True)
PTR, DWORD, SIZE = c.c_void_p, w.DWORD, c.c_size_t


def api(lib, name, result, *args):
    func = getattr(lib, name)
    func.argtypes, func.restype = args, result
    return func


def require(value):
    if not value:
        raise c.WinError(c.get_last_error())
    return value


class Limits(c.Structure):
    _fields_ = [('process_time', c.c_int64), ('job_time', c.c_int64),
                ('flags', DWORD), ('minimum', SIZE), ('maximum', SIZE),
                ('processes', DWORD), ('affinity', SIZE), ('priority', DWORD),
                ('scheduling', DWORD), ('io', c.c_uint64 * 6),
                ('process_memory', SIZE), ('job_memory', SIZE),
                ('peak_process', SIZE), ('peak_job', SIZE)]


class Start(c.Structure):
    _fields_ = [('size', DWORD), ('reserved', PTR), ('desktop', PTR), ('title', PTR),
                ('coords', DWORD * 7), ('flags', DWORD), ('show', w.WORD),
                ('reserved_size', w.WORD), ('reserved_bytes', PTR),
                ('stdin', PTR), ('stdout', PTR), ('stderr', PTR), ('attributes', PTR)]


class Process(c.Structure):
    _fields_ = [('handle', PTR), ('thread', PTR), ('pid', DWORD), ('tid', DWORD)]


class Capabilities(c.Structure):
    _fields_ = [('sid', PTR), ('caps', PTR), ('count', DWORD), ('reserved', DWORD)]


close = api(kernel, 'CloseHandle', w.BOOL, PTR)
wait = api(kernel, 'WaitForSingleObject', DWORD, PTR, DWORD)
create = api(kernel, 'CreateProcessW', w.BOOL, w.LPCWSTR, w.LPWSTR, PTR, PTR,
             w.BOOL, DWORD, PTR, w.LPCWSTR, PTR, PTR)
init = api(kernel, 'InitializeProcThreadAttributeList', w.BOOL, PTR, DWORD, DWORD, PTR)
update = api(kernel, 'UpdateProcThreadAttribute', w.BOOL, PTR, DWORD, SIZE, PTR, SIZE, PTR, PTR)
destroy = api(kernel, 'DeleteProcThreadAttributeList', None, PTR)


def limited_job():
    job = require(api(kernel, 'CreateJobObjectW', PTR, PTR, PTR)(None, None))
    # KILL_ON_JOB_CLOSE | ACTIVE_PROCESS | PROCESS_MEMORY | JOB_MEMORY | PROCESS_TIME
    limits = Limits(flags=0x2000 | 8 | 0x100 | 0x200 | 2, processes=1,
                    process_memory=MEMORY, job_memory=MEMORY, process_time=50_000_000)
    require(api(kernel, 'SetInformationJobObject', w.BOOL, PTR, DWORD, PTR, DWORD)(
        job, 9, c.byref(limits), c.sizeof(limits)))
    return job


def stage(folder, sid, probe):
    text = w.LPWSTR()
    require(api(adv, 'ConvertSidToStringSidW', w.BOOL, PTR, PTR)(sid, c.byref(text)))
    # Only the new container receives read/execute, never write. No project ACL changes.
    system = Path(os.environ['SystemRoot']) / 'System32'
    subprocess.run([str(system/'icacls.exe'), str(folder), '/grant',
                    '*' + text.value + ':(OI)(CI)RX'], check=True,
                   stdout=subprocess.DEVNULL, creationflags=subprocess.CREATE_NO_WINDOW)
    base = Path(sys.base_prefix)
    dll = 'python%d%d' % sys.version_info[:2]
    for name in ['python.exe', dll+'.dll', 'vcruntime140.dll', 'vcruntime140_1.dll']:
        if name.endswith('_1.dll') and not (base/name).exists():
            continue
        shutil.copyfile(base/name, folder/name)
    (folder/(dll+'._pth')).write_text('runtime.zip\n.\n', encoding='ascii')
    lib = base/'Lib'
    modules = ('abc ast bisect codecs contextlib copyreg enum fnmatch functools genericpath '
               'io ipaddress keyword ntpath operator os pathlib posixpath random reprlib runpy '
               'stat types warnings _collections_abc _weakrefset locale').split()
    if probe:
        modules += ['socket', 'selectors']
        for name in ['_socket.pyd', 'select.pyd']:
            shutil.copyfile(base/'DLLs'/name, folder/name)
    with zipfile.ZipFile(folder/'runtime.zip', 'w') as archive:
        for mod in modules:
            archive.write(lib/(mod+'.py'), mod+'.py')
        for pkg in ['encodings','collections','json','re','urllib','importlib']:
            for f in (lib/pkg).glob('*.py'):
                archive.write(f, f.relative_to(lib))
    for name in ['battle.py','robot_lang.py','duel.py'] + (['sandbox_probe.py'] if probe else []):
        shutil.copyfile(ROOT/name, folder/name)


def launch(folder, sid, job, handles, probe):
    # SECURITY_CAPABILITIES with no network capabilities,
    # atomic job membership, explicit pipe list.
    attrs = [(0x20009, Capabilities(sid=sid)),
             (0x2000D, PTR(job)), (0x20002, (PTR * len(handles))(*handles))]
    size = SIZE()
    init(None, len(attrs), 0, c.byref(size))
    buf = c.create_string_buffer(size.value)
    require(init(buf, len(attrs), 0, c.byref(size)))
    try:
        for key, obj in attrs:
            require(update(buf, 0, key, c.byref(obj), c.sizeof(obj), None, None))
        si = Start(size=c.sizeof(Start), flags=0x100, stdin=handles[0],
                   stdout=handles[1], stderr=handles[2], attributes=c.addressof(buf))
        pi = Process()
        exe = str(folder/'python.exe')
        script = 'sandbox_probe.py' if probe else 'duel.py'
        cmd = c.create_unicode_buffer(subprocess.list2cmdline([exe,'-I','-S','-B','-X','utf8',script]))
        keys = ['APPDATA','LOCALAPPDATA','SystemRoot','TEMP','TMP','USERPROFILE','WINDIR']
        env = c.create_unicode_buffer(''.join(k+'='+os.environ[k]+'\0' for k in keys))
        # EXTENDED_STARTUPINFO_PRESENT | CREATE_UNICODE_ENVIRONMENT | CREATE_NO_WINDOW
        require(create(exe, cmd, None, None, True, 0x08080400, env, str(folder),
                       c.byref(si), c.byref(pi)))
        close(pi.thread)
        return pi.handle
    finally:
        destroy(buf)


def run(probe):
    sid = PTR()
    name = 'PyRobots.'+uuid.uuid4().hex
    register = api(envapi, 'CreateAppContainerProfile', w.LONG, w.LPCWSTR, w.LPCWSTR,
                   w.LPCWSTR, PTR, DWORD, PTR)
    hr = register(name, name, name, None, 0, c.byref(sid))
    if hr:
        raise RuntimeError('AppContainer registration failed: %08x' % (hr & 0xffffffff))
    try:
        return contained(probe, sid)
    finally:
        hr = api(envapi, 'DeleteAppContainerProfile', w.LONG, w.LPCWSTR)(name)
        if hr:
            raise RuntimeError('AppContainer cleanup failed: %08x' % (hr & 0xffffffff))


def contained(probe, sid):
    job = limited_job()
    with tempfile.TemporaryDirectory(prefix='pyrobots-') as tmp:
        folder = Path(tmp)
        stage(folder, sid, probe)
        r, writer = os.pipe()
        reader, out = os.pipe()
        err_reader, err = os.pipe()
        child = None
        try:
            handles = [msvcrt.get_osfhandle(fd) for fd in (r,out,err)]
            for handle in handles:
                os.set_handle_inheritable(handle, True)
            child = launch(folder, sid, job, handles, probe)
            for fd in (r,out,err):
                os.close(fd)
            def pump(fd, stream):
                with os.fdopen(fd,'rb') as pipe:
                    shutil.copyfileobj(pipe, stream, 16384)
                    stream.flush()
            threads = [threading.Thread(target=pump,args=pair) for pair in
                       [(reader,sys.stdout.buffer),(err_reader,sys.stderr.buffer)]]
            for t in threads:
                t.start()
            with os.fdopen(writer,'wb') as dest:
                dest.write(sys.stdin.buffer.read(200000))
            if wait(child, 7000) != 0:
                raise TimeoutError('Worker timed out')
            for t in threads:
                t.join()
            code = DWORD()
            require(api(kernel,'GetExitCodeProcess',w.BOOL,PTR,PTR)(child,c.byref(code)))
            if code.value: print('Worker exit %08x' % code.value, file=sys.stderr)
            return code.value
        finally:
            close(job)
            if child:
                wait(child, 1000)
                close(child)


if __name__ == '__main__':
    sys.exit(run(sys.argv[1:] == ['--probe']))


