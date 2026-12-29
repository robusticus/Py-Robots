"""Deterministic battles. Only load trusted bot files."""
import json
import math
import runpy
import random
from collections import namedtuple
import sys

from pathlib import Path
from types import SimpleNamespace

ROOT = Path(__file__).resolve().parent
FPS = 30
SIZE = 170
MAX_SPEED = 15.4
TURRET_RATE = 240
CHASSIS_RATE = TURRET_RATE
ELEVATION_RATE = 90
REBOUND_TICKS = 16


def turn_delta(current, target):
    return (target-current+180) % 360 - 180


def turn_toward(current, target, rate):
    step = rate/FPS
    delta = turn_delta(current,target)
    if abs(delta) <= step:
        return target % 360
    return (current + math.copysign(step,delta)) % 360


def distance(a, b):
    return math.hypot(a.x-b.x, a.y-b.y)


def angle(a, b):
    return math.degrees(math.atan2(b.y-a.y, b.x-a.x))


SPAWNS = ((32*SIZE/200, 52*SIZE/200), (168*SIZE/200, 148*SIZE/200))
RADIUS = 4.4
# Shared track footprint in models.js. Keep the circular hull for the
# center of each face and use the oriented tracks for corner contacts.
TRACK_HALF_LENGTH = 4.25
TRACK_HALF_WIDTH = 4.08  # Track center 3.18 + half the 1.8-wide tread.
TRACK_REACH = math.hypot(TRACK_HALF_LENGTH, TRACK_HALF_WIDTH)
CONTACT_DISTANCE = 9
BLAST = 16
Cover = namedtuple('Cover', 'x y radius height', defaults=[10])


MAX_LOB_ANGLE = 75
Flight = namedtuple('Flight', 'duration dx dy stop curve blocker')


def arc_height(f, curve):
    return (1-f)*(4+f*curve)


def first_contact(origin, dx, dy, curve, obstacles):
    """Fraction of flight until impact with a cylinder wall, lid or floor."""
    length = math.hypot(dx, dy)
    if not length:
        return 1.0, None
    stop, blocker = 1.0, None
    for p in obstacles:
        x, y = p.x-origin.x, p.y-origin.y
        along = (x*dx+y*dy)/length
        disc = p.radius**2 - ((x*dy-y*dx)/length)**2
        if disc < 0:
            continue
        enter = max(0, (along-math.sqrt(disc))/length)
        leave = min(stop, (along+math.sqrt(disc))/length)
        if enter > leave:
            continue
        if arc_height(enter,curve) <= p.height:
            stop, blocker = enter, p
        elif arc_height(leave,curve) <= p.height:
            # Inside the footprint, descending through the top.
            lo, hi = enter, leave
            for _ in range(30):
                mid = (lo+hi)/2
                if arc_height(mid,curve) > p.height:
                    lo = mid
                else:
                    hi = mid
            stop, blocker = hi, p
    return stop, blocker


def launch_profile(origin, heading, requested, lob_angle):
    dx,dy = math.cos(math.radians(heading)),math.sin(math.radians(heading))
    length = min(max(0,requested),wall_range(origin,dx,dy))
    duration = max(1,math.ceil(length*FPS/60))
    if lob_angle is None:
        elevation = min(MAX_LOB_ANGLE, math.degrees(math.atan2(32+duration*.48,length)))
    else:
        elevation = max(0,min(MAX_LOB_ANGLE,lob_angle))
    # Height at launch is 4. Initial vertical slope equals tan(elevation).
    curve = 4+length*math.tan(math.radians(elevation))
    if lob_angle is not None:
        duration = max(duration,math.ceil(FPS*math.sqrt(2*curve/60)))
    return duration,dx*length,dy*length,curve,elevation


def trajectory(origin, heading, requested, obstacles, lob_angle=None):
    duration,dx,dy,curve,_ = launch_profile(origin,heading,requested,lob_angle)
    stop, blocker = first_contact(origin,dx,dy,curve,obstacles)
    return Flight(duration,dx,dy,stop,curve,blocker)


COVER_RADIUS = 9
MIN_WALL_GAP = 24  # Clear space from the cylinder edge to the arena wall.
MIN_COVER_GAP = 24  # Clear space between the edges of two cylinders.


