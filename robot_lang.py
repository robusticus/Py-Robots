"""Small robot-language interpreter. Input is data, never a Python code object."""
import ast
import math
import operator
from types import SimpleNamespace
from battle import Radar, Cover

MATH = {k: getattr(math, k) for k in
        'sin cos tan asin acos atan atan2 radians degrees sqrt hypot copysign floor ceil fabs log exp'.split()}
NUM = dict(abs=abs, int=int, float=float, round=round, range=range, **MATH)
OPS = {ast.Add: operator.add, ast.Sub: operator.sub, ast.Mult: operator.mul,
       ast.Div: operator.truediv, ast.FloorDiv: operator.floordiv,
       ast.Mod: operator.mod, ast.Pow: operator.pow}
CMP = {ast.Eq: operator.eq, ast.NotEq: operator.ne, ast.Lt: operator.lt,
       ast.Gt: operator.gt, ast.LtE: operator.le, ast.GtE: operator.ge,
       ast.Is: operator.is_, ast.IsNot: operator.is_not}
OUTPUT = set('heading throttle turret fire weapon grenade_range lob_angle'.split())
READ = OUTPUT | set('x y hp time ready actual_heading actual_turret arena_size radius max_speed chassis_rate turret_rate actual_elevation elevation_rate recovering obstacles max_lob_angle name vx vy distance bearing blocked height'.split())
METHODS = {'scan', 'can_lob', 'back_away'}


class Fault(ValueError):
    pass


def check(ok, message='Unsupported robot expression'):
    if not ok:
        raise Fault(message)


def number(v):
    check(type(v) in (int, float, bool) and abs(v) <= 1e12, 'Expected a finite number within ±10¹²')
    return v


def sequence(v):
    check(type(v) in (tuple, range) and len(v) <= 64, 'Expected up to 64 items')
    return v


class Return(Exception):
    pass


class Break(Exception):
    pass


