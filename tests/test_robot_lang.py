# Compare interpreted strategies with trusted bots and check restrictions on player code.
import unittest

import battle
from duel import duel, Forfeit
from robot_lang import Robot


class RobotTests(unittest.TestCase):
    def test_arc_commits_to_retreat_then_circles(self):
        # Ram vs Arc replay 49f60af181b1556850fd6ec9a9a7aac8.
        blocks = [(74,113,9,10),(96,57,9,10),(42,79,9,10),(128,91,9,10)]
        players = [dict(name=name, source=(battle.ROOT/'bots'/(name+'.py')).read_text())
                   for name in ('Ram','Arc')]
        frames = duel(players, blocks)['frames']
        arc = [frame[0][1] for frame in frames]
        # The old strategy toggled forward/reverse 26 times in this interval.
        directions = []
        for tick in range(45,151):
            x,y,heading = arc[tick][:3]
            px,py = arc[tick-1][:2]
            angle = battle.math.radians(heading)
            forward = (x-px)*battle.math.cos(angle)+(y-py)*battle.math.sin(angle) > 0
            if not directions or forward != directions[-1]:
                directions.append(forward)
        self.assertEqual(directions,[True,False,True])
        self.assertGreater(battle.math.dist(arc[45][:2],arc[150][:2]),20)

    def test_starters_match_trusted_physics(self):
        paths = sorted((battle.ROOT/'bots').glob('*.py'))
        for i in range(0, len(paths), 2):
            pair = paths[i:i+2]
            blocks = battle.layout(26+i)
            actual = battle.simulate([p.stem for p in pair], blocks,
                                     controllers=[Robot(p.read_text()) for p in pair])
            self.assertEqual(battle.simulate(pair, blocks), actual)

    def test_restricted_operations(self):
        for line in ['import socket', 'open("file")', 'me.hp = 500',
                     'me.scan().hp = 0', 'me.obstacles[0].x = 1',
                     'me.__class__', 'math.factorial(100)', 'eval("1")',
                     'while True: pass', 'x = "hi" * 999999999',
                     'think(me)', 'me.throttle = 1e999', 'x = 2**99999',
                     'for i in range(64):\n        for j in range(64): pass']:
            with self.subTest(line=line), self.assertRaises(Forfeit) as fault:
                duel([dict(name='A',source='def think(me):\n    '+line),
                      dict(name='B',source='def think(me): pass')])
            self.assertEqual(0, fault.exception.args[0])

    def test_state_and_controls(self):
        code = 'n = 0\ndef think(me):\n    global n\n    n += 1\n    me.heading = n'
        a,b = Robot(code), Robot(code)
        me = object.__new__(battle.Radar)
        a(me)
        a(me)
        self.assertEqual(me.heading, 2)
        b(me)
        self.assertEqual(me.heading, 1)
