# Consonants: GL-09/8

[The consonant chart](http://dance.cormacleague.com/gl09/) models all 59 symbols in the main table of the IPA's consonant chart, plus five clicks, twenty affricates, eleven aspirated sounds, eight ejectives, five implosives, five breathy and four prenasalized stops, four voiceless nasals, three double closures, and /ʍ w ɥ ɕ ʑ ʡ ɺ/, 131 in all. Each plays between two like vowels (for example /aba/). It uses the [vocal tract](geometry.md) (GL-04/2), the [vowels](vowels.md), the [airflow model](airflow.md) (AIR/1), and the [sound engine](synthesis.md). **No language user or expert has tested whether these sound like the intended consonants.** A symbol on the chart means the model makes the described movement, not that the result is right.

How far to trust each group, in our judgment:

| Group | Symbols | Basis |
| --- | --- | --- |
| Fitted to published formants | j ɹ w l | Klatt (1980), before front vowels only |
| Airflow decides voicing and noise | p b t d ʈ ɖ c ɟ k ɡ q ɢ, ɸ β f v s z ʃ ʒ ç ʝ x ɣ χ ʁ ħ ʕ h ɦ | Timing from *pie*. Places are our choices |
| Nose added | m ɱ n ɳ ɲ ŋ ɴ | Order of antiresonances predicted and found. Size of the nasal opening is our choice |
| Larynx series | pʰ pʼ ɓ and the like | Same movements as p or b. Mouth pressure is fitted to published measurements. Most of the timing is our choice |
| Clicks | ʘ ǀ ǃ ǂ ǁ | Two closures and thinned air. Pressure and loudness are our choices. Length of the noise follows Miller & Shah (2009) |
| Breath and nose | bʱ and the like, ᵐb and the like, m̥ and the like | The tongue and lips of b and m. Timing is our choice |
| Affricates | p͡f t͡θ t͡s t͡ʃ ʈ͡ʂ t͡ɕ c͡ç k͡x q͡χ t͡ɬ, and voiced | A stop joined to a fricative. Timing is our choice |
| Simplified | ɾ ɽ ⱱ, ʔ, ʋ ɰ | Short contact, closed glottis, or a set opening |
| Least certain | ʡ ʍ ɥ ɺ, k͡p ɡ͡b ŋ͡m, ʙ r ʀ, retroflex ʂ ʐ ɻ ɭ, θ ð, ɬ ɮ ʎ ʟ | Imposed trill, or parts of the mouth the model lacks |

## How it works

**Overlap.** Each control moves from its vowel value toward a consonant target and back:

    control(t) = vowel + k(t) · pull · (target − vowel)

This form is Öhman's ([1967](https://doi.org/10.1121/1.1910340)). `pull` runs from 0 to 1 and says how far the consonant overrides the vowel. For /b/, the tongue has no pull at all. For /d/, the tongue body gets 0.8. For /ɡ/, the place of the tongue body gets 0.6. These values are our choices, not fits to speakers. For j w ɹ every control has a pull of 1.

**The narrow point.** The program solves for the control that makes the constriction, in each vowel. Stops go 3 mm past contact, as in [*pie*](../engine/examples/pie.json). Voiceless fricatives leave a 10 mm² slit, voiced ones 5 mm², and /ʋ ɻ ɰ/ 40 mm². These openings are our choices. If the tongue makes the consonant, the lips keep the opening they have in the vowel.

**Timing.** Stops use the movement speed (50 rad/s), duration (111 ms), and glottal delay of *pie*. Fricatives last 200 ms at the same speed. Approximants last 200 ms at 25 rad/s. These two are our choices. All vowels share the same timing.

**Voicing.** AIR/1 estimates the pressure in the mouth from the glottis and the narrowest point. Voicing is on when the pressure across the glottis exceeds 3 cm H₂O and the glottis is not too open. It fades over 5 ms. Its strength falls with the remaining pressure to the power 1.5, our choice. /p/ and /b/ make the same movements in the mouth. Only the larynx differs.

**Nose.** Nasals close the mouth like stops, but open a 100 mm² passage to the nose. The passage is 11.6 cm long and follows MRI measurements of four people by [Dang, Honda & Suzuki](https://results.atr.jp/35th/techreport/TR-H-0030/TR-H-0030.pdf) (ATR report TR-H-0030): the average volume of each third from Table I, and an outline read by eye from Figure 6. Left and right passages are added together. Four sinuses open into it, with the sizes in [Dang & Honda](https://results.atr.jp/35th/techreport/TR-H-0179/TR-H-0179.pdf) (TR-H-0179, Table VII). The size of the opening is our choice. It is close to the average start of the measured passage, 105 mm². Pruthi et al. ([2007](https://doi.org/10.1121/1.2722220)) simulated openings up to about 3.5 cm². Air escapes through the nose, so voicing continues.

**Sides of the tongue.** For laterals the tongue touches, but the closed sections keep an opening of 30 mm² (10 or 5 mm² in the fricatives). This stands for channels on both sides. The pocket of air on top of the tongue is left out.

**Sibilants.** For /s z ʃ ʒ ʂ ʐ/ and their affricates, the noise forms where the jet of air strikes the teeth, not just past the tongue. It is flat across frequency. Other fricatives keep the earlier source, which favors 1 kHz. We put the teeth at 169 mm along the wall and the tongue tip of /s/ at 155 mm so that the pitch matches Reilly ([2020](https://doi.org/10.1044/2020_JSLHR-19-00345), Table 1, men): 6376 Hz for /s/ and 2772 Hz for /ʃ/. This is a fit, not a prediction. PAVANE and VocalTractLab have teeth of their own, at 164 mm ([why](pavane.md#changes-of-1-january-2027)). For retroflex sibilants, the lips are pushed forward 3 sections in place of the missing space under the tongue.

**Larynx.** Stops with the same place share every movement of the tongue and lips. Only the larynx differs:

| | What the larynx does |
| --- | --- |
| p, plain | The glottis opens to 40% of the usual peak and starts to close 70 ms after the lips start to move |
| pʰ, aspirated | It opens fully and starts to close 167 ms after they start |
| b, voiced | The space behind the closure grows by 9 ml, from 40 ms before the closure until the release |
| ɓ, implosive | The space grows by 130 ml/s for as long as the closure lasts (8 ml for /ɓ/ in /a/), with the vocal folds pressed to 60% of the usual opening |
| pʼ, ejective | The glottis shuts at the closure, the walls are held tense, and the space shrinks by 5 ml. The glottis starts to reopen 5 to 25 ms after the release, later for places farther back |

According to PubMed, Westbury ([1983](https://doi.org/10.1121/1.389236)) saw the space above the larynx grow during /b d ɡ/ in one speaker. The 9 ml and the timing of plain, aspirated, and voiced stops are our choices. The next section covers ejectives and implosives. The volume change affects pressure only. The tube keeps its length. While the mouth is shut, voicing is heard faintly through the walls (below about 250 Hz, level our choice).

**Ejectives and implosives (GL-09/6).** The previous version squeezed ejectives to 13 cm H₂O and let implosives next to close vowels rise above zero. We compared both with published measurements and changed them.

| | Published | Before | Now, all 28 vowels |
| --- | --- | --- | --- |
| Peak pressure, ejective stops | 31.3 and 26.1 cm H₂O in two speakers, and 20 to 30 in general. Plain stops 4.6 and 9.2 ([Solé 2023](https://www.internationalphoneticassociation.org/icphs-proceedings/ICPhS2023/full_papers/391.pdf)) | 13 to 15 | 21 to 27 |
| Pressure in implosives | 0 to −6 cm H₂O, never positive, in Seereer-Siin ([McLaughlin 2005](https://people.clas.ufl.edu/fmcl/files/McLaughlinJIPA2005.pdf)) | −5 to +3 at release | −1.7 to −4.2 at release |
| Voicing after ejectives p, t, k | 29, 35, and 61 ms in casual Yapese, 60, 64, and 78 ms in isolated words ([Maddieson 2001](https://doi.org/10.21437/Eurospeech.2001-254)) | 36, 36, 36 to 48 | 31, 36, 51 |

- **These are fits, not tests.** We chose the volume, the rate, and the delays to land in these ranges. The pressures come from two trained phoneticians and from a few Seereer words. Other languages differ, so treat the values as typical, not universal.
- **How ejectives reach the pressure.** The walls are set to the lower published compliance, 0.20 ml/cm H₂O instead of 0.68 ([airflow notes](airflow.md#3-constants)), as if held tense. The air behind the closure adds its own give, from its volume in the model. With 5 ml, less than before, the pressure rises by about 70%.
- **The larynx cannot do all of it.** In Hausa it rises 5.1 mm on average in ejectives ([Oh et al. 2024](https://doi.org/10.1515/phon-2023-0052), Table 2, three speakers, SD 4.0). Over an assumed 3 to 4 cm² that is about 2 ml. The rest must come from the tongue and throat, which the model does not show. Demolin (2002) concluded the same for Amharic, as reported in Price's 2026 dissertation (Munich). We have not read the original.
- **What was not set: place.** Less air is trapped behind a velar closure, so its pressure should be higher. Solé measured this in one speaker clearly, and in the other only as a trend. In the model /kʼ/ exceeds /tʼ/ in all 28 vowels and /pʼ/ in 26. It fails in /ʊ/ and /ʉ/, where the lips close for longer.
- **Implosives sink at a steady rate.** Air leaks up through the vibrating folds for as long as the closure lasts, so a fixed volume runs out in long closures. A steady rate does not. In the longest closures, next to close vowels, this needs 17 ml, which is probably too much. Those closures are themselves too long (see [Limits](#limits)).
- **Later than in a voiced stop.** In Hausa the larynx starts to move about 65 ms after the mouth does, in both ejectives (64 ms) and implosives (68 ms), but before or with it in voiced stops (−23 ms). It drops about as far in implosives as in voiced stops. The model follows the timing, but its volumes for the two now differ.
- **Negative pressure is not required** of an implosive. Clements & Osu (2002), as cited by McLaughlin, define it by the absence of a pressure rise.
- **Left out.** The creaky start of the vowel after many ejectives (the vocal tract page can [creak](creak.md), but does not do so here), and weak or voiced variants. Languages range from strong ejectives to weak ones.

**Teeth and lips.** For /f v ʋ ɱ ⱱ/ the lower lip rises at 163 mm along the wall, and for /θ ð/ the tongue tip rises at 158 mm. The tooth in the picture is a marker.

**Taps and trills.** A tap is a short, fast contact, set to about 20 ms in /a/. Papers that cite Zue & Laferriere (1979) give an average near 26 ms for American English. We have not read the original. A trill swings between contact and a 2 mm gap every 36 ms, a period reported in a [corpus study of Spanish](https://arxiv.org/pdf/2609.17424) (a preprint, known to us from a search summary). **The swing is imposed.** In a real trill, airflow drives it.

**Affricates.** The closure lasts about as long as a stop, then opens quickly into the slit of the matching fricative. In /t͡ɬ d͡ɮ/ the tip stays in contact and only the sides open.

**Clicks (GL-09/8).** The back of the tongue closes at 90 mm along the wall, and the lips or the front of the tongue close as well. The tongue between them then sinks until the trapped air has thinned to −120 cm H₂O, by Boyle's law. The front opens first and the back 30 to 75 ms later.

| | Front closure | Opening | Length of the noise |
| --- | --- | --- | --- |
| ʘ | Lips | Slower | About 25 ms |
| ǀ | Behind the teeth, 158 mm | Slower | About 28 ms |
| ǃ | Tongue tip, 141 mm | At once | About 6 ms |
| ǂ | Tongue tip, 133 mm | At once | About 8 ms |
| ǁ | Tip stays shut at 145 mm, and the sides open | Slower | About 28 ms |

- **What is measured.** Miller & Shah ([2009](https://www.isca-archive.org/interspeech_2009/miller09b_interspeech.pdf), read in full) recorded Mangetti Dune !Xung. ǀ and ǁ had longer, noisy bursts, and ǃ and ǂ short, abrupt ones. By average frequency ǀ was highest, near 3000 Hz in men, then ǂ at 1500 to 2000, and ǃ lowest, near 1000.
- **What is ours.** The pressure, the speeds, the lengths above, and the loudness of the pop. We found no open source with pressures in the pocket that we could read. The size and length of each pop were adjusted so that ǀ is above ǂ, and ǂ above ǃ, next to /a/ and /i/. This is a fit.
- **How it comes out.** Next to /a e i/ the averages are 2900, 5100, and 3800 Hz for ǀ, 1700, 1500, and 1700 for ǂ, and 1500, 1200, and 1300 for ǃ. Next to /o/ and /u/ the values scatter, because the lips are nearly closed.
- **The pop** is one small pulse of air into the pocket, shorter than 2 ms, computed twice per sample. The sound engine takes it as an optional input, and without it every other sound is unchanged.
- **Only plain clicks.** Languages combine clicks with voicing, nasality, breath, and more. The back closure is velar here, though many clicks have it farther back.

**Two closures at once.** In /k͡p ɡ͡b ŋ͡m/ the lips and the back of the tongue close and open together. Speakers often open the back slightly earlier.

**Breathy, prenasalized, and voiceless nasal.** /bʱ/ is /b/ with the glottis open a quarter as far as for breath, from 30 ms before the release to about 70 after. In /ᵐb/ the nose is open when the mouth closes and starts to shut 30 ms later, and the closure lasts 20 ms longer than in /b/. The nose must shut completely, because in a tube without losses even a pinhole carries the full sound. /m̥/ is /m/ with an open glottis. All these times are ours.

**Other symbols.** /ʍ/ is /w/ without voice. /ɥ/ has the tongue of /j/ with rounded lips. /ɺ/ is a tap with open sides. /ʡ/ closes at 44 mm along the wall, the lowest place this tract can narrow.

**Glottal sounds.** /h/ and /ɦ/ have no constriction in the mouth. For /ɦ/ the glottis opens a quarter as far, so voicing continues with breath. For /ʔ/ it closes.

**Noise.** One rule makes the burst, the breath, and the hiss:

    level ∝ (pressure drop)^1.5 · √area

It applies at the glottis (breath, using the area beyond that of normal voicing) and at the narrowest point (hiss). The 1.5 power follows Stevens ([1971](https://doi.org/10.1121/1.1912751)), which we know only through later papers that cite it. The square root of area, the overall level, and the filters are our choices. The noise is a fixed sequence, so every run gives an identical sound.

## Results

Every stop, nasal, and affricate closes once and reopens in all 28 vowels. Every fricative and approximant stays open. Trills make two to four contacts.

| | Closed (ms) | Voicing possible after release (ms) | In /a/ |
| --- | --- | --- | --- |
| b | 56 to 107 | 0 to 21 | 0 |
| d | 43 to 90 | 0 to 3 | 0 |
| ɡ | 52 to 135 | 0 to 36 | 0 |
| p, pʰ | 56 to 107 | 4 to 25, 72 to 93 | 4, 89 |
| t, tʰ | 43 to 90 | 3 to 8, 80 to 94 | 4, 91 |
| k, kʰ | 52 to 135 | 7 to 38, 60 to 92 | 7, 91 |
| pʼ, tʼ, kʼ | as above | 31, 36, 51 | 31, 36, 51 |
| ɓ, ɗ, ɠ | as above | 0 (voiced throughout) | 0 |
| t͡s, t͡sʰ, t͡sʼ | 62 to 101 | 116 to 128, 175 to 187, 36 | 122, 181, 36 |
| t͡ʃ, t͡ʃʰ, t͡ʃʼ | 49 to 90 | 128 to 133, 187 to 197, 36 | 131, 190, 36 |
| t͡ɬ, t͡ɬʰ, t͡ɬʼ | 48 to 85 | 148, 207, 36 | 148, 207, 36 |

Retroflex, palatal, and uvular stops fall in the same ranges. In affricates the count includes the hiss, so a plain one starts voicing as its hiss ends.

These onsets follow from timing we chose, so they do not test the model. For comparison, Vicenik ([2008](https://escholarship.org/uc/item/63t1324h)) measured five Georgian speakers: aspirated stops voiced 58 ms after release, ejectives 33 ms, and voiced stops 12 ms. Our order is the same, and our aspirated stops are longer.

At release, mouth pressure in /a/ is 8.0 cm H₂O for /p/, 3.3 for /b/, −2.6 for /ɓ/, and 21.6 for /pʼ/. Closures are longest where the vowel is already narrow at that place, such as /ɡ/ in /ɯ/.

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
| /a/ | 6000 | 2700 | 1900 | 3100 | 1900 | 1500 |
| /i/ | 6800 | 2200 | 1500 | 2700 | 1900 | 1400 |
| /u/ | 9700 | 1500 | 1100 | 1100 | 6800 | 6800 |

- The order s > ʃ > ʂ now holds in all three vowels. In the previous version ʃ > ʂ failed in /a/ and /i/. We then changed the places and the noise, so this is a fit.
- /s/ is within 7% of the measured average for men in /a i/ and **50% too high in /u/**, where rounded lips should lower it.
- We expected ç > x > χ. It holds in /a/ and /i/ and **fails in /u/**, where the narrow lips filter out the lower peaks.
- In /a/, /h/ is almost as loud as the vowel.
- In voiced fricatives, the share of energy above 3 kHz is 14 to 36 dB higher in /z/ than in /l/, so the hiss is present. We have not compared its level with speech.

## Checks

`node gl09/check.cjs` runs all 131 consonants in all 28 vowels. It covers closure, pressure, voicing, the pressures and the order of plain, aspirated, ejective, and implosive stops, the pitch of the sibilants, slits, nasal order, the nose against a separate solution, steady levels around nasals, the Klatt comparison, the direction of F2 for /d/, and the slopes above, including the failed order. It also confirms that sounds without noise are unchanged from earlier versions. `python gl09/browser.py` tests the page. These are **verification**: they show the model does what we describe, not that it matches speech.

**Validation** needs people or measurements. The first test would ask listeners to identify the consonants, with the answer choices and the analysis fixed beforehand. A second would compare tract shapes with MRI: Story et al. ([1996](https://doi.org/10.1121/1.415960)) give area functions for three nasals and three plosives from one speaker.

## What is missing

- **The shape of the teeth.** They only place the noise of the sibilants. /f/ and /θ/ do not use them.
- **A larynx that moves.** Ejectives and implosives change pressure, but the tube keeps its length.
- **Space under the tongue.** Needed for retroflex consonants and /ɹ/.
- **Trills driven by air.** They need moving tissue in the model.
- **Dental and postalveolar stops, nasals, and laterals.** The IPA gives /t d n l/ one cell each across three places. We model the alveolar version only.
- **/ɧ/.** The IPA describes it as [ʃ] and [x] at once, and that description is disputed. **/ʜ ʢ/.** This tract cannot tell them from /ħ ʕ/.
- **Ejective fricatives, and clicks with voice, breath, or a nasal.** Such clicks exist in typed [Xhosa words](text.md), but not on the chart.

**Next:** listen to every symbol and rank the worst ones. Then a finer tongue tip.

## Why these choices

### /ɹ/ and the space under the tongue

A bunched /ɹ/ kept F3 too high (309, 1088, 1619 Hz), so the model uses the tongue tip. Zhou et al. ([2008](https://doi.org/10.1121/1.2902168)) compared a speaker with a bunched /r/ and one with a raised tongue tip. Both had similar F1 to F3, and the bunched one reached an F3 of 1203 to 1469 Hz, so the gap is a shortcoming of our tract. The two types differed in the spacing of F4 and F5, also in four more speakers. DANCE does not model that. Espy-Wilson et al. ([2000](https://doi.org/10.1121/1.429469)) needed the space under the tongue to reach the lower F3 values. GL-04 has no such space.

**Matching formants does not make the right consonant.** An early search matched Klatt's /l/ (310, 1050, 2880 Hz) with no tongue tip contact at all. The /l/ here was searched again with the tip in contact and air at the sides. It needs a high tongue back, as in a dark /l/. That is one solution among many.

### /d/ needs the tongue body, not only the tip

We held a 1 mm tongue tip gap, as if /d/ were being released into /ɑ/ (975 Hz F2 in this model):

| Tongue body | F1, F2, F3 |
| --- | --- |
| Stays where /ɑ/ has it | 352, **861**, 3052 |
| Raised 8 mm at 118 mm, lips open, jaw 2° | 340, **1817**, 2880 |

With the vowel's tongue body, F2 *rises* from /d/ into /ɑ/. With a fronted body it falls. Falling is the pattern usually described for /dɑ/. Klatt's F2 for /d/ is 1600 Hz, but his table covers only front vowels.

### Placing /s/

- **Before.** The tongue tip reached only 151 mm along the wall, which left about 24 mm in front. The noise peaked at 4900 Hz in /a/ and 3000 Hz in /u/.
- **Now.** The tip rises at 155 mm, leaving about 20 mm. According to PubMed, Yoshinaga et al. ([2019](https://doi.org/10.1121/1.5122793)) found that the size of this space is a key factor in sibilants.
- **Noise at the teeth.** We tried 160 to 169 mm. Below 165 mm, /ʃ/ peaked near 7 kHz, far above speech. At 169 mm, both /s/ and /ʃ/ came near the measured values.
- **Exact place for /ʃ ʒ/ (GL-09/5).** The 169 mm used to be rounded up to a whole tube section, up to 4 mm too far forward. /ʃ ʒ/ and /t͡ʃ d͡ʒ t͡ʃʰ t͡ʃʼ/ now use the exact place, shared between the two nearest sections. In /ʃ/, energy above 16 kHz fell from about −8 to −22 dB of the total next to /u/, and by 9 to 15 dB in 27 of 28 vowels. /ɔ/ barely changed. The strongest frequency did not move in any vowel. The four affricates fell by a similar amount. All other sounds are unchanged.
- **Other sibilants keep the rounding.** The exact place made /ʂ/ brighter than /ʃ/ next to /i/, the wrong order. This is a choice by sound, not a general rule.
- **Order in affricates.** By average frequency from 1 to 12 kHz, /t͡s/ is above /t͡ʃ/ and /t͡ʃ/ above /ʈ͡ʂ/ in 22 of 28 vowels, against 14 before. It fails in /a ɒ ɔ y ʏ ø/.

### Placing /ɕ ʑ/

These alveolo-palatal sounds, with /t͡ɕ d͡ʑ t͡ɕʰ/, are new in GL-09/7. Yoshinaga, Maekawa & Iida ([2021](https://doi.org/10.1121/10.0003936)) measured Japanese /ɕ/ before /i/. Its first peak was at 3.5 kHz. We chose the tongue tip at 146 mm, with the body raised toward the palate, so that the strongest peak next to [i] is within 10% of that. This is a fit in one vowel. In their data a higher peak, near 5.5 kHz, was the strongest, which the model does not show. By peak frequency /ɕ/ falls between /ʃ/ and /s/ next to [i a u].

## Limits

- Klatt's values were chosen for a formant synthesizer, for one speaker and before front vowels. They are synthesis settings, not population averages.
- Papers described "according to PubMed" were read as abstracts only.
- In the longest closures, next to close vowels, /b/ and /ɡ/ still lose voicing before the release.
- An open glottis also weakens resonances. The sound engine leaves this out, so /h/ and the breath after /p/ may ring too much.
- A one-dimensional tube describes high frequencies poorly, so fricatives are the least reliable class.
- F2 is not defined during a closure. The page leaves a gap there.