class Robot:
    def __init__(self, source):
        check(len(source) <= 12000, 'Source exceeds 12,000 characters')
        try:
            tree = ast.parse(source)
        except SyntaxError as err:
            raise Fault(f'Line {err.lineno}: invalid syntax') from None
        check(sum(1 for _ in ast.walk(tree)) <= 3000, 'Program exceeds 3,000 syntax nodes')
        self.state, self.funcs, self.me = {}, {}, None
        self.steps, self.depth, self.line = 4000, 0, 1
        for n in tree.body:
            if isinstance(n, ast.Import):
                check(len(n.names) == 1 and n.names[0].name == 'math' and not n.names[0].asname,
                      'Only import math is allowed')
            elif isinstance(n, ast.FunctionDef):
                a = n.args
                check(not (a.defaults or a.posonlyargs or a.kwonlyargs or a.vararg or a.kwarg
                           or n.decorator_list or n.returns or any(p.annotation for p in a.args)),
                      'Use plain positional parameters')
                self.funcs[n.name] = n
            elif isinstance(n, ast.Assign):
                self.block([n], self.state, set())
            else:
                raise Fault(f'Line {n.lineno}: expected a function, assignment or import math')
        check('think' in self.funcs and len(self.funcs['think'].args.args) == 1, 'Define think(me)')

    def step(self, n):
        self.line = n.lineno
        self.steps -= 1
        check(self.steps >= 0, 'Decision budget exceeded')

    def __call__(self, me):
        self.steps, self.me = 4000, me
        self.invoke(self.funcs['think'], [me])

    def invoke(self, fn, args):
        check(self.depth < 12, 'Too many nested calls')
        check(len(args) == len(fn.args.args), 'Wrong argument count')
        local = dict(zip((a.arg for a in fn.args.args), args))
        self.depth += 1
        try:
            self.block(fn.body, local, set())
        except Return as r:
            return r.args[0]
        except Break:
            raise Fault('break outside loop') from None
        finally:
            self.depth -= 1

    def assign(self, target, v, env, shared):
        if isinstance(target, ast.Name):
            scope = self.state if target.id in shared else env
            if scope is self.state:
                items = v if type(v) is tuple else (v,)
                check(all(type(x) in (int, float, str, bool, type(None)) for x in items),
                      'Only scalar values or flat tuples can persist')
            scope[target.id] = v
        elif isinstance(target, ast.Tuple):
            check(len(target.elts) == len(sequence(v)), 'Wrong tuple size')
            for t, item in zip(target.elts, v):
                self.assign(t, item, env, shared)
        elif isinstance(target, ast.Attribute):
            key = target.attr
            check(self.me is not None and self.expr(target.value, env) is self.me and key in OUTPUT,
                  'Only robot controls are writable')
            if key == 'weapon':
                check(v in ('machine_gun', 'grenade'), 'Unknown weapon')
            elif key == 'fire':
                check(type(v) is bool, 'fire must be True or False')
            elif key != 'lob_angle' or v is not None:
                number(v)
            setattr(self.me, key, v)
        else:
            raise Fault('Unsupported assignment')

    def block(self, body, env, shared):
        for n in body:
            self.step(n)
            if isinstance(n, ast.Global):
                shared.update(n.names)
            elif isinstance(n, ast.Assign):
                value = self.expr(n.value, env)
                for t in n.targets:
                    self.assign(t, value, env, shared)
            elif isinstance(n, ast.AugAssign):
                v = self.binary(n.op, self.expr(n.target, env), self.expr(n.value, env))
                self.assign(n.target, v, env, shared)
            elif isinstance(n, ast.If):
                self.block(n.body if self.expr(n.test, env) else n.orelse, env, shared)
            elif isinstance(n, ast.For):
                for item in sequence(self.expr(n.iter, env)):
                    self.assign(n.target, item, env, shared)
                    try:
                        self.block(n.body, env, shared)
                    except Break:
                        break
                else:
                    self.block(n.orelse, env, shared)
            elif isinstance(n, ast.Break):
                raise Break()
            elif isinstance(n, ast.Return):
                raise Return(self.expr(n.value, env) if n.value else None)
            elif isinstance(n, ast.Expr):
                self.expr(n.value, env)
            elif not isinstance(n, ast.Pass):
                raise Fault('Unsupported statement: ' + type(n).__name__)

    def binary(self, op, a, b):
        number(a)
        number(b)
        check(type(op) in OPS)
        if isinstance(op, ast.Pow):
            check(abs(b) <= 12, 'Exponent too large')
        return number(OPS[type(op)](a, b))

    def expr(self, n, env):
        self.step(n)
        ev = lambda node: self.expr(node, env)
        if isinstance(n, ast.Constant):
            v = n.value
            if v is None or (type(v) is str and len(v) <= 80):
                return v
            return number(v)
        if isinstance(n, ast.Name):
            if n.id in env:
                return env[n.id]
            check(n.id in self.state, 'Unknown variable')
            return self.state[n.id]
        if isinstance(n, ast.Attribute):
            if isinstance(n.value, ast.Name) and n.value.id == 'math' and n.attr in ('pi','tau','e'):
                return getattr(math, n.attr)
            v = ev(n.value)
            check(type(v) in (Radar, Cover, SimpleNamespace) and n.attr in READ, 'Unknown sensor')
            value = getattr(v, n.attr)
            return tuple(value) if n.attr == 'obstacles' else value
        if isinstance(n, ast.BinOp):
            return self.binary(n.op, ev(n.left), ev(n.right))
        if isinstance(n, ast.UnaryOp):
            v = ev(n.operand)
            if isinstance(n.op, ast.Not):
                return not v
            check(type(n.op) in (ast.USub, ast.UAdd))
            return -number(v) if isinstance(n.op, ast.USub) else +number(v)
        if isinstance(n, ast.IfExp):
            return ev(n.body if ev(n.test) else n.orelse)
        if isinstance(n, ast.BoolOp):
            for x in n.values:
                v = ev(x)
                if bool(v) == isinstance(n.op, ast.Or):
                    break
            return v
        if isinstance(n, ast.Compare):
            a = ev(n.left)
            for op, x in zip(n.ops, n.comparators):
                b = ev(x)
                check(type(op) in CMP and type(a) is not tuple and type(b) is not tuple)
                if not CMP[type(op)](a, b):
                    return False
                a = b
            return True
        if isinstance(n, (ast.Tuple, ast.List)):
            items = sequence(tuple(map(ev, n.elts)))
            check(all(type(x) is not tuple for x in items), 'Nested sequences are disabled')
            return items
        if isinstance(n, ast.Subscript):
            return sequence(ev(n.value))[number(ev(n.slice))]
        if isinstance(n, ast.GeneratorExp):
            check(len(n.generators) == 1)
            g = n.generators[0]
            check(isinstance(g.target, ast.Name) and not g.ifs and not g.is_async)
            result = []
            for v in sequence(ev(g.iter)):
                value = self.expr(n.elt, {**env, g.target.id:v})
                check(type(value) is not tuple)
                result.append(value)
            return tuple(result)
        if isinstance(n, ast.Call):
            fn = n.func
            args = list(map(ev, n.args))
            if isinstance(fn, ast.Attribute):
                check(not n.keywords)
                if isinstance(fn.value, ast.Name) and fn.value.id == 'math':
                    check(fn.attr in MATH, 'Unsupported math function')
                    return number(MATH[fn.attr](*map(number, args)))
                check(self.me is not None and ev(fn.value) is self.me and fn.attr in METHODS,
                      'Only sensor methods are allowed')
                self.steps -= 20
                return getattr(self.me, fn.attr)(*map(number, args))
            check(isinstance(fn, ast.Name))
            key = fn.id
            if key in ('min','max'):
                items = sequence(args[0]) if len(args) == 1 else args
                rank = number
                if n.keywords:
                    kw = n.keywords[0]
                    f = kw.value
                    check(len(n.keywords)==1 and kw.arg=='key' and isinstance(f, ast.Lambda)
                          and len(f.args.args)==1)
                    rank = lambda v: number(self.expr(f.body, {**env, f.args.args[0].arg:v}))
                return (min if key=='min' else max)(items, key=rank)
            check(not n.keywords)
            if key in self.funcs:
                return self.invoke(self.funcs[key], args)
            if key in ('any','all','len') and len(args)==1:
                return {'any':any,'all':all,'len':len}[key](sequence(args[0]))
            check(key in ('abs','int','float','round','range'), 'Function not available')
            if key == 'round' and len(args)>1:
                check(abs(number(args[1])) <= 12)
            result = NUM[key](*map(number, args))
            return sequence(result) if key == 'range' else number(result)
        raise Fault('Unsupported expression: ' + type(n).__name__)
