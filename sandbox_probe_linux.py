"""Trusted startup and test program. Never mounted in a match or syntax check."""
import errno
import json
import os
import resource
import socket
import sys
import time


def denied(operation, errors=(errno.EPERM,)):
    try:
        operation()
    except OSError as exc:
        return exc.errno in errors
    return False


def fork():
    if os.fork() == 0:
        os._exit(1)


def memory_limited():
    try:
        bytearray(140 * 1024 * 1024)
    except MemoryError:
        return True
    return False


request = sys.stdin.read()
if request == 'cpu':
    while True:
        pass
if request == 'wall':
    time.sleep(30)

checks = {
    'pid': os.getpid() == 1 and os.getppid() == 0,
    'unprivileged': os.geteuid() != 0 and os.getegid() != 0,
    'environment': not os.environ,
    'private': denied(lambda: open(request, 'rb'), (errno.ENOENT,)),
    'filesystem': all(not os.path.exists(p) for p in
                      ('/proc', '/sys', '/dev', '/home', '/etc', '/mnt', '/run', '/tmp')),
    'runtime': os.path.isfile('battle.py') and denied(
        lambda: open('battle.py', 'r+b'), (errno.EPERM, errno.EROFS)),
    'write': denied(lambda: open('/app/test', 'xb'), (errno.EPERM, errno.EROFS)),
    'ipv4': denied(socket.socket),
    'ipv6': denied(lambda: socket.socket(socket.AF_INET6)),
    'unix': denied(lambda: socket.socket(socket.AF_UNIX)),
    'process': denied(fork, (errno.EPERM, errno.EAGAIN)),
    'exec': denied(lambda: os.execv('/bin/false', ['false'])),
    'address_space': resource.getrlimit(resource.RLIMIT_AS) == (128 * 1024 * 1024,) * 2,
    'memory': memory_limited(),
    'cpu': resource.getrlimit(resource.RLIMIT_CPU) == (5, 5),
    'process_limit': resource.getrlimit(resource.RLIMIT_NPROC) == (1, 1),
    'file_limit': resource.getrlimit(resource.RLIMIT_FSIZE) == (0, 0),
}
print(json.dumps(dict(checks, ok=all(checks.values()))))
