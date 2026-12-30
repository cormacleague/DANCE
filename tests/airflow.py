"""Independent check of TD-contact/1 and AIR/1. NumPy, SciPy and Node.

Movement: accelerations and multipliers solved together, with contact changes
found by event location. Airflow: Radau on the pressure equation. Shares the
equations in docs/airflow.md with the engine, but none of its code.
Reports movement and pressure only. It does not print voice onset times.
"""
import json
import subprocess
from pathlib import Path

import numpy as np
from scipy.integrate import solve_ivp

ROOT = Path(__file__).resolve().parents[1]
CODE = """
const E=require('./engine/dynamics.js'),P=require('./engine/planner.js'),A=require('./engine/airflow.js'),fs=require('fs');
const out=[];
for(const [name,omega,zeta] of [['pie',150,1],['spy',150,1],['pie',100,.3],['spy',300,1]]){
  const s=P.plan(JSON.parse(fs.readFileSync('engine/examples/'+name+'.json'))).score;
  s.model=E.CONTACT;s.contacts=[{id:'lips',task:'LC',at:10,omega,zeta}];
  const r=E.run(s,{sample:.25}),col=id=>r.score.tasks.findIndex(t=>t.id===id);
  const z=id=>r.rows.map(x=>x.tasks[col(id)].z),t=r.rows.map(x=>x.t);
  const v=A.voice({t,closure:z('LC'),glottis:z('GLW'),gap:10},.035);
  out.push({name,score:r.score,t,q:r.rows.map(x=>x.q),P:v.P,area:v.area,lips:v.lips,k:A.BASE});
}
console.log(JSON.stringify(out));
"""


def movement(score, grid):
    A = score['articulators']
    J = np.array([[t['map'].get(a['id'], 0) for a in A] for t in score['tasks']], float)
    W, w0 = np.array([a['cost'] for a in A], float), np.array([a['omega'] for a in A], float)
    names, n = [t['id'] for t in score['tasks']], len(A)
    c = score['contacts'][0]
    row = J[names.index(c['task'])]
    spread = row / W / (row / W @ row)

    def push(y):
        z, v = row @ y[:n] - c['at'], row @ y[n:]
        return z, c['omega'] ** 2 * z + 2 * c['zeta'] * c['omega'] * v

    def f(t, y, live, touch):
        q, v = y[:n], y[n:]
        rows, rhs, soft = [], [], []
        for i, name in enumerate(names):
            gs = [g for g in live if g['task'] == name]
            a = np.array([.5 - .5 * np.cos(np.pi * np.clip(min(t * 1e3 - g['on'], g['off'] - t * 1e3) / g['ramp'], 0, 1))
                          if g['ramp'] else 1. for g in gs])
            if not gs or a.sum() <= 0:
                continue
            p = a * [g['weight'] for g in gs]
            p, gain, d = p / p.sum(), min(1, a.sum()), J[i] / W @ J[i]
            rhs.append(sum(pi * (g['omega'] ** 2 * (g['target'] - J[i] @ q) - 2 * g['zeta'] * g['omega'] * (J[i] @ v))
                           for pi, g in zip(p, gs)))
            rows.append(J[i])
            soft.append((1 - gain) / gain * d)  # finite penalty written as a compliant constraint
        u = -w0 ** 2 * q - 2 * w0 * v
        if rows:
            R, m = np.array(rows), len(rows)
            K = np.block([[np.diag(W), R.T], [R, -np.diag(soft)]])
            u = np.linalg.solve(K, np.r_[W * u, rhs])[:n]
        return np.r_[v, u - (spread * push(y)[1] if touch else 0)]

    gs, end = score['gestures'], grid[-1]
    edges = {0., end}
    for g in gs:
        edges |= {x for x in (g['on'], g['on'] + g['ramp'], g['off'] - g['ramp'], g['off']) if 0 < x < end}
    for name in names:  # the gain cap makes a kink
        x = np.linspace(0, end, int(end * 50) + 1)
        total = sum(np.where((x >= g['on']) & (x < g['off']), .5 - .5 * np.cos(np.pi * np.clip(
            np.minimum(x - g['on'], g['off'] - x) / max(g['ramp'], 1e-9), 0, 1)), 0) for g in gs if g['task'] == name)
        if np.ndim(total):
            s = np.sign(total - 1)
            edges |= set(x[1:][s[1:] * s[:-1] < 0])
    edges = sorted(edges)
    out, y = np.zeros((len(grid), n)), np.zeros(2 * n)
    for a, b in zip(edges, edges[1:]):
        live = [g for g in gs if g['on'] <= (a + b) / 2 < g['off']]
        # Contact state at the start of a segment. After an event it simply flips.
        touch = push(y)[0] > 0 and push(y)[1] > 0
        while a < b - 1e-9:
            # Leave contact when the push vanishes. Enter when the lips meet.
            hit = (lambda t, y, *_: push(y)[1]) if touch else (lambda t, y, *_: push(y)[0])
            hit.terminal, hit.direction = True, -1 if touch else 1  # solve_ivp ignores a root at the start
            s = solve_ivp(f, (a / 1e3, b / 1e3), y, args=(live, touch), events=hit, method='DOP853',
                          rtol=1e-10, atol=1e-11, max_step=2e-3, dense_output=True)
            stop = s.t[-1] * 1e3
            inside = (grid >= a - 1e-9) & (grid <= stop + 1e-9)
            if inside.any():
                out[inside] = s.sol(grid[inside] / 1e3).T[:, :n]
            y, a = s.y[:, -1], stop
            touch ^= s.status == 1
    return out


runs = json.loads(subprocess.run(['node', '-e', CODE], cwd=ROOT, check=True, capture_output=True, text=True).stdout)
for r in runs:
    t, k = np.array(r['t']), r['k']
    dq = abs(movement(r['score'], t) - r['q']).max()
    C, unit = k['wall'] + k['air'], 2 * 980.665 / k['density']
    # Smooth the square root within about 1e-6 cm H2O of zero, where its slope is infinite.
    tiny = 1e-6
    flow = lambda a, d: a * d * unit ** .5 / (d * d + tiny ** 2) ** .25
    slope = lambda a, d: a * unit ** .5 * (.5 * d * d + tiny ** 2) / (d * d + tiny ** 2) ** 1.25
    area, lips, grid = r['area'], r['lips'], t[1]

    def at(x, trace):
        i = min(int(x / grid), len(trace) - 2)
        return trace[i] + (trace[i + 1] - trace[i]) * (x / grid - i)

    s = solve_ivp(lambda x, p: [(flow(at(x, area), k['lung'] - p[0]) - flow(at(x, lips), p[0])) / C / 1000], (0, t[-1]), [0.],
                  jac=lambda x, p: [[-(slope(at(x, area), k['lung'] - p[0]) + slope(at(x, lips), p[0])) / C / 1000]],
                  method='BDF', rtol=1e-6, atol=1e-7, max_step=2, t_eval=t)
    dP = abs(s.y[0] - r['P'])
    print(r['name'], f"contact omega {r['score']['contacts'][0]['omega']}: movement {dq:.1e} mm, "
          f"pressure {dP.max():.1e} cm H2O (RMS {np.sqrt((dP ** 2).mean()):.1e})")
    assert dq < 1e-5 and dP.max() < .05
print('PASS contact movement and mouth pressure')
