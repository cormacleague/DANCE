"""What could the PB2007 test have detected? Post hoc, see docs/validation.md.

    python validation/detect.py path/to/PB2007 [runs per cost]

Invents jaws that follow the held model exactly, adds leftover error resampled
from the real tokens, and reruns the planned comparison with the constant share.
"""
import sys

import numpy as np

import pb2007 as pb

COSTS, THRESHOLD = [.5, 1., 3.], .5


def study(items, toks, runs=100, costs=COSTS, seed=pb.SEED):
    neutral = np.median(np.vstack([x['data'] for x in items]), axis=0)
    predict, fitted = pb.fit('held', toks, neutral)
    left = [t['j'] - neutral[2] - predict(t) for t in toks]
    rng, out = np.random.default_rng(seed), []
    for h in [*costs, fitted['h']]:
        gains = []
        for _ in range(runs):
            fake = []
            for t in toks:
                L, T, _ = pb.features(t, neutral)
                e = left[rng.integers(len(left))]
                e = np.interp(np.linspace(0, 1, len(L)), np.linspace(0, 1, len(e)), e)
                fake.append(dict(t, j=neutral[2] + (L + 2*T) / (3 + 2*h) + e))
            error = pb.crossval(items, fake, models=['constant', 'held'])[0].mean(0)
            gains.append(error[0] - error[1])
        out.append(dict(h=h, gain_mm=float(np.mean(gains)), low=float(np.percentile(gains, 2.5)),
                        high=float(np.percentile(gains, 97.5)), reached=float(np.mean(np.array(gains) >= THRESHOLD))))
    return out


if __name__ == '__main__':
    items = pb.load(sys.argv[1])
    print('true cost h, mean gain (mm), 95% of runs, share of runs reaching 0.5 mm')
    for r in study(items, pb.tokens(items), int(sys.argv[2]) if len(sys.argv) > 2 else 100):
        print(f"{r['h']:.2f}, {r['gain_mm']:.3f}, {r['low']:.3f} to {r['high']:.3f}, {r['reached']:.0%}")
