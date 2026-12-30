# First empirical test

**Outcome.** On PB2007, one French speaker, the shared-jaw model shows no demonstrated advantage over a constant share of lip closure. [Results](#results-on-pb2007) follow the plan and its amendments, which were committed first. The commit times are the author's own record, not an outside registration. A later check found that the test [could rarely have reached its threshold](#what-the-test-could-detect), so it does not settle the question.

## Plan

Written on 29 December 2026, before any articulatory data was downloaded or opened. Record later changes with a date and a reason. This section and the amendments are left as written.

## Question

When a consonant raises the tongue tip near a lip closure, does a shared-jaw cost model predict jaw height on unseen tokens better than a constant share of lip closure?

This is conditional reconstruction. Measured lip and tongue positions are given, and the jaw is predicted. It does not test the engine's timing or its movement generation. A forward test comes later.

## Candidate data

Terms below were read from the linked pages on 29 December 2026.

| Corpus | Sensors needed | Speakers | Terms |
| --- | --- | --- | --- |
| [PB2007](https://zenodo.org/records/6390598) | Lower incisor, both lips, tongue tip, at 100 Hz, with phone labels | 1, French | Openly licensed. The description says CC BY-SA and the record metadata says CC BY 4.0. Follow the stricter terms. 37.8 MB archive. |
| [MOCHA-TIMIT](https://www.cstr.ed.ac.uk/research/projects/artic/mocha.html) | Lower and upper incisor, both lips, tongue tip, at 500 Hz | 2, English | Free for noncommercial use. Ask before redistributing anything. |
| [USC-TIMIT](https://sail.usc.edu/span/usc-timit/index.php) | Not checked | 4, per the roadmap | Not checked |

Start with PB2007 because its terms are clearest. One speaker supports a feasibility result only. Repeat on MOCHA-TIMIT before saying anything about English or *pie*. Commit scripts and summary numbers, never the recordings.

## Measures

Use vertical positions in mm. Subtract each channel's median over the training items, which stands in for neutral.

- Jaw j: lower incisor height.
- Lip closure L: lower lip height minus upper lip height.
- Tip elevation T: tongue tip height.

Take tokens of /p b m/ within 150 ms of /t d n l/, in either order, measured between phone midpoints. The window runs from the first consonant midpoint minus 50 ms to the second plus 50 ms. Exclude tokens with missing samples. Report how many were excluded.

## Models

All use the same L and T and are fitted on training data only.

| Model | Prediction | Free parameters |
| --- | --- | ---: |
| Constant share | j = cL | 1 |
| Shared jaw, idle task held | j = (L + 2T)/(3 + 2h), h > 0 | 1 |
| Shared jaw, idle task released | GL-01 share while only the lips are active, as above while both are | 1 |
| Two-input regression | j = bL + cT | 2 |

The held shared-jaw model is a special case of the regression. Beating the constant share is the minimum. Matching the regression with one parameter fewer would be informative. Losing clearly to it would mean the cost structure is wrong for this speaker.

## Two ways to be fooled

- **Built-in dependence.** The lower lip and tongue tip ride on the jaw, so j is partly contained in L and T. Every model benefits. Compare models with each other, never with zero. As a control, pair each token's jaw with T from another token of the same consonants. If the shared-jaw advantage survives, it does not come from coordination.
- **Rotation.** The jaw rotates, so incisor height is not jaw height at the lip or the tongue tip. The model assumes an equal contribution to both.

## Decision rule

1. Split by sentence into five folds. Keep all tokens from a sentence together.
2. Primary measure: jaw RMSE per held-out token in mm, averaged over tokens.
3. Report the paired difference from the constant share with a 95% interval from resampling sentences.
4. Set the smallest difference worth reporting at the larger of 0.5 mm and the jaw noise during labeled pauses in training data. The 0.5 mm value is a provisional judgment about sensor accuracy. Replace it with a cited figure for the instrument before opening the test folds.
5. If the interval includes zero or the difference is below that size, report no demonstrated advantage. If fewer than 30 tokens qualify, report the study as inconclusive.
6. Publish the outcome either way.

GL-03's synthetic trials separate the models by about 0.2 to 0.25 mm over a window that includes rest. A real effect of that size would fall below this threshold. The study may well be inconclusive, and that should be known before it starts.

## Amendments before the first run

Dated 29 December 2026. At this point the archive had been downloaded (MD5 `af891c214c730071348bb0851be7ead1`, matching Zenodo). File formats, channel percentiles, median heights by phone, and token counts had been inspected. No model had been fitted and no jaw prediction computed.

1. **Units and direction.** Values are in cm and are converted to mm. Height increases upward: median incisor height is lowest in /a/, and median tongue tip height is highest in /t d n l/.
2. **Lip channels are swapped in the corpus README.** It calls PAR11 the lower lip and PAR12 the upper lip. PAR11 lies about 2 cm *above* PAR12, and in /p b m/ PAR11 falls while PAR12 rises. We take PAR12 as the lower lip. Closure is L = PAR12 − PAR11.
3. **Tokens.** 85 qualify, from 44 items. No sample is missing and no window leaves its recording. Items with the same phone string count as one sentence for folds and resampling.
4. **Fitting.** Least squares with every token weighted equally. Cost h lies in (0, 1000].
5. **Released model.** A task is active from 50 ms before its labeled consonant to 50 ms after it. Lips only: j = L/(1 + 2h). Tip only: j = T/(1 + h). Both: the shared solution. Neither: j = 0.
6. **Size worth reporting.** The threshold stays at 0.5 mm, now with a source. [Savariaux et al. (2017)](https://doi.org/10.1044/2016_JSLHR-S-15-0223) report a local 95% range of about 1 mm for distances between sensors on Carstens and NDI systems, or roughly ±0.5 mm. Only the abstract, retrieved from PubMed, was read. The system used for PB2007 is not stated in its README. Results are also compared with 1 mm. Jaw noise is the median, over training items, of the standard deviation of incisor height in the first 100 ms.
7. **Shuffled control.** Replace T with the trace from a different item containing the same ordered consonant pair, stretched to the token's length. Use only tokens that have such a partner. Refit and repeat 50 times. Compare with the unshuffled result on the same tokens.
8. **Sensitivity, secondary.** Repeat with a free intercept in each model, and with 20 other fold assignments. These cannot change the primary conclusion.

Fold and resampling seed: 20261229. Resamples: 10,000.

## Results on PB2007

Run on 29 December 2026 with [validation/pb2007.py](../validation/pb2007.py). Full output is in [pb2007-results.json](../validation/pb2007-results.json). Data: PB2007 (Badin, Bailly, Ben Youssef, Elisei, Savariaux, Hueber), [Zenodo 6390598](https://zenodo.org/records/6390598). Its authors ask users to cite one of their studies, such as Ben Youssef et al. (2009), Interspeech, pp. 2255–2258.

    python validation/pb2007.py path/to/PB2007 results.json
    python validation/posthoc.py path/to/PB2007

**Correction.** The test used 87 tokens from 45 items, not 85 from 44. Five tokens lie exactly at the 150 ms limit, and rounding had dropped two of them from the earlier count. Removing all five does not change the conclusion.

### Planned result

| Model | Held-out jaw RMSE (mm) | Gain over constant share (mm) | 95% interval | Tokens improved |
| --- | ---: | ---: | --- | ---: |
| Constant share | 1.362 | | | |
| Shared jaw, held | 1.255 | 0.107 | 0.048 to 0.167 | 59 of 87 |
| Shared jaw, released | 1.314 | 0.048 | 0.015 to 0.082 | 55 of 87 |
| Two-input regression | 1.229 | 0.133 | 0.060 to 0.206 | 61 of 87 |

The gains are consistently above zero and far below the 0.5 mm set in advance. The planned verdict for all three is **no demonstrated advantage**. Jaw noise was 0.13 mm, so the 0.5 mm limit applied. The held model and the regression are not separated (difference −0.026 mm, interval −0.061 to 0.011).

**Shuffled control.** With tongue tip traces taken from other items, the held model still gains 0.051 mm on average (range 0.024 to 0.084). The matching real gain is 0.107 mm. About half of the small gain therefore does not depend on the token's own tongue movement.

**Sensitivity.** With a free intercept the held gain is 0.185 mm (0.090 to 0.268). Across 20 other fold assignments it ranges from 0.097 to 0.118 mm. None reaches 0.5 mm.

### Post hoc checks

These were chosen after seeing the result and should be treated as leads only.

| Prediction | Held-out RMSE (mm) |
| --- | ---: |
| Jaw stays at neutral | 1.373 |
| Constant share of lip closure | 1.362 |
| Shared jaw, held | 1.255 |
| Two-input regression | 1.229 |
| Constant share of tongue tip height alone | 1.215 |

- Lip closure alone says almost nothing about jaw height in these tokens. The regression gives it a slightly negative weight in every fold.
- Tongue tip height alone does better than the shared-jaw model with the same number of parameters (0.039 mm, interval 0.008 to 0.070). The lip term, which the model requires, appears to hurt.
- With the lip labels as printed in the corpus README, the held error is 1.325 mm. The conclusion is the same.

### What the test could detect

Also post hoc. [validation/detect.py](../validation/detect.py) invents jaws that follow the held model exactly at a known cost, adds leftover error resampled from the real tokens, and repeats the planned comparison 100 times per cost.

    python validation/detect.py path/to/PB2007

| True jaw cost h | Mean gain over constant share (mm) | 95% of runs (mm) | Runs reaching 0.5 mm |
| ---: | ---: | --- | ---: |
| 0.5 | 0.655 | 0.501 to 0.806 | 97% |
| 1 | 0.443 | 0.325 to 0.597 | 20% |
| 3, the GL-03 default | 0.146 | 0.076 to 0.257 | 0% |
| 9.61, fitted to this speaker | 0.024 | 0.001 to 0.071 | 0% |

A correct model would pass only if the jaw were cheap to move. At the costs of interest, missing the 0.5 mm threshold says little about whether the rule is right. The simulation assumes that leftover error is unrelated to the model's inputs. A new test should set its threshold from a simulation like this one before the data are opened.

### What this does and does not show

The test does not settle the model's particular claim, a jaw shared by lips and tongue tip with equal leverage and a single cost. The better result for tongue tip height alone counts against it, but was found post hoc. A modest link between tongue tip and jaw height is present. Some of it is expected because the tongue rides on the jaw.

It does not show that speakers lack shared-jaw coordination. All models leave errors above 1.2 mm, so most jaw variation comes from something absent from all of them. Vowels are the obvious candidate, since they move the jaw and none of the models includes them. Other limits are one speaker, sensor heights standing in for a rotating jaw, a session-wide median standing in for neutral, and mostly short isolated items. The engine's timing and trajectories were not tested.

### Next

Add a vowel task that uses the jaw before testing again, and make tongue tip height alone a required baseline. PB2007 has now been used, so it cannot serve as an untouched test set for a revised model. Use MOCHA-TIMIT for that.
