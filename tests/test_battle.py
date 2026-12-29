# Exercise physics, bumper recovery, aiming and tournament rules with deterministic scenarios.
import unittest
from unittest.mock import patch
from types import SimpleNamespace
import battle as game


def still(me):
    pass


def shoot(me):
    e = me.scan()
    me.weapon = "machine_gun"
    me.turret = e.bearing
    me.fire = True


def lob(me):
    shoot(me)
    me.weapon = "grenade"
    me.grenade_range = me.scan().distance


class CombatTests(unittest.TestCase):
    def fight(self, strategy, blocks=()):
        paths = [SimpleNamespace(stem=n) for n in ['A','B']]
        with patch.object(game.runpy, 'run_path', side_effect=[dict(think=strategy),dict(think=still)]):
            return game.simulate(paths, blocks)

    def test_mg_falloff(self):
        self.assertEqual([game.mg_damage(d) for d in (0,9,89.5,170,230)],
                         [1,1,.9,.8,.8])
        for d, damage in [(9,1),(89.5,.9),(150,.82)]:
            with patch.object(game, 'SPAWNS', ((10,85),(10+d,85))):
                frames = self.fight(shoot)
                self.assertEqual(frames[0][2], [[1,0,damage]])
                self.assertEqual(frames[3][0][1][4], 100-2*damage)

    def test_gun(self):
        frames = self.fight(shoot)
        self.assertEqual(frames[0][0][1][4], 99.16)
        self.assertEqual(frames[-1][0][1][4], 0)
        frames = self.fight(shoot, [game.Cover(85,85,9)])
        self.assertEqual(frames[-1][0][1][4], 100)
        self.assertLess(frames[0][3][0][2], 85)

    def test_lob(self):
        frames = self.fight(lob,[game.Cover(85,85,9)])
        self.assertGreater(max(s[3] for f in frames for s in f[1]), 8)
        self.assertEqual(next(f[0][1][4] for f in frames if f[4]), 90)
        self.assertEqual([game.splash(d) for d in [0,4.4,10.2,16,24]], [10,10,5,0,0])

    def test_controls_and_collision(self):
        def drive(me):
            if me.time == 0:
                me.heading = 0
                me.turret = 90
                me.throttle = 1
        frames = self.fight(drive,[game.Cover(60,44.2,9)])
        contact = next(i for i,f in enumerate(frames) if f[5])
        self.assertEqual(frames[contact][0][0][:4],[46.6,44.2,0,90])
        self.assertLess(frames[contact+1][0][0][0],46.6)
        self.assertTrue(all(row[0][0][2]==0 for row in frames))
        self.assertGreater(frames[145][0][0][0],75)
        self.assertTrue(all(row[0][0][3]==90 for row in frames[15:]))
        for row in frames:
            x,y=row[0][0][:2]
            self.assertGreaterEqual(game.math.hypot(x-60,y-44.2),13.39)
        self.assertFalse(any(f[1] or f[3] for f in frames))

    def test_layout(self):
        for seed in range(100):
            blocks = game.layout(seed)
            self.assertEqual(len(blocks),4)
            self.assertEqual(blocks,game.layout(seed))
            for b in blocks:
                gap = min(b.x,b.y,game.SIZE-b.x,game.SIZE-b.y)-b.radius
                self.assertGreaterEqual(gap,24)
                for c in blocks:
                    if c is not b:
                        self.assertGreaterEqual(game.distance(b,c)-b.radius-c.radius,24)
                self.assertTrue(all(game.math.hypot(b.x-x,b.y-y)>=29 for x,y in game.SPAWNS))


    def test_full_speed_u_turn_in_wall_gap(self):
        post = game.Cover(85,game.MIN_WALL_GAP+game.COVER_RADIUS,game.COVER_RADIUS)
        bot = SimpleNamespace(x=85,y=8,kick_x=0,kick_y=0)
        other = SimpleNamespace(x=140,y=140,vx=0,vy=0,kick_x=0,kick_y=0)
        heading = 0
        for tick in range(1,25):
            heading = min(180, tick*game.CHASSIS_RATE/game.FPS)
            bot.vx = game.MAX_SPEED*game.math.cos(game.math.radians(heading))
            bot.vy = game.MAX_SPEED*game.math.sin(game.math.radians(heading))
            self.assertEqual(game.move([bot,other],[post]),[])
        self.assertEqual(heading,180)

    def test_cover_clearance(self):
        origin = SimpleNamespace(x=10,y=85)
        def impact(center):
            flight = game.trajectory(origin,0,100,[game.Cover(center,85,9)])
            return flight.dx*flight.stop,game.arc_height(flight.stop,flight.curve)
        # Just after launch the grenade strikes the near vertical face.
        x,h = impact(25)
        self.assertAlmostEqual(x,6)
        self.assertLess(h,10)
        self.assertEqual(impact(60), (100,0))
        # Near the target the descending shot strikes the roof.
        x,h = impact(95)
        self.assertTrue(76 < x < 94)
        self.assertAlmostEqual(h,10)
        self.assertEqual(game.trajectory(origin,0,100,
            [game.Cover(95,85,9),game.Cover(25,85,9)])[3], .06)

    def test_warden_and_bracket(self):
        paths = sorted(p for p in (game.ROOT/'bots').glob('*.py') if p.stem!='LongBow')
        if [p.stem for p in paths] != ['Arc','Ghost','Ram','Volt','Warden']:
            self.skipTest('requires sample roster')
        blocks = game.layout(0)
        frames = game.simulate(paths[3:],blocks)
        hidden = sum(row[0][1][5]=='grenade' for row in frames)
        self.assertGreater(hidden,len(frames)*.7)
        for frame in frames:
            for x,y,_,height in frame[4]:
                if height>0:
                    self.assertTrue(any(game.math.hypot(p.x-x,p.y-y)<=p.radius+1e-6 for p in blocks))
        for reset in (False,True):
            results = [0]*7 + ([1,0] if reset else [0])
            # Win the first two games and lose the third. The series decides advancement.
            outcomes = [side for winner in results for side in (winner, winner, 1-winner)]
            games = [[[[[0,0,0,0,10*(1-d)],[0,0,0,0,10*d]],[],[],[],[]]] for d in outcomes]
            with patch.object(game,'simulate',side_effect=games):
                matches=game.tournament(paths)
            self.assertEqual(len(matches),len(outcomes))
            losses=[0]*5
            for i, side in enumerate(results):
                series = matches[3*i:3*i+3]
                m = series[0]
                a,b=m['pair']
                self.assertLess(max(losses[a],losses[b]),2)
                for number, replay in enumerate(series, 1):
                    self.assertEqual(replay['seriesRound'], number)
                    self.assertEqual(replay['seriesTotal'], 3)
                    self.assertEqual(replay['seriesWinner'], m['pair'][side])
                    self.assertEqual(replay['seriesScore'], [2-side, 1+side])
                    self.assertEqual(replay['losses'], losses)
                losses[m['pair'][1-side]] += 1
            self.assertEqual(losses.count(2),4)


    def test_longbow_clearance(self):
        origin = SimpleNamespace(x=10,y=85)
        # Target at x=110, just 4.5 units beyond the far edge.
        blocks = [game.Cover(96.5,85,9)]
        normal = game.trajectory(origin,0,100,blocks)
        high = game.trajectory(origin,0,100,blocks,game.MAX_LOB_ANGLE)
        self.assertLess(normal.stop,1)
        self.assertEqual(high.stop,1)
        self.assertGreater(high.duration,normal.duration)
        self.assertEqual(high,game.trajectory(origin,0,100,blocks,100))
        self.assertLess(game.trajectory(origin,0,90,blocks,75).stop,1)
        with patch.object(game,'SPAWNS',((10,85),(110,85))):
            think = game.runpy.run_path(str(game.ROOT/'bots/LongBow.py'))['think']
            f = self.fight(think, blocks)
            self.assertEqual(f[0][0][0][6],3)
            self.assertEqual(next(row[0][0][6] for row in f if row[1]),75)
            self.assertEqual(next(row[0][1][4] for row in f if row[4]),90)

    def test_original_bots_retreat(self):
        for name in ['Arc','Ghost','Ram','Volt','Warden']:
            with self.subTest(name=name), patch.object(game,'SPAWNS',((30,85),(130,85))):
                think = game.runpy.run_path(str(game.ROOT/'bots'/f'{name}.py'))['think']
                frames = self.fight(think,[game.Cover(45,85,9)])
                self.assertLess(frames[0][0][0][0],30)
                self.assertFalse(frames[0][1])

    def test_six_bot_bracket(self):
        from itertools import product
        for order in product([0,1],repeat=11):
            games = [[[[[0,0,0,0,10*(1-d)],[0,0,0,0,10*d]],[],[],[],[]]] for d in order]
            with patch.object(game,'simulate',side_effect=games),patch.object(game,'layout',return_value=()):
                matches=game.tournament(range(6), series_rounds=1)
            losses=[0]*6
            for m in matches:
                a,b=m['pair']
                self.assertNotEqual(a,b)
                self.assertLess(max(losses[a],losses[b]),2)
                losses[a+b-m['winner']]+=1
            self.assertEqual(losses.count(2),5)



    def test_turn_wraparound_and_stop(self):
        self.assertEqual(game.turn_toward(358, 9, 120), 2)
        self.assertEqual(game.turn_toward(2, 350, 120), 358)
        self.assertEqual(game.turn_toward(359, 1, 120), 1)
        self.assertEqual(game.turn_toward(0, 360, 240), 0)

    def test_independent_turns_and_trigger(self):
        readings = []
        def steer(me):
            if me.time == 0:
                me.heading = 90
                me.turret = 270
                me.throttle = 1
                me.weapon = 'machine_gun'
            readings.append((me.heading,me.actual_heading,me.turret,me.actual_turret))
            me.fire = True

        with patch.object(game,'SPAWNS',((30,85),(130,85))):
            f = self.fight(steer)
        self.assertEqual(readings[1],(90,24,270,336))
        self.assertEqual(f[0][0][0][2:4],[8,352])
        self.assertGreater(f[0][0][0][0],30)
        self.assertFalse(any(row[3] for row in f[:11]))
        self.assertTrue(f[11][3])
        self.assertEqual(f[11][0][0][2:4],[90,270])
        self.assertEqual(f[22][0][0][2:4],[90,270])

    def test_trigger_expires_while_turning(self):
        def steer(me):
            if me.time == 0:
                me.turret = 180
                me.fire = True
        f = self.fight(steer)
        self.assertEqual(f[-1][0][0][3],180)
        self.assertFalse(any(row[1] or row[3] for row in f))


    def test_raise_and_lower_before_firing(self):
        def raise_barrel(me):
            me.lob_angle = 75
            me.grenade_range = 100
            me.fire = True
        frames = self.fight(raise_barrel)
        self.assertEqual(next(i for i,f in enumerate(frames) if f[1]),24)
        self.assertEqual(frames[24][0][0][6],75)

        def lower_barrel(me):
            if me.time < 1:
                me.lob_angle = 75
            else:
                me.weapon = 'machine_gun'
                me.fire = True

        frames = self.fight(lower_barrel)
        self.assertEqual(frames[30][0][0][6],72)
        self.assertEqual(next(i for i,f in enumerate(frames) if f[3]),54)
        self.assertEqual(frames[54][0][0][6],0)

    def test_automatic_elevation(self):
        frames = self.fight(lob)
        first = next(i for i,f in enumerate(frames) if f[1])
        self.assertGreater(first,0)
        self.assertGreater(frames[first][0][0][6],0)
        self.assertEqual(game.CHASSIS_RATE,game.TURRET_RATE)


    def test_arc_track_contact_before_center_circle(self):
        # Ram vs Arc, layout 247, frame 466 under the old circular collision test.
        post = game.Cover(135,93,9)
        arc = SimpleNamespace(x=140.34,y=79.24,body=164.38,vx=0,vy=0)
        other = SimpleNamespace(x=30,y=30,vx=0,vy=0)
        self.assertGreater(game.distance(arc,post),post.radius+game.RADIUS)
        self.assertEqual(game.move([other,arc],[post]),[0])
        self.assertEqual((arc.x,arc.y),(140.34,79.24))
        for _ in range(game.REBOUND_TICKS):
            previous = game.distance(arc,post)
            self.assertEqual(game.move([other,arc],[post]),[])
            self.assertGreater(game.distance(arc,post),previous)

    def test_turning_track_and_moving_corner(self):
        post = game.Cover(85,85,9)
        other = SimpleNamespace(x=30,y=30,vx=0,vy=0)
        bot = SimpleNamespace(x=70.5,y=85,body=0,vx=0,vy=0)
        self.assertEqual(game.move([other,bot],[post]),[])
        bot.body = 45
        self.assertEqual(game.move([other,bot],[post]),[0])
        bot = SimpleNamespace(x=73,y=76.2,body=0,vx=15,vy=0)
        self.assertFalse(game.track_contact(bot,post))
        self.assertEqual(game.move([other,bot],[post]),[0])

    def test_back_away_timing_and_legacy_controls(self):
        post = game.Cover(46,85,9)
        def retreat(me, *args):
            me.heading, me.throttle = 0, 0
            me.turret, me.grenade_range = 0, 80
            return me.back_away(*args)
        def timed(me):
            retreat(me, me.time != 0.1)
        # Keep the trajectory blocked so the cooldown is exercised as well.
        shot = SimpleNamespace(blocker=post, stop=0.1)
        with patch.object(game,'SPAWNS',((30,85),(130,85))), patch.object(game,'trajectory',return_value=shot):
            frames = self.fight(timed,[post])
            x = [f[0][0][0] for f in frames]
            self.assertAlmostEqual(x[14],30-game.MAX_SPEED/2)
            self.assertEqual(x[14:90],[x[14]]*76)
            self.assertLess(x[90],x[89])
            legacy = self.fight(lambda me: retreat(me),[post])
            self.assertLess(legacy[20][0][0][0],x[20])

    def test_stationary_contact_rebounds_once(self):
        seen = []
        def camp(me):
            seen.append(me.recovering)
            me.throttle = 0
        with patch.object(game,'SPAWNS',((30,85),(130,85))):
            frames = self.fight(camp,[game.Cover(43.4,85,9)])
        self.assertTrue(any(seen))
        self.assertFalse(seen[-1])
        self.assertEqual(sum(bool(f[5]) for f in frames),1)
        self.assertEqual(frames[-1][0][0][:3],[21.2,76.2,0])

    def test_reverse_recovery_and_stop(self):
        recovery = []
        def reverse(me):
            if me.recovering:
                recovery.append(me.time)
            me.throttle = -1 if me.time < 1.2 else 0
        with patch.object(game,'SPAWNS',((60,85),(130,85))):
            frames = self.fight(reverse,[game.Cover(46.6,85,9)])
        self.assertEqual(recovery[0],.1)
        self.assertLess(max(recovery),2.3)
        self.assertNotEqual(frames[35][0][0][1],85)
        self.assertEqual(frames[120][0][0][:2],frames[-1][0][0][:2])
        self.assertTrue(all(row[0][0][2]==0 for row in frames))

    def test_tangent_between_frames_and_near_miss(self):
        post = game.Cover(85,85,9)
        other = SimpleNamespace(x=145,y=145,vx=0,vy=0)
        for gap in (0,.001):
            bot = SimpleNamespace(x=84.8,y=71.6-gap,vx=12,vy=0)
            self.assertEqual(game.move([bot,other],[post]),[0] if not gap else [])
            if not gap:
                for _ in range(game.REBOUND_TICKS):
                    bot.vx,bot.vy = 12,0
                    self.assertEqual(game.move([bot,other],[post]),[])
                self.assertAlmostEqual(bot.x,85+2*game.RADIUS)
                self.assertAlmostEqual(bot.y,71.6-2*game.RADIUS)

    def test_full_smooth_rebound_even_under_continuous_throttle(self):
        for x,blocks,event in [(71.6,[game.Cover(85,85,9)],0),(game.SIZE-game.RADIUS,[],-2)]:
            for speed in (.01,game.MAX_SPEED):
                bot = SimpleNamespace(x=x,y=85,vx=speed,vy=0)
                other = SimpleNamespace(x=30,y=30,vx=0,vy=0)
                self.assertEqual(game.move([bot,other],blocks),[event])
                prior = 1.6
                for _ in range(game.REBOUND_TICKS):
                    old = bot.x,bot.y
                    bot.vx,bot.vy = speed,0
                    self.assertEqual(game.move([bot,other],blocks),[])
                    step = game.math.dist(old,(bot.x,bot.y))
                    self.assertGreater(step,0)
                    self.assertLess(step,prior)
                    prior = step
                self.assertAlmostEqual(x-bot.x,2*game.RADIUS)
                self.assertAlmostEqual(abs(bot.y-85),2*game.RADIUS)
                self.assertEqual(bot.rebound,0)


    def test_head_on_bumper_at_multiple_speeds(self):
        for speed in (1, .65, .25, .1):
            with self.subTest(speed=speed):
                bot = SimpleNamespace(x=71.6,y=85,kick_x=0,kick_y=0)
                other = SimpleNamespace(x=150,y=150,vx=0,vy=0,kick_x=0,kick_y=0)
                post = game.Cover(85,85,9)
                hits = 0
                rebound = 0
                for tick in range(600):
                    bot.vx,bot.vy = game.MAX_SPEED*speed,0
                    hits += bool(game.move([bot,other],[post]))
                    if tick<15:
                        rebound = max(rebound,71.6-bot.x)
                    self.assertGreaterEqual(game.distance(post,bot),13.4-1e-6)
                    if bot.x>=85:
                        break
                self.assertGreaterEqual(bot.x,85)
                self.assertGreater(rebound,1.5)
                self.assertLessEqual(hits,4)


    def test_wall_and_corner_bumpers(self):
        for nx,ny,events in [(1,0,[-4]),(-1,0,[-2]),(0,1,[-3]),(0,-1,[-1]),
                             (1,1,[-4,-3]),(-1,1,[-3,-2]),(-1,-1,[-2,-1]),(1,-1,[-4,-1])]:
            for speed in (.1, .65, 1):
                with self.subTest(normal=(nx,ny),speed=speed):
                    start = lambda n: game.SIZE/2-n*(game.SIZE/2-game.RADIUS)
                    bot = SimpleNamespace(x=start(nx),y=start(ny),kick_x=0,kick_y=0)
                    other = SimpleNamespace(x=85,y=85,kick_x=0,kick_y=0,vx=0,vy=0)
                    drive = -game.MAX_SPEED*speed/game.math.hypot(nx,ny)
                    for tick in range(90):
                        bot.vx,bot.vy = nx*drive,ny*drive
                        hits = game.move([bot,other],[])
                        if tick == 0:
                            self.assertEqual(hits,events)
                        if tick == 3:
                            if nx:
                                self.assertGreater(nx*(bot.x-start(nx)),0)
                            if ny:
                                self.assertGreater(ny*(bot.y-start(ny)),0)
                        for pos in (bot.x,bot.y):
                            self.assertTrue(game.RADIUS<=pos<=game.SIZE-game.RADIUS)

    def test_parallel_wall_and_corner_deflection(self):
        bot = SimpleNamespace(x=game.RADIUS,y=6,kick_x=0,kick_y=0,vx=0,vy=-1)
        other = SimpleNamespace(x=85,y=85,kick_x=0,kick_y=0,vx=0,vy=0)
        self.assertEqual(game.move([bot,other],[]),[-4])
        self.assertGreater(bot.kick_y,0)


    def test_warden_boundary_and_turn_clearance(self):
        ai = game.runpy.run_path(str(game.ROOT/'bots/Warden.py'))
        me = SimpleNamespace(radius=game.RADIUS, arena_size=game.SIZE,
            max_speed=game.MAX_SPEED, chassis_rate=game.CHASSIS_RATE,
            heading=90, actual_heading=0, throttle=1, x=30, y=85,
            obstacles=[game.Cover(44,85,9)])
        self.assertEqual(ai['waypoint'](me,-10,190),(4.9,165.1))
        self.assertEqual(ai['waypoint'](me,175,55),(165.1,55))
        self.assertLess(ai['safe_throttle'](me),1)
        me.actual_heading=90
        self.assertEqual(ai['safe_throttle'](me),1)

