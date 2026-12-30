# GL-08 · Vowel chart

[Open the chart](https://cormacleague.github.io/DANCE/gl08/). Choose **i**, then **y**. The lips round while the tongue stays high and forward. Then compare **i** with **ɯ**.

## What it does

Each of 16 vowel symbols has one held posture of the [GL-04/2 vocal tract](geometry.md). The page computes the first two resonances of that shape, synthesizes the sound with [PT-oral/1](synthesis.md), and lists both against reference formants. There are no recordings. **Adjust this posture** opens it in GL-04.

## Movement between vowels

Choose a second vowel under **Move to**. The tract, the formant values, and a path on the formant plot follow the sound.

Every setting of the tract follows one [critically damped](engine.md) response from the first posture to the second, 1 − (1 + ωt)e^(−ωt), after a 150 ms hold. **Time to 90%** sets ω = 3.89/time, so 200 ms gives 19.4 rad/s. The movement runs until t = 10/ω, when it is 99.95% complete, and then holds for 150 ms.

- **One schedule for all parts.** Real speakers move the jaw, tongue, and lips on different schedules. The three times are choices for a demonstration, not measurements, and no pair is offered as a model of a diphthong.
- **One tube length.** The sound engine cannot change the number of sections during a sound, so a movement uses the mean midline length of its two postures. Across all 240 pairs this shifts F1 or F2 at the ends by up to 8.1% (for /u/) and by 2.4% at the median, compared with the held vowels.
- In no pair does the airway close on the way. The smallest gap is 1.46 mm.

## Reference formants

The values are for a male voice, taken from [Wikipedia's formant table](https://en.wikipedia.org/wiki/Formant) on 2026-12-29. The table cites Catford, J. C. (2001), *A Practical Introduction to Phonetics* (2nd ed.), Oxford University Press, p. 154. **We have not checked them against the book.** They describe one style of reference vowel, not any language's average.

## How the postures were found

A random search with local refinement adjusted jaw, tongue root, tongue body height and position, tongue front, lip narrowing, and protrusion. It minimized the distance in log F1 and log F2, with a small preference for less movement. These limits came from the vowel's label, not from measured speakers:

- Rounded vowels protrude the lips by at least two sections (about 8 mm). Unrounded vowels have none, and their lips are at least 8 mm apart.
- The tongue body center is at least 104 mm along the outer wall for front vowels and at most 100 mm for back vowels.
- Only back vowels lower the tongue front. No vowel uses the tongue tip.
- The jaw is within 2° of 0, 2, 5, and 8° for close, close-mid, open-mid, and open vowels.
- Gaps stay at or above 1.5 mm, so no vowel depends on contact.

Several very different postures can give the same F1 and F2. Without the limits, the search found a good /y/ with spread lips. The one shown is a choice, not a finding.

| Vowel | Model F1, F2 | Reference F1, F2 | Difference (%) |
| --- | --- | --- | --- |
| i | 242, 2328 | 240, 2400 | +0.7, −3.0 |
| y | 236, 2097 | 235, 2100 | +0.3, −0.1 |
| ɯ | 305, 1378 | 300, 1390 | +1.6, −0.9 |
| u | 250, 595 | 250, 595 | 0.0, −0.1 |
| e | 387, 2263 | 390, 2300 | −0.7, −1.6 |
| ø | 370, 1895 | 370, 1900 | −0.1, −0.3 |
| ɤ | 460, 1310 | 460, 1310 | 0.0, 0.0 |
| o | 360, 641 | 360, 640 | +0.1, +0.1 |
| ɛ | 610, 1899 | 610, 1900 | 0.0, −0.1 |
| œ | 585, 1711 | 585, 1710 | 0.0, +0.1 |
| ʌ | 600, 1171 | 600, 1170 | 0.0, +0.1 |
| ɔ | 502, 721 | 500, 700 | +0.4, +3.0 |
| a | 850, 1610 | 850, 1610 | 0.0, 0.0 |
| ɶ | 820, 1531 | 820, 1530 | 0.0, 0.0 |
| ɑ | 717, 975 | 750, 940 | −4.3, +3.7 |
| ɒ | 630, 831 | 700, 760 | −9.9, +9.3 |

## Change to the vocal tract

GL-04 could not reach open back vowels. The tongue body center stopped at 85 mm, above the pharynx, and nothing lowered the front of the tongue to enlarge the mouth. Two changes address this:

- **Tongue body center** starts at 60 mm instead of 85.
- **Tongue front lowering** is a new control, from 0 to 12 mm. It lowers the tongue around 120 mm with the same width as the tongue body control. The size, center, and width are our choices, not measurements.

With the new control at zero, every earlier posture keeps its shape, areas, and sound. Earlier files open with it at zero. Do not open files that use it in older copies of DANCE, which ignore it.

| Best match found | /ɑ/ F1, F2 | /ɒ/ F1, F2 |
| --- | --- | --- |
| Before both changes | −7%, +24% | −18%, +18% |
| Both changes | −4%, +4% | −10%, +9% |

### Why the open back vowels stay off

The remaining difference is partly in the target. The reference /ɑ/ has F2 at 940 Hz. American men average about [730 and 1090 Hz](https://www.cs.princeton.edu/courses/archive/spr99/cs325/formants.html) for the vowel in *father* (Peterson & Barney, 1952, as reprinted there), so the reference is an unusually far back vowel.

Tract length also sets a limit. In a lossless tube made of two uniform sections, with an area ratio of at most 20 and F1 of at least 730 Hz, the lowest possible F2 is about 1140 Hz at 175 mm and 973 Hz at 205 mm. The posture for /ɑ/ is about 171 mm long. It does better than the simple tube because its shape is more complex. The model also omits the lip end correction, which would lower both resonances. A longer pharynx, a lowered larynx, or that correction could be studied next. We did not adjust them just to match these two vowels.

## Verification and validation

[gl08/check.cjs](../gl08/check.cjs) checks that the postures are valid, that the listed formants and synthesized peaks agree with the geometry, that known misses stay the same size, that movements settle, stay open, and keep to the limits above, and that the presets are unchanged. This is **verification**.

There is **no validation** yet. The formant match is built in by the search. It says nothing about whether the postures are realistic or the sounds recognizable. Suggested tests, planned before looking at results:

1. **Postures.** Compare tongue shape and constriction with MRI. The [Dresden Vocal Tract Dataset](https://doi.org/10.1038/s41597-020-00597-w) (Birkholz et al., 2020) covers 16 German vowels from two speakers. From X-ray data, [Wood (1979)](https://doi.org/10.1016/s0095-4470(19)31031-9) reports four constriction locations: hard palate, soft palate, upper pharynx, and lower pharynx.
2. **Sounds.** Ask listeners to identify each vowel. In [Bunton & Story (2009)](https://doi.org/10.1121/1.3033740), listeners often confused neighboring vowels synthesized from MRI-based areas.
3. **Reference values.** Repeat the comparison with formants measured from several speakers.

## Limits

- /ɒ/ is not reached closely. The table lists resonances of a tube without losses. In the synthesized sound, losses merge its F1 and F2 into one broad peak near 786 Hz.
- Only F1 and F2 were fitted. F3, bandwidths, and voice quality were not.
- /ø/, /œ/, /ɶ/, and /ɒ/ are rounded mostly by protrusion. Their lips stay more than 13 mm apart.
- Central and near-close vowels, /æ/, and nasal vowels are missing. The reference table does not list them.
- The tract is one schematic size, without measured anatomy.

The symbols and arrangement follow the [IPA chart](https://www.internationalphoneticassociation.org/content/ipa-chart). The drawing is our own simplification and includes no IPA artwork.
