"""Solve LOCK/1's noise-free clocks again with SciPy, and GRAD/1's noise-free activations with NumPy."""
import json, pathlib, subprocess
import numpy as np
from scipy.integrate import solve_ivp

root = pathlib.Path(__file__).resolve().parents[1]
worst_phase = worst_time = 0.
events = 0
for phrase in ('top_cop', 'cop_top', 'taa_kaa', 'top_top', 'top_tock', 'taa_kaa_taa'):
    for rate in (80, 120):
        run = json.loads(subprocess.check_output(['node', 'gl10/batch.cjs', '--phases', phrase, str(rate)], cwd=root))
        p, rows = run['settings'], np.array(run['phases'])
        first, shared, second = {'top_cop': 'tyk', 'cop_top': 'kyt', 'taa_kaa': 'tnk', 'top_top': 'tyt', 'top_tock': 'pyk', 'taa_kaa_taa': 'tnk'}[phrase]
        names = [first, second, 't'] if phrase == 'taa_kaa_taa' else [first, second]
        word = 2 * np.pi * 2 * p['rate'] / 60
        both = first != second
        every = len(names) if both else 1
        full = (p['shared'] * (shared == 'y') + p['vowel']) * (p['rate'] / 80) ** p['growth']

        def speed(t, x):
            pull = full * (p['start'] - (1 - p['start']) * np.expm1(-t / p['build']))
            out = word / every + p['learned'] * np.sin(word * t - every * x) + pull * np.sin(word * t - x)
            return out + p['apart'] * np.sin(x[:, None] - x).sum(1) if both else out

        # A clock starts a gesture whenever its phase passes a whole turn.
        crossing = [lambda t, x, i=i: np.sin(x[i] / 2) for i in range(every)]
        start = [-2 * np.pi * i / every for i in range(every)]
        out = solve_ivp(speed, (0, rows[-1, 0] / 1000), start, method='DOP853', t_eval=rows[:, 0] / 1000,
                        events=crossing, max_step=.05, rtol=1e-11, atol=1e-12)
        assert out.success
        worst_phase = max(worst_phase, np.abs(out.y.T - rows[:, 1:]).max())
        limit = (2 * 12 - .5) * 1000 * 2 * np.pi / word
        found = {}
        for i, name in enumerate(names[:every]):
            a = [1000 * t for t in out.t_events[i]]
            if i == 0 and (not a or a[0] > 1):
                a.insert(0, 0.)
            a = [t for t in a if t < limit]
            found[name] = found.get(name, []) + a
        for name, a in found.items():
            a.sort()
            b = [e['time'] for e in run['events'] if e['clock'] == name]
            assert len(a) == len(b), (phrase, rate, name, len(a), len(b))
            worst_time = max(worst_time, np.abs(np.array(a) - b).max())
            events += len(a)
assert worst_phase < 1e-6 and worst_time < 1e-2, (worst_phase, worst_time)
print(f'PASS 12 runs against SciPy: phases within {worst_phase:.1e} rad, {events} gesture starts within {worst_time:.1e} ms')

worst = 0.
script = "const G=require('./gl10/rival.js');console.log(JSON.stringify(G.activations({phrase:process.argv[1],rate:+process.argv[2],noise:0,ready:.4,threshold:3})))"
for phrase, pattern, shared in (('top cop', 'tk', 1), ('taa kaa', 'tk', 0), ('top tock', 'pk', 1), ('taa kaa taa', 'tkt', 0)):
    for rate in (80, 120):
        run = json.loads(subprocess.check_output(['node', '-e', script, phrase, str(rate)], cwd=root))
        p, words = run['p'], 24
        # Each trace written as a sum over every earlier word, not as a running total.
        fade, gain = np.exp(-30 / rate / p['memory']), p['shared'] * shared + p['vowel']
        past = {k: [p['ready']] for k in set(pattern)}
        for i in range(words):
            trace = {k: sum(a * fade ** (i - max(j - 1, 0)) for j, a in enumerate(v)) for k, v in past.items()}
            want = pattern[i % len(pattern)]
            other = next(k for k in past if k != want)
            add = 1 / (1 + np.exp(p['threshold'] - gain * trace[other]))
            full = 1 / (1 + np.exp(p['rivalry'] * add - p['own']))
            worst = max(worst, abs(run['active'][i][other] - add), abs(run['active'][i][want] - full))
            past[other].append(add)
            past[want].append(full)
assert worst < 1e-12, worst
print(f'PASS 8 runs of the rival model against NumPy: activations within {worst:.1e}')
