# GL-07 · Articulatory setting

An articulatory setting is the posture that a language's speakers tend to hold between stretches of speech. [Open the experiment](https://cormacleague.github.io/DANCE/gl07/). It has three parts: published measurements, a simulated pause, and a test of one explanation.

**Status.** The measurements are published. The pause is a simulation with assumed timing. The explanation we tested predicts the lips in the wrong direction.

## Measurements

| Data | Source | How we read it |
| --- | --- | --- |
| Tongue tip height and lower lip protrusion of eight bilinguals, with listener judgments | [Wilson & Gick (2014)](https://doi.org/10.1044/2013_JSLHR-S-12-0345), author manuscript, Tables 1–3 | In full |
| Seven English and eight French speakers | [Wilson (2013)](https://www.u-aizu.ac.jp/~wilson/publications/Wilson2013SUWPP_final.pdf), Table 5 | In full |
| Five English and five French speakers, X-ray film | [Gick, Wilson, Koch & Cook (2004)](https://doi.org/10.1159/000084159) | Abstract, and Wilson's (2013) summary |

**What to be careful about.**

- The two group studies disagree on the lower lip. Gick et al. found it further forward in French. Wilson found it further forward in English.
- Wilson ran 12 tests without correcting for their number. With 12 tests at p < .05, there is about a 46% chance of at least one false positive if nothing differs and the tests are independent. His smallest p value, .016, would not survive a Bonferroni limit of .0042.
- Gick et al. treated each pause as an independent observation. Pauses from one speaker resemble each other, so their p values are likely too small.
- The page shows two of the 12 measures that Wilson and Gick recorded. It cannot show whether a person has two complete settings.
- All four speakers who sound native in both languages have at least one significant difference. So do two of the other four. Fisher's exact test gives p = .43 for that split.

**The language of one pause.** With means m₁, m₂ and standard deviations s₁, s₂, the cut-off that mistakes both languages equally often identifies the language correctly with probability Φ(|m₁ − m₂|/(s₁ + s₂)). This assumes normal distributions and known means, so it is optimistic. Results range from 53% to 83% for the tongue tip and from 55% to 92% for the lower lip. A language difference can be real on average and still be hard to see in one pause.

## A simulated pause

Offsets are in mm from the measured resting posture. The mouth starts at rest at the last sound's position x₀. There are three accounts:

- **Return to a resting posture.** x″ + 2ωx′ + ω²x = 0 from the moment the voice stops, then the same law toward the next sound. The share of the last sound left after t is (1 + ωt)e^(−ωt).
- **Hold the last sound.** No movement until the next sound.
- **Glide to the next sound.** A straight line, with no resting posture.

[Schaeffler, Scobbie & Mennen (2008)](https://issp2008.loria.fr/Proceedings/PDF/issp2008-24.pdf) found a settled posture in 61% of 140 prompted pauses, and plain interpolation when pauses were short. [Krivokapić, Styler & Parrell (2020)](https://doi.org/10.1016/j.wocn.2019.100953) found a distinct lip posture in 668 of 2174 sentences, and more variable ones when they were short.

| Choice | Origin |
| --- | --- |
| ω = 24 per second | The rate at which DANCE lets idle parts return. Not measured |
| Next movement starts 200 ms before the voice | DANCE choice |
| Positions of the last and next sounds | Round numbers. DANCE choice |
| The setting is a neutral position that belongs to a language | One reading of the neutral position in [Saltzman & Munhall (1989)](https://doi.org/10.1207/s15326969eco0104_2). Krivokapić et al. (2020) discuss this and the alternative, a planned gesture, and leave the question open |

**Result.** After 100 ms, 31% of the last sound remains at 24 per second and 9% at 40. After 333 ms, less than 1% remains at either. Gick et al. accepted postures that were still for about 100 ms. Wilson asked for 333 ms. This agrees with his suggestion that short pauses blurred the earlier study. It is not proof. Stillness starts some time after the voice stops, so the real remainder is smaller than these figures.

## Do the sounds of a language explain its posture?

Wilson (2013) asked whether token frequency would predict the setting. The rule was fixed before computing:

1. Take the posture of every vowel from the [vowel chart](vowels.md), and of every consonant at its tightest point from the [consonant chart](consonants.md). Average each consonant over the language's own vowels.
2. Treat a diphthong as the mean of its two ends, an r-colored vowel as the mean of the vowel and /ɹ/, and a nasal vowel as its oral partner. French /ɥ/ takes the posture of /y/.
3. Average by how often each sound occurs in running speech.
4. Compare the direction of English minus French with the measured direction.

Frequencies: English from [Gonzales Iturri et al. (2025)](https://doi.org/10.30564/fls.v7i12.10858), Table 14, General American text frequency. French from Wioland (1985) as listed in [slides by C. Meunier](https://www.formadys.org/IMG/pdf/Meunier_Production_0708.pdf). The original was not seen. Some symbols were lost when we extracted the slides, so a few assignments were inferred: which of /ɔ/ and /ɛ̃/ has 1.5% and which 1%, and the shares of /ʃ ɡ ɲ ɥ/, which split 1.5% evenly.

| Measure | English − French | One sound left out | All shares ±25% | Measured |
| --- | ---: | --- | --- | --- |
| Tongue tip height (mm) | 2.05 | 0.84 to 3.07 | 0.70 to 3.31 | English in both studies |
| Tongue body height (mm) | 2.32 | 1.50 to 3.06 | 1.46 to 3.29 | English in one of two |
| Tongue root pulled back (mm) | 0.73 | 0.27 to 1.46 | 0.00 to 1.52 | English in one of two |
| Lips forward (mm) | −0.57 | −0.86 to −0.34 | −0.90 to −0.19 | English in three of four comparisons |
| Jaw opening (°) | −0.82 | −0.97 to −0.42 | −1.07 to −0.58 | No difference |

**The lips fail.** The sign is the same with vowels only (−0.82) and with consonants only (−0.39). Before computing it we expected this, because French has more rounded vowels.

**The tongue results are weak support.** Each is a match between two possible signs. The measures are related, so they are not five separate tests. The predicted tongue tip difference is also less than half of the 5.5 mm that Wilson measured.

This tests the idea together with DANCE's own postures. Those postures give no difference in lip rounding between, for example, French and English /u/, and place French /t d n l/ as in English. A better test would use measured positions from the same speakers whose pauses were measured. [Wilson et al. (2025)](https://doi.org/10.1177/00238309251353727) did something close to that for Japanese, and also report a mismatch.

    node gl07/inventory.cjs           # the table above
    node gl07/inventory.cjs --write   # rebuild gl07/inventory.js

## Other studies

The page lists nine more. Some find no systematic difference between languages. Most have fewer than ten speakers. We read Benítez et al. (2014), Schaeffler et al. (2008) and Krivokapić et al. (2020) in full and the others as abstracts.

## Files and checks

A saved run uses the schema `dance.setting/2`. Runs from `dance.setting/1`, which simulated a switch between languages, are refused with an explanation. The older simulation was removed because no study describes how such a switch unfolds, so its curves could not be compared with anything.

`node gl07/check.cjs` compares the stored values with the published ones, counts the one-pause probability directly, checks the movement against its equation, and rebuilds the average of the sounds.