def layout(seed=None):
    rng = random.Random(seed)
    blocks = []
    inset = COVER_RADIUS + MIN_WALL_GAP
    while len(blocks) < 4:
        x, y = rng.randint(inset, SIZE-inset), rng.randint(inset, SIZE-inset)
        pair = [Cover(x, y, COVER_RADIUS), Cover(SIZE-x, SIZE-y, COVER_RADIUS)]
        if distance(*pair) < 2*COVER_RADIUS + MIN_COVER_GAP:
            continue
        if all(math.hypot(p.x-a, p.y-b) >= 29 for p in pair for a,b in SPAWNS) and all(
                distance(p,q) >= p.radius + q.radius + MIN_COVER_GAP
                for p in pair for q in blocks):
            blocks.extend(pair)
    return tuple(blocks)


def ray_distance(origin, obj, radius, dx, dy):
    """First intersection of a unit ray with a circle."""
    x, y = obj.x-origin.x, obj.y-origin.y
    along = x*dx + y*dy
    disc = radius**2 - (x*dy-y*dx)**2
    if disc < 0 or along < 0:
        return math.inf
    return max(0, along-math.sqrt(disc))


def wall_range(b, dx, dy):
    return min(((SIZE if v > 0 else 0)-p)/v
               for p,v in [(b.x,dx),(b.y,dy)] if abs(v)>1e-10)


def mg_damage(d):
    """Linear falloff from touching chassis to one arena width."""
    fraction = (d-CONTACT_DISTANCE)/(SIZE-CONTACT_DISTANCE)
    return round(1.0 - 0.2*max(0, min(1, fraction)), 2)


def splash(d):
    return round(10*max(0, min(1, (BLAST-d)/(BLAST-RADIUS))), 2)


class Radar:
    def __init__(self, bot, bots, tick, obstacles):
        self.x, self.y, self.hp = bot.x, bot.y, bot.hp
        self.time = tick/FPS
        self._tick = tick
        self.ready = tick >= bot.reload
        self.heading, self.throttle = bot.heading, bot.throttle
        self.turret, self.weapon = bot.turret, bot.weapon
        self.actual_heading, self.actual_turret = bot.body, bot.aim
        self.arena_size, self.radius, self.max_speed = SIZE, RADIUS, MAX_SPEED
        self.chassis_rate, self.turret_rate = CHASSIS_RATE, TURRET_RATE
        self.actual_elevation, self.elevation_rate = bot.elevation, ELEVATION_RATE
        self.recovering = getattr(bot, 'rebound', 0) > 0
        self._retreat = None if self.recovering else getattr(bot, 'retreat', None)
        self.grenade_range, self.fire = bot.range, False
        self.obstacles = obstacles
        self.lob_angle = bot.lob_angle
        self.max_lob_angle = MAX_LOB_ANGLE
        self._contacts = []
        for b in bots:
            if b is bot or b.hp <= 0:
                continue
            d = distance(bot, b)
            dx, dy = (b.x-bot.x)/d, (b.y-bot.y)/d
            blocked = any(ray_distance(bot, p, p.radius, dx, dy) < d-RADIUS for p in obstacles)
            self._contacts.append(SimpleNamespace(name=b.name, x=b.x, y=b.y, hp=b.hp,
                vx=b.vx, vy=b.vy, distance=d, bearing=angle(bot,b), blocked=blocked))

    def can_lob(self):
        """Check the currently selected turret angle and landing range."""
        shot = trajectory(self,self.turret,self.grenade_range,self.obstacles,self.lob_angle)
        return shot.stop == 1 and math.hypot(shot.dx,shot.dy)+1e-8 >= self.grenade_range

    def back_away(self, blocked_lob=None):
        """Without arguments, steer once. Pass a flag each decision for a timed retreat."""
        if blocked_lob is not None:
            if self.recovering:
                return False
            if self._retreat:
                start, heading, throttle = self._retreat
                if self._tick - start < FPS // 2:
                    self.heading, self.throttle = heading, throttle
                    return True
                # Let the normal strategy clear the post before another retreat.
                if self._tick - start < 3 * FPS:
                    return False
            if not blocked_lob:
                return False
        shot = trajectory(self,self.turret,self.grenade_range,self.obstacles,self.lob_angle)
        if shot.blocker and shot.stop <= .5:
            away = angle(shot.blocker,self)
            reverse = abs(turn_delta(self.actual_heading,away)) > 90
            self.heading = (away+180 if reverse else away) % 360
            self.throttle = -1 if reverse else 1
            if blocked_lob is not None:
                self._retreat = (self._tick, self.heading, self.throttle)
            return True
        return False

    def scan(self, heading=0, width=360):
        visible = (c for c in self._contacts if abs((c.bearing-heading+180)%360-180) <= width/2)
        return min(visible, key=lambda c: c.distance, default=None)


