# A starter bot that circles, fires at close range and lobs over cover.
def think(me):
    target = me.scan()
    me.heading = target.bearing + 80
    me.throttle = 1
    me.turret = target.bearing
    if target.blocked or target.distance > 65:
        me.weapon = "grenade"
        me.grenade_range = target.distance
        if not me.can_lob():
            me.back_away(True)
            return
    else:
        me.weapon = "machine_gun"
    me.fire = True
