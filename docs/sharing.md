# GL-03 · Sharing the jaw

The question is whether one fixed fraction of lip closure predicts the entire jaw trajectory when tongue tip elevation also recruits the jaw. This experiment supplies timing. It does not infer timing from a coupling graph.

## Always-controlled solution

Use millimeters and seconds. Lip closure L and tip elevation T each obey a critically damped, unit-mass system with natural angular frequency 40 rad/s. Targets step from zero to 6 and 4 mm respectively, then back to zero. Both tasks remain controlled throughout, including when the target is zero. A bar marks a nonzero target. This differs from dropping an inactive constraint as in GL-01, and from [Saltzman & Munhall (1989)](https://doi.org/10.1207/s15326969eco0104_2), pp. 353–355. For research, [release idle tasks](engine.md#an-assumption-the-engine-makes-visible). The normalized step response is 1 − (1 + 40t) exp(−40t) for positive t and zero otherwise. Subtract a delayed step at offset to get each pulse response.

Let u be downward upper lip displacement, l upward jaw-relative lower lip displacement, b upward jaw-relative tip displacement, and j upward jaw displacement. We impose L = u + l + j and T = b + j. Minimize u² + l² + b² + h j² for positive jaw cost h. Symmetry gives u = l = (L − j)/2. Substitution leaves (L − j)²/2 + (T − j)² + h j². The unique minimum is

    j = (L + 2T)/(3 + 2h)
    b = T − j

This fixed linear projection also gives the minimum-cost acceleration solution integrated from zero position and velocity with no secondary command. It permits negative relative movements. The jaw contributes equally to the two task coordinates by assumption. There is no joint rotation, contact, or speaker geometry.

## Two different questions

- **Fixed.** Remove the tip constraint to derive j = L/(1 + 2h) from GL-01. Freeze that share before looking at dual-task trials. Even with a zero tip target, maintaining the tip at rest has a cost.
- **Refit.** Estimate the through-origin least-squares coefficient Σ(Lj)/Σ(L²) separately on each whole simulated trial. Its in-sample error measures representational flexibility. It cannot estimate out-of-sample accuracy.

Score all 601 samples from 0 through 600 ms inclusive, including rest, without time warping. This common window affects error magnitude. With 100 ms pulses and h = 3, run `node gl03/batch.cjs` to reproduce the following.

| Tip onset minus lip onset | Overlap | Fixed RMSE (mm) | Refit RMSE (mm) |
| --- | ---: | ---: | ---: |
| −50 ms | 50 ms | 0.250 | 0.203 |
| 0 ms | 100 ms | 0.228 | 0.000 |
| +50 ms | 50 ms | 0.250 | 0.203 |

At synchrony T = 2L/3. The refit is exact by construction. With staggered onsets, the two shifted versions of the same pulse have nearly symmetric cross-correlations in this window. A richer two-input linear regression could reproduce this entire model exactly. These comparisons only challenge a lip-only account.

## Compare control assumptions

The released alternative removes inactive rows. At each onset or offset preserve position and velocity. With active task matrix J and weighted right inverse P, propagate Jq toward the active targets at 40 rad/s and (I − PJ)q toward rest at the selected neutral rate. With no active row, all coordinates relax. Each segment is exact under these linear, constant-weight assumptions. This comparator does not reproduce every historical gating, blending, or neutral law.

For cost 3, 100 ms targets, and the same 601 samples, the RMS difference in jaw position between controllers is:

| Tip lag | Matched return (40 rad/s) | Slower return (24 rad/s) |
| ---: | ---: | ---: |
| −50 ms | 0.0435 mm | 0.1794 mm |
| 0 ms | 0.0000 mm | 0.1586 mm |
| +50 ms | 0.0435 mm | 0.1701 mm |

Compare the first column to isolate release. At synchrony both tasks switch off together, so with matched rates release gives the same return as driving both targets to zero. The second changes both release and the return rate. Neither difference is a speaker error. Even without score overlap, a lip-only interval starting at rest yields j = L/7 when released and L/9 when the tip remains held at zero. Later intervals can carry residual state. Do not attribute all fixed-share error to overlap.

`node tests/physics.cjs` checks these values.

## Push the jaw

The controllers disagree most clearly about a part that is not needed. If the jaw is held lower during a tongue tip gesture, the always-controlled rule closes the lips by the same amount, and the released rule leaves them alone. [A study of pushed jaws](evaluation.md#gl-03-in-detail) favors the released rule. The page lets you set the push.

## Toward a recording test

A [first test on one speaker](validation.md#results-on-pb2007) found no demonstrated advantage for this rule. It used measured positions and sentence-level folds, as described there.

Before evaluation, freeze windows, exclusions, sensor corrections, timing estimates and calibration using training recordings. Compare a frozen lip-only share with the two-task prediction and a two-input regression on held-out staggered tokens, using jaw data withheld from all predictors. Report timing uncertainty and sensor repeatability in mm. If the expected separation falls below measurement uncertainty, report the study as inconclusive. Conditioning on measured lip and tip trajectories tests reconstruction. A forward test must also predict those trajectories from independent inputs.

Saved JSON files replay in the browser or with `node gl03/batch.cjs run1.json run2.json > traces.csv`. A row identifies the schedule by lag, jaw cost, and duration. Identical schedules produce identical traces. No recording or personal data is required.
