# How sound is each experiment?

A review of every experiment, written on 30 December 2026. It asks three questions. Is the mathematics right? Does the page say what is assumed? Does the model agree with studies of speakers?

It was done by the same AI assistant that helped write DANCE. It is not peer review. A phonetician should check it.

## Method

- We recomputed the documented results of GL-02, GL-03, and GL-05 from the code. All matched.
- We ran every check in the repository.
- We searched for studies that measure what each experiment simulates, and looked for results that disagree.
- Studies marked † were read as abstracts only. An abstract can hide conditions that matter. Read the paper before relying on one of these comparisons.

## Verdicts

| Experiment | Mathematics | Compared with speakers | Main weakness |
| --- | --- | --- | --- |
| GL-01 Shared jaw, exact case | Checked against a known answer | No | A test of the solver, not of speech |
| [GL-02](timing.md) Phrase boundaries | Checked | Pattern agrees by construction. One finding cannot be reproduced | The clock can only slow down. Its reach is short |
| [GL-03](sharing.md) Sharing the jaw | Checked | [One speaker](validation.md), no clear advantage. A study of pushed jaws favors one controller | Equal help from the jaw for lips and tongue |
| [GL-04](tract-link.md) Vocal tract shape | Checked | Voicing delays plausible. The vowel of *pie* is too close | No sound radiation at the lips, one invented anatomy |
| [GL-05](clocks.md) Gestural coordination | Checked | Direction of the cluster effect agrees | All consonants behave alike |
| [GL-06](clocks.md) Score editor | Checked | No | A drawing tool. Articulators are independent |
| [GL-07](setting.md) Articulatory setting | Checked | Built on measurements. The tested explanation fits the tongue direction and is undecided for the lips | Very few speakers in the literature |
| [GL-08](vowels.md) Vowels | Checked | Fitted to published resonances | Fit is not evidence. No listeners |
| [GL-09](consonants.md) Consonants | Checked | Partly fitted to published values | Trills are imposed. No listeners |
| [GL-11](phonemes.md) Phonemes and phones | Checked | Does not apply | The phonemes were chosen by us, and the phones depend on our transcriptions |
| [GL-12](symmetry.md) Symmetry | Checked | Agrees with one study that systems are more symmetrical than chance | The grids and their weights are our choices |
| [Recording viewer](measuring.md) | Checked on synthetic signals | Does not apply | No smoothing, so noisy data give false peaks |

## Problems found, most serious first

