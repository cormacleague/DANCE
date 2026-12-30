# Consonants: GL-09/1

[The consonant chart](https://cormacleague.github.io/DANCE/gl09/) models 15 consonants, each between two like vowels (for example /aba/). It uses the [vocal tract](geometry.md) (GL-04/2), the [vowels](vowels.md), the [airflow model](airflow.md) (AIR/1), and the [sound engine](synthesis.md). **No listener has tested whether these sound like the intended consonants.**

| Built | Symbols |
| --- | --- |
| Stops | p b t d k ɡ |
| Voiceless fricatives | ɸ s ʃ ç x h |
| Approximants | ɹ j w |

## How it works

**Overlap.** Each control moves from its vowel value toward a consonant target and back:

    control(t) = vowel + k(t) · pull · (target − vowel)

This form is Öhman's ([1967](https://doi.org/10.1121/1.1910340)). `pull` runs from 0 to 1 and says how far the consonant overrides the vowel. For /b/, the tongue has no pull at all. For /d/, the tongue body gets 0.8. For /ɡ/, the place of the tongue body gets 0.6. These values are our choices, not fits to speakers. For j w ɹ every control has a pull of 1.

**The narrow point.** The program solves for the control that makes the constriction, in each vowel. Stops go 3 mm past contact, as in [*pie*](../engine/examples/pie.json). Fricatives leave a 10 mm² slit, our choice. If the tongue makes the consonant, the lips keep the opening they have in the vowel.

**Timing.** Stops use the movement speed (50 rad/s), duration (111 ms), and glottal delay of *pie*. Fricatives last 200 ms at the same speed. Approximants last 200 ms at 25 rad/s. The last two are our choices. All vowels share the same timing.

**Voicing.** AIR/1 estimates the pressure in the mouth from the glottis and the narrowest point. Voicing is on when the pressure across the glottis exceeds 3 cm H₂O and the glottis is not too open. It fades over 5 ms. /p/ and /b/ make the same movements in the mouth. Only the glottis differs.

**Noise.** One rule makes the burst, the breath, and the hiss:

    level ∝ (pressure drop)^1.5 · √area

It applies at the glottis (breath, using the area beyond that of normal voicing) and at the narrowest point (hiss). The 1.5 power follows Stevens ([1971](https://doi.org/10.1121/1.1912751)), which we know only through later papers that cite it. The square root of area, the overall level, and the filters are our choices. The noise is a fixed sequence, so every run gives an identical sound.

## Results

Every stop closes once and reopens in all 25 vowels. All six fricatives stay open.

| | Closed (ms) | Voicing possible after release (ms) | In /a/ |
| --- | --- | --- | --- |
| b | 56 to 107 | 3 to 24 | 3 |
| d | 43 to 90 | 3 to 8 | 3 |
| ɡ | 52 to 135 | 7 to 37 | 7 |
| p | 56 to 107 | 72 to 93 | 89 |
| t | 43 to 90 | 80 to 94 | 91 |
| k | 52 to 135 | 60 to 92 | 91 |

These onsets follow from timing we chose, so they do not test the model. Closures are longest where the vowel is already narrow at that place, such as /ɡ/ in /ɯ/.

**Approximants.** Compared with Klatt ([1980](https://doi.org/10.1121/1.383940), Table III), at the target posture:

| | Klatt F1, F2, F3 (Hz) | Model (Hz) | Difference (%) |
| --- | --- | --- | --- |
| j | 260, 2070, 3020 | 255, 2138, 2991 | −2, +3, −1 |
| w | 290, 610, 2150 | 283, 657, 2042 | −2, +8, −5 |
| ɹ | 310, 1060, 1380 | 304, 1075, 1349 | −2, +1, −2 |

The postures were searched for this match, so it is a fit, not a test. Between vowels the match is looser, because the tube keeps one length throughout each sound. There, /j/ and /ɹ/ stay within 9% in all 25 vowels, and F2 of /w/ is 8 to 16% too high.

**A prediction that failed.** F2 just after release depends on the vowel. The slope of that relation shows how much the tongue follows the vowel. Before measuring, we took slopes from Iskarous, Fowler & Whalen ([2010](https://pmc.ncbi.nlm.nih.gov/articles/PMC2981116/), Table 3) and predicted the same order in the model.

| | Speakers | Model, 10 ms after release | Model, 30 ms |
| --- | --- | --- | --- |
| b | 0.99 | 0.50 | 0.82 |
| ɡ | 0.90 | 1.10 | 1.06 |
| d | 0.40 | 0.53 | 0.74 |

Speakers order them b, ɡ, d. The model puts /ɡ/ first at every time, and /b/ falls just below /d/ at 10 ms. The likely reason for /b/ is that the lips open slowly, which holds F2 down in every vowel. We did not adjust the model to hide this. F2 does fall from /d/ into /ɑ/ and rise into /i/, as planned.

**Fricatives.** The strongest noise frequency of /s/ is above that of /ʃ/ in /a/, /i/, and /u/ (5000 and 2700 Hz in /a/). In /a/ the *average* frequency is about the same for both. Klatt puts the main energy of [s] near 6 kHz, so ours is too low. In /a/, /h/ is almost as loud as the vowel.

## Checks

`node gl09/check.cjs` runs every consonant in all 25 vowels. It covers closure, pressure, voicing, the Klatt comparison, the direction of F2 for /d/, and the slopes above, including the failed order. It also confirms that sounds without noise are unchanged from earlier versions. `python gl09/browser.py` tests the page. These are **verification**: they show the model does what we describe, not that it matches speech.

**Validation** needs people or measurements. The first test would ask listeners to identify the consonants, with the answer choices and the analysis fixed beforehand. A second would compare tract shapes with MRI: Story et al. ([1996](https://doi.org/10.1121/1.415960)) give area functions for three nasals and three plosives from one speaker.

## What is missing

| Sounds | Needs |
| --- | --- |
| Nasals: m n ŋ | A nasal passage and a velum. According to PubMed, Dang et al. ([1994](https://doi.org/10.1121/1.410150)) measured nasal area functions with MRI and found that the sinuses matter |
| Voiced fricatives: z ʒ ɣ | Voicing and noise together. Untested |
| f θ, and a better s | Teeth, and a tongue tip that reaches farther forward |
| Laterals: l | Channels beside the tongue. According to PubMed, Narayanan et al. ([1997](https://doi.org/10.1121/1.418030)) measured them |
| Affricates, taps, ʔ, other places | Probably only new targets and timing. Untested |
| Trills, clicks, ejectives, implosives | Vibrating tissue, two closures, or a moving larynx. Not planned |

**Next, in order:** nasals, which reuse these closures. Then teeth and a finer tongue tip, which give *spy* its /s/. Then /l/.

## Why these choices

### /ɹ/ and the space under the tongue

A bunched /ɹ/ kept F3 too high (309, 1088, 1619 Hz), so the model uses the tongue tip. According to PubMed, Zhou et al. ([2008](https://doi.org/10.1121/1.2902168)) report that the two types have similar F1 to F3 in speakers, so the gap is a shortcoming of our tract. Espy-Wilson et al. ([2000](https://doi.org/10.1121/1.429469)) needed the space under the tongue to reach the lower F3 values. GL-04 has no such space.

**Matching formants does not make the right consonant.** The same search matched Klatt's /l/ (310, 1050, 2880 Hz) exactly, with no tongue tip contact and no side channels. It is not an /l/, so /l/ stays gray.

### /d/ needs the tongue body, not only the tip

We held a 1 mm tongue tip gap, as if /d/ were being released into /ɑ/ (975 Hz F2 in this model):

| Tongue body | F1, F2, F3 |
| --- | --- |
| Stays where /ɑ/ has it | 352, **861**, 3052 |
| Raised 8 mm at 118 mm, lips open, jaw 2° | 340, **1817**, 2880 |

With the vowel's tongue body, F2 *rises* from /d/ into /ɑ/. With a fronted body it falls. Falling is the pattern usually described for /dɑ/. Klatt's F2 for /d/ is 1600 Hz, but his table covers only front vowels.

### Why /s/ is too low

- **Where the resonance falls.** With the tip as far forward as it goes, the space in front of it is about 24 mm long. Closed at the tongue, its first resonance is about 3.3 kHz. Klatt puts the main energy of [s] near 6 kHz.
- **Why.** The model has no teeth, and the tip cannot move farther forward than 151 mm on a tract about 175 mm long. According to PubMed, Yoshinaga et al. ([2019](https://doi.org/10.1121/1.5122793)) found that the size of the space in front of the constriction is a key factor in sibilants.

## Limits

- Klatt's values were chosen for a formant synthesizer, for one speaker and before front vowels. They are synthesis settings, not population averages.
- Papers described "according to PubMed" were read as abstracts only.
- Real /b d ɡ/ keep voicing going by enlarging the mouth cavity. Here voicing stops partway through the closure.
- An open glottis also weakens resonances. The sound engine leaves this out, so /h/ and the breath after /p/ may ring too much.
- A one-dimensional tube describes high frequencies poorly, so fricatives are the least reliable class.
- F2 is not defined during a closure. The page leaves a gap there.
