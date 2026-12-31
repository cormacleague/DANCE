# Lip contact, airflow, and voice onset time

**Question.** Given the *pie* and *spy* movements, when could the vocal folds start vibrating after the lips open?

Sections 1 to 4 were committed before any airflow was simulated. [Results](#5-results) were added in a later commit. Sections 1 to 4 have not been changed since, apart from this paragraph.

**Outcome.** *Pie* has a longer VOT than *spy* under every setting tried. The base values, 81 and 8 ms, fall within published ranges. This is weak evidence, because the uncertain constants allow anything from 4 to 170 ms for *pie*.

## 1. Lip contact, `TD-contact/1`

The lips meet when closure z reaches the gap at rest. Beyond that, tissue pushes back. With compression c = z − gap,

    f = −max(0, ω_c²c + 2ζ_cω_c ċ)   when c > 0, otherwise 0

f is added to the acceleration of lip closure. It is shared among the upper lip, lower lip, and jaw in inverse proportion to their costs. The force only pushes. The lips never stick. The controller does not know about contact and keeps aiming for its virtual target.

Because the jaw takes part of the push, contact also moves the tongue body. With ω_c = 150 rad/s, tongue body height differs from the same run without contact by up to 0.76 mm in *pie* and 0.80 mm in *spy*. This follows from the sharing rule and has not been compared with data.

A held closure settles at c = ω²(T − gap)/(ω² + ω_c²).

Published support is qualitative. According to PubMed, Löfqvist & Gracco ([1997](https://doi.org/10.1044/jslhr.4004.877)) found the lips moving fast at contact, tissue compression, and the lower lip pushing the upper lip up. They infer a target beyond contact. Ho et al. ([1982](https://doi.org/10.1016/0021-9290(82)90051-3)) report that lip force is nearly linear below 1 mm. Only the abstracts were read, and neither gives a value in our units.

**No contact pressure is predicted.** Task dynamics has no real mass, so force has no physical unit here. Hinton & Luschei ([1992](https://doi.org/10.1044/jshr.3502.245)) measured 1.0 to 3.0 kPa between the lips in [p], but that cannot set ω_c without a lip mass and a contact area.

## 2. Airflow, `AIR/1`

One air space sits between two openings, the glottis and the lips.

    C dP/dt = U_g − U_l
    U_g = A_g √(2(P_s − P)/ρ)
    U_l = A_l √(2P/ρ)

P is mouth pressure, P_s is lung pressure below the glottis, and C combines the give of the walls and the compression of the air. This is a reduced form of Rothenberg's (1968) circuit, with kinetic openings in place of his fixed resistances.

The [consonant chart](consonants.md#how-it-works) adds an optional term, the rate at which the space behind the closure shrinks or grows. *Pie* and *spy* do not use it, so their results are unchanged.

- Lip area is width × gap while the lips are apart, and zero in contact.
- Glottal area is A_modal + s × glottal width. The one scale s is set so that *pie* peaks at the published area. *Spy* uses the same s.
- **Voicing is possible** when P_s − P exceeds a pressure threshold *and* A_g is below an area limit.
- **Voice onset time (VOT)** runs from the instant the lips part to the first instant voicing is possible. If it is already possible at release, VOT is reported as 0.

Left out: vocal fold vibration itself, viscous loss, air and wall inertia, changing lung pressure, the /s/ constriction, a nasal leak, and noise.

## 3. Constants

| Constant | Base | Range | Source |
| --- | ---: | --- | --- |
| Lung pressure P_s | 8 cm H₂O | 5 to 12 | "Typical for an adult speaker" in the HLsyn [patent](https://patents.google.com/patent/US5748838A/en) (Stevens and colleagues). One speaker near 8 in [Rothenberg (1968)](https://www.rothenberg.org/Breath-Stream/3.htm), §3.4. One speaker at 11 to 12 in [Koenig et al. (2008)](https://doi.org/10.1016/j.jvoice.2007.04.001), Table 2 |
| Air density ρ | 0.00114 g/cm³ | | HLsyn patent |
| Wall compliance | 0.68 ml/cm H₂O | 0.20 to 0.68 | Rothenberg (1968), [Table 7.2](https://www.rothenberg.org/Breath-Stream/7.htm), bilabial with tense cheeks and lips, SD 0.12. Lower value from the HLsyn patent |
| Air compliance | 0.05 ml/cm H₂O | | Rothenberg (1968), §7.1, for 50 ml |
| Modal glottal area | 0.04 cm² | | HLsyn patent, Table 1: 0.03 to 0.05 |
| Peak glottal area in *pie* | 0.30 cm² | 0.20 to 0.40 | HLsyn patent, for an aspirated stop. Its Table 1 allows up to 0.4 |
| Pressure threshold | 3.0 cm H₂O | 3.0 to 4.8 | HLsyn patent, "about 3". Upper value: mean onset in excised human larynges, [Mau et al. (2011)](https://doi.org/10.1002/lary.21880), Table 2 |
| **Area limit for voicing** | 0.12 cm² | 0.054 to 0.27 | Rothenberg (1968), [§6.1](https://www.rothenberg.org/Breath-Stream/6.htm): breathy voicing at 8 to 40 cm H₂O/(l/s). Converted with the equation above at 8 cm H₂O. Base is the geometric mean |
| Lip opening width | 30 mm | 15 to 45 | **Assumption** |
| Lip gap at rest | 10 mm | | **Assumption**, from the *pie* notes |
| Contact stiffness ω_c, damping ζ_c | 150 rad/s, 1 | 100 to 300 | **Assumption** |

**Walls that change.** The wall compliance can also change over time, as in ejectives in typed words. The air held by the walls is kept, so tensing them under pressure raises it. With one value, results are exactly as before.

The patent values were checked against its text on 30 December 2026. Its wall compliance, 2 × 10⁻⁴ cm⁵/dyne, equals 0.20 ml/cm H₂O.

**The weak point is the area limit.** Mau et al. held excised larynges open by up to 3 mm and found no significant effect on threshold pressure. Lucero & Koenig ([2005](https://doi.org/10.1121/1.1853235)) could reproduce devoicing in speech only by combining abduction, lower pressure, and vocal fold tension. A single area limit is a stand-in for that interaction.

**Glottal timing.** *Pie* peaks after release, against published studies ([planning notes](planning.md#comparison-with-published-movement)). Two versions are therefore run:

1. *Pie* as planned.
2. *Pie*, retimed. The glottal lag is changed until peak width falls at release. This uses movement only and is done before computing airflow.

*Spy* keeps its timing.

## 4. Comparisons fixed in advance

| Published VOT | *p* | *sp* |
| --- | --- | --- |
| Kim ([2021](https://doi.org/10.13064/KSSS.2021.13.2.009)), Table 4, 11 American English speakers, words in a carrier phrase | mean 94 ms (17 to 160) | mean 15 ms (7 to 34) |
| Lisker & Abramson (1964), as cited by Kim, Table 1 | mean 58 ms (20 to 120) | |
| Theodore et al. ([2009](https://doi.org/10.1121/1.3106131)), Table 3, /pi/ at a 374 ms vowel | 30 to 83 ms across 10 talkers | |

1. **Order.** *Pie* has a longer VOT than *spy* at every combination of the ranges above. One exception is a failure.
2. **Size of *pie*.** The retimed base value lies within 30 to 83 ms.
3. **Size of *spy*.** The base value lies within 7 to 34 ms.
4. **Spread.** Report the smallest and largest VOT over all combinations. If they span more than the published ranges, the constants do not determine VOT, and passing 2 or 3 means little.

Movement speed is synthetic. The rate at which the glottis closes was never fitted to speech, and VOT depends on it directly. Passing would show that published constants *can* give realistic VOT with these movements. It would not validate the model.

## 5. Results

    node engine/vot.cjs vot.svg

![Lip opening, glottal area, and mouth pressure around release](vot.svg)

| Condition | Lips meet (ms) | Lips part (ms) | Glottal peak after release (ms) | Glottal area at release (cm²) | VOT, base (ms) | VOT, all 972 settings (ms) |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| *Pie* as planned | 111 | 166 | 45 | 0.24 | 126 | 4 to 219 |
| *Pie* retimed | 111 | 166 | 0 | 0.30 | **81** | 4 to 170 |
| *Spy* | 219 | 277 | −121 | 0.07 | **8** | 3 to 52 |

Retiming moved the glottal lag from 60° to 11°.

| Planned comparison | Result |
| --- | --- |
| 1. *Pie* longer than *spy* at every setting | Passes, 0 failures in 972, with either *pie* |
| 2. Retimed *pie* within 30 to 83 ms | Passes at 80.8 ms, near the upper edge |
| 3. *Spy* within 7 to 34 ms | Passes at 7.8 ms, near the lower edge |
| 4. Spread | **Wider than the published ranges.** The constants do not determine VOT. |

Changing one constant at a time from the base:

| Constant | *Pie* retimed (ms) | *Spy* (ms) |
| --- | --- | --- |
| Area limit for voicing, 0.054 / 0.12 / 0.27 cm² | 156 / 81 / 21 | 35 / 8 / 8 |
| Peak glottal area, 0.2 / 0.3 / 0.4 cm² | 57 / 81 / 96 | 8 / 8 / 8 |
| Lung pressure, 5 / 8 / 12 cm H₂O | 81 / 81 / 81 | 9 / 8 / 7 |
| Pressure threshold, 3.0 / 4.8 cm H₂O | 81 / 81 | 8 / 10 |
| Wall compliance, 0.20 / 0.68 ml/cm H₂O | 81 / 81 | 5 / 8 |
| Lip width, 15 / 30 / 45 mm | 81 / 81 / 81 | 11 / 8 / 7 |
| Contact stiffness, 100 / 150 / 300 rad/s | 81 / 81 / 81 | 7 / 8 / 11 |

**What the model says.**

- Two different things delay voicing. In *pie* it is the open glottis. Mouth pressure has mostly fallen within about 20 ms. In *spy* the glottis is nearly closed at release, and the delay is the time mouth pressure takes to fall.
- The order of the two words is close to guaranteed by the timing that was put in. *Spy* opens the glottis with /s/, long before release. Check 1 shows that airflow does not overturn that. It does not explain why speakers time the glottis this way.
- Contact shortens the simulated closure from 69 to 54 ms in *pie*, because the lips no longer pass through each other and have less distance to return.
- *Pie* as first planned gives 126 ms, longer than any of the ten talkers in Theodore et al. This is a second reason to doubt its 60° glottal lag.

**Checked afterwards, not planned.** The speed of glottal closing is synthetic. Changing the natural frequency of the glottis from 24 to 60 rad/s moves the VOT of retimed *pie* from 102 to 39 ms. Any published value could be matched this way, so matching one shows little.

## 6. Mathematical verification

`node tests/airflow.cjs` and `python tests/airflow.py`:

- Without contact, the engine's output for *pie*, *spy*, and the overlap example is byte-identical to the previous version.
- A held closure settles at the closed form in section 1 within 10⁻⁹ mm.
- Pressure matches closed forms for steady flow, filling, and emptying. The largest filling error is 0.0005 cm H₂O.
- An independent solver with event location agrees within 1.1 × 10⁻⁷ mm and 0.005 cm H₂O on four cases.

These show that the equations are solved correctly. They are not evidence about speakers.

## 7. A test that could fail

Measure, in the same speaker, the glottal opening (for example by transillumination or endoscopy), mouth pressure, and the sound of *pie* and *spy* at several rates. Estimate the area limit from /h/ in that speaker, then freeze it. The model then predicts each token's VOT with nothing left to adjust.

- In *pie*, VOT should follow the time the glottis takes to close, and hardly change with lung pressure.
- In *spy*, VOT should follow the fall of mouth pressure.

If lung pressure changes the VOT of *pie* at a matched glottal movement, the fixed area limit is wrong.

## 8. Not included

This page has no sound. The [consonant chart](consonants.md) uses the same pressure model to switch voicing on and off and to set noise levels. So does [*pie* in the vocal tract](tract-link.md#airflow-and-sound).
