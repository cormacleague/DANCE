# PHASE/1 · Coupled oscillators and *pie*

A coupling graph says which gestures are timed relative to which. Oscillators settle into a pattern, and that pattern becomes a [score](engine.md) with onset and offset times.

    node engine/run.cjs --plan engine/examples/pie.json    # settled phases
    node engine/run.cjs --score engine/examples/pie.json   # the score
    node engine/run.cjs engine/examples/pie.json > traces.csv
    node engine/pie.cjs figure.svg                         # comparison table and figure

**Status.** Mathematically verified, and consistent with one published simulation. All movement parameters for *pie* are synthetic. No recording was used.

![Gestures and simulated movement for pie](pie.svg)

## Equations

Let φ be oscillator phase and ψ = φ_from − φ_to the lag of one oscillator behind another. Each coupling has a target lag δ and strength κ in s⁻¹. In terms of lags θ,

    θ̇_to   = … − κ sin(θ_to − θ_from − δ)
    θ̇_from = … + κ sin(θ_to − θ_from − δ)

plus each oscillator's difference from the mean frequency. This is the phase-only comparator in [the roadmap](design.md#5-planning-and-prosody). It integrates until all lags stop changing. A lag of d degrees becomes d/(360f) seconds, where f is the shared frequency. Gestures start and stop at set phases of their own oscillator.

The run stops with an error if the oscillators drift, rest at an unstable phase, form a disconnected graph, or settle in an order that contradicts the targets around a loop. The last case catches mirror-image solutions. It never reorders gestures to fit the word.