def bounce(b, nx, ny, wall=False):
    """Start one powered rebound, independent of the approach speed."""
    tangent = b.vy*nx - b.vx*ny
    side = -1 if tangent < -1e-8 else 1
    if wall:
        if nx and ny:
            # At a corner both axes must point into the arena.
            side = 0
        else:
            along = (b.y-SIZE/2)*nx - (b.x-SIZE/2)*ny
            if abs(along) >= SIZE/2-3*RADIUS:
                side = -1 if along > 0 else 1
    b.kick_x = (nx - side*ny)*2*RADIUS
    b.kick_y = (ny + side*nx)*2*RADIUS
    b.rebound = REBOUND_TICKS


def track_contact(b, p):
    """Test the post against the rotated chassis, including turns in place."""
    x, y = p.x-b.x, p.y-b.y
    if x*x+y*y > (p.radius+TRACK_REACH)**2+1e-9:
        return False
    angle = math.radians(getattr(b, 'body', 0))
    c, s = math.cos(angle), math.sin(angle)
    forward = max(0, abs(x*c+y*s)-TRACK_HALF_LENGTH)
    lateral = max(0, abs(y*c-x*s)-TRACK_HALF_WIDTH)
    return forward**2+lateral**2 <= p.radius**2+1e-9


def advance(b, obstacles, bumps):
    # Integrate a linearly decreasing speed. The weights sum to one, so
    # holding the throttle into a bumper cannot shorten its displacement.
    remaining = getattr(b, 'rebound', 0)
    if remaining:
        weight = (2*remaining-1)/REBOUND_TICKS**2
        b.vx, b.vy = b.kick_x*weight*FPS, b.kick_y*weight*FPS
        b.rebound -= 1

    dx, dy = b.vx/FPS, b.vy/FPS
    length = math.hypot(dx,dy)
    if not remaining:
        for index, p in enumerate(obstacles):
            if track_contact(b, p):
                d = distance(b, p)
                if d:
                    bounce(b, (b.x-p.x)/d, (b.y-p.y)/d)
                    bumps.add(index)
                    return
    if not length:
        wall_bounce(b, bumps)
        return
    # Sweep the chassis center against expanded posts. Even a tangent
    # between two clear frame endpoints counts as contact.
    ux, uy = dx/length, dy/length
    for index,p in enumerate(obstacles):
        x, y = p.x-b.x, p.y-b.y
        along = x*ux+y*uy
        radius = RADIUS+p.radius
        if along < -1e-9 or along > radius+length:
            continue
        disc = radius**2-(x*uy-y*ux)**2
        if disc < -1e-9:
            continue
        hit = max(0, along-math.sqrt(max(0,disc)))
        if hit <= length+1e-9:
            b.x += hit*ux
            b.y += hit*uy
            bounce(b,(b.x-p.x)/radius,(b.y-p.y)/radius)
            bumps.add(index)
            return
    b.x += dx
    b.y += dy
    wall_bounce(b, bumps)


def wall_bounce(b, bumps):
    nx = 1 if b.x <= RADIUS else -1 if b.x >= SIZE-RADIUS else 0
    ny = 1 if b.y <= RADIUS else -1 if b.y >= SIZE-RADIUS else 0
    if not (nx or ny):
        return
    bounce(b,nx,ny,wall=True)
    # Negative IDs follow the viewer's +Y, +X, -Y, -X wall order.
    if nx:
        bumps.add(-4 if nx > 0 else -2)
    if ny:
        bumps.add(-3 if ny > 0 else -1)


