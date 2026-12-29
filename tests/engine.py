"""Independent check of TD-linear/1 on random scores. NumPy, SciPy and Node.

Solves the saddle-point system for accelerations and multipliers with DOP853,
integrates the clock as an ODE and locates events by quadrature. Shares the
published equations with engine/dynamics.js, but none of its code.
"""
from concurrent.futures import ThreadPoolExecutor
from io import StringIO
from pathlib import Path
import json
import subprocess
import tempfile

import numpy as np
from scipy.integrate import quad, solve_ivp

ROOT = Path(__file__).resolve().parents[1]
SEED, CASES = 20261229, 24


def random_score(rng, i):
    names = ['UL', 'LL', 'JAW', 'TT', 'TB']
    maps = [{'UL': 1, 'LL': 1, 'JAW': 1}, {'TT': 1, 'JAW': float(rng.uniform(.6, 1.2))},
            {'TB': 1, 'JAW': float(rng.uniform(.3, .8)), 'TT': -.2}]
    tasks = [dict(id=f'T{k}', map=m) for k, m in enumerate(maps[:1 + i % 3])]
    gestures = []
    for task in tasks:
        for _ in range(rng.integers(1, 4)):
            on, length = rng.uniform(0, 220), rng.uniform(40, 160)
            gestures.append(dict(
                id=f'g{len(gestures)}', task=task['id'], target=float(rng.uniform(-8, 8)),
                omega=float(rng.uniform(15, 65)), zeta=float(rng.choice([1, rng.uniform(.5, 1.5)])),
                weight=float(rng.uniform(.3, 3)), on=float(on), off=float(on + length),
                ramp=float(rng.choice([0, rng.uniform(1, length / 2)]))))
    clock = [] if i % 4 == 0 else [
        dict(alpha=float(rng.uniform(.1, .8)), center=90., width=float(rng.uniform(20, 60))),
        dict(alpha=float(rng.uniform(.1, .8)), center=230., width=float(rng.uniform(20, 70)))]
    return dict(
        schema='DANCE-score/1', model='TD-linear/1', duration_ms=400, clock=clock,
        articulators=[dict(id=n, cost=float(rng.uniform(.5, 8)), omega=float(rng.uniform(10, 35))) for n in names],
        tasks=tasks, gestures=gestures,
        initial=dict(q={n: float(rng.normal()) for n in names}, v={n: float(rng.normal(0, 20)) for n in names}))


