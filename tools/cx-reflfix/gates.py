"""Required external gates; retain commands, statuses and exact snapeq logs."""
import json
import os
from pathlib import Path
import subprocess
import time

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'tools/cx-reflfix/evidence'
NODE = '/home/researcher/node25/bin/node'
BASE = '/home/researcher/mine/p2'
PIN = '4bc26b34f03668e24aa7ab20716f64c1d35f0175'
MAIN = ROOT / 'tools/cx-reflfix/.scratch/main'
OUT.mkdir(parents=True, exist_ok=True)
MAIN.mkdir(parents=True, exist_ok=True)
if not (MAIN / 'phase2-adapter.mjs').exists():
    archive = subprocess.Popen(['git', 'archive', PIN, 'js', 'phase2', 'phase2-adapter.mjs', 'package.json'], cwd=ROOT, stdout=subprocess.PIPE)
    subprocess.run(['tar', '-x', '-C', str(MAIN)], stdin=archive.stdout, check=True)
    archive.stdout.close()
    assert archive.wait() == 0
env = dict(os.environ, REPO=str(ROOT), PATH=str(Path(NODE).parent) + ':' + os.environ['PATH'])
results = []

def run(name, args, cwd=ROOT, **kw):
    start = time.monotonic()
    with (OUT / (name + '.log')).open('w') as log:
        status = subprocess.run(args, cwd=cwd, env=env, stdout=log, stderr=subprocess.STDOUT, **kw).returncode
    result = dict(name=name, argv=list(map(str, args)), cwd=str(cwd), status=status, seconds=round(time.monotonic() - start, 2))
    results.append(result)
    (OUT / 'gates.json').write_text(json.dumps(dict(main=PIN, repo=str(ROOT), results=results), indent=2) + '\n')
    print(json.dumps(result), flush=True)
    return status

assert run('example', [NODE, 'phase2/run-example.mjs']) == 0
assert run('game2', [NODE, BASE + '/ext/game2.mjs']) == 0
assert run('base', [NODE, 'score-base.mjs', str(ROOT), '@' + BASE + '/r2/lossy/lists/fast.rec', '--jobs', '10', '--show', '0'], BASE + '/rec') == 1
assert '303767/304004' in (OUT / 'base.log').read_text()
assert run('ops', ['./run.sh', 't-ops.mjs'], BASE + '/ext2') == 0
assert run('walk', ['./run.sh', 't-walk.mjs'], BASE + '/ext2') == 0
assert run('undo', [NODE, 'conformance.mjs'], BASE + '/gm-undo') == 0
files = [(Path(BASE) / 'r2/lossy' / line).resolve() for line in (Path(BASE) / 'r2/lossy/lists/fast.rec').read_text().splitlines()[:40]]
for name, repo in [('main', MAIN), ('branch', ROOT)]:
    assert run('snapeq-' + name, [NODE, BASE + '/snapeq/snapeq.mjs', str(repo / 'phase2-adapter.mjs'), '4', *map(str, files)], repo) == 0
a = (OUT / 'snapeq-main.log').read_text()
b = (OUT / 'snapeq-branch.log').read_text()
assert a == b, 'snapeq differs'
assert 'ERR' not in a
print(json.dumps(dict(snapeqExports=len(a.splitlines()), differences=0)), flush=True)
