# GL-08 · Vowel chart

[Open the chart](https://cormacleague.github.io/DANCE/gl08/). Choose **i**, then **y**. The lips round while the tongue stays high and forward. Then compare **i** with **ɯ**.

## What it does

Each of 16 vowel symbols has one held posture of the [GL-04/2 vocal tract](geometry.md). The page computes the first two resonances of that shape, synthesizes the sound with [PT-oral/1](synthesis.md), and lists both against reference formants. There are no recordings. **Adjust this posture** opens it in GL-04.

## Reference formants

The values are for a male voice, taken from [Wikipedia's formant table](https://en.wikipedia.org/wiki/Formant) on 2026-12-29. The table cites Catford, J. C. (2001), *A Practical Introduction to Phonetics* (2nd ed.), Oxford University Press, p. 154. **We have not checked them against the book.** They describe one style of reference vowel, not any language's average.

## How the postures were found

A random search with local refinement adjusted jaw, tongue root, tongue body height and position, tongue tip, lip narrowing, and protrusion. It minimized the distance in log F1 and log F2, with a small preference for less movement. These limits came from the vowel's label, not from measured speakers:

- Rounded vowels protrude the lips by at least two sections (about 8 mm). Unrounded vowels have none, and their lips are at least 8 mm apart.
- The tongue body center is at least 104 mm along the outer wall for front vowels and at most 100 mm for back vowels.
- The jaw is within 2° of 0, 2, 5, and 8° for close, close-mid, open-mid, and open vowels.
- Gaps stay at or above 1.5 mm, so no vowel depends on contact.

Several very different postures can give the same F1 and F2. Without the limits, the search found a good /y/ with spread lips. The one shown is a choice, not a finding.

| Vowel | Model F1, F2 | Reference F1, F2 | Difference (%) |
| --- | --- | --- | --- |
| i | 242, 2328 | 240, 2400 | +0.7, −3.0 |
| y | 236, 2097 | 235, 2100 | +0.3, −0.1 |
| ɯ | 305, 1378 | 300, 1390 | +1.6, −0.9 |
| u | 250, 595 | 250, 595 | +0.1, 0.0 |
| e | 387, 2263 | 390, 2300 | −0.7, −1.6 |
| ø | 370, 1895 | 370, 1900 | −0.1, −0.3 |
| ɤ | 460, 1310 | 460, 1310 | 0.0, 0.0 |
| o | 360, 641 | 360, 640 | −0.1, +0.1 |
| ɛ | 610, 1899 | 610, 1900 | 0.0, −0.1 |
| œ | 585, 1711 | 585, 1710 | 0.0, +0.1 |
| ʌ | 600, 1171 | 600, 1170 | 0.0, +0.1 |
| ɔ | 499, 726 | 500, 700 | −0.3, +3.6 |
| a | 850, 1610 | 850, 1610 | 0.0, 0.0 |
| ɶ | 820, 1531 | 820, 1530 | 0.0, 0.0 |
| ɑ | 732, 1064 | 750, 940 | −2.4, +13.2 |
| ɒ | 621, 861 | 700, 760 | −11.3, +13.3 |

## Change to the vocal tract

GL-04 could not reach open back vowels. The tongue body center stopped at 85 mm, above the pharynx, and the tongue tip could not drop to enlarge the mouth. **Tongue body center** now starts at 60 mm instead of 85, and **Tongue tip raising** at −8 mm instead of 0. The equations are unchanged, so every earlier posture keeps its shape, areas, and sound. Files with the new settings do not open in older copies of DANCE.

With the same limits on lips and tongue position, the best F2 for /ɑ/ was 24% too high before. A search for formants alone now gets within 10%. The posture used here is 13% high in F2 but closer in F1. Lowering the tongue front further would come within 4%, but cuts a narrow notch into the tongue, so we did not use it.

## Verification and validation

[gl08/check.cjs](../gl08/check.cjs) checks that the postures are valid, that the listed formants and synthesized peaks agree with the geometry, that known misses stay the same size, and that the presets are unchanged. This is **verification**.

There is **no validation** yet. The formant match is built in by the search. It says nothing about whether the postures are realistic or the sounds recognizable. Suggested tests, planned before looking at results:

1. **Postures.** Compare tongue shape and constriction with MRI. The [Dresden Vocal Tract Dataset](https://doi.org/10.1038/s41597-020-00597-w) (Birkholz et al., 2020) covers 16 German vowels from two speakers. From X-ray data, [Wood (1979)](https://doi.org/10.1016/s0095-4470(19)31031-9) reports four constriction locations: hard palate, soft palate, upper pharynx, and lower pharynx.
2. **Sounds.** Ask listeners to identify each vowel. In [Bunton & Story (2009)](https://doi.org/10.1121/1.3033740), listeners often confused neighboring vowels synthesized from MRI-based areas.
3. **Reference values.** Repeat the comparison with formants measured from several speakers.

## Limits

- /ɑ/ and /ɒ/ are not reached closely.
- Only F1 and F2 were fitted. F3, bandwidths, and voice quality were not.
- /ø/, /œ/, /ɶ/, and /ɒ/ are rounded mostly by protrusion. Their lips stay more than 13 mm apart.
- Central and near-close vowels, /æ/, and nasal vowels are missing. The reference table does not list them.
- The tract is one schematic size, without measured anatomy.

The symbols and arrangement follow the [IPA chart](https://www.internationalphoneticassociation.org/content/ipa-chart). The drawing is our own simplification and includes no IPA artwork.
