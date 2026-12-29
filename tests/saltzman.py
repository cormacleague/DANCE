"""TD-linear/1 against the gating rules printed in Saltzman & Munhall (1989).

Equations 1-5 (pp. 347-351) and A4 (p. 380), for a constant Jacobian and
all-or-none activation. This is a reading of the paper, not their program.
The sign of the damping vector follows Eq. 4. As printed, A4 omits the minus.
"""
import json
import subprocess
from pathlib import Path

import numpy as np
from scipy.integrate import solve_ivp

ROOT = Path(__file__).resolve().parents[1]


def node(code):
    return json.loads(subprocess.run(['node', '-e', code], cwd=ROOT, check=True, capture_output=True, text=True).stdout)


def engine(expression):
    """Remove ramps, since the paper's rules are compared at activation 0 or 1."""
    return node("const E=require('./engine/dynamics.js'),P=require('./engine/planner.js'),fs=require('fs');"
                "const read=n=>JSON.parse(fs.readFileSync('engine/examples/'+n+'.json'));"
                f"const s=E.normalize({expression});for(const g of s.gestures)g.ramp=0;"
                "const r=E.run(s);console.log(JSON.stringify({score:r.score,t:r.rows.map(x=>x.t),"
                "q:r.rows.map(x=>x.q),z:r.rows.map(x=>x.tasks.map(y=>y.z))}))")


def paper(score):
    A = score['articulators']
    J = np.array([[t['map'].get(a['id'], 0) for a in A] for t in score['tasks']], float)
    W, w0 = np.array([a['cost'] for a in A], float), np.array([a['omega'] for a in A], float)
    m, n = J.shape

    def f(t, y, live):
        q, v = y[:n], y[n:]
        k, b, z0, on = np.zeros(m), np.zeros(m), np.zeros(m), np.zeros(m)
        for i, task in enumerate(score['tasks']):
            gs = [g for g in live if g['task'] == task['id']]
            if gs:
                p = np.array([g['weight'] for g in gs])
                p = p / p.sum()  # Eq. 2a with every activation equal to 1
                k[i] = p @ [g['omega'] ** 2 for g in gs]  # Eqs. 1a-c blend k, b and z0 separately
                b[i] = p @ [2 * g['zeta'] * g['omega'] for g in gs]
                z0[i], on[i] = p @ [g['target'] for g in gs], 1
        GA, GP = np.diag(on), np.diag(((J != 0).T @ on > 0).astype(float))
        JG = GA @ J
        star = (JG / W).T @ np.linalg.inv((JG / W) @ JG.T + np.eye(m) - GA)  # Eq. 3a
        active = star @ (-b * (J @ v) - k * (J @ q - z0)) + (GP - star @ J) @ (-2 * w0 * v)  # A4, 3b
        return np.r_[v, active + (np.eye(n) - GP) @ (-2 * w0 * v - w0 ** 2 * q)]  # Eqs. 4, 5

    end = score['duration_ms']
    edges = sorted({0, end, *[g[k] for g in score['gestures'] for k in ('on', 'off') if 0 < g[k] < end]})
    grid, y, out = np.arange(0, int(end) + 1), np.zeros(2 * n), np.zeros((int(end) + 1, n))
    for a, b in zip(edges, edges[1:]):
        live = [g for g in score['gestures'] if g['on'] <= (a + b) / 2 < g['off']]
        s = solve_ivp(f, (a / 1e3, b / 1e3), y, args=(live,), method='DOP853', rtol=1e-10, atol=1e-11, dense_output=True)
        inside = (grid >= a) & (grid <= b)
        if inside.any():
            out[inside] = s.sol(grid[inside] / 1e3).T[:, :n]
        y = s.y[:, -1]
    return out, out @ J.T


CASES = {
    'one closure, GL-01': "E.convert['GL-01']({cost:3})",
    'GL-03 +50 ms, idle held': "E.convert['GL-03']({lag:50,cost:3,duration:100})",
    'GL-03 +50 ms, idle released': "E.convert['GL-03']({lag:50,cost:3,duration:100},false)",
    'pie': "P.plan(read('pie')).score",
    'spy': "P.plan(read('spy')).score",
}
print('case, largest difference while each task is active (mm), jaw RMS and largest (mm)')
for name, expression in CASES.items():
    r = engine(expression)
    score, t = r['score'], np.array(r['t'])
    q, z = paper(score)
    keep = np.isclose(t % 1, 0)
    dq, dz = np.array(r['q'])[keep] - q, np.array(r['z'])[keep] - z
    first, rest = [], []
    for i, task in enumerate(score['tasks']):
        gs = [g for g in score['gestures'] if g['task'] == task['id']]
        if gs:
            on = off = min(g['on'] for g in gs)
            for g in sorted(gs, key=lambda g: g['on']):  # continuous activity from rest
                off = max(off, g['off']) if g['on'] <= off else off
            pick = (np.arange(len(dz)) >= on) & (np.arange(len(dz)) <= off)
            first.append(abs(dz[pick, i]).max())
            rest.append(abs(np.array(r['z'])[keep][int(np.ceil(on)), i]) < 1e-3)
    jaw = [a['id'] for a in score['articulators']].index('JAW')
    print(f"{name}, {max(first):.2g}, {np.sqrt((dq[:, jaw] ** 2).mean()):.3f}, {abs(dq[:, jaw]).max():.3f}")
    # A task that starts at rest must move identically under both neutral rules.
    # A later task can start displaced, because the jaw has already moved it.
    assert all(d < 1e-6 for d, still in zip(first, rest) if still), name
    assert any(rest), name
print('PASS task motion agrees under full activation. Articulators differ through the neutral rule.')
