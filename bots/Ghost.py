# Orbit at range and lead grenade shots using the target velocity.
import math

def think(me):
    e = me.scan()
    me.heading = e.bearing - 105
    me.throttle = 0.65
    me.turret = e.bearing
    me.weapon = "machine_gun"
    blocked_lob = False
    if e.blocked or e.distance > 32:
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
