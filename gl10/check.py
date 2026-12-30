"""Solve LOCK/1's noise-free clocks again with SciPy and compare every phase and gesture start."""
import json, pathlib, subprocess
import numpy as np
from scipy.integrate import solve_ivp

root = pathlib.Path(__file__).resolve().parents[1]
worst_phase = worst_time = 0.
events = 0
for phrase in ('top_cop', 'cop_top', 'taa_kaa', 'top_top', 'top_tock'):
    for rate in (80, 120):
        run = json.loads(subprocess.check_output(['node', 'gl10/batch.cjs', '--phases', phrase, str(rate)], cwd=root))
        p, rows = run['settings'], np.array(run['phases'])
        first, shared, second = {'top_cop': 'tyk', 'cop_top': 'kyt', 'taa_kaa': 'tnk', 'top_top': 'tyt', 'top_tock': 'pyk'}[phrase]
        word = 2 * np.pi * 2 * p['rate'] / 60
        both = first != second
        every = 2 if both else 1
        full = (p['shared'] * (shared == 'y') + p['vowel']) * (p['rate'] / 80) ** p['growth']

        def speed(t, x):
            pull = full * (p['start'] - (1 - p['start']) * np.expm1(-t / p['build']))
            out = word / every + p['learned'] * np.sin(word * t - every * x) + pull * np.sin(word * t - x)
            return out + p['apart'] * np.sin(x - x[::-1]) if both else out

        # A clock starts a gesture whenever its phase passes a whole turn.
        crossing = [lambda t, x, i=i: np.sin(x[i] / 2) for i in range(1 + both)]
        start = [0., -np.pi] if both else [0.]
        out = solve_ivp(speed, (0, rows[-1, 0] / 1000), start, method='DOP853', t_eval=rows[:, 0] / 1000,
                        events=crossing, max_step=.05, rtol=1e-11, atol=1e-12)
        assert out.success
        worst_phase = max(worst_phase, np.abs(out.y.T - rows[:, 1:]).max())
        limit = (2 * 12 - .5) * 1000 * 2 * np.pi / word
        for i, name in enumerate([first, second][:1 + both]):
            a = [1000 * t for t in out.t_events[i]]
            if i == 0 and (not a or a[0] > 1):
                a.insert(0, 0.)
            a = [t for t in a if t < limit]
            b = [e['time'] for e in run['events'] if e['clock'] == name]
            assert len(a) == len(b), (phrase, rate, name, len(a), len(b))
            worst_time = max(worst_time, np.abs(np.array(a) - b).max())
            events += len(a)
assert worst_phase < 1e-6 and worst_time < 1e-2, (worst_phase, worst_time)
print(f'PASS 10 runs against SciPy: phases within {worst_phase:.1e} rad, {events} gesture starts within {worst_time:.1e} ms')