def solve(score):
    arts, tasks = score['articulators'], score['tasks']
    n, W = len(arts), np.diag([a['cost'] for a in arts])
    wn = np.array([a['omega'] for a in arts])
    J = np.array([[t['map'].get(a['id'], 0.) for a in arts] for t in tasks])
    inertia = np.array([row @ np.linalg.inv(W) @ row for row in J])

    def rate(s):
        r = 1.
        for c in score['clock']:
            if abs(s - c['center']) < c['width']:
                r -= c['alpha'] * np.cos(np.pi * (s - c['center']) / (2 * c['width']))**2
        return r

    knots = sorted(x for c in score['clock'] for x in (c['center'] - c['width'], c['center'] + c['width']))

    def physical(s):
        bounds = [0, *[k for k in knots if 0 < k < s], s]
        return sum(quad(lambda x: 1 / rate(x), a, b, epsabs=1e-12, epsrel=1e-12)[0]
                   for a, b in zip(bounds, bounds[1:]))

    G = score['gestures']
    spans = [(physical(g['on']), physical(g['off'])) for g in G]
    corners = {0., 400.} | {physical(x) for g in G for x in (g['on'], g['on'] + g['ramp'], g['off'] - g['ramp'], g['off'])}
    corners |= {physical(k) for k in knots}
    corners = sorted(t for t in corners if t <= 400)

    def rhs(t, y, live):
        q, v, s = y[:n], y[n:2*n], y[-1]
        u = -wn**2 * q - 2 * wn * v
        rows, command, slack = [], [], []
        for k, task in enumerate(tasks):
            a, acc = [], []
            for g, on in zip(G, live):
                if on and g['task'] == task['id']:
                    edge = min(s - g['on'], g['off'] - s)
                    a.append(1. if g['ramp'] == 0 or edge >= g['ramp']
                             else np.sin(np.pi * max(edge, 0) / (2 * g['ramp']))**2)
                    acc.append(g['omega']**2 * (g['target'] - J[k] @ q) - 2 * g['zeta'] * g['omega'] * (J[k] @ v))
            p = np.array(a) * [g['weight'] for g, on in zip(G, live) if on and g['task'] == task['id']]
            gain = min(1., sum(a))
            if gain > 1e-13:
                rows.append(J[k])
                command.append(p @ acc / p.sum())
                slack.append((1 - gain) / gain * inertia[k])
        if rows:
            R, m = np.array(rows), len(rows)
            K = np.block([[W, R.T], [R, -np.diag(slack)]])
            u = np.linalg.solve(K, np.r_[W @ u, command])[:n]
        return np.r_[v, u, 1000 * rate(s)]

    y = np.r_[[score['initial']['q'][a['id']] for a in arts], [score['initial']['v'][a['id']] for a in arts], 0.]
    out = np.empty((401, 2*n + 1))
    out[0] = y
    for a, b in zip(corners, corners[1:]):
        if b - a < 1e-9:
            continue
        live = [on <= (a + b) / 2 < off for on, off in spans]
        grid = np.arange(np.floor(a) + 1, np.floor(b) + 1)
        sol = solve_ivp(rhs, (a / 1000, b / 1000), y, args=(live,), method='DOP853',
                        t_eval=np.unique(np.r_[grid / 1000, b / 1000]), rtol=1e-11, atol=1e-11, max_step=.004)
        assert sol.success, sol.message
        out[grid.astype(int)] = sol.y.T[:len(grid)]
        y = sol.y[:, -1]
    return out


def engine(score, folder, i):
    path = Path(folder) / f'{i}.json'
    path.write_text(json.dumps(score))
    text = subprocess.check_output(['node', ROOT / 'engine/run.cjs', path], text=True)
    data = np.genfromtxt(StringIO(text), delimiter=',', names=True)
    names = [a['id'] for a in score['articulators']]
    return np.column_stack([data[f'{x}_mm'] for x in names] + [data[f'{x}_mm_s'] for x in names] + [data['score_ms']])


rng = np.random.default_rng(SEED)
scores = [random_score(rng, i) for i in range(CASES)]
example = json.loads((ROOT / 'engine/examples/overlap.json').read_text())
example['duration_ms'] = 400
example['initial'] = {k: {a['id']: 0. for a in example['articulators']} for k in 'qv'}
scores.append(example)
for name in ('pie', 'spy'):  # Planned from coupling graphs.
    text = subprocess.check_output(['node', ROOT / 'engine/run.cjs', '--score', ROOT / f'engine/examples/{name}.json'], text=True)
    scores.append(dict(json.loads(text), duration_ms=400))
for score in scores:
    for g in score['gestures']:
        g.setdefault('zeta', 1), g.setdefault('weight', 1), g.setdefault('ramp', 0)
with tempfile.TemporaryDirectory() as tmp, ThreadPoolExecutor(4) as pool:
    runs = list(pool.map(lambda x: engine(x[1], tmp, x[0]), enumerate(scores)))
    worst = np.zeros(3)
    for i, (score, run) in enumerate(zip(scores, runs)):
        n = len(score['articulators'])
        d = np.abs(run - solve(score))
        e = np.array([d[:, :n].max(), d[:, n:-1].max(), d[:, -1].max()])
        assert np.all(e < [1e-6, 1e-4, 1e-7]), (i, e)
        worst = np.maximum(worst, e)
print(f'PASS {len(scores)} scores, seed {SEED}. Largest differences [mm, mm/s, ms]', worst)