def move(bots, obstacles):
    bumps = set()
    for b in bots:
        advance(b, obstacles, bumps)
    # Resolve robot pushes, including a stationary robot pushed into cover.
    for iteration in range(12):
        for b in bots:
            if iteration and not getattr(b,'rebound',0):
                wall_bounce(b, bumps)
            b.x = max(RADIUS,min(SIZE-RADIUS,b.x))
            b.y = max(RADIUS,min(SIZE-RADIUS,b.y))
            for index,p in enumerate(obstacles):
                d = distance(p,b)
                inside = d <= p.radius+RADIUS+1e-9
                if inside or (not getattr(b,'rebound',0) and track_contact(b,p)):
                    nx,ny = ((b.x-p.x)/d,(b.y-p.y)/d) if d else (1,0)
                    if not getattr(b,'rebound',0):
                        bounce(b,nx,ny)
                        bumps.add(index)
                    if inside:
                        b.x, b.y = p.x+nx*(p.radius+RADIUS), p.y+ny*(p.radius+RADIUS)
        b,c = bots
        d = distance(b,c)
        if d >= CONTACT_DISTANCE-1e-9:
            break
        dx,dy = ((c.x-b.x)/d,(c.y-b.y)/d) if d else (1,0)
        for unit,sign in [(b,-1),(c,1)]:
            unit.x += sign*(CONTACT_DISTANCE-d)*dx/2
            unit.y += sign*(CONTACT_DISTANCE-d)*dy/2
    return sorted(bumps)


def simulate(paths, obstacles=None, *, controllers=None):
    if len(paths) != 2:
        raise ValueError('Matches require exactly two bots')
    if obstacles is None:
        obstacles = layout()
    bots, shots, frames = [], [], []
    for path, (x,y) in zip(paths, SPAWNS):
        name, think = ((path.stem, runpy.run_path(str(path))['think']) if controllers is None
                       else (path, controllers[len(bots)]))
        bots.append(SimpleNamespace(name=name, think=think,
                    x=x,y=y,hp=100,vx=0,vy=0,body=0,aim=0,reload=0,
                    throttle=0,weapon='grenade',range=50,lob_angle=None,elevation=0,
                    kick_x=0,kick_y=0))
    for i,b in enumerate(bots):
        b.heading = b.body = i*180
        b.turret = b.aim = angle(b,bots[1-i]) % 360
    for tick in range(90*FPS):
        hits, tracers, blasts, airborne = [], [], [], []
        if any(b.hp<=0 for b in bots):
            break
        if tick % 3 == 0:
            controls = [Radar(b,bots,tick,obstacles) for b in bots]
            for b,me in zip(bots,controls):
                b.think(me)
            for i,(b,me) in enumerate(zip(bots,controls)):
                if me.weapon not in ('grenade','machine_gun'):
                    raise ValueError(f'{b.name}: unknown weapon {me.weapon}')
                b.heading, b.turret = me.heading%360, me.turret%360
                b.retreat = me._retreat
                b.fire = me.fire
                b.throttle = max(-1,min(1,me.throttle))
                b.lob_angle = None if me.lob_angle is None else max(0,min(MAX_LOB_ANGLE,me.lob_angle))
                b.weapon, b.range = me.weapon, max(0,me.grenade_range)
        for i,b in enumerate(bots):
            b.body = turn_toward(b.body,b.heading,CHASSIS_RATE)
            b.aim = turn_toward(b.aim,b.turret,TURRET_RATE)
            target = (launch_profile(b,b.turret,b.range,b.lob_angle)[-1]
                      if b.weapon == 'grenade' else 0)
            b.elevation = turn_toward(b.elevation,target,ELEVATION_RATE)
            b.vx = b.throttle*MAX_SPEED*math.cos(math.radians(b.body))
            b.vy = b.throttle*MAX_SPEED*math.sin(math.radians(b.body))
            if b.fire and tick >= b.reload and b.aim == b.turret and b.elevation == target:
                b.fire = False
                dx,dy = math.cos(math.radians(b.aim)),math.sin(math.radians(b.aim))
                limit = wall_range(b,dx,dy)
                if b.weapon == 'machine_gun':
                    b.reload = tick+3
                    enemy = bots[1-i]
                    for p in obstacles:
                        limit = min(limit,ray_distance(b,p,p.radius,dx,dy))
                    impact = ray_distance(b,enemy,RADIUS,dx,dy)
                    if impact < limit:
                        limit = impact
                        hits.append([1-i,i,mg_damage(distance(b,enemy))])
                    tracers.append([b.x,b.y,b.x+dx*limit,b.y+dy*limit,i])
                else:
                    b.reload = tick+24
                    shots.append((tick,i,b.x,b.y,trajectory(b,b.aim,b.range,obstacles,b.lob_angle)))
        bumps = move(bots,obstacles)
        for shot in shots[:]:
            start,owner,x,y,flight = shot
            duration,dx,dy,stop,curve,_ = flight
            f = min(stop,(tick-start+1)/duration)
            x,y = x+f*dx,y+f*dy
            height = arc_height(f,curve)
            if f < stop:
                airborne.append([round(x,2),round(y,2),owner,round(height,2)])
                continue
            shots.remove(shot)
            blasts.append([x,y,BLAST,height])
            for j,b in enumerate(bots):
                damage = splash(math.hypot(b.x-x,b.y-y,height))
                if damage:
                    hits.append([j,owner,damage])
        for victim,_,damage in hits:
            bots[victim].hp = max(0,round(bots[victim].hp-damage,2))
        frames.append([[[round(b.x,2),round(b.y,2),round(b.body,2),round(b.aim,2),b.hp,b.weapon,round(b.elevation,2)]
                        for b in bots], airborne,hits,tracers,blasts,bumps])
    return frames



