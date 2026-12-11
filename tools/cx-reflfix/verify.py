"""Check retained evidence without normalizing any records."""
import hashlib
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
E = ROOT / 'tools/cx-reflfix/evidence'
read = lambda name: json.loads((E / name).read_text())
before = read('reflection-before.json')
assert before['afterUndo'] == 15
assert not before['screenMatchesControl'] and not before['drawnGlyphsMatch']
assert [(d['x'], d['y']) for d in before['differences']] == [(35, 10)]
for name in ['reflection-after.json', 'reflection-own-after.json']:
    r = read(name)
    assert r['afterUndo'] == r['afterBranch'] == 0
    assert r['screenMatchesControl'] and r['drawnGlyphsMatch'] and r['differences'] == []
rows = read('regression.json')['rows']
assert len(rows) == 3 and all(r['pass'] and r['cycles'] == 3 for r in rows)
assert (E / 'parity-main.json').read_bytes() == (E / 'parity-branch.json').read_bytes()
parity = read('parity-branch.json')['rows']
assert len(parity) == 6
for r in parity:
    if r['name'].startswith('tty-'):
        boundary = next(i for i, p in enumerate(r['points']) if p['key'] == '9')
        assert r['points'][boundary - 1]['phase'] == 'command'
        assert r['points'][-1]['phase'] == 'command'
gates = read('gates.json')
assert [r['name'] for r in gates['results']] == ['example', 'game2', 'base', 'ops', 'walk', 'undo', 'snapeq-main', 'snapeq-branch']
assert all(r['status'] == (1 if r['name'] == 'base' else 0) for r in gates['results'])
for file, expected in [('example.log', 'PASS'), ('game2.log', '72/72'), ('base.log', '303767/304004'),
                       ('ops.log', '108'), ('walk.log', '870 screens and 9296 RNG'), ('undo.log', '143 passed')]:
    assert expected in (E / file).read_text(), file
snap = (E / 'snapeq-main.log').read_bytes()
assert snap == (E / 'snapeq-branch.log').read_bytes()
assert len(snap.splitlines()) == 346 and b'ERR' not in snap
result = dict(main=gates['main'], sourceSha256=hashlib.sha256((ROOT / 'js/livesnap.js').read_bytes()).hexdigest(),
              regressionCycles=sum(r['cycles'] for r in rows), parityObservations=sum(len(r['points']) for r in parity),
              parityExports=sum('exported' in p for r in parity for p in r['points']), snapeqExports=346, snapeqDifferences=0)
(E / 'verification.json').write_text(json.dumps(result, indent=2) + '\n')
print(json.dumps(result))
