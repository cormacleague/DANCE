# Jaw controller comparison

Results for 0.2.0-rc.1 compared with 3a2e379. These synthetic checks test the controller assumptions. They establish no claims about individual speakers.

## Reproduce the controller comparison

Open gl03/index.html locally. Use jaw cost 3 and 100 ms gestures. Compare the always-controlled jaw against the released jaw at each tip onset offset. Keep active dynamics at 40 rad/s. Repeat with a slower neutral return. Run `node tests/physics.cjs` from the repository root to verify the following full-trace RMS differences in mm.

| Tip onset relative to lips | Matched return, 40 rad/s | Slower return, 24 rad/s |
| --- | ---: | ---: |
| −50 ms | 0.04348 | 0.17941 |
| 0 ms | 0.00000 | 0.15860 |
| +50 ms | 0.04348 | 0.17011 |

At synchronous onset, both tasks turn off together. With matched dynamics, releasing them gives the same return trajectory as driving both targets to zero. The slower return breaks this equivalence. The difference between columns depends on timing, so there is no single correction factor. The proportional baseline answers a separate question about predicting jaw motion from lip closure alone.

## Integration update

The GL-04 revision at 0bfba8e supersedes the original geometry draft. It opens GL-04/1 with a warning. See [the viewer notes](movement.md) for current assumptions and [the score engine](engine.md) for the general controller.
