"""Check Python syntax without running the submitted strategy."""
import json
import sys

source = sys.stdin.read()
try:
    compile(source, "robot.py", "exec")
except SyntaxError as error:
    result = {"ok": False, "message": error.msg, "line": error.lineno, "column": error.offset}
except (ValueError, OverflowError, RecursionError) as error:
    result = {"ok": False, "message": str(error)}
else:
    result = {"ok": True}
print(json.dumps(result))
