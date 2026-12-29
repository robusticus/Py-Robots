# Use cover and lateral movement to break the opponent’s line of fire.
import math

side = 1

def waypoint(me, x, y):
    # Leave half a unit between the hull and the wall.
    edge = me.radius + 0.5
    return (max(edge, min(me.arena_size-edge, x)),
            max(edge, min(me.arena_size-edge, y)))

def safe_throttle(me):
    # Predict the chassis arc over the three physics ticks before think runs again.
    # Shorten the turning radius by slowing down, or pivot if necessary.
    turn = (me.heading-me.actual_heading+180)%360-180
    for scale in (1, 0.5, 0.25):
        x, y = me.x, me.y
        step = me.max_speed * me.throttle * scale / 30
        for tick in (1, 2, 3):
            limit = me.chassis_rate * tick / 30
            angle = math.radians(me.actual_heading + max(-limit, min(limit, turn)))
            x += step * math.cos(angle)
            y += step * math.sin(angle)
            if min(x, y, me.arena_size-x, me.arena_size-y) < me.radius:
                break
            if any(math.hypot(x-p.x, y-p.y) < p.radius+me.radius for p in me.obstacles):
                break
        else:
            return me.throttle * scale
    return 0

def think(me):
    global side, destination
    enemy = me.scan()
    # Stay in the obstacle's shadow, with room to lob over the near edge.
    cover = min(me.obstacles, key=lambda p: math.hypot(p.x-me.x, p.y-me.y))
    away = math.atan2(cover.y-enemy.y, cover.x-enemy.x)
    radius = cover.radius + 12
    x = cover.x + radius * math.cos(away)
    y = cover.y + radius * math.sin(away)
    # Traverse the shadow before reversing, even if the enemy shifts slightly.
    tx, ty = -math.sin(away), math.cos(away)
    lateral = (me.x-x)*tx + (me.y-y)*ty
    span = cover.radius * 0.8
    destination = waypoint(me, x+side*(span+1)*tx, y+side*(span+1)*ty)
    if side*lateral >= span or math.hypot(destination[0]-me.x, destination[1]-me.y) < 1:
        side = -side
        destination = waypoint(me, x+side*(span+1)*tx, y+side*(span+1)*ty)
    x, y = destination
    dx, dy = x-me.x, y-me.y
    me.heading = math.degrees(math.atan2(dy, dx))
    me.throttle = min(1, math.hypot(dx, dy)/2)

    # Take a tangent when a straight approach would drive into cover.
    cx, cy = cover.x-me.x, cover.y-me.y
    distance = math.hypot(cx, cy)
    turn_radius = me.max_speed * me.throttle / math.radians(me.chassis_rate)
    clearance = cover.radius + me.radius + turn_radius
    tangent = math.asin(min(1, clearance/distance))
    center = math.atan2(cy, cx)
    turn = (math.radians(me.heading)-center+math.pi) % (2*math.pi)-math.pi
    if abs(turn) < tangent and math.hypot(dx, dy) > distance-clearance:
        me.heading = math.degrees(center + math.copysign(tangent, turn))

    # Reverse the tracks for the return leg instead of spinning in place.
    if abs((me.heading-me.actual_heading+180)%360-180) > 90:
        me.heading += 180
        me.throttle *= -1

    me.turret = enemy.bearing
    me.weapon = "machine_gun"
    me.fire = True
    blocked_lob = False
    if enemy.blocked:
        me.weapon = "grenade"
        t = enemy.distance / 60
        dx = enemy.x + enemy.vx*t - me.x
        dy = enemy.y + enemy.vy*t - me.y
        me.turret = math.degrees(math.atan2(dy, dx))
        me.grenade_range = math.hypot(dx, dy)
        blocked_lob = not me.can_lob()
        me.fire = not blocked_lob and me.grenade_range > 16
    strafe = me.heading, me.throttle
    if me.back_away(blocked_lob) and not safe_throttle(me):
        # Keep strafing if retreat would pin us against a wall.
        me.heading, me.throttle = strafe
    me.throttle = safe_throttle(me)
