# Close the gap for machine gun fire while keeping room to maneuver.
def think(me):
    e = me.scan()
    me.heading = e.bearing
    me.throttle = 1 if e.distance > 17 else -0.4
    me.turret = e.bearing
    me.weapon = "machine_gun"
    blocked_lob = False
    if e.blocked or e.distance > 100:
        me.weapon = "grenade"
        me.grenade_range = e.distance
        blocked_lob = not me.can_lob()
    retreating = me.back_away(blocked_lob)
    if blocked_lob:
        if retreating or e.blocked:
            return
        me.weapon = "machine_gun"
        me.turret = e.bearing
    me.fire = True
