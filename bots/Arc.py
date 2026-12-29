# Circle the opponent and back away when cover blocks a grenade.
def think(me):
    e = me.scan()
    me.heading = e.bearing + 65
    me.throttle = 0.85
    me.turret = e.bearing
    me.weapon = "machine_gun"
    blocked_lob = False
    if e.blocked or e.distance > 65:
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
