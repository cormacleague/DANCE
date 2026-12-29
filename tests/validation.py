"""Run the PB2007 analysis on invented recordings with a known answer."""
import importlib.util
import tempfile
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import numpy as np

spec = importlib.util.spec_from_file_location('pb', Path(__file__).resolve().parents[1] / 'validation/pb2007.py')
pb = importlib.util.module_from_spec(spec)
spec.loader.exec_module(pb)


def invent(folder, truth, h=.6, noise=.1):
    """Jaw follows one model exactly, plus sensor noise in mm."""
    rng = np.random.default_rng(7)
    for d in ('_seq', '_lab'):
        Path(folder, d).mkdir()
    t = np.arange(120) / 100
    for i in range(60):
        cons = [rng.choice(list('pbm')), rng.choice(list('tdnl'))]
        if i % 2:
            cons.reverse()
        gap = [0, .06][i % 4 // 2]
        ph = [(0, .3, '__'), (.3, .5, 'a'), (.5, .58, cons[0])]
        if gap:
            ph.append((.58, .58 + gap, 'i'))
        ph += [(.58 + gap, .66 + gap, cons[1]), (.66 + gap, 1., 'u'), (1., 1.2, '__')]
        # Smooth independent closure and elevation, in mm from neutral.
        L, T = (sum(rng.normal(0, 4) * np.exp(-.5 * ((t - c) / .07)**2) for c in np.arange(.4, .9, .1)) for _ in 'LT')
        act = {}
        for a, b, p in ph:
            if p in pb.LIP | pb.TIP:
                act['L' if p in pb.LIP else 'T'] = (t >= a - .05) & (t < b + .05)
        j = {'constant': .3 * L, 'held': (L + 2*T) / (3 + 2*h), 'regression': .1 * L - .4 * T,
             'released': pb.released(L, T, act['L'], act['T'], h)}[truth]
        raw = np.tile(np.arange(12.), (len(t), 1))
        raw[:, pb.UPPER], raw[:, pb.LOWER] = 11, 9 + L / 10
        raw[:, pb.TONGUE], raw[:, pb.JAW] = 10 + T / 10, 9 + (j + rng.normal(0, noise, len(t))) / 10
        Path(folder, '_seq', f'i{i:03}.seq').write_text('12 header\n' + '\n'.join('# ' + ' '.join(f'{v:.6f}' for v in r) for r in raw))
        Path(folder, '_lab', f'i{i:03}.lab').write_text('\n'.join(f'{round(a*1e7)} {round(b*1e7)} {p}' for a, b, p in ph))


def case(truth):
    with tempfile.TemporaryDirectory() as tmp:
        invent(tmp, truth)
        return truth, pb.analyze(tmp, control=truth == 'held')


if __name__ == '__main__':
    with ProcessPoolExecutor(4) as pool:
        for truth, r in pool.map(case, pb.MODELS):
            assert r['tokens'] == 60, r['tokens']
            e = r['rmse_mm']
            assert e[truth] < .2 and min(e, key=e.get) in (truth, 'regression'), (truth, e)
            verdict = {k: v['verdict'] for k, v in r['versus_constant'].items()}
            if truth == 'constant':
                assert 'advantage' not in verdict.values(), verdict
            else:
                assert verdict[truth] == 'advantage', verdict
            if truth in ('held', 'released'):
                hs = [p['h'] for p in r['parameters'] if p['model'] == truth]
                assert np.allclose(hs, .6, atol=.05), hs
            if truth == 'held':
                c = r['shuffled_control']
                assert c['shuffled_gain']['held'] < .3 * c['real_gain']['held'], c
            print('PASS', truth, 'recovered. Held-out RMSE [mm]', pb.rounded(e))