def tournament(paths, series_rounds=3):
    if series_rounds not in (1, 3, 5, 7, 9):
        raise ValueError('Invalid series length')
    matches = []
    losses = [0] * len(paths)

    def duel(stage, a, b):
        games = []
        score = [0, 0]
        for index in range(series_rounds):
            blocks = layout()
            frames = simulate([paths[a], paths[b]], blocks)
            hp = [unit[4] for unit in frames[-1][0]]
            if hp[0] == hp[1]:
                winner, loser = sorted((a, b))
                reason = 'seed tiebreak'
            else:
                winner, loser = (a, b) if hp[0] > hp[1] else (b, a)
                reason = 'HP decision' if min(hp) else 'KO'
            score[0 if winner == a else 1] += 1
            games.append(dict(stage=f'{stage} · Game {index+1}/{series_rounds}', obstacles=blocks,
                              pair=[a,b], frames=frames, winner=winner, reason=reason,
                              losses=losses.copy(), seriesRound=index+1, seriesTotal=series_rounds))
        winner, loser = (a, b) if score[0] > score[1] else (b, a)
        for game in games:
            game.update(seriesWinner=winner, seriesScore=score)
        matches.extend(games)
        losses[loser] += 1
        return winner, loser

    if len(paths) == 6:
        left, l1 = duel('Upper play-in 1', 2, 3)
        right, l2 = duel('Upper play-in 2', 4, 5)
        a, l3 = duel('Upper semifinal 1', 0, left)
        b, l4 = duel('Upper semifinal 2', 1, right)
        c, _ = duel('Lower round 1A', l1, l4)
        d, _ = duel('Lower round 1B', l2, l3)
        c, _ = duel('Lower semifinal', c, d)
    elif len(paths) in (4,5):
        fourth = 3
        if len(paths) == 5:
            fourth, extra = duel('Upper play-in', 3, 4)
        a, c = duel('Upper semifinal 1', 0, 1)
        b, d = duel('Upper semifinal 2', 2, fourth)
        if len(paths) == 5:
            c, _ = duel('Lower play-in', c, extra)
        c, _ = duel('Lower semifinal', c, d)
    elif len(paths) == 3:
        a = 0
        b, c = duel('Upper semifinal', 1, 2)
    elif len(paths) == 2:
        a, b = 0, 1
    else:
        raise ValueError('Expected 2 to 6 bots')
    upper, lower = duel('Upper final', a, b)
    if len(paths) > 2:
        lower, _ = duel('Lower final', lower, c)
    winner, _ = duel('Grand final', upper, lower)
    if winner == lower:
        duel('Final reset', lower, upper)
    return matches


if __name__ == '__main__':
    paths = sorted((ROOT/'bots').glob('*.py'))
    if not 2 <= len(paths) <= 6:
        sys.exit('Place 2 to 6 Python files in bots/')
    matches = tournament(paths)
    for m in matches:
        print(m['stage'], ' vs '.join(paths[i].stem for i in m['pair']),
              '->', paths[m['winner']].stem, m['reason'], round(len(m['frames'])/FPS, 1))
    offline = ROOT / 'offline'
    viewer = offline / 'viewer.bundle.js'
    if not viewer.exists():
        import subprocess
        subprocess.run(['node', str(offline / 'build.cjs'), '--viewer-only'], check=True)
    page = (offline/'arena.html').read_text(encoding='utf8').replace('/*VIEWER*/', viewer.read_text(encoding='utf8'))
    output = offline/'Battle.html'
    output.write_text(page.replace('ARENA_SIZE', str(SIZE)).replace('/*DATA*/',json.dumps([[p.stem for p in paths],matches])),encoding='utf8')
    if '--headless' not in sys.argv:
        import webbrowser
        webbrowser.open(output.as_uri())





