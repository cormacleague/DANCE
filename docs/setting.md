# GL-07 · Articulatory setting

An articulatory setting is the posture that a language's speakers tend to hold between stretches of speech. [Open the experiment](https://cormacleague.github.io/DANCE/gl07/). It has four parts: published measurements, a simulated pause, a comparison of explanations, and a test of one of them.

**Status.** The measurements are published. The pause is a simulation with assumed timing. The explanation we tested gets the direction of the tongue right. For the lips it is undecided, because the answer depends on how far speakers push their lips forward. The two small studies we know that measured this in both languages do not favor our explanation.

## Measurements

| Data | Source | How we read it |
| --- | --- | --- |
| Tongue tip height and lower lip protrusion of eight bilinguals, with listener judgments | [Wilson & Gick (2014)](https://doi.org/10.1044/2013_JSLHR-S-12-0345), author manuscript, Tables 1–3 | In full |
| All twelve measures for the same eight bilinguals | [Wilson & Gick (2006)](https://www.u-aizu.ac.jp/~wilson/publications/Wilson&Gick2006ASA.pdf), poster 4pSC29 | In full |
| Seven English and eight French speakers | [Wilson (2013)](https://www.u-aizu.ac.jp/~wilson/publications/Wilson2013SUWPP_final.pdf), Table 5 | In full |
| Five English and five French speakers, X-ray film | [Gick, Wilson, Koch & Cook (2004)](https://doi.org/10.1159/000084159) | Abstract, and Wilson's (2013) summary |

**What to be careful about.**

- The two group studies disagree on the lower lip. Gick et al. found it further forward in French. Wilson found it further forward in English.
- Wilson ran 12 tests without correcting for their number. With 12 tests at p < .05, there is about a 46% chance of at least one false positive if nothing differs and the tests are independent. The smallest p value, .016, would not survive a Bonferroni limit of .0042.
- Gick et al. treated each pause as an independent observation. Pauses from one speaker resemble each other, so their p values are likely too small.
- **Forward lips in English go with sounding native in both languages.** All four such speakers show it for both lips. None of the other four does. Fisher's exact test gives p = .029, two-sided. We chose the lips after seeing twelve measures, so this is a description and not a test.
- The 2006 poster lists speaker 23 as sounding native in French only. The 2014 paper lists the same speaker as native in both. We follow the paper. With the poster's grouping, p = .14. The two sources agree on every measure they share.
- A [reanalysis](https://doi.org/10.1121/1.4970165) of these speakers' whole tongue shapes found the difference in the back half of the tongue. It also warns that tongue tip height may be inaccurate, because it was located from the ridge behind the teeth, which is hard to see in ultrasound.

**The language of one pause.** With means m₁, m₂ and standard deviations s₁, s₂, the cut-off that mistakes both languages equally often identifies the language correctly with probability Φ(|m₁ − m₂|/(s₁ + s₂)). This assumes normal distributions and known means, so it is optimistic. Results range from 53% to 83% for the tongue tip and from 55% to 92% for the lower lip. A language difference can be real on average and still be hard to see in one pause.

## A simulated pause

Offsets are in mm from the measured resting posture. The mouth starts at rest at the last sound's position x₀. There are three accounts, and an optional lean:

- **Return to a resting posture.** x″ + 2ωx′ + ω²x = 0 from the moment the voice stops, then the same law toward the next sound. The share of the last sound left after t is (1 + ωt)e^(−ωt).
- **Hold the last sound.** No movement until the next sound.
- **Glide to the next sound.** A straight line, with no resting posture.
- **Lean.** With a lean of L percent, the mouth settles at L/100 of the way from the resting posture to the next sound. The default is 0.

[Schaeffler, Scobbie & Mennen (2008)](https://issp2008.loria.fr/Proceedings/PDF/issp2008-24.pdf) found a settled posture in 61% of 140 prompted pauses, and plain interpolation when pauses were short. [Krivokapić, Styler & Parrell (2020)](https://doi.org/10.1016/j.wocn.2019.100953) found a distinct lip posture in 668 of 2174 sentences, and more variable ones when they were short.

| Choice | Origin |
| --- | --- |
| ω = 24 per second | The rate at which DANCE lets idle parts return. Not measured |
| Next movement starts 200 ms before the voice | DANCE choice |
| Positions of the last and next sounds | Round numbers. DANCE choice |
| The setting is a neutral position that belongs to a language | One reading of the neutral position in [Saltzman & Munhall (1989)](https://doi.org/10.1207/s15326969eco0104_2). Krivokapić et al. (2020) discuss this and the alternative, a planned gesture, and leave the question open |

[Shamei, Liu & Gick (2023)](https://doi.org/10.31234/osf.io/r86kj), a preprint, is the reason for the lean. In sensor data from eight English speakers, the tongue was closer to the coming vowel than to the center of the vowel space 100 to 200 ms before the voice. In ultrasound of one more speaker, a neutral posture also differed slightly by coming vowel. The study gives no share we could use as a default.

The same speaker took 132 to 333 ms to reach the neutral posture (their Table 2, seven pauses). Our default leaves 10% of the last sound after 162 ms. That is within the range, but "10%" is our definition of settled, and one speaker is not a test.

**Why it matters.** Suppose speakers lean 20% and the next sounds in two languages differ by 5 mm. The resting postures would then seem to differ by 1 mm with no difference in setting. Wilson and Gick balanced the sounds around each pause for this reason.

**Result.** After 100 ms, 31% of the last sound remains at 24 per second and 9% at 40. After 333 ms, less than 1% remains at either. Gick et al. accepted postures that were still for about 100 ms. Wilson asked for 333 ms. This agrees with Wilson's suggestion that short pauses blurred the earlier study. It is not proof. Stillness starts some time after the voice stops, so the real remainder is smaller than these figures.

## Where could a setting come from?

| Idea | Evidence | In DANCE |
| --- | --- | --- |
| A target of its own | Rest positions vary about as little as the vowel /i/ ([Gick et al. 2004](https://doi.org/10.1159/000084159)ᵃ). Recordings from the brains of 4 people fit active holding. The posture itself was assumed, not measured ([Easthope et al. 2023](https://doi.org/10.3389/fnhum.2023.1139569)) | Assumed by the first account |
| Preparation for the next sound | Shamei et al. (2023) | The lean |
| A good place to start | [Ramanarayanan et al. (2014)](https://doi.org/10.1371/journal.pone.0104168), Table 1. Three of five speakers differed significantly between pauses and rest. Medians differed by about 1% | Not tested. It needs whole postures, and the French and English studies report single distances |
| An average of the sounds used | [Wilson et al. (2025)](https://doi.org/10.1177/00238309251353727), read in full, averaged each speaker's Japanese vowels by frequency. The predicted tongue tip was lower than the measured one for three of four speakers and higher for the fourth. The comparison was by eye | Tested below |

ᵃ Read as an abstract. The ideas do not exclude each other. [Huang et al. (2024)](https://doi.org/10.21437/Interspeech.2024-2175) also note that cause may run the other way, from the setting to the sounds.

## Do the sounds of a language explain its posture?

Shamei et al. (2023) credit Gick et al. (2004) with the idea that sound frequency shapes the setting. Wilson (2013) asked whether rounded sounds are really more common in running French than in running English. The rule for the first estimate was fixed before computing:

1. Take the posture of every vowel from the [vowel chart](vowels.md), and of every consonant at its tightest point from the [consonant chart](consonants.md). Average each consonant over the language's own vowels.
2. Treat a diphthong as the mean of its two ends, an r-colored vowel as the mean of the vowel and /ɹ/, and a nasal vowel as its oral partner. French /ɥ/ takes the posture of /y/.
3. Average by how often each sound occurs in running speech.
4. Compare the direction of English minus French with the measured direction.

Frequencies: English from [Gonzales Iturri et al. (2025)](https://doi.org/10.30564/fls.v7i12.10858), Table 14, General American text frequency. French from F. Wioland (1985), *Les structures syllabiques du français*, as reproduced in [S. Narainen's thesis (2022)](https://theses.fr/2022ORLE1071), Figure 58, p. 205. We have not seen the book. The figure adds up to exactly 56.55% consonants and 43.45% vowels. The thesis's own typed table on the next page gives slightly different values for /ɔ/ and /ɔ̃/, so we use the figure. Wioland gives one share for /ə ø œ/, with 3.26% spelled *e* and 1.05% spelled *eu*. We take the first as /ə/ and split the second evenly.

**French schwa.** It takes the mean of the /ø/ and /œ/ postures. English schwa keeps neutral lips. We chose this from the studies below before computing the result, although we already knew that rounding schwa like /ø/ gives −1.41 mm.

- [Barnes & Kavitskaya (2002)](https://doi.org/10.3765/bls.v28i1.3817) filmed one French speaker. In schwa, the upper and lower lips touched at the sides over about 12 mm, against about 7 mm in similar phrases with no schwa (read from their figure 14, five repetitions each). The two sets did not overlap. The authors use side contact as a measure of rounding and did not report forward movement.
- [Fougeron, Gendrot & Bürki (2007)](https://www.icphs2007.de/conference/Papers/1698/1698.pdf) compared resonances in radio speech from 180 speakers. Schwa was less rounded than /ø/ and more rounded than /œ/, judging by the third resonance, and closer to /ø/ overall.
- [Hutin, Lancien & Faust (2025)](https://doi.org/10.21437/Interspeech.2025-2070) recorded 20 Parisian speakers and kept stress constant. Schwa did not differ significantly from /ø œ/ in any resonance or in length. They note that this does not prove the vowels are the same.

The two sound studies infer rounding. None measured how far forward the lips come, and none that we read in full covers Québec French, the variety compared on the page.

*Changed 30 December 2026.* The first version used rounded values from course slides, with a few guesses. No direction changed. The lips moved from −0.57 to −0.63 mm. Rounding French schwa then moved them to −1.28 mm, and the tongue tip from 2.24 to 2.08 mm.

| Measure | English − French | One sound left out | All shares ±25% | Measured |
| --- | ---: | --- | --- | --- |
| Tongue tip height (mm) | 2.08 | 0.88 to 3.05 | 0.49 to 3.21 | English in both studies |
| Tongue body height (mm) | 2.51 | 1.63 to 3.23 | 1.64 to 3.36 | English in one of two |
| Tongue root pulled back (mm) | 0.40 | −0.05 to 1.16 | −0.34 to 1.07 | English in one of two |
| Lips forward (mm), see below | −1.28 | −1.61 to −1.07 | −1.66 to −0.91 | English in three of four comparisons |
| Jaw opening (°) | −0.90 | −1.04 to −0.47 | −1.14 to −0.68 | No difference |

**The lips are undecided.** The estimate puts them further forward in French. The sign is the same with vowels only (−1.57), with consonants only (−1.07), and with every sound counted once (−1.17). We expected this before computing it, because French has more rounded vowels. An earlier version of this page called the idea a failure. That was too strong. Changing the frequencies by up to 25% does not alter the sign. How the lips are modeled can shrink the difference, remove it, or enlarge it:

| Assumption | Lips, English − French (mm) |
| --- | ---: |
| Estimate used on the page | −1.28 |
| French rounding moves the lips 64% as far as English rounding | 0.00 |
| Consonants without a lip posture count as neutral, instead of taking on nearby rounding | −0.38 |
| English /r/ has neutral lips | −1.87 |
| French schwa has neutral lips, as in English | −0.63 |
| French schwa is rounded exactly like /ø/, or like /œ/ | −1.41, −1.15 |

The share of rounded sounds also depends on what is counted:

| Counted as rounded | English | French |
| --- | ---: | ---: |
| Rounded vowels and /w ɥ/, and French schwa | 7.6% | 16.6% |
| Also /ʃ ʒ tʃ dʒ/ | 9.7% | 18.8% |
| Also English /r/ and r-colored vowels | 15.6% | 18.8% |

So in our tables rounded sounds are more common in French on every count. If French schwa is left out, the widest count gives 15.6% in both languages, which is the case Wilson suggested. These checks were made after seeing the first estimate. Reaching the measured direction by choosing assumptions would not support the idea.

What is known about the lips: Wilson (2013) suggests that Québec French may round by narrowing the opening more than by pushing forward. [Noiray et al. (2011)](https://doi.org/10.1121/1.3518452) measured the upper lip moving from /i/ to /u/. All four Canadian French speakers moved it forward, by 3.7 to 6.7 mm. Three of four American English speakers moved it less than 2 mm, and the fourth up to 6.9 mm. All eight narrowed the opening between the lips.

[Linker (1982)](https://escholarship.org/uc/item/0wq546xq) photographed the lips of eight men in each of five languages while they held a vowel. The report gives distances from the upper teeth to the front of each lip, which also grow when a lip moves up or down. It gives enough other distances to work out the forward part. We did that for /i/ and /u/ in English and French.

| Forward movement from /i/ to /u/ | English | French | Exact permutation test |
| --- | ---: | ---: | ---: |
| Upper lip (mm) | 0.87 | 2.44 | p = .053 |
| Lower lip (mm) | 2.22 | 1.99 | p = .675 |

Run `node gl07/linker.cjs` for each speaker. Our reading of the scan reproduces her published means, and the rebuilt points agree with every printed distance to within 0.2 mm. The upper lip agrees with Noiray et al. The lower lip shows no difference. We chose this comparison after reading the report, so the p-values describe the data and do not test a prediction. Three limits matter. The vowels were held still. The English speakers were photographed earlier, with other equipment, and several had very small mouth openings, which Linker points out. And English /u/ was in *who'd*, French /u/ in an open syllable.

Linker found that English speakers differed mostly in how wide the mouth opens, while French speakers also used forward movement. That is one more sign that a single lip rounding value, as in DANCE, is too simple.

[Zerling (1992)](https://doi.org/10.1016/S0095-4470(19)30249-9) compared lips from the front, using 105 French speakers and two published American English groups. French rounded vowels fell into two clear steps, with /y ø u o/ more closed than /ɔ/. One American group shaped rounded vowels much like the French. The other, from Linker's report, kept the lips flat, and Zerling classes those vowels as not pushed forward. By our calculation its upper lip moved little, but its lower lip did move forward. The study gives no forward distances and does not cover schwa.

[Toda and others (2003)](https://www.internationalphoneticassociation.org/icphs-proceedings/ICPhS2003/papers/p15_1763.pdf) tracked markers on the faces of two French speakers and one American. All three pushed the lips forward for both /w/ and /ʃ ʒ/, but narrowed the opening only for /w/. Forward movement and narrowing can therefore vary separately, which DANCE should allow for.

[King & Ferragne (2019)](https://doi.org/10.21437/Interspeech.2019-2851) studied /r/ in 24 speakers of Anglo-English. The lips came further forward when the tongue was bunched than when its tip was curled up.

If French lips usually move further than English ones, the average of the sounds puts French lips even further forward. That is the opposite of most pause measurements. To remove the difference, French lips would have to move only 64% as far as English lips. Neither study shows that for either lip. In Linker's data the lower lip moved about 90% as far, and the upper lip further. So the present evidence leans against this explanation for the lips. It comes from 24 speakers and one pair of vowels, so we still call the result undecided.

**What would settle it.** Forward lip position for rounded sounds and for pauses, from the same bilingual speakers.

**The tongue results are weak support.** The sign for the tongue root can change when the frequencies move by 25%, or when one sound is left out. Each is a match between two possible signs. The measures are related, so they are not five separate tests. The predicted tongue tip difference is also less than half of the 5.5 mm that Wilson measured.

Both results test the idea together with DANCE's own postures. Those postures give no difference in lip rounding between, for example, French and English /u/, and place French /t d n l/ as in English. A better test would use measured positions from the same speakers whose pauses were measured. [Wilson et al. (2025)](https://doi.org/10.1177/00238309251353727) did this for Japanese, using vowels only, and also report a mismatch.

**Vowels alone give a lower tongue tip.** In our tables, leaving out the consonants lowers the average tip by 5.6 mm in English (2.88 to −2.74) and 5.3 mm in French (0.79 to −4.46). This might help explain the low predicted tip in Wilson et al. (2025). It is our suggestion, not theirs. We have not tested it on Japanese, their fourth speaker goes the other way, and we take each consonant at its tightest point, which raises the tip.

What else that study found, from the full text:

- Tongue shape differed significantly between English and Japanese in three of four speakers. Two (F1 and F3) had a higher tip and blade and a lower dorsum in English. The third (F2) differed only in small regions. The most fluent speaker (M1) showed no significant difference.
- None of the four was judged native in English. The authors note this limit, and the small number of English pauses, 5 to 10 per speaker in the side view.
- Lips and jaw were not analyzed, so the study says nothing about the open question above.

    node gl07/inventory.cjs           # the table above
    node gl07/inventory.cjs --write   # rebuild gl07/inventory.js

## Other studies

The page lists sixteen more. Some find no systematic difference between languages. Most have fewer than ten speakers. The reference list on the page marks the ones we read only as abstracts (†) or know through another source (‡). We read the others in full.

Two results on teaching point different ways. Settings are often recommended for teaching pronunciation. In [one case study](https://doi.org/10.3109/02699206.2012.734366)ᵃ of a lisp, work on the setting alone brought no improvement, though it may have helped the later training.

## Files and checks

A saved run uses the schema `dance.setting/2`. Runs from `dance.setting/1`, which simulated a switch between languages, are refused with an explanation. The older simulation was removed because no study describes how such a switch unfolds, so its curves could not be compared with anything.

`node gl07/check.cjs` compares the stored values with the published ones, counts the one-pause probability directly, checks the movement against its equation, compares the poster with the paper, recomputes the exact tests, rebuilds the average of the sounds, and checks the point where the lip estimate changes sign.
