"""Planned jaw test on PB2007. See docs/validation.md. NumPy and SciPy only.

    python validation/pb2007.py path/to/PB2007 [results.json]

The folder must contain _seq and _lab from https://zenodo.org/records/6390598.
"""
import json
import sys
from pathlib import Path

import numpy as np
from scipy.optimize import minimize_scalar

SEED, FOLDS, RESAMPLES, SHUFFLES = 20261229, 5, 10_000, 50
LIP, TIP = set('pbm'), set('tdnl')
JAW, TONGUE, UPPER, LOWER = 6, 7, 10, 11  # README swaps the two lips
MODELS = ['constant', 'held', 'released', 'regression']


def load(folder):
    """Heights in mm at 100 Hz as columns L, T, j. Closure needs no neutral yet."""
    items = []
    for path in sorted(Path(folder, '_seq').glob('*.seq')):
        lines = [x.split() for x in path.read_text().splitlines()[1:] if x.strip()]
        assert all(x[0] == '#' and len(x) == 13 for x in lines), path
        raw = np.array([x[1:] for x in lines], float)
        assert np.isfinite(raw).all(), path
        phones = []
        for line in Path(folder, '_lab', path.stem + '.lab').read_text().splitlines():
            if line.strip():
                a, b, p = line.split()
                phones.append((int(a) / 1e7, int(b) / 1e7, p))
        data = 10 * np.column_stack([raw[:, LOWER] - raw[:, UPPER], raw[:, TONGUE], raw[:, JAW]])
        assert np.median(raw[:, LOWER]) < np.median(raw[:, UPPER]), path
        items.append(dict(name=path.stem, data=data, phones=phones, text=' '.join(p for *_, p in phones)))
    return items


def tokens(items):
    out = []
    for k, item in enumerate(items):
        ph = item['phones']
        for i, (a, b, p) in enumerate(ph):
            for c, d, r in ph[i + 1:]:
                first, second = (a + b) / 2, (c + d) / 2
                if second - first > .15 + 1e-9:
                    break
                if not (p in LIP and r in TIP or p in TIP and r in LIP):
                    continue
                n = np.arange(np.ceil((first - .05) * 100 - 1e-6), np.floor((second + .05) * 100 + 1e-6) + 1).astype(int)
                assert n[0] >= 0 and n[-1] < len(item['data'])
                t, lip, tip = n / 100, (a, b), (c, d)
                if p in TIP:
                    lip, tip = tip, lip
                near = [(t >= s - .05) & (t < e + .05) for s, e in (lip, tip)]
                x = item['data'][n]
                out.append(dict(item=k, pair=p + r, L=x[:, 0], T=x[:, 1], j=x[:, 2], lip=near[0], tip=near[1]))
    return out


def features(tok, neutral):
    return tok['L'] - neutral[0], tok['T'] - neutral[1], tok['j'] - neutral[2]


def released(L, T, lip, tip, h):
    return np.select([lip & tip, lip, tip], [(L + 2*T) / (3 + 2*h), L / (1 + 2*h), T / (1 + h)], 0.)


def design(kind, L, T, tok, h=None):
    if kind == 'constant':
        return L[:, None]
    if kind == 'held':
        return (L + 2*T)[:, None]
    if kind == 'released':
        return released(L, T, tok['lip'], tok['tip'], h)[:, None]
    return np.column_stack([L, T])


def fit(kind, toks, neutral, intercept=False):
    """Token-weighted least squares. Returns a predictor and its parameters."""
    parts = [(tok, *features(tok, neutral)) for tok in toks]
    w = np.concatenate([np.full(len(j), len(j)**-.5) for *_, j in parts])
    y = np.concatenate([j for *_, j in parts])

    def columns(h=None):
        X = np.vstack([design(kind, L, T, tok, h) for tok, L, T, _ in parts])
        return np.column_stack([X, np.ones(len(y))]) if intercept else X

    def offset(X):  # best intercept once the slope is fixed
        return np.sum(w**2 * (y - X[:, 0])) / np.sum(w**2) if intercept else 0.

    if kind in ('constant', 'regression'):
        beta = np.linalg.lstsq(columns() * w[:, None], y * w, rcond=None)[0]
        h, slopes, b0 = None, beta[:len(beta) - intercept], beta[-1] if intercept else 0.
    else:
        def scale(h):
            return np.array([1 / (3 + 2*h) if kind == 'held' else 1.])

        def loss(u):
            X = columns(np.exp(u)) * np.r_[scale(np.exp(u)), [1.] * intercept]
            return np.sum(w**2 * (y - X[:, 0] - offset(X))**2)
        grid = np.linspace(np.log(1e-6), np.log(1e3), 120)
        i = int(np.argmin([loss(u) for u in grid]))
        u = minimize_scalar(loss, bounds=(grid[max(i - 1, 0)], grid[min(i + 1, 119)]), method='bounded',
                            options=dict(xatol=1e-7)).x
        h, slopes = float(np.exp(u)), scale(np.exp(u))
        b0 = offset(columns(h) * np.r_[slopes, [1.] * intercept])

    def predict(tok):
        L, T, _ = features(tok, neutral)
        return design(kind, L, T, tok, h) @ slopes + b0
    return predict, dict(h=h) if h is not None else dict(slopes=[float(s) for s in slopes])


def folds(items, toks, seed):
    """Fold per distinct phone string, over items that hold tokens."""
    texts = sorted({items[t['item']]['text'] for t in toks})
    order = np.random.default_rng(seed).permutation(len(texts))
    return {texts[k]: i % FOLDS for i, k in enumerate(order)}


