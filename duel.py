"""One JSON duel per isolated-mode Python process."""
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import battle
from robot_lang import Robot, Fault


class Forfeit(Exception):
    pass


def duel(players, obstacles=None, layoutSeed=None):
    controllers = []
    for i, player in enumerate(players):
        try:
            robot = Robot(player['source'])
        except Exception as exc:
            raise Forfeit(i, str(exc) if isinstance(exc, Fault) else 'Invalid strategy') from None

        def control(me, brain=robot, slot=i):
            try:
                brain(me)
            except Exception as exc:
                detail = str(exc) if isinstance(exc, Fault) else type(exc).__name__
                raise Forfeit(slot, f'Line {brain.line}: {detail}') from None
        controllers.append(control)
    blocks = battle.layout(layoutSeed) if obstacles is None else tuple(battle.Cover(*o) for o in obstacles)
    frames = battle.simulate([p['name'] for p in players], blocks, controllers=controllers)
    hp = [r[4] for r in frames[-1][0]]
    return dict(obstacles=blocks, frames=frames, winner=int(hp[1]>hp[0]),
                reason='seed tiebreak' if hp[0]==hp[1] else 'HP decision' if min(hp) else 'KO')


if __name__ == '__main__':
    try:
        payload = json.load(sys.stdin.buffer)
        result = duel(**payload) if isinstance(payload, dict) else duel(payload)
    except Forfeit as err:
        slot, error = err.args
        result = dict(winner=1-slot, reason='Forfeit', error=error)
    print(json.dumps(result, allow_nan=False, separators=(',', ':')))
