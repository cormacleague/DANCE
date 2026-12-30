# GL-02 · Two gestures around a boundary

Physical time t is the horizontal axis. Score time τ determines when a gesture starts and stops. Both clocks start at zero. A boundary is marked at 140 ms of score time. It can occur later than 140 ms on the physical axis.

Following [Byrd & Saltzman (2003), p. 169, Eq. 4](https://doi.org/10.1016/S0095-4470(02)00085-2), GL-02 uses dτ/dt = 1 − αP(τ). The envelope P is the paper's Eq. 2 with equal rise and fall and no plateau. Like the paper's, it unfolds in score time, so the slowing also stretches itself. Its strength and width are our choices. The paper calls its own strengths, from 0.1 to 0.5, arbitrary. Inside the half-width w around center c, P = cos²(π(τ−c)/(2w)). Outside, P = 0. Shading shows P even at zero strength. The permitted strength range 0 to 0.8 keeps the mapping strictly increasing. Integrating the reciprocal rate gives a lasting delay of 2w(1/√(1−α) − 1) after the clock returns to normal speed.

Section 5 of the roadmap also proposes dτ/dt = 1/(1+γP(t)). That alternative uses physical time for the envelope. At peak activation and strength 0.5 the implemented rate is 0.5 and the alternative gives 2/3. These parameters are not interchangeable.

The score intervals are [120−D,120) and [160,160+D) ms. Both conditions share D. The code maps endpoints to physical time before applying the exact movement transition in seconds. The inactive interval allows movement back toward neutral. Velocity persists across each event. The 1 ms CSV sampling grid can miss the precise instant of an event. JSON includes the endpoint times.

For jaw cost h, jaw displacement is z/(2h+1). Upper and jaw-relative lower lip displacements each equal h times that value. This algebraic allocation assumes constant costs and a start at rest at zero. GL-02 uses its own scalar calculation, with no general solver for changing costs. The two rectangular gestures and return law are simplifications. The demonstration does not reproduce the full published simulation or measure a speaker's boundary strength.

**Reach.** For a stretch of score time from a to b, the added time is t(b) − t(a) − (b − a), which is never negative. The page shows it for nine 40 ms stretches around the boundary. They add up to the total delay above when the slowing is centered on the boundary.

## Try it

[Open the experiment](https://cormacleague.github.io/DANCE/gl02/).

1. Select **Centered slowing**. Two 80 ms activations in score time each last about 94.97 ms in physical time. The 40 ms between them stretches to 76.33 ms. The clock slows most near the middle of that interval.
2. Select **Lower natural frequency only**. The activations keep their durations. The slower approach to the target changes how far the closure gets before release.
3. Select **Higher jaw cost only**. The closure curves coincide. Compare the jaw traces to see what a closure measurement alone would miss.
4. Increase **Ramp per edge**. Compare closing time, excursion, and peak velocity. Does the peak change in the same direction as peak divided by excursion?

Save a JSON run to reopen the settings, or export both traces as CSV.

## GL-02 v0.2 · Activation and movement

A zero ramp preserves the analytic rectangular model and is used for v0.1 files. With ramp width R in score milliseconds, let d be distance to the nearest edge inside a gesture. Use a = (1 − cos(π min(1, d/R)))/2 inside and zero outside. Blend acceleration commands as a[ω²(6−z) − 2ωv] + (1−a)[−24²z − 48v]. The browser uses an explicit midpoint method at 0.05 ms in physical time for nonzero ramps. These are our choices. [Byrd & Saltzman (2003), Eqs. 2 and 4 and pp. 169–170](https://doi.org/10.1016/S0095-4470(02)00085-2) motivate gradual activation and a variable clock. They discuss how increasing displacement can offset slowing in peak speed.

Measure peak positive velocity on a 0.1 ms grid from each onset through the next onset, or 160 ms after the final offset. Walk backward and forward from that peak along the monotonic closing movement to obtain displacement and closing time. A window edge can truncate movement. Report no ratio for excursions ≤ 0.000001 mm. The ratio has units of inverse seconds and does not directly estimate physical stiffness. CSV traces sample every 1 ms, so extrema can differ slightly from the table. Column activation is fractional in v0.2.

With default settings the first peak stays at 88.29 mm/s. For the second movement, slowing increases peak velocity from 28.99 to 50.50 mm/s as excursion increases from 1.55 to 3.01 mm. The ratio falls from 18.75 to 16.75 per second. Ramps do not guarantee lower peak velocity.

## The opening before a boundary

[Kim, Jang & Cho (2017)](https://doi.org/10.1121/1.5005132) recorded 10 American English speakers saying words like *bababa*. At a phrase boundary the last opening of the lips was longer, larger, and faster, except when that syllable was both stressed and accented. Its time to peak speed grew by 10 to 14 ms when the syllable was unstressed.

GL-02 moves in the same direction. This is the opening between the two closures, at the default settings:

| | No slowing | α = 0.5 |
| --- | ---: | ---: |
| Duration (ms) | 40.7 | 76.4 |
| Size (mm) | 1.07 | 2.84 |
| Peak speed (mm/s) | 43.4 | 47.8 |
| Time to peak speed (ms) | 31.3 | 41.6 |

We set the slowing. The change in size and speed follows from it, because the second closing starts later and cuts the opening short less. `node gl02/check.cjs` tries 108 combinations of settings with the slowing centered on the boundary. The opening is longer and larger in all of them, and faster in all but 8. The exceptions are long closures with gentle ramps, where the opening is already near its top speed. This is weak support. We made the comparison after reading the result, and only its direction. The page has two closures and no words. Kim and others also found the opening larger than its speed alone would explain, and say the model needs refining for that and for accent.

Two of their findings do not fit. In accented words the first closing, far from the boundary, was 6 ms shorter. The clock cannot shorten anything. And lengthening depended on stress and accent, which the page lacks.

## An exploratory comparison with recorded speech

[Hermes et al. (2008), Table 2, p. 459](https://www.isca-archive.org/speechprosody_2008/hermes08_speechprosody.pdf#page=3) report electromagnetic articulography of German *Biber*. Compare the second reference closure with their background-focus closing means. The speakers' aperture is the distance between lip sensors. DANCE uses a scalar closure displacement. The ratios below divide reported means and may differ from averages of token ratios.

| Source | Duration (ms) | Excursion (mm) | Peak (mm/s) | Peak / excursion (1/s) |
| --- | ---: | ---: | ---: | ---: |
| GL-02 reference | 74.4 | 1.55 | 28.99 | 18.75 |
| DM | 68 | 5.2 | 128 | 24.62 |
| AH | 70 | 5.0 | 114 | 22.80 |

The simulated duration is close in scale while excursion and speed are much smaller. The study manipulates focus, and the simulation supplies two arbitrary lip pulses. This comparison uses published summaries only. It tests neither the boundary effect nor jaw allocation. [Studies of boundaries](evaluation.md#gl-02-in-detail) are compared separately. One of their findings, slight shortening after a boundary, is impossible here. Raw trajectories, matched materials, and independent calibration remain necessary.
