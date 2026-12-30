"""Independent check of PHASE/1. Integrates absolute phases with DOP853."""
import json
import subprocess
import tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import numpy as np
from scipy.integrate import solve_ivp

ROOT = Path(__file__).resolve().parents[1]
SEED = 20261229


def random_graph(rng):
    n = int(rng.integers(2, 7))
    lag = rng.uniform(-150, 150, n)
    pairs = [(int(rng.integers(i)), i) for i in range(1, n)]
    pairs += [(i, j) for i in range(n) for j in range(i + 1, n) if (i, j) not in pairs and rng.random() < .3]
    # Targets near a common pattern, so loops compete without changing order.
    return dict(schema='DANCE-graph/1', model='PHASE/1', lead_ms=0, duration_ms=100, articulators=[], tasks=[],
                oscillators=[dict(id=f'o{i}', hz=float(3 + rng.uniform(-.2, .2)), start_lag_deg=float(lag[i] + rng.uniform(-20, 20)),
                                  gestures=[]) for i in range(n)],
                couplings=[{'from': f'o{i}', 'to': f'o{j}', 'lag_deg': float(lag[j] - lag[i] + rng.uniform(-35, 35)),
                            'strength': float(rng.uniform(5, 20))} for i, j in pairs])


def solve(g):
    names = [o['id'] for o in g['oscillators']]
    C = np.zeros((len(g['couplings']), len(names)))
    for row, c in zip(C, g['couplings']):
        row[names.index(c['from'])], row[names.index(c['to'])] = -1, 1
    k = np.array([c['strength'] for c in g['couplings']])
    delta = -np.radians([c['lag_deg'] for c in g['couplings']])  # A lag is a negative phase lead.
    omega = 2 * np.pi * np.array([o['hz'] for o in g['oscillators']])
    start = -np.radians([o.get('start_lag_deg', 0) for o in g['oscillators']])
    sol = solve_ivp(lambda t, phi: omega - C.T @ (k * np.sin(C @ phi - delta)), (0, 30), start,
                    method='DOP853', rtol=1e-11, atol=1e-10)
    assert sol.success
    return -np.degrees(C @ sol.y[:, -1])


def planned(job):
    path, g = job
    path.write_text(json.dumps(g))
    r = json.loads(subprocess.check_output(['node', ROOT / 'engine/run.cjs', '--plan', path], text=True))
    return np.array([c['settled_deg'] for c in r['couplings']])


rng = np.random.default_rng(SEED)
graphs = [random_graph(rng) for _ in range(20)]
graphs += [json.loads((ROOT / f'engine/examples/{n}.json').read_text()) for n in ('pie', 'spy')]
with tempfile.TemporaryDirectory() as tmp, ThreadPoolExecutor(4) as pool:
    results = list(pool.map(planned, [(Path(tmp) / f'{i}.json', g) for i, g in enumerate(graphs)]))
worst = 0
for i, (g, r) in enumerate(zip(graphs, results)):
    d = np.abs((r - solve(g) + 180) % 360 - 180).max()
    assert d < 1e-5, (i, d)
    worst = max(worst, d)
loops = sum(len(g['couplings']) >= len(g['oscillators']) for g in graphs)
print(f'PASS {len(graphs)} graphs, {loops} with loops, seed {SEED}. Largest difference [degrees] {worst:.1e}')
