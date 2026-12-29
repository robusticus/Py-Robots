# Alternate fast strafing runs and lead shots against moving targets.
import math

def think(me):
    e = me.scan()
    side = 1 if int(me.time) % 2 else -1
    me.heading = e.bearing + side * 85
    me.throttle = 1
    me.turret = e.bearing
    me.weapon = "machine_gun"
    blocked_lob = False
    if e.blocked or e.distance > 52:
        me.weapon = "grenade"
        t = e.distance / 60
        dx = e.x + e.vx * t - me.x
        dy = e.y + e.vy * t - me.y
        me.turret = math.degrees(math.atan2(dy, dx))
        me.grenade_range = math.hypot(dx, dy)
        blocked_lob = not me.can_lob()
    retreating = me.back_away(blocked_lob)
    if blocked_lob:
        if retreating or e.blocked:
            return
        me.weapon = "machine_gun"
        me.turret = e.bearing
    me.fire = True