def crossval(items, toks, seed=SEED, intercept=False, train=None):
    """Held-out RMSE per token and model. train may hold altered copies."""
    where = folds(items, toks, seed)
    fold = np.array([where[items[t['item']]['text']] for t in toks])
    error, signed, params, noise = np.empty((len(toks), 4)), np.empty((len(toks), 4)), [], []
    for f in range(FOLDS):
        rest = [x for x in items if where.get(x['text']) != f]
        neutral = np.median(np.vstack([x['data'] for x in rest]), axis=0)
        noise.append(np.median([x['data'][:10, 2].std(ddof=1) for x in rest]))
        for m, kind in enumerate(MODELS):
            predict, p = fit(kind, [t for t, k in zip(toks, fold) if k != f], neutral, intercept)
            params.append(dict(fold=f, model=kind, **p))
            for i in np.flatnonzero(fold == f):
                d = predict(toks[i]) - (toks[i]['j'] - neutral[2])
                error[i, m], signed[i, m] = np.sqrt(np.mean(d**2)), d.mean()
    return error, signed, params, float(max(noise))


def interval(items, toks, gain):
    """Resample phone strings, keeping all of their tokens together."""
    texts = [items[t['item']]['text'] for t in toks]
    names = sorted(set(texts))
    member = np.array([[t == n for t in texts] for n in names], float)
    total, count = member @ gain, member.sum(1)
    pick = np.random.default_rng(SEED).integers(len(names), size=(RESAMPLES, len(names)))
    return np.percentile(total[pick].sum(1) / count[pick].sum(1), [2.5, 97.5])


def shuffled(items, toks):
    partners = [[u for u in toks if u['pair'] == t['pair'] and items[u['item']]['text'] != items[t['item']]['text']]
                for t in toks]
    keep = [i for i, p in enumerate(partners) if p]
    real = [toks[i] for i in keep]
    rng, gains = np.random.default_rng(SEED), []
    for _ in range(SHUFFLES):
        fake = []
        for i in keep:
            t, T = toks[i], partners[i][rng.integers(len(partners[i]))]['T']
            n = len(t['L'])
            fake.append(dict(t, T=np.interp(np.linspace(0, 1, n), np.linspace(0, 1, len(T)), T)))
        e = crossval(items, fake)[0]
        gains.append((e[:, :1] - e[:, 1:]).mean(0))
    e = crossval(items, real)[0]
    return dict(tokens=len(keep), real_gain=dict(zip(MODELS[1:], (e[:, :1] - e[:, 1:]).mean(0))),
                shuffled_gain=dict(zip(MODELS[1:], np.mean(gains, 0))),
                shuffled_range={m: [min(g[k] for g in gains), max(g[k] for g in gains)] for k, m in enumerate(MODELS[1:])})


def summarize(items, toks, error):
    out = {}
    for m, kind in enumerate(MODELS[1:], 1):
        gain = error[:, 0] - error[:, m]
        out[kind] = dict(gain_mm=gain.mean(), interval_mm=list(interval(items, toks, gain)),
                         tokens_better=int((gain > 0).sum()))
    return out


def analyze(folder, control=True):
    items = load(folder)
    toks = tokens(items)
    error, signed, params, noise = crossval(items, toks)
    size = max(.5, noise)
    result = dict(items=len(items), tokens=len(toks), items_with_tokens=len({t['item'] for t in toks}),
                  sentences=len({items[t['item']]['text'] for t in toks}),
                  neither_active_samples=int(sum((~t['lip'] & ~t['tip']).sum() for t in toks)),
                  samples=sum(len(t['L']) for t in toks), jaw_noise_mm=noise, threshold_mm=size,
                  rmse_mm=dict(zip(MODELS, error.mean(0))), bias_mm=dict(zip(MODELS, signed.mean(0))),
                  versus_constant=summarize(items, toks, error), parameters=params)
    vs = error[:, 3] - error[:, 1]
    result['held_minus_regression'] = dict(gain_mm=vs.mean(), interval_mm=list(interval(items, toks, vs)))
    for kind, r in result['versus_constant'].items():
        r['verdict'] = ('inconclusive, too few tokens' if len(toks) < 30 else
                        'advantage' if r['interval_mm'][0] > 0 and r['gain_mm'] >= size else 'no demonstrated advantage')
    free = crossval(items, toks, intercept=True)[0]
    result['with_intercept'] = dict(rmse_mm=dict(zip(MODELS, free.mean(0))), versus_constant=summarize(items, toks, free))
    other = np.array([crossval(items, toks, seed=s)[0].mean(0) for s in range(1, 21)])
    result['other_folds_gain_range_mm'] = {m: [(other[:, 0] - other[:, k]).min(), (other[:, 0] - other[:, k]).max()]
                                           for k, m in enumerate(MODELS[1:], 1)}
    if control:
        result['shuffled_control'] = shuffled(items, toks)
    return result


def rounded(x):
    if isinstance(x, dict):
        return {k: rounded(v) for k, v in x.items()}
    if isinstance(x, (list, tuple)):
        return [rounded(v) for v in x]
    return float(f'{x:.4g}') if isinstance(x, (float, np.floating)) else x


if __name__ == '__main__':
    text = json.dumps(rounded(analyze(sys.argv[1])), indent=1)
    if len(sys.argv) > 2:
        Path(sys.argv[2]).write_text(text + '\n')
    print(text)
