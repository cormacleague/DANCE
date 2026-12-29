# First empirical test · Plan

Written on 29 December 2026, before any articulatory data was downloaded or opened. Record later changes with a date and a reason. **No result here is empirical yet.**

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
