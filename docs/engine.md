# TD-linear/1 · One score, one controller

GL-01, GL-02, and GL-03 each carry their own equations. This engine replaces none of them yet. It defines one score format, `DANCE-score/1`, and one controller, `TD-linear/1`, that reproduces all three from data alone.

    node engine/run.cjs engine/examples/overlap.json > traces.csv
    node engine/run.cjs saved-GL-03-run.json > traces.csv
    node engine/run.cjs --score saved-GL-02-run.json > score.json

The second and third commands accept JSON saved by the GL-02 and GL-03 labs. `--score` writes the equivalent score with every default filled in.

**Status.** Mathematically verified on synthetic input, as described below. Not compared with TaDA output. Its trajectories have not been compared with measured movement. The equal-leverage jaw rule it shares with GL-03 was [tested on one speaker](validation.md#results-on-pb2007) and showed no demonstrated advantage.

## Score format

| Field | Meaning |
| --- | --- |
| `schema`, `model` | Must be `DANCE-score/1`, and `TD-linear/1` or [`TD-contact/1`](airflow.md). Anything else is rejected. |
| `duration_ms` | Physical duration of the run |
| `articulators` | `id`, movement `cost`, and natural frequency `omega` (rad/s) of the return to neutral |
| `tasks` | `id` and `map`, the constant contribution of each articulator to the task |
| `gestures` | `id`, `task`, `target` (mm), `omega` (rad/s), `on`, `off`, and `ramp` (ms of score time). Optional `zeta` (default 1) and blending `weight` (default 1) |
| `clock` | Optional slow regions with `alpha`, `center`, and `width`, as in [GL-02](timing.md). They may not overlap. |
| `initial` | Optional starting `q` (mm) and `v` (mm/s). Default is rest at neutral. |

Every position is a displacement from neutral. A closure of 6 mm is not an aperture. Unknown fields are errors, so a misspelled parameter cannot be ignored silently. Several gestures may name the same task and may overlap. Gestures are active on [on, off).

## Equations

Let q be articulator displacement, W the diagonal cost matrix, and J the constant task map, so z = Jq. Because J is constant, the term J̇q̇ in the general formulation is zero.

1. **Neutral command.** Each articulator has u = −ω₀²q − 2ω₀q̇.
2. **Activation.** Gesture i has activation aᵢ between 0 and 1, with raised-cosine edges of width `ramp`.
3. **Blending on one task.** With pᵢ = aᵢhᵢ / Σaⱼhⱼ, the task command is c = Σpᵢ[ωᵢ²(Tᵢ − z) − 2ζᵢωᵢż]. The task gain is g = min(1, Σaᵢ).
4. **Sharing across tasks.** Let dₖ = JₖW⁻¹Jₖᵀ. Over tasks with g > 0, choose the acceleration a that minimizes

       (a − u)ᵀW(a − u) + Σₖ gₖ / ((1 − gₖ)dₖ) · (Jₖa − cₖ)²

   At g = 1 the second term becomes the exact constraint Jₖa = cₖ. A task with g = 0 is removed.

For one task, step 4 reduces to z̈ = g c + (1 − g)Ju. This is the GL-02 ramp law. For full gain on every active task it is the weighted projection in [the roadmap](design.md#3-mathematical-contract).

## Assumptions and where they come from

| Choice | Origin | Consequence |
| --- | --- | --- |
| Gestures as damped second-order systems in task space, distributed by a weighted Jacobian inverse | [Saltzman & Munhall (1989)](https://doi.org/10.1207/s15326969eco0104_2). [Parrell et al. (2019)](https://doi.org/10.1371/journal.pcbi.1007321), Eqs. 1–2, give a recent statement of both | Critical damping is the default. |
| Clock rate 1 − αP | [Byrd & Saltzman (2003)](https://doi.org/10.1016/S0095-4470(02)00085-2), Eq. 4, as already used in GL-02 | Slowing acts on activation timing and leaves ω in physical time. |
| Normalized blending weights pᵢ | DANCE comparison model proposed in the roadmap | A steady blend settles at Σpω²T / Σpω². Two critically damped gestures with different ω blend into an underdamped one, which can overshoot. |
| Gain min(1, Σaᵢ) and the penalty in step 4 | DANCE choice | Tasks enter and leave smoothly. Complementary ramps hold full gain through a crossfade. The cap makes a kink, so integration is split there. |
| Neutral return in the task null space | DANCE choice, from GL-01 | Unconstrained motion decays toward neutral during a gesture. |
| Constant J | Simplification | No jaw rotation, tongue curvature, contact, or constriction location. |

The equation numbers for Parrell et al. were checked against the paper on 30 December 2026. Byrd & Saltzman has not been reread since GL-02 was written. Check Eq. 4 there before publication.

## Sign conventions

| Coordinate | Positive direction |
| --- | --- |
| `UL` | Upper lip moves down |
| `LL` | Lower lip moves up, relative to the jaw |
| `JAW` | Jaw rises |
| `TB`, `TT` | Tongue body or tip rises, relative to the jaw |
| `TBX` | Tongue body moves forward |
| `LC` = UL + LL + JAW | Lips close |
| `GLO` | Glottis widens |

The lower lip in space moves by LL + JAW. A sensor on the lower lip records that sum.

## Checked against Saltzman & Munhall (1989)

The [paper](https://doi.org/10.1207/s15326969eco0104_2) was read from a scan after the engine was built: pp. 346–355 and Appendices 1–3 (pp. 377–382). `python tests/saltzman.py` runs its printed rules beside the engine at activation 0 or 1.

| Rule | In the paper | In `TD-linear/1` |
| --- | --- | --- |
| Task dynamics, weighted pseudoinverse | Eqs. A1–A3 | Same, with constant J |
| Idle tasks | Removed from the transformation (Eq. 3, p. 349) | Same. A task without an active gesture is removed. |
| Blending of one task | Stiffness, damping, and target are averaged separately (Eqs. 1a–c). Weights are normalized through Eq. 2. | Commands are averaged. The two agree when the blended gestures share ω and ζ, as in *pie*. Otherwise the DANCE target leans toward the stiffer gesture. |
| Articulators in use | Damping only. No pull toward neutral (Eqs. 4, A4, pp. 350–351) | **Differs.** They are also pulled toward neutral wherever the task leaves them free. |
| Articulators not in use | Return to neutral (Eq. 4) | Same |
| Partial activation | Gated pseudoinverse, Eq. 3a | **Differs.** The two agree at gain 0 and 1. |
| Articulator weights | May change with the gesture (Eq. 1d) | Constant |

As printed, Eq. A4 gives the damping term a positive sign, which would amplify movement. The comparison uses the negative sign of Eq. 4.

Tasks that start from rest move identically under both rules, within 4 × 10⁻⁹ mm. The jaw does not:

| Case, ramps removed | Jaw RMS difference (mm) | Largest (mm) |
| --- | ---: | ---: |
| One closure from rest | 0.000 | 0.000 |
| GL-03, idle task held, +50 ms | 0.000 | 0.000 |
| GL-03, idle task released, +50 ms | 0.083 | 0.227 |
| *pie* | 0.163 | 0.389 |
| *spy* | 1.116 | 2.060 |

The neutral rule is therefore a real modeling choice in *spy*, and jaw data could test it. Do not call `TD-linear/1` an implementation of the 1989 model.

## Mathematical verification

Run `node tests/engine.cjs` and `python tests/engine.py`. Largest differences on macOS 27.3 (arm64), Node 22.24.0, Python 3.14.7, NumPy 2.6.0, SciPy 1.18.1:

| Comparison | Largest difference |
| --- | ---: |
| GL-02, 81 rectangular settings | 4.1 × 10⁻⁹ mm or ms |
| GL-02, 3 ramped settings, against its own midpoint method | 6.7 × 10⁻⁷ mm |
| GL-03, 45 schedules, all articulators | 6.0 × 10⁻¹⁰ mm |
| 24 random scores and three examples, against DOP853 | 1.8 × 10⁻⁷ mm, 1.2 × 10⁻⁵ mm/s |

The published GL-01 endpoints are reproduced to their printed precision. The Python check is separate code. It solves for accelerations and multipliers together, integrates the clock as an ODE, and finds event times by quadrature. It found a real error during development. Steps that straddled the gain cap were wrong by up to 1.6 × 10⁻⁵ mm until integration was split there.

Integration is fourth-order Runge–Kutta at 0.25 ms. Halving the step reduces error about 16-fold on the example. The output interval does not affect the solution. Nearly parallel active tasks stop the run with an error. No regularized answer is substituted.

These results show that the stated equations are solved correctly. They say nothing about whether the equations describe a speaker.

## An assumption the engine makes visible

GL-03 holds an idle task at zero. GL-01 releases it. In the engine both are scores, so the choice can be tested. With 100 ms pulses and h = 3, releasing idle tasks changes the GL-03 jaw trace as follows. ω₀ is 24 rad/s in the released version.

| Tip lag | RMS change in jaw (mm) | Largest change (mm) |
| --- | ---: | ---: |
| −50 ms | 0.179 | 0.442 |
| 0 ms | 0.159 | 0.423 |
| +50 ms | 0.170 | 0.417 |

GL-03 reports a refit error of 0.203 mm for lip-only sharing at ±50 ms. The effect of the idle rule is about as large. A comparison with recorded jaw movement therefore needs to state the idle rule in advance.

**Recommendation: release idle tasks.** Saltzman & Munhall ([1989](https://doi.org/10.1207/s15326969eco0104_2), pp. 353–355) describe an early version of their model that kept every task in the transformation, active or not. For /əbæbæ/ it held the jaw completely flat, which they judged unacceptable. The cause was an idle task for lower tooth height, which maps directly onto the jaw. They concluded that the transformation must be gated by the active gestures. Their case was not about the tongue tip. Applying the same rule to an idle tongue tip is our extension.

- New scores already follow this rule, because a task without an active gesture is removed.
- GL-03 keeps its held rule. It gives the short formula used in class and keeps saved runs valid. Read it as a teaching simplification.
- The data do not settle the question. On PB2007 the held rule had the lower error, by 0.059 mm, far below the 0.5 mm set as worth reporting. That test had no vowel task, so the comparison is weak in both directions.
 See the [validation plan and results](validation.md).

## Integration notes

- `engine/dynamics.js` has no dependencies and loads in Node or with a script tag. The labs are unchanged and still run their own code.
- To move a lab over, call `DanceEngine.run(DanceEngine.convert['GL-03'](parameters))`. Keep the lab's model ID until its saved files have been compared.
- `TD-contact/1` accepts an extra `contacts` list and adds [one-sided contact](airflow.md). `TD-linear/1` rejects that field and is unchanged.
- [LINK/4](tract-link.md) moves the GL-04 tract from the engine's articulators.
- [Coupled oscillators](planning.md) write `on` and `off` into this format. Geometry with a changing Jacobian needs a new model ID.
