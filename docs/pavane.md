# PAVANE · Pressure, Airflow, Voice And Noise Engine

DANCE's own sound engine, a prototype (`PAVANE/0`). A pavane is a slow court dance of the Renaissance. Until 31 December 2026 it was called "the coupled voice". On the pages it is "PAVANE in development". It is first in the list. The default is Pink Trombone, for now, because it is faster.

**Status.** Synthetic. No language user or expert has judged it. It contains no code from Pink Trombone or VocalTractLab.

    node tests/pavane.cjs

## What it does

One calculation runs from the lungs to the air outside the lips. Pressure, flow, voicing, noise and resonance are solved together at 176.4 kHz, in [audio/pavane.js](../audio/pavane.js).

| Part | How | From |
| --- | --- | --- |
| Air in the tract | Pressures in sections and flows between them, on a staggered grid. See [stability](#stability) | [Titze, Palaparthi & Smith 2014](https://doi.org/10.1121/1.4900563) |
| Friction and heat | Grow with √frequency, as a sum of three branches that can only take energy. Multiplied by 4, fitted to men | [Hanna, Smith & Wolfe 2016](https://doi.org/10.1121/1.4948754) |
| Walls | 1.5 g/cm² and 800 dyn·s/cm³ (Titze et al. 2014). Their total mass, 0.014 g/cm⁴, equals the 1.4 × 10³ kg/m⁴ measured by Hanna et al. Give from AIR/1 | |
| Jets | Pressure is lost where the tract widens again, in either direction (Borda and Carnot) | Textbook |
| Noise | At the teeth, the wall or the lip, with cutoffs and relative strengths of Birkholz. Strength grows as v³√A, after Stevens. It needs a Reynolds number above 1800. Two overall levels are *ours* | [Birkholz 2014](https://tu-dresden.de/ing/elektrotechnik/ias/stks/ressourcen/dateien/forschung/publikationen/birkholz-2014-issp.pdf?lang=en) |
| Folds | Two edges that move on a set path, the upper one late. They swing only when the pressure across them allows it. The path is *ours* | After Titze |
| Windpipe | 19.5 cm in men, 16.0 cm in women. Area and what the lungs absorb are *ours* | [Hanna, Smith & Wolfe 2018](https://doi.org/10.1121/1.5033330) |
| Lips and nostrils | A resistance beside a mass, 128ρc/9π² and 8ρr/3π | Titze et al. 2014, after Flanagan |
| Nose and sinuses | The measurements already in `audio/engine.js`. Its wall is up to 4.9 times that of a round pipe | Dang & Honda. Perimeters from Table 2.3 of [Birkholz 2005](https://www.vocaltractlab.de/publications/birkholz-2005-dissertation.pdf) |
| Shapes | Changed a little before use, see [vowels](#changes-of-1-january-2027) | *Ours*, after Story 2006 |

For an ejective, the score gives a change of volume, and the pressure follows. **For a click, the score gives a pressure**, and the pocket is enlarged by the volume that would reach it if sealed. So the pressure in the pocket is largely built in. Only the release follows from the physics: the pop, the air that rushes in and its hiss. The pressure asked for starts from −120 cm H₂O, which is DANCE's own choice ([consonants](consonants.md)), not a measurement.

## Three voices: low, middle and high

The low voice uses measurements of men, and the high one of women. In the results, "male" and "female" are these two. They are prototypes, not people, and not the range of either sex.

The **middle** voice lies halfway. Each size below is the geometric mean of the other two, so the folds are 1.26 cm long. It is a midpoint between the two models, not an average person. The targets are for the low and high voices, which have data behind them.

| | Low | High | Why |
| --- | ---: | ---: | --- |
| F0 (Hz) | 135 | 216 | DANCE's default, times 1.6: [Titze 1989](https://doi.org/10.1121/1.397959) (abstract) |
| Length of the folds (cm) | 1.6 | 1.0 | The same factor of 1.6 |
| Thickness of the folds (cm) | 0.30 | 0.225 | 20 to 30% thinner, from a [review](https://pmc.ncbi.nlm.nih.gov/articles/PMC3306615/) |
| Throat, mouth | 1, 1 | 0.84, 0.95 | Together 0.90, the ratio of 155 to 173 mm in Hanna et al. The split is *ours*. In [one woman and one man](https://vocology.utah.edu/_resources/documents/volumetric_image_based.pdf) the throat was 37% shorter |
| Lung pressure | 8 | 8 | No difference found: [Holmberg et al. 1988](https://doi.org/10.1121/1.396829) (abstract) |

## Targets, fixed before the engine was run

Sections 1 to 6 were committed before any sound was made. A target that fails is reported here, not changed.

1. **Tube.** A uniform tube of 44 sections, without walls or losses that matter, has its first three resonances within 1.5% of (2k−1)c/4(L+e), where e is the end correction 8r/3π. For the six example postures F1 is within 10% of the lossless tube and F2 is between 0.84 and 1.03 of it, as asked of VocalTractLab.
2. **Bandwidth.** Mean half-power bandwidth of the first three resonances of the uniform tube is between 40 and 130 Hz. (Pink Trombone's is about 177 Hz.)
3. **[pʰ].** Pressure behind the closure within 0.8 cm H2O of AIR/1 at mid-closure, and above 7. Closure at least 30 dB below the vowel. Voicing restarts within 25 ms of the time AIR/1 gives.
4. **[s].** 4 to 16 dB below the vowel. Mean frequency from 1 to 12 kHz at least 300 Hz above those of [ʃ ʂ ɕ], and at least 8 dB stronger than [f].
5. **Ejective [tʼ].** Pressure at release within 3 cm H2O of AIR/1, *produced by the engine from the volume change*, never set. Its burst is at least as strong, relative to the vowel, as VocalTractLab's.
6. **Clicks [ǀ ǃ ǁ].** Pressure in the pocket within 20% of the score's, *produced by enlarging the pocket*, never set. A burst at least 25 dB above the closure. Hiss from inward air: turning the noise off lowers the 20 ms after release by at least 1 dB above 2 kHz. [ǀ] has a higher mean frequency than [ǃ].

Also: the same input gives the same samples, and rendering takes less than half the length of the sound (VocalTractLab's figure in its notes).

### Added after a first run of held vowels, and before losses, windpipe and the two speakers were built

7. **Losses against measurement.** One multiplier on friction is fitted to the bandwidths that Hanna et al. (2016) measured in men with the glottis closed (45, 60, 65 Hz). The same multiplier must then give the women's (70, 75, 75 Hz) within their standard deviation of 25 Hz.
8. **Two speakers.** For the six example postures, the first three resonances of the female speaker are on average 8 to 20% higher. Her alternating airflow through the glottis is smaller at the same lung pressure (the direction in Holmberg et al. 1988). Targets 3 to 6 hold for both speakers, except that the comparison with AIR/1 and VocalTractLab was designed for the male one.

**Go or stop.** Stop if 5 or 6 fails after calibration of the three noise levels, or if it is not possible to run it on every page. Passing says that the engine does what it was designed to do. It does not say that it sounds better.

## Stability

Titze et al. give Δt ≤ Δz/2c. The male tract sits exactly on it, with cΔt/Δz = 0.50. The sections of the female throat are shorter, so there it is 0.60, above that limit.

On this grid the limit is wider. Half of each section's air belongs to each of its two flows, so 1/L ≤ 2A/(ρΔz) on both sides of every section, whatever the areas. Without losses, the largest eigenvalue is then at most 8c²/Δz², and the scheme is stable while cΔt/Δz ≤ 1/√2 = 0.71. Losses are solved for the new flow and only take energy.

This covers fixed shapes without the nose. The nose was **not** stable at first: its sinuses could gain energy without limit. ChatGPT found this in review. They are now solved together with the nose, and a test checks that sound dies away at five openings, with still and moving shapes, in both voices. Moving shapes can still gain energy from the movement itself, so this is not a proof.

## Results

| Target | Outcome |
| --- | --- |
| 1 Uniform tube | Met |
| 1 Example postures | Met since 1 January 2027, when shapes began to be tuned. Before, F1 was 16 to 18% high in the three closest vowels |
| 2 Bandwidth | Met, 73 Hz on average |
| 3 Pressure in [pʰ tʰ k] | **Missed** in [pʰ] (6.3 against 8.0 cm H₂O) and [tʰ] (7.0). Met in [k] |
| 3 Silent closure, voicing | Met. Voicing restarts 5 to 6 ms after AIR/1 |
| 4 [s] | Met |
| 5 Ejective | Met. 19.1 cm H₂O against 17.8 |
| 6 Clicks | Met. The pressure, −112 to −125 cm H₂O, is largely built in and is weak evidence. The sound is much closer to speakers since 2 January 2027, see below |
| 7 Losses in women | **Missed.** 41 Hz for the first resonance against 70 ± 25. The other two are met |
| 8 Two speakers | Met. Resonances 10% higher. Alternating flow 280 and 223 ml/s |
| Speed | In Chrome, about half the length of the sound on one machine, and up to three quarters for the first one. In Node, which the test uses, 0.57 to 0.62, so the target of half is **missed** there. Before the fix for Chrome it was about 0.4 in Node. The tuning of shapes adds about a fifth, so Node now takes 0.7 to 0.75. Chrome was not timed again |

**Why they miss.**

- **F1.** The give of the walls raises a low F1, in people too: Hanna et al. describe it as a lower limit. DANCE's vowels were fitted to a tube with rigid walls, so they are too open for this one. We did not weaken the walls to pass. Since 1 January 2027 the shapes are tuned instead.
- **[pʰ].** AIR/1 passes air through an open slit without friction. Here the folds still vibrate and air drags on them, so the mouth fills about 10 ms later. We do not know which is closer to speakers.
- **Women's losses.** One multiplier is not enough. Only three women were measured, and their spread is wide.

**Things to know about the scoring.**

- The two noise levels and the loss multiplier were set while looking at the results, as the targets allow. Everything else in 5 and 6 follows from the physics.
- **Click hiss** is an average over 12 noise seeds. With a single seed, the hiss of [ǃ] can cancel part of the pop and miss.
- **The give of the walls** is that of the space behind the first closure, as in AIR/1. When it was spread over the whole tract, the ejective reached 22 cm H₂O and missed. This change was made after seeing that result.
- The burst of the ejective was 3 dB above the vowel when first scored.

## Against speakers

Added on 31 December 2026, after the results above. These are not targets. The papers were read as automatic summaries.

| | Speakers | Model |
| --- | --- | --- |
| Strongest frequency of [ǀ], 10 ms at the release | About 6 kHz, Hadza, 4 speakers ([ICPhS 2023, paper 916](https://guarant.cz/icphs2023/916.pdf)) | **250 Hz**, with the hiss 6 dB weaker near 7 to 8 kHz. Before 2 January 2027: 650 Hz, and 19 to 20 dB |
| The same for [ǃ] | About 2 kHz | **900 to 950 Hz** |
| The same for [ǁ] | 4 to 5 kHz | **200 Hz**, with 2150 to 2300 Hz 3 to 4 dB weaker. Before 2 January 2027: 300 Hz |
| Peak pressure of ejectives, three places | 31.3 and 26.1 cm H₂O, two phoneticians ([Solé 2023](https://guarant.cz/icphs2023/391.pdf)) | 19.1, [tʼ] |
| Pressure of [pʼ] | Up to 8.3 hPa above a lung pressure of about 9.4 hPa, one Amharic speaker ([Demolin 2020](https://issp2020.yale.edu/S08/demolin_08_16_172_abstract.pdf)) | Not run |

So all three are still duller than in Hadza, and [ǀ] and [ǁ] keep a low part about as strong as their hiss. Target 6d passed even when clicks were far too dull, because it took a mean from 1 to 12 kHz, which leaves out where most of the energy is. Our window starts 1 ms before the release, and theirs may be placed differently.

We found no open source with pressures measured in the pocket of a click. Thomas-Vilakati (2010) measured them in Zulu. We have not read that book.

## Earlier work

This is not the first model of its kind.

- [Boersma 1995](https://www.fon.hum.uva.nl/paul/papers/boersma_icphs1995.pdf) solved lungs, folds, tract and walls together, and made a bilabial click from **muscle activity**, with no pressure given. It reached −1500 Pa, about −15 cm H₂O. Seven listeners heard a click. His [1998 book](https://www.fon.hum.uva.nl/paul/diss/ch5/) also simulates ejectives and has a section on clicks. We have not read those sections. The model is in Praat.
- [Moisik & Dediu 2017](https://doi.org/10.1093/jole/lzx004) simulated the muscles and movement of a click in three dimensions, without air pressure or sound.

## On the pages

[audio/pavane-voice.js](../audio/pavane-voice.js) fetches the model when it first plays, and runs it in a worker. A page opened from a folder has no worker, so it stands still meanwhile. The button at the right end of the navigation bar shows the logo of the voice and changes it ([audio/switch.js](../audio/switch.js)). Below the bar it stays in the corner of the window. The voice that someone picks is remembered in the browser (`dance-voice`), and the other pages start with it. A saved file brings its own voice without changing that. The [page for blogs](embedding.md) still uses Pink Trombone only. The menu of pitches is that of the other voices. Each has its own voice: low at 100 Hz, middle at 135 and high at 200. The pitch chosen decides, not the tune of the word. In the other engines the menu changes only the pitch. For a held vowel of 0.9 s, in one browser on one machine:

| | Time | Code to fetch |
| --- | ---: | ---: |
| Pink Trombone | 25 ms | 13 kB |
| PAVANE | 290 to 360 ms | 19 kB |
| VocalTractLab | 400 to 430 ms | 310 kB |

## Changes after the review of #47

- The sinuses, as above.
- **Speed in Chrome.** With a pitch that moves, a word could take 5 to 10 seconds, because the browser got stuck in slow code. The work for one sample is now a function of its own, and the same words take about a second or less. Every sample is the same as before.
- The noise followed v/∛A, a misreading of the formula in Birkholz (2014). It is v³√A. Both levels were fitted again. The ejective burst fell from +3 to −1 dB. In Georgian it is about −11.5 ± 3.1 dB against the vowel that follows (Vicenik 2008, from the review, not read by us), so it is probably still too strong.
- Targets 5a and 6a are calibration, not prediction. 6d depends on leaving out what is below 1 kHz.
- Nasal pops. When the lips shut, the model cut off air that was still moving. Now the flow falls as the passage narrows, because momentum is kept. In "mama", the click at the second closure fell from about 100 to 9 times the sound around it, and "nana" and "man" have none left. Widening is left alone. With it, a tract that changes wildly every ms died away more slowly.
- Still open: energy from moving shapes, and the end of the nose. The low pop of clicks is much weaker since 2 January 2027, see the end.

## Changes of 1 January 2027

Made after looking at the sound, at papers and at the source of VocalTractLab, whose ideas are used but not its code. Papers were read in part, by automatic summary. None of this was scored against targets set beforehand. Checks in the test keep it from coming back.

**Pops.** DANCE gives one area per section and ms. When a narrow place slid along the tongue, it jumped from one section to the next within a ms, and contact could come as fast. The air was slammed, which popped. VocalTractLab limits the speed for the same reason (`TdsModel.cpp`). Two changes:

- Each section closes and opens at a limited speed, slower near closure: the fourth root of its area (cm²) changes by at most 0.044 per ms when closing and 0.088 when opening. The numbers are *ours*. A closure that slides to the next section while it is held stays shut where it was until the new one is. Without that, air slipped out between the two with a tick, as in *dry* (found on 2 January 2027).
- When another section becomes the narrowest, the loss of the jet moves there within about a ms, not at once.

The sharpest ms away from releases, against the voice around it:

| | Before | After |
| --- | ---: | ---: |
| [ta.pa] | 3.9 | 1.5 |
| [spaɪ] | 3.8 | 2.3 |
| [siŋ] | 2.1 | 1.6 |
| [na.na] | 1.7 | 1.2 |
| [ma.ma] | 1.6 | 1.4 |

The pop of [ǃ] also fell, from 0 to −9 dB against the vowel.

**Vowels.** Each shape is nudged every 10 ms until its first three resonances, with soft walls, friction and the air before the lips, are where DANCE meant them. A section moves by as much as the resonances depend on it ([Story 2006](https://doi.org/10.1121/1.2151802)), and hardly at all where it is narrow. Near closure, and when the folds are apart, nothing is changed. In linear prediction, which the tuning does not use, [i] went from 311 and 1980 Hz to 250 and 2357 (meant: 242 and 2328), and [u] from 325 and 581 to 262 and 592 (meant: 250 and 595).

**Nasals.** The nose was a smooth round pipe. With its measured perimeter, the murmur of [n] is 5 to 6 dB below the vowel, and was 2 to 4. We found no measurement that we could read of how far below it should be.

**Breath.** It is 8 dB softer than before. See the levels of sibilants below. An earlier version of this section said that [h] had been 4.5 dB above [s]. **That was wrong.** [s] had been measured before it was at its strongest. Measured at the middle of each sound, [h] had been about right, and this change first made it too weak, by 5 to 6 dB. With the sibilants below it is right again.

**Sibilants.** The tract opened wide right in front of the tongue, to 7 cm² in [asa], and had no teeth. The teeth only said where the hiss forms. Four changes, the first two also for VocalTractLab (`gl04/voice.js`):

- While a sibilant lasts, the space between the tongue and the teeth goes no wider than 2.6 cm², and the gap at the teeth no wider than 1.1 cm². In Birkholz (2005), Table 3.3, the space is 1 cm² in [s] and 2.6 in [ʃ]. For the retroflexes the space is 4 cm², for the room under a curled tongue, and the gap 1.6. The gaps are *ours*.
- The teeth are at 164 mm along the wall, where the lower lip meets them in [f] to within 1 mm. Before, they were at 169, in front of the lips' edge. In [Lu et al. 2021](https://doi.org/10.1038/s41598-021-96173-2) the noise of [s] near 5 kHz is strongest just behind the incisors.
- The jet weakens on its way to the teeth, as in Birkholz (2005), but over 3.5 cm and not 1.23. The length is fitted to the level of [ʃ] against [s], and the noise of sibilants is 2.5 times stronger to make up for it.
- All hiss in the mouth falls faster above 6 kHz, the highest corner that Birkholz (2005) needed.

| | Speakers | Before | Now |
| --- | --- | --- | --- |
| [s] in [asa], strongest at | 6.4 kHz in men ([Reilly 2020](https://doi.org/10.1044/2020_JSLHR-19-00345)) | 3.7 to 3.8 kHz | 7.3 to 7.9 kHz, nearly flat from 4.5 to 8 |
| [s] in [asa], average from 1 to 12 kHz | | 6.6 to 6.8 kHz | 6.6 to 7.1 kHz |
| [s] in [isi], strongest at | | | 4.9 kHz |
| [ʃ] in [aʃa], strongest at | 2.8 kHz in men (Reilly) | 1.8 to 1.9 kHz | 2.3 to 2.5 kHz |
| [ʃ] against [s] | +0.8 dB ([Hamza et al. 2023](https://doi.org/10.1121/10.0020536), Table I) | +1.3 to 2.8 | −1.2 to +0.5 |
| [h] against [s] | −2.3 dB (Hamza) | −7.6 to −8.8 | −2.3 to −2.5 |
| [f] against [s] | −13 dB (Hamza) | −15 to −16 | −10.5 to −10.7 |

"Before" is the version made earlier on the same day. The goals were written down before the sizes were chosen: [s] at 4.8 to 7 kHz, [ʃ] at 2.2 to 3.5, and [ʃ] at most 3 dB above [s]. **[s] next to [a] is above its goal**, and [ʃ] next to [i], at 1.9 kHz, below it. The levels were fitted, so they are not evidence.

Pink Trombone is left as it was. We tried the teeth there, and [ʃ] next to [u] rose from 1.4 to 7.4 kHz. It leaves out the air beyond the lips, and its noise had been placed without teeth.

**Still open.**

- **Sibilants next to [u].** The lips are so narrow there that [s] is strongest at 9 kHz and [ʃ] at 6.6. Speakers should be lower. This was so before.
- The vowels do not change where the teeth are, and women and men differ little in [s]. In speakers they differ more ([Koenig et al. 2013](https://doi.org/10.1044/1092-4388(2012/12-0038)): 4.8 kHz in boys and 6.3 in girls).
- The burst of [tʼ] is still too strong, 3 dB below the vowel.

## Clicks, 2 January 2027

Clicks had a low pop that hid their hiss. Two causes were found by comparing with [Miller et al. 2009](https://www.isca-archive.org/interspeech_2009/miller09_interspeech.pdf) and [Miller & Shah 2009](https://www.isca-archive.org/interspeech_2009/miller09b_interspeech.pdf), both on Mangetti Dune !Xung:

- **The pockets were in the wrong order.** In ultrasound the pocket is smallest for [ǀ], then [ǂ], [ǁ], and largest for [ǃ], which fits how bright each click is. DANCE draws 11 cm³ for [ǀ], 6 for [ǁ] and 4 for [ǃ], nearly the reverse.
- **[ǀ] and [ǁ] opened too fast.** In speakers they release slowly and hiss. Here they were wide open within 2 or 3 ms, so the air went in with one gulp.

PAVANE now narrows the pocket, and lets the air of [ǀ] and [ǁ] in through a slit while the tongue sinks on and draws it. The walls of the pocket no longer give, since the score moves them. Inward noise in a click is as strong as noise at the teeth.

| | Pocket, cm³ | Grows by, cm³ | Slit, mm² | For, ms |
| --- | ---: | ---: | ---: | ---: |
| ǀ | 2 | 2.5 | 3.2 | 15 |
| ǂ | 2.2 | 0 | none | 6 |
| ǁ | 3.5 | 2.1 | 3 | 18 |
| ǃ | 4.4 | 0.5 | none | 6 |

**Only the order is measured.** Neither paper gives volumes, and we found no measurement of the slit or of sinking after the release. The numbers are *ours*, and were fitted to the average frequencies below, so the match is a fit and not evidence. Target 6e in the test keeps it there.

| Average frequency, next to [a] | Speakers, men and women | Before | Now |
| --- | --- | --- | --- |
| [ǀ] | About 3000 and 4000 Hz | 770 to 800 | 3600 to 4000 |
| [ǂ] | 1500 to 2000 and 2500 to 3000 | 1370 to 1400 | 1650 |
| [ǁ] | About 2000 | 460 to 490 | 2090 to 2500 |
| [ǃ] | About 1000 | 960 to 990 | 1080 to 1150 |

The average is by power, from 100 Hz to 12 kHz and from 2 ms before the release to 26 after. The paper does not say how wide a band or which window it used.

**What is still wrong.**

- [ǀ] has as much sound below 1 kHz as above, and [ǁ] nearly so. Single frequencies near 200 Hz are still their strongest.
- [ǁ] is the weakest click, 12 to 16 dB below the vowel, just under [ǀ]. In speakers [ǀ] is the weakest, and clicks are about as loud as the vowel or louder.
- Next to rounded vowels [ǃ] stays dull, near 700 Hz.
- The tongue on the page still has the old pocket. Only PAVANE corrects it, so the picture and her sound differ. Pink Trombone and VocalTractLab use the tract as drawn.
- No language user or expert has listened.

## Limits

- The folds follow a set path. They do not vibrate by themselves, so pitch and voice quality do not yet respond to the vocal tract.
- One dimension. Above about 4 to 5 kHz real tracts have waves across them, so the hiss there is not reliable.
- Moving walls push no air unless the score says so.
- The female speaker is a male tract made shorter. Her vowels are not fitted.