In a long chain, as in a sentence, the last small errors can take minutes of model time to fade. After 10 s, if every speed is already below 0.01 rad/s, the planner solves for the resting state directly (Newton's method). It accepts the answer only if the state is stable and close by. Everything shorter is integrated to the end as before.

## Assumptions and where they come from

| Choice | Origin |
| --- | --- |
| One oscillator per consonant or vowel, coupled in pairs through a sine force | [Nam & Saltzman (2003)](https://www.internationalphoneticassociation.org/icphs-proceedings/ICPhS2003/papers/p15_2253.pdf), Eq. 1 and Experiment 1. [Saltzman et al. (2008)](https://www.isca-archive.org/speechprosody_2008/saltzman08_speechprosody.pdf), Eqs. 3–5 |
| Onset consonants in phase (0°) with the vowel, and half a cycle (180°) from each other | Saltzman et al. (2008), p. 177 |
| Phase only, with no amplitude | DANCE simplification. Both papers use second-order limit-cycle oscillators. |
| Glottal opening 60° after lip closure in *pie*, and with /s/ in *spy* | DANCE choice. Saltzman et al. (2008), Fig. 1, show one glottal gesture for the onset of *spot*. **The *pie* value peaks too late.** See below. |
| Glide half a cycle after the first vowel target | DANCE choice |
| 3 Hz, all durations, targets, costs, and natural frequencies | Synthetic. Set once, before the comparison below, and not adjusted after it. |

The two papers were read in full or in the cited sections for this work.

## Mathematical verification

`node tests/planner.cjs` and `python tests/planner.py` check the following.

- **Published phases.** For an onset with targets 50°, 50°, and 30°, Nam & Saltzman report 59.94°, 39.96°, and 19.98°. PHASE/1 gives 60°, 40°, and 20°. For the coda they report 49.96° and 79.90°, and PHASE/1 gives 50° and 80°. This compares settled phases only.
- **Closed forms.** Detuned pairs lock at sin e = (ω_from − ω_to)/(2κ). Consonants in a two-consonant onset sit at ±x around the vowel, with cos x = κ_CV/(2κ_CC).
- **Independent solution.** Absolute phases integrated with DOP853 agree within 6 × 10⁻⁷ degrees on 20 random graphs, *pie*, and *spy*.

`tests/engine.py` also checks the resulting *pie* and *spy* movements independently.

## What *pie* shows

The vowel now has its own tasks, tongue height and tongue front, and tongue height uses the jaw. The lips and tongue therefore compete for it. Lip contact is assumed at 10 mm of closure. All four variants share the same movement parameters.

| Variant | Lip contact (ms) | Tongue starts, relative to contact (ms) | Lowering before / during / after contact | Jaw at contact (mm) |
| --- | --- | ---: | --- | ---: |
| *pie* | 112 to 181 | −47 | 38% / 49% / 13% | 0.64 |
| Vowel after the consonant (180°) | 111 to 181 | +58 | −19% / −5% / 124% | 1.75 |
| No vowel | 111 to 181 | | | 1.75 |
| *spy* | 219 to 292 | −98 | 73% / 27% / 0% | 1.62 |

Negative percentages mean the rising jaw first lifted the tongue. Percentages are shares of the tongue's lowest point. Tongue onset is 10% of peak lowering speed.

**Specified, not predicted.** *Pie* has no loops in its graph, so every target phase is met exactly. The lips and tongue start together because the graph says so. The model does not explain why they should.

**Follows from the model.**
- Moving the vowel early lowers the jaw at lip contact by 1.1 mm. The lip trace is almost unchanged, because the lips make up the difference.
- In *spy*, the two consonants compete for the vowel. The /p/ starts 60° after the vowel, which is 56 ms at 3 Hz, and /s/ starts 56 ms before it. Their center stays aligned with the vowel. No onset time was entered. The size of the shift depends on the frequency and on the ratio of coupling strengths.

## Comparison with published movement

Löfqvist & Gracco ([1999](https://doi.org/10.1121/1.426723), read in full) recorded four speakers saying vowel–/p, b/–vowel sequences. Two of the speakers were the authors.

| Their finding | *pie* |
| --- | --- |
| Tongue movement began before oral closure, always in three speakers and 93% of the time in the fourth. Averages ran from 15 to 95 ms, depending on the speaker and the first vowel | Agrees, by 47 ms. The 180° variant does not. |
| The tongue and lips usually started within 50 ms of each other. Which one led depended on the speaker and the vowels | Together, by design |
| During closure the tongue covered 55%, 57%, and 60% of its path in three speakers, and 35% in the fourth | 49%, inside this range but below three of the four |

This is a rough check. Their sequences start from another vowel, and *pie* starts from rest. The second result is also fragile. Changing the vowel's natural frequency from 15 to 40 rad/s moves the share from 53% to 35%. Starting the lips 10° earlier raises it to 59%. Such changes could make the model fit, so agreement here would be weak evidence. Neither was adopted.

**Glottal timing.** Saltzman & Munhall ([1989](https://doi.org/10.1207/s15326969eco0104_2), p. 369) summarize transillumination studies of English, Swedish, and Icelandic. In word-initial /p/ the glottis is widest at or slightly before release. In /s/ + stop it is widest in the middle of the /s/. *Pie* here peaks 30 ms **after** release, so it disagrees. A [retimed version](airflow.md#5-results) needs a lag of 11°. *Spy* peaks 137 ms before release, during the first consonant, in line with that pattern.

**Tempo.** A graph can carry a `tempo`: stretches of phase that run faster or slower than the clock. It is applied after the phases settle, so it changes times and not coordination. [Typed words](text.md#3-stress) use it for stress. *Pie* and *spy* have none.

## Limits

- **Contact and sound.** In the tables above the lips pass through each other. [Lip contact and airflow](airflow.md) are a separate step on the same movements. This page has no sound. *Pie* on the [vocal tract page](tract-link.md#airflow-and-sound) has breath and burst noise.
- **Tongue.** Two straight-line displacements stand in for tongue shape. They now [move the GL-04 tract](tract-link.md), where the vowel turns out to be too small.
- **Jaw.** The equal leverage of lips and tongue on the jaw had [no demonstrated advantage](validation.md#results-on-pb2007) in the first empirical test. The vowel's use of the jaw is untested.
- **Speaking rate.** A fixed angle between clocks means that every gap stretches in proportion as speech slows, without limit. A linked consonant and vowel start together at any rate, so their gap stays at zero. The evidence is mixed. [Masapollo et al. (2025)](https://doi.org/10.1044/2025_JSLHR-24-00535) describe studies in which closings kept a stable place between two vowels at different rates, which fits. In [Tilsen & Hermes (2020)](https://hal.science/hal-03510889) three speakers of Tashlhiyt, Japanese, and Italian said /ima/ and /imma/ at many rates. The gap from the start of /m/ to the start of the next vowel hardly changed, except in the Tashlhiyt speaker's /m/. That steadiness fits, but the gap was mostly tens of milliseconds, not zero. The time from closing to opening grew steadily for /mm/ and leveled off for /m/ in two speakers, which our clocks cannot do. The authors show that coupled clocks predict the leveling if their frequency has a lower bound. For /mm/ they propose a different mechanism, based on feedback.
- **Prosody.** Clock slowing still acts on the finished score. The oscillators themselves are not slowed.

## A test that could fail

At a matched speaking rate, the model expects the lips to start later relative to the vowel in *spy* than in *pie*, with the center of the two consonants fixed. If the first shift is absent, or the center moves as much as each consonant does, the competing-coupling account fails for those speakers. Landmark definitions and the smallest shift worth reporting should be set in advance, as in the [validation plan](validation.md).