1. **No language user or expert has judged any of the sounds.** This limits GL-04, GL-08, and GL-09 more than anything else. *Open.* It needs a listening test with people.
2. **GL-07 simulated something no study describes.** The earlier page showed how a speaker might switch between two resting postures. There was nothing to compare it with. *Fixed.* It now simulates a pause, which has been measured, and tests an explanation.
3. **GL-07 showed one study as if it settled the matter.** Two group studies disagree on the lower lip, and a recent one found no systematic difference in bilinguals. *Fixed.* The page now shows them.
4. **GL-07 called an explanation a failure too soon.** The lip estimate changes sign with small changes to how rounding is modeled. The page had tested only changes in frequency. It also understated the evidence for two settings in bilinguals, because it used two of twelve measures. *Fixed.* See [the lip estimate](setting.md#do-the-sounds-of-a-language-explain-its-posture).
   It also gave French schwa neutral lips. Studies show it is rounded, so the estimate now puts French lips further forward, away from most measurements. The result stays undecided until forward movement is measured.
5. **GL-03 gave no reason to prefer either controller.** They differ in what happens to a part that is not needed. Shaiman (1989)† pushed the jaw during /ædæ/ and saw no lip reaction in five of six speakers. The always-controlled rule predicts a full reaction. *Fixed.* The page now has this test. Our result on [one speaker](validation.md#results-on-pb2007) leans slightly the other way, and the page says so.
6. **GL-02 compared itself with data on focus, not on boundaries.** *Partly fixed.* The page now shows how far the slowing reaches and lists boundary studies. A numerical comparison still needs trajectories.
7. **The vowel in *pie* is too close.** Its first resonance is near 570 Hz, where /ɑ/ in men is near 730. *Open.* Larger targets alone do not fix it. See [what it shows](tract-link.md#what-it-shows).
8. **GL-04 leaves out the end correction at the lips.** Its resonances are somewhat too high. *Open.* Adding it would change the airway length that all 28 vowels were fitted with, so they would have to be fitted again.
9. **The timing planner assumes that lags shrink in proportion to speaking rate.** The evidence is mixed. [Masapollo et al. (2025)](https://doi.org/10.1044/2025_JSLHR-24-00535) describe studies in which lip and tongue closings kept a stable place within the cycle from one vowel to the next, across rate and stress. That fits the assumption. [Tilsen & Hermes (2020)](https://hal.science/hal-03510889) partly disagree. Short /m/ stopped lengthening at slow rates in two of three speakers, and our clocks have no such limit. The gap from /m/ to the next vowel hardly changed with rate in most conditions. The model agrees that it is steady, but puts it at zero. An earlier version of this page, written from the abstract and poster, counted that steady gap as evidence against the clocks. That was too simple. *Open.* The page now shows both.
10. **Two papers behind the engine were not fully checked.** *Fixed.* The equation numbers for Parrell et al. (2019) and Byrd & Saltzman (2003) in the [engine notes](engine.md#assumptions-and-where-they-come-from) are now confirmed.
11. **Some values come through a second source.** Catford's vowel resonances were read on Wikipedia, and French sound frequencies in a thesis that reproduces the original table. *Open.* Each is marked where it is used.

## GL-02 in detail

| Finding | Source | GL-02 |
| --- | --- | --- |
| Lengthening on both sides of a boundary, weaker with distance where it spreads | [Byrd, Krivokapić & Lee (2006)](https://doi.org/10.1121/1.2217135), 4 speakers | Same pattern, by construction |
| Slowing grows toward the boundary | [Byrd, Lee & Campos-Astorkiza (2008)](https://doi.org/10.1121/1.2912444), 2 speakers | Same pattern, by construction |
| Slowing fades after the boundary | [Lee, Byrd & Krivokapić (2006)](https://doi.org/10.1121/1.2161436), the same 4 speakers. It did not examine the stretch before | Same pattern, by construction |
| The last opening before a boundary is longer, larger, and faster | [Kim, Jang & Cho (2017)](https://doi.org/10.1121/1.5005132), 10 speakers | [Same direction](timing.md#the-opening-before-a-boundary). Size and speed were not set by us. Amounts not compared |
| Slight shortening far before the boundary, in accented words only | Kim, Jang & Cho (2017) | Impossible, as in the next row |
| No lengthening of a last syllable that is stressed and accented. Lengthening of a stressed second-to-last syllable without accent | Kim, Jang & Cho (2017) | Not modeled |
| Small shortening further after the boundary | Byrd, Krivokapić & Lee (2006), all 4 speakers. Katsika (2016), 5 Greek speakers | Impossible. dτ/dt = 1 − αP is never above 1, so no stretch of score time can take less than its planned length |
| Stress changes where lengthening starts | [Katsika (2016)](https://doi.org/10.1016/j.wocn.2015.12.003) | Not modeled |
| Differences in strength among boundaries of one kind | [Krivokapić & Byrd (2012)](https://doi.org/10.1016/j.wocn.2012.02.011), 3 speakers and 25 listeners | α can vary, but no value is tied to a boundary |

Letting P fall below zero after the boundary would allow shortening. That would be a new assumption and needs its own test.

## GL-03 in detail

Suppose something holds the jaw d mm lower during a gesture, and let the controller settle. A controlled task keeps its value, so its own articulators must supply d.

| Sound | Controller | Lips | Tongue tip |
| --- | --- | ---: | ---: |
| Tongue tip | Always controlled | d | d |
| Tongue tip | Released | 0 | d |
| Lips | Always controlled | d | d |
| Lips | Released | d | 0 |

[Shaiman (1989)](https://doi.org/10.1121/1.398223)† reports compensation in the lips, the jaw, or both during /æbæ/, and none in the lips during /ædæ/ except in one speaker. This matches *released*. The comparison concerns where the parts settle. It says nothing about reaction time, and the model has no feedback.

Two other findings count against both controllers. With a fixed cost, the jaw always takes the same share. [Hertrich & Ackermann (2000)](https://doi.org/10.1121/1.428504)† found that rate and vowel affect the jaw and the lips differently. Both controllers also trade jaw against lip movement exactly. [Smith & McLean-Muse (1987)](https://doi.org/10.1121/1.395282)† found little sign of such a trade across repetitions.

Timing gives a mixed picture. [Masapollo et al. (2025)](https://doi.org/10.1044/2025_JSLHR-24-00535) recorded 10 speakers. As the mouth closed for /p b t d/, the lips, tongue tip, and jaw reached top speed at closely linked times, across rate and stress. As it opened, the link was looser for all ten. In both controllers all parts of one gesture follow the same curve, so the link is exact in both directions. The study also found an order for /p b/ closings, with the upper lip reaching top speed first and the jaw last. Here they reach it together.

## GL-05 in detail

| Finding | Source | GL-05 |
| --- | --- | --- |
| In a cluster, the first consonant moves away from the vowel | [Marin & Pouplier (2010)](https://doi.org/10.1123/mcj.14.3.380)†, [Cheng et al. (2024)](https://doi.org/10.1044/2024_JSLHR-24-00025) | Same direction. −41.7 ms at the default settings. The size was not fitted or compared |
| The last consonant moves into the vowel | The same two. In Cheng et al., when the sound before the single consonant was matched to the cluster, only /fl/ kept the shift | Always moves, +41.7 ms at the default settings |
| The size of that move depends on the consonants | Cheng et al. (2024) | Not modeled |
| Final clusters line up in order, but not with /l/ | Marin & Pouplier (2010)† | One final consonant only |
| Consonant and vowel start about 1 ms apart, or the vowel 60 to 68 ms later, depending on the landmark | [Svensson Lundmark et al. (2021)](https://doi.org/10.1515/phon-2021-2014), 19 speakers, /ma/ only | Assumes they start together |
| At faster rates, closings keep a stable place between two vowels | Earlier studies described by [Masapollo et al. (2025)](https://doi.org/10.1044/2025_JSLHR-24-00535) | Same, since every gap shrinks in proportion |
| The gap from the start of /m/ to the start of the next vowel hardly changes with rate, except in one speaker's short /m/. It is roughly 40 to 100 ms in the other two, read by eye from Figure 5 | [Tilsen & Hermes (2020)](https://hal.science/hal-03510889), 3 speakers of 3 languages | Steady, but always zero |
| As speech slows, the time from closing to opening grows steadily for /mm/ and levels off for /m/ in two speakers | The same | Never levels off. Clocks with a lowest frequency would |

## What would help most

1. A listening test for the vowels, then the consonants.
2. Recordings with several speakers for jaw sharing, with vowels in the model and tongue tip height alone as a baseline.
3. A lip end correction, followed by fitting the vowels again.
4. Forward lip position in rounded sounds and in pauses, from the same French and English bilinguals.
5. Measured trajectories across phrase boundaries, to set the reach and strength of slowing.
