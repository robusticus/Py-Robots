# Build the bundled practice matches and Foundry Cup for the browser demo.
from pathlib import Path
from itertools import combinations
import json
import sys
ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
import battle

out = ROOT / 'preview'
version = json.loads((ROOT / 'game-versions.json').read_text())['current']
paths = sorted((ROOT / 'bots').glob('*.py'), key=lambda p: (p.stem == 'LongBow', p.stem))
names = [p.stem for p in paths]
seeds = sorted(paths)
target = out / 'demo.js'
if '--cup-only' in sys.argv:
    data = json.loads(target.read_text(encoding='utf8').removeprefix('window.demo=').rstrip(';'))
    if data['names'] != names:
        raise ValueError('Existing preview bot order differs')
else:
    practice = []
    for a, b in combinations(range(len(paths)), 2):
        blocks = battle.layout()
        frames = battle.simulate([paths[a], paths[b]], blocks)
        hp = [r[4] for r in frames[-1][0]]
        practice.append(dict(stage='Practice', gameVersion=version, obstacles=blocks, pair=[a,b], frames=frames,
                             losses=[0]*len(paths), winner=a if hp[0]>=hp[1] else b,
                             reason='KO' if min(hp)==0 else 'HP decision'))
    data = dict(names=names, code=[p.read_text() for p in paths], size=battle.SIZE, practice=practice)

matches = battle.tournament(seeds, series_rounds=3)
for m in matches:
    m['gameVersion'] = version
    m['pair'] = [paths.index(seeds[i]) for i in m['pair']]
    m['winner'] = paths.index(seeds[m['winner']])
    m['seriesWinner'] = paths.index(seeds[m['seriesWinner']])
    m['losses'] = [m['losses'][seeds.index(p)] for p in paths]
data['matches'] = matches
temporary = target.with_suffix('.tmp')
temporary.write_text('window.demo=' + json.dumps(data, separators=(',', ':')), encoding='utf8')
temporary.replace(target)
print(f'Foundry Cup updated: {len(matches)//3} matches, {len(matches)} games.')
