# GL-10 · Speech errors in repeated phrases

When people repeat *top cop* quickly, they often raise the tongue tip for /t/ and the tongue body for /k/ at the same time. This experiment simulates that and measures it as the articulography studies did. It runs from the command line and has no page yet.

**Status.** The equations and the measurements are checked. The model is not validated. Its settings were chosen by hand and by a coarse search against published averages for this kind of phrase, so agreement with those averages is not evidence. One important pattern, how errors build up, is wrong.

    node gl10/batch.cjs 20                    # measured errors by phrase and rate, about half a minute
    node gl10/batch.cjs --clocks 200          # clock slips alone, with parts of the model removed
    node gl10/batch.cjs --trial top_cop 120 1 # movement of one trial, as CSV

## Clocks (LOCK/1)

One clock L turns once per word. Each first consonant has a clock x, which should turn once every two words. n is 2 when the consonants alternate and 1 when they do not. Ω is the speed of L.

> dx/dt = Ω/n + a·sin(L − n·x) + B(t)·sin(L − x) + c·sin(x − x′) + noise
>
> B(t) = (b_p + b_v) · (rate/80)^g · (1 − e^(−t/τ))

- **a** holds the learned pattern, one gesture every second word.
- **B** draws each clock toward one gesture in every word. This is the frequency locking that [Goldstein et al. (2007)](https://doi.org/10.1016/j.cognition.2006.05.010) proposed. The part b_p is there only if the words share a final /p/.
- **c** keeps the two consonants apart. It is 0 by default.
- A gesture starts when its clock completes a turn. An extra turn is an added gesture.

| Setting | Default | Origin |
| --- | --- | --- |
| Rate | 120 phrases per minute, two words each | Goldstein et al. used about 80, 104, and 120 beats per minute. One beat per phrase is our reading |
| a, b_p, b_v | 12, 11, 3 per second | DANCE choice. b_p > b_v builds in part of the effect of the shared /p/ |
| g | 1 | Assumption. Goldstein et al. call for a pull that depends on rate, and give no equation |
| τ | 2 s | Assumption, for the same reason |
| Noise | 0.7 rad/√s | DANCE choice |

L is not affected by the consonants. The /p/ is therefore never early, late, or missing.

## Movement

Clock events become a [score](engine.md) with the lips, tongue height, tongue frontness, and tongue tip. Tongue height stands in for the tongue dorsum. All targets, speeds, and durations are synthetic. An added gesture is stopped after half the usual time, following a suggestion in [Pouplier & Goldstein (2010)](https://doi.org/10.1080/01690960903395380). **Its smaller size and shorter hold are therefore built in, not explained.** Each target varies randomly with a standard deviation of 1 mm.

## Measuring errors (ERR/1)

Each word is measured at the highest point of the intended articulator. The other articulator is measured at the same moment.

| Rule | An articulator is out of place when | Trial left out at |
| --- | --- | --- |
| Control, after Goldstein et al. (2007) | It is more than 2 SD from its mean in control phrases (*top top*, *cop cop*) at the same rate | 75% errors |
| Split, after [Mooshammer et al. (2018)](https://doi.org/10.1159/000494140) | It is on the wrong side of the midpoint between its high and low positions in that trial | 50% errors |

An *intrusion* is an added gesture, a *reduction* is an intended gesture that is too small, and a *substitution* is both. The split rule cannot see an error that happens in nearly every word, because the trial then has no low positions to compare with.

For intrusions, `timing` gives the lag between the two starts, the holds, and the heights. Starts and holds use 20% of peak speed. A second gesture slower than 20% (rising) or 15% (falling) of that articulator's fastest nearby movement is ignored, after Pouplier & Goldstein (2010). Taking "nearby" as the word and its neighbours is our choice.

The detector needs only positions and word times, so it can also be used on recordings. It has been tested only on made-up signals.

## Results

*top cop*, 20 trials of 12 repetitions at each rate, control rule. Published values are Goldstein et al. (2007).

| Phrases per minute | Intrusions | Published | Reductions | Published | Substitutions |
| --- | --- | --- | --- | --- | --- |
| 80 | .16 | .13 | .10 | .03–.04 | .04 |
| 104 | .26 | .28 | .06 | .03–.04 | .10 |
| 120 | .32 | .37 | .04 | .03–.04 | .15 |

Two misses stand out: too many reductions at 80, and too many substitutions at 120, where the study found .02 to .05. The published averages guided the settings. The table shows that one group of settings can come near them, and no more.

| Published pattern | In the model |
| --- | --- |
| Intrusions outnumber reductions | Yes with the control rule. **Not at 80 and 104 with the split rule** (.07 against .11, and .13 against .14) |
| Intrusions rise with rate | Yes, but only because the pull is made to grow with rate. With a constant pull they fall, from .12 to .01 of words |
| Errors build up over the first repetitions | **Wrong shape.** At 120, almost no slips in repetitions 1 to 4, then more than 90% of words from repetition 10. In Goldstein et al. errors rose from .09 to .32 between repetitions 1 and 7 |
| Without the shared /p/, few intrusions | The clocks never slip in *taa kaa*. The control rule still reports 6 to 9% intrusions, because the movement of a neighbouring word is not the same as in the control phrases. The split rule reports none. Speakers made about 1% errors on /t/ in *taa kaa* ([Pouplier 2008](https://doi.org/10.1016/j.wocn.2007.01.002)) |
| Both gestures start together | Yes. The median lag is 5 to 7 ms |
| The added gesture is smaller and shorter | Smaller and shorter by construction. **Held too briefly**, 7 to 11 ms against 36 ms in Pouplier & Goldstein (2010). At 120, intended gestures are held 33 ms, against 76 ms at their fast rate |

*Main lesson.* At these settings the clocks switch once and stay switched. Speakers seem to slip and recover. A better model must let errors come and go from the first repetition, or let speakers differ.

## Test on *top tock*

**Pass marks, written before the first run.** The settings were chosen on *top cop* and are frozen. *top tock* shares its first consonant, and its final consonants alternate. An intrusion there is an added lip or tongue gesture at the end of the word. The test uses 40 new trials at each rate and leaves out trials by each rule's own limit. A mark is passed when the whole 95% interval, from resampling trials, is above zero.

1. Intrusions outnumber reductions at each rate, with both rules.
2. Intrusions are more common at 120 than at 80, with both rules.
3. At 120, errors are more common in repetitions 9 to 12 than in 1 to 4, with both rules.
4. *top tock* has more intrusions than *top cop*, averaged over the three rates, with the split rule. [Mooshammer et al. (2018)](https://doi.org/10.1159/000494140) report more intrusions at the end of the word than at the start for most word pairs.

The model passes only if it passes all four. We expect it to fail mark 4. Its clocks treat first and final consonants alike, and nothing in it makes the end of a word weaker. Only the direction is tested, because we could not check the paper's exact numbers.

## Checks

- `gl10/check-detect.cjs` uses movements with known errors on both sides of every threshold, and closed forms for starts and holds.
- `gl10/check.cjs` tests the clocks with no pull and with a strong pull against theory, the spread that noise causes, and repeatability. It also compares measured errors with clock slips, using full-length added gestures and fixed control values. They agree on 140 of 144 words, and 21 of the 144 contain a slip.
- `gl10/check.py` solves the clocks again with SciPy, without noise.

## Limits

- **Next step.** Write pass marks for the six patterns, change the model, set it on *top cop* only, and then predict *taa kaa* and *top tock*. Because *taa kaa* has now been looked at, it is a weaker test than a new phrase. *top tock* is not in the model yet.
- **No rival yet.** [Goldrick & Chu (2013)](https://doi.org/10.1080/01690965.2013.807347) explain small, short added gestures by partial activation, without frequency locking. That account should face the same detector.
- **Sources.** Pouplier & Goldstein (2010) was read directly. The other papers were read through automatic summaries of their full text. Check a number against the paper before reusing it.
- The model has no speakers, no words, no monitoring or repair, and no sound.
