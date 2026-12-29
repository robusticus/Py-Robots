"""Trusted test program staged only by the launcher's --probe mode."""
import os
import socket
import sys
import json

checks = {}
for key, target, mode in [('private', sys.stdin.readline().strip(), 'rb'),
                          ('runtime', 'battle.py', 'r+b')]:
    try:
        open(target, mode).close()
        checks[key] = False
    except PermissionError:
        checks[key] = True
with socket.socket() as sock:
    sock.settimeout(1)
    checks['network'] = sock.connect_ex(('127.0.0.1', 8794))
try:
    child = os.spawnl(os.P_NOWAIT, sys.executable, sys.executable, '-V')
    checks['process'] = False
except OSError:
    checks['process'] = True
try:
    block = bytearray(140*1024*1024)
    checks['memory'] = False
except MemoryError:
    checks['memory'] = True
print(json.dumps(checks))
