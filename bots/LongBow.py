# Strafe while adjusting grenade elevation to reach opponents behind cover.
def think(me):
    enemy = me.scan()
    me.turret = enemy.bearing
    side = 1 if int(me.time / 0.8) % 2 else -1
    me.heading = enemy.bearing + side * 90
    me.throttle = 0.65
    me.weapon = "machine_gun"
    me.lob_angle = None

    if enemy.blocked:
        # A camper is likely to stay in the shadow of the same obstacle.
        me.weapon = "grenade"
        me.grenade_range = enemy.distance
        me.throttle = 1
        if not me.can_lob():
            me.lob_angle = me.max_lob_angle
        if not me.can_lob():
            me.back_away()
            return
    me.fire = True


