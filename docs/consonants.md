# Consonants: GL-09/3

[The consonant chart](https://cormacleague.github.io/DANCE/gl09/) models all 59 symbols in the main table of the IPA's consonant chart, plus /w/ and eight affricates. Each plays between two like vowels (for example /aba/). It uses the [vocal tract](geometry.md) (GL-04/2), the [vowels](vowels.md), the [airflow model](airflow.md) (AIR/1), and the [sound engine](synthesis.md). **No listener has tested whether these sound like the intended consonants.** A symbol on the chart means the model makes the described movement, not that the result is right.

How far to trust each group, in our judgment:

| Group | Symbols | Basis |
| --- | --- | --- |
| Fitted to published formants | j ɹ w l | Klatt (1980), before front vowels only |
| Airflow decides voicing and noise | p b t d ʈ ɖ c ɟ k ɡ q ɢ, ɸ β f v s z ʃ ʒ ç ʝ x ɣ χ ʁ ħ ʕ h ɦ | Timing from *pie*. Places are our choices |
| Nose added | m ɱ n ɳ ɲ ŋ ɴ | Order of antiresonances predicted and found. Size of the nasal opening is our choice |
| Affricates | t͡s d͡z t͡ʃ d͡ʒ ʈ͡ʂ ɖ͡ʐ t͡ɬ d͡ɮ | A stop joined to a fricative. Timing is our choice |
| Simplified | ɾ ɽ ⱱ, ʔ, ʋ ɰ | Short contact, closed glottis, or a set opening |
| Least certain | ʙ r ʀ, retroflex ʂ ʐ ɻ ɭ, θ ð, ɬ ɮ ʎ ʟ | Imposed trill, or parts of the mouth the model lacks |

## How it works

**Overlap.** Each control moves from its vowel value toward a consonant target and back:

    control(t) = vowel + k(t) · pull · (target − vowel)

This form is Öhman's ([1967](https://doi.org/10.1121/1.1910340)). `pull` runs from 0 to 1 and says how far the consonant overrides the vowel. For /b/, the tongue has no pull at all. For /d/, the tongue body gets 0.8. For /ɡ/, the place of the tongue body gets 0.6. These values are our choices, not fits to speakers. For j w ɹ every control has a pull of 1.

**The narrow point.** The program solves for the control that makes the constriction, in each vowel. Stops go 3 mm past contact, as in [*pie*](../engine/examples/pie.json). Voiceless fricatives leave a 10 mm² slit, voiced ones 5 mm², and /ʋ ɻ ɰ/ 40 mm². These openings are our choices. If the tongue makes the consonant, the lips keep the opening they have in the vowel.

**Timing.** Stops use the movement speed (50 rad/s), duration (111 ms), and glottal delay of *pie*. Fricatives last 200 ms at the same speed. Approximants last 200 ms at 25 rad/s. These two are our choices. All vowels share the same timing.

**Voicing.** AIR/1 estimates the pressure in the mouth from the glottis and the narrowest point. Voicing is on when the pressure across the glottis exceeds 3 cm H₂O and the glottis is not too open. It fades over 5 ms. Its strength falls with the remaining pressure to the power 1.5, our choice. /p/ and /b/ make the same movements in the mouth. Only the glottis differs.

**Nose.** Nasals close the mouth like stops, but open a 100 mm² passage to the nose. The passage is 11.6 cm long and follows MRI measurements of four people by [Dang, Honda & Suzuki](https://results.atr.jp/35th/techreport/TR-H-0030/TR-H-0030.pdf) (ATR report TR-H-0030): the average volume of each third from Table I, and an outline read by eye from Figure 6. Left and right passages are added together. Four sinuses open into it, with the sizes in [Dang & Honda](https://results.atr.jp/35th/techreport/TR-H-0179/TR-H-0179.pdf) (TR-H-0179, Table VII). The size of the opening is our choice. It is close to the average start of the measured passage, 105 mm². Pruthi et al. ([2007](https://doi.org/10.1121/1.2722220)) simulated openings up to about 3.5 cm². Air escapes through the nose, so voicing continues.

**Sides of the tongue.** For laterals the tongue touches, but the closed sections keep an opening of 30 mm² (10 or 5 mm² in the fricatives). This stands for channels on both sides. The pocket of air on top of the tongue is left out.

**Teeth and lips.** For /f v ʋ ɱ ⱱ/ the lower lip rises at 163 mm along the wall, and for /θ ð/ the tongue tip rises at 155 mm. The tooth in the picture is a marker. It does not affect the sound.

**Taps and trills.** A tap is a short, fast contact, set to about 20 ms in /a/. Papers that cite Zue & Laferriere (1979) give an average near 26 ms for American English. We have not read the original. A trill swings between contact and a 2 mm gap every 36 ms, a period reported in a [corpus study of Spanish](https://arxiv.org/pdf/2609.17424) (a preprint, known to us from a search summary). **The swing is imposed.** In a real trill, airflow drives it.

**Affricates.** The closure lasts about as long as a stop, then opens quickly into the slit of the matching fricative. In /t͡ɬ d͡ɮ/ the tip stays in contact and only the sides open.

**Glottal sounds.** /h/ and /ɦ/ have no constriction in the mouth. For /ɦ/ the glottis opens a quarter as far, so voicing continues with breath. For /ʔ/ it closes.

**Noise.** One rule makes the burst, the breath, and the hiss:

    level ∝ (pressure drop)^1.5 · √area

It applies at the glottis (breath, using the area beyond that of normal voicing) and at the narrowest point (hiss). The 1.5 power follows Stevens ([1971](https://doi.org/10.1121/1.1912751)), which we know only through later papers that cite it. The square root of area, the overall level, and the filters are our choices. The noise is a fixed sequence, so every run gives an identical sound.

## Results

Every stop, nasal, and affricate closes once and reopens in all 28 vowels. Every fricative and approximant stays open. Trills make two to four contacts.

| | Closed (ms) | Voicing possible after release (ms) | In /a/ |
| --- | --- | --- | --- |
| b | 56 to 107 | 3 to 24 | 3 |
| d | 43 to 90 | 3 to 8 | 3 |
| ɡ | 52 to 135 | 7 to 37 | 7 |
| p | 56 to 107 | 72 to 93 | 89 |
| t | 43 to 90 | 80 to 94 | 91 |
| k | 52 to 135 | 60 to 92 | 91 |
| ʈ, ɖ | 49 to 87 | 81 to 92, 4 to 11 | 92, 6 |
| c, ɟ | 50 to 135 | 66 to 92, 5 to 35 | 92, 7 |
| q, ɢ | 55 to 134 | 59 to 91, 6 to 35 | 90, 6 |
| t͡s, d͡z | 60 to 93, 66 to 100 | 119 to 126, 35 to 38 | 124, 37 |
| t͡ʃ, d͡ʒ | 49 to 90, 53 to 94 | 128 to 133, 36 to 51 | 131, 41 |
| t͡ɬ, d͡ɮ | 48 to 85 | 148, 46 to 47 | 148, 46 |

These onsets follow from timing we chose, so they do not test the model. Closures are longest where the vowel is already narrow at that place, such as /ɡ/ in /ɯ/.

**Approximants.** Compared with Klatt ([1980](https://doi.org/10.1121/1.383940), Table III), at the target posture:

| | Klatt F1, F2, F3 (Hz) | Model (Hz) | Difference (%) |
| --- | --- | --- | --- |
| j | 260, 2070, 3020 | 255, 2138, 2991 | −2, +3, −1 |
| w | 290, 610, 2150 | 283, 657, 2042 | −2, +8, −5 |
| ɹ | 310, 1060, 1380 | 304, 1075, 1349 | −2, +1, −2 |

The postures were searched for this match, so it is a fit, not a test. Between vowels the match is looser, because the tube keeps one length throughout each sound. There, /j/ and /ɹ/ stay within 9% in all 28 vowels, /l/ stays within 12%, and F2 of /w/ is 8 to 16% too high.

**Nasals.** The closed mouth is a side branch that cancels some frequencies. The farther back the closure, the shorter the branch and the higher the lowest canceled frequency. We predicted the order m < n < ɲ < ŋ before measuring, and it holds in all 28 vowels. In /a/ the values are 1055, 1748, and 3968 Hz, and above 6000 Hz for /ŋ/. This follows from the geometry of any tube with a side branch, so it checks the implementation more than the model of speech. [MIT lecture notes](https://ocw.mit.edu/courses/24-915-linguistic-phonetics-fall-2015/56c93bcc81ae77636b824daaeb43f160_MIT24_915F15_lec11.pdf), known to us from a search summary, give branch lengths of 8 cm for /m/ and 5.5 cm for /n/. As quarter-wave tubes these would give about 1100 and 1600 Hz. Next to rounded vowels, /m/ falls far lower, to 262 Hz in /ɔ/.

The first resonance of the nose is a stronger test, because nothing was adjusted to match it. For /n/, Dang & Honda compute 422 Hz without sinuses and 301 Hz with them. Ours are 338 and 260 Hz, 20% and 14% too low. In both, the sinuses lower the resonance and widen it. Their mouth and throat shapes differ from ours, and so do their losses.

Nasals are about as loud as the vowels beside them (−1 to +2 dB in /a i u/). We expect real nasals to be weaker, especially next to /a/, but have no measured values to compare with.

**Correction, 2026-12-30.** The first published version of the nasals (GL-09/2) had an error where the nose joins the throat. The engine's waves carry flow, and the joint treated them as pressure. This weakened /a/ by 13 to 15 dB before a nasal, made sudden jumps in level, and changed the vowel even while the nose was shut. The nostrils were also about five times too narrow. The checks now compare the nose with a separate solution, which agrees within 0.01%.

**A prediction that failed.** F2 just after release depends on the vowel. The slope of that relation shows how much the tongue follows the vowel. Before measuring, we took slopes from Iskarous, Fowler & Whalen ([2010](https://pmc.ncbi.nlm.nih.gov/articles/PMC2981116/), Table 3) and predicted the same order in the model.

| | Speakers | Model, 10 ms after release | Model, 30 ms |
| --- | --- | --- | --- |
| b | 0.99 | 0.50 | 0.82 |
| ɡ | 0.90 | 1.11 | 1.07 |
| d | 0.40 | 0.53 | 0.75 |

Speakers order them b, ɡ, d. The model puts /ɡ/ first at every time, and /b/ falls just below /d/ at 10 ms. The likely reason for /b/ is that the lips open slowly, which holds F2 down in every vowel. We did not adjust the model to hide this. F2 does fall from /d/ into /ɑ/ and rise into /i/, as planned.

**Fricatives.** Frequency of the strongest noise (Hz):

| | s | ʃ | ʂ | ç | x | χ |
| --- | --- | --- | --- | --- | --- | --- |
| /a/ | 4900 | 2600 | 2900 | 3100 | 1900 | 1500 |
| /i/ | 4500 | 1900 | 2300 | 2700 | 1900 | 1400 |
| /u/ | 3000 | 1400 | 1100 | 1100 | 6800 | 6800 |

- We expected s > ʃ > ʂ. /s/ is above /ʃ/ in all three vowels. **/ʃ/ is above /ʂ/ only in /u/**, so that prediction fails in /a/ and /i/. The model has no space under the tongue, which a retroflex should add.
- We expected ç > x > χ. It holds in /a/ and /i/ and **fails in /u/**, where the narrow lips filter out the lower peaks.
- Klatt puts the main energy of [s] near 6 kHz, so ours is too low.
- In /a/, /h/ is almost as loud as the vowel.
- In voiced fricatives, the share of energy above 3 kHz is 15 to 22 dB higher in /z/ than in /l/, so the hiss is present. We have not compared its level with speech.

## Checks

`node gl09/check.cjs` runs all 68 consonants in all 28 vowels. It covers closure, pressure, voicing, slits, nasal order, the nose against a separate solution, steady levels around nasals, the Klatt comparison, the direction of F2 for /d/, and the slopes above, including the failed order. It also confirms that sounds without noise are unchanged from earlier versions. `python gl09/browser.py` tests the page. These are **verification**: they show the model does what we describe, not that it matches speech.

**Validation** needs people or measurements. The first test would ask listeners to identify the consonants, with the answer choices and the analysis fixed beforehand. A second would compare tract shapes with MRI: Story et al. ([1996](https://doi.org/10.1121/1.415960)) give area functions for three nasals and three plosives from one speaker.

## What is missing

- **Teeth and a longer reach for the tongue tip.** Needed for a better /s/, /f/, and /θ/.
- **Space under the tongue.** Needed for retroflex consonants and /ɹ/.
- **Trills driven by air.** They need moving tissue in the model.
- **Dental and postalveolar stops, nasals, and laterals.** The IPA gives /t d n l/ one cell each across three places. We model the alveolar version only.
- **Clicks, implosives, ejectives, and symbols outside the main table** other than /w/ and the affricates.

**Next:** listen to every symbol and rank the worst ones. Then teeth and a finer tongue tip.

## Why these choices

### /ɹ/ and the space under the tongue

A bunched /ɹ/ kept F3 too high (309, 1088, 1619 Hz), so the model uses the tongue tip. According to PubMed, Zhou et al. ([2008](https://doi.org/10.1121/1.2902168)) report that the two types have similar F1 to F3 in speakers, so the gap is a shortcoming of our tract. Espy-Wilson et al. ([2000](https://doi.org/10.1121/1.429469)) needed the space under the tongue to reach the lower F3 values. GL-04 has no such space.

**Matching formants does not make the right consonant.** An early search matched Klatt's /l/ (310, 1050, 2880 Hz) with no tongue tip contact at all. The /l/ here was searched again with the tip in contact and air at the sides. It needs a high tongue back, as in a dark /l/. That is one solution among many.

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
