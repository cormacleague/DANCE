# GL-10 · Speech errors in repeated phrases

When people repeat *top cop* quickly, they often raise the tongue tip for /t/ and the tongue body for /k/ at the same time. This experiment simulates that and measures it as the articulography studies did. It runs from the command line and has no page yet.

**Status.** The equations and the measurements are checked. The model is not validated, and it **failed its first test** on a new phrase. Errors now build up gradually, but too few occur at the start of a trial and too few of them are intrusions. The hold and size of an added gesture are taken from published data, so the model does not explain them.

    node gl10/batch.cjs 20                    # measured errors by phrase and rate, about a minute
    node gl10/batch.cjs --clocks 200          # clock slips alone, with parts of the model removed
    node gl10/batch.cjs --trial top_cop 120 1 # movement of one trial, as CSV
    node gl10/test.cjs                        # the test on top tock

## Clocks (LOCK/1)

One clock L turns once per word. Each alternating consonant has a clock x, which should turn once every two words. n is 2 when consonants alternate and 1 when they do not. Ω is the speed of L.

> dx/dt = Ω/n + a·sin(L − n·x) + B(t)·sin(L − x) + c·sin(x − x′) + noise
>
> B(t) = (b_s + b_v) · (rate/80)^g · (s + (1 − s)(1 − e^(−t/τ))) · e^(v·z(t))

- **a** holds the learned pattern, one gesture every second word.
- **B** draws each clock toward one gesture in every word. This is the frequency locking that [Goldstein et al. (2007)](https://doi.org/10.1016/j.cognition.2006.05.010) proposed. The part b_s is there only if the words share a consonant.
- **z** wanders at random with mean 0 and standard deviation 1, and forgets its past over about w seconds. It lets errors come and go within a trial.
- **c** keeps the two consonants apart. It is 0 by default.
- Each clock starts a trial slightly off the learned pattern.
- A gesture starts when its clock completes a turn. An extra turn is an added gesture.

| Setting | Default | Origin |
| --- | --- | --- |
| Rate | 120 phrases per minute, two words each | Goldstein et al. used about 80, 104, and 120 beats per minute. One beat per phrase is our reading |
| a, b_s, b_v | 4, 2.6, 0.65 per second | Search, see below. b_s is fixed at four times b_v, which builds in most of the effect of the shared consonant |
| g | 3 | Search. Goldstein et al. call for a pull that depends on rate, and give no equation |
| s, τ | 0.25, 4.4 s | Search |
| v, w | 0.65, 1.8 s | Search. DANCE addition |
| Spread of starting phases | 0.45 rad | Search. DANCE addition |
| Noise | 0.55 rad/√s | Search |

**The search.** A random search and local refinement, with the clocks alone, compared *top cop* with the error rates at three rates and with the build-up at the fast rate in Goldstein et al. It left out trials with 75% errors, as they did, and penalized settings that lose more than 15% of fast trials. With ten free settings and about a dozen published numbers, a good fit would mean little.

L is not affected by the consonants. The shared consonant is therefore never early, late, or missing.

## Movement

Clock events become a [score](engine.md) with the lips, tongue height, tongue frontness, and tongue tip. Tongue height stands in for the tongue dorsum. Targets and speeds are synthetic. Each target varies randomly with a standard deviation of 1 mm.

Vowel gestures are as fast as the alternating consonants, 60 per second. A slower vowel does not finish before the next consonant at the fast rate, and the control rule then reports errors where the clocks made none.

**Holds.** In this engine a hold lasts about 68 ms less than its gesture. We set the lengths from [Pouplier & Goldstein (2010)](https://doi.org/10.1080/01690960903395380): 68 ms plus 30% of a word for intended gestures, and 104 ms for added ones at every rate.

**Stopping early does not explain the added gesture.** That paper suggests that added gestures are the same as intended ones but stopped early. In this engine, a gesture stopped early enough to be clearly smaller is held for 15 ms or less. One held for the published 34 to 40 ms gets within 5% of full height. To have both, we also lower the target of added gestures by 4 mm. This is a statement about our second-order gestures and fixed settings, not about speakers. It does favor the idea of a weaker target, as in partial activation.

## Measuring errors (ERR/1)

Each articulator is measured at its highest peak in a window for each word. If it has no peak, it is read at the moment of the other one's peak. In the simulation the window runs from 5% of a word after the word's beat to the next beat, because a gesture peaks as it is released.

| Rule | An articulator is out of place when | Trial left out at |
| --- | --- | --- |
| Control, after Goldstein et al. (2007) | It is more than 2 SD from its mean in control phrases (*top top*, *cop cop*) at the same rate | 75% errors |
| Split, after [Mooshammer et al. (2018)](https://doi.org/10.1159/000494140) | It is on the wrong side of the midpoint between its high and low positions in that trial | 50% errors |

An *intrusion* is an added gesture, a *reduction* is an intended gesture that is too small, and a *substitution* is both. The split rule cannot see an error that happens in nearly every word, because the trial then has no low positions to compare with.

For intrusions, `timing` gives the lag between the two starts, the holds, and the heights. Starts and holds use 20% of peak speed. A second gesture slower than 20% (rising) or 15% (falling) of that articulator's fastest nearby movement is ignored, after Pouplier & Goldstein (2010). Taking "nearby" as the word and its neighbours is our choice.

The detector needs only positions and word times, so it can also be used on recordings. It has been tested only on made-up signals.

## Results on *top cop*

40 trials of 12 repetitions at each rate, control rule, without trials that reach 75% errors. Published values are from Goldstein et al. (2007), pooled over their phrases.

| Phrases per minute | Trials kept | Intrusions | Published | Reductions | Published | Substitutions | Published |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 80 | 39 of 40 | .07 | .13 | .05 | .03 | .04 | .02 |
| 104 | 34 of 40 | .13 | .28 | .06 | .03 | .02 | .05 |
| 120 | 30 of 40 | .21 | .37 | .10 | .04 | .06 | .05 |

**Build-up at 120.** Goldstein et al. count errors per articulator, two per word. In that unit the clocks give .01, .06, .10, .15, .20, .24, .29, .33, .36, .39, .41, .43 for repetitions 1 to 12, all trials included. The study reports .09 at repetition 1 and .32 at repetition 7, with no significant difference between repetitions 5–8 and 9–12. The model starts too low, passes close to the second value, and keeps rising where speakers level off.

| Published pattern | In the model |
| --- | --- |
| Intrusions outnumber reductions | With the control rule. With the split rule there are slightly more reductions. That rule misses many added gestures, because they are small |
| Intrusions rise with rate | Yes, but only because the pull is made to grow with rate. With a constant pull they fall, from .07 to .02 of words |
| Errors build up | Gradually, but see above |
| Without the shared consonant, few intrusions | Yes, mostly by construction. *taa kaa* has 2 to 4% with the control rule, near its false alarm rate, and almost none with the split rule |
| Both gestures start together | Yes. The median lag is under 5 ms |
| The added gesture is smaller and shorter | Set from the data |

**What the build-up costs.** The first version of this model kept the averages closer to the published ones, but every fast trial was perfect for about four repetitions and then wrong in nearly every word. During the search we could match the whole published curve only with settings where more than half of the fast trials reached 75% errors and had to be left out. We do not know how many trials Goldstein et al. left out. If it was few, this kind of clock model has a real problem.

## Test on *top tock*

**Pass marks, written before the first run.** The settings were chosen on *top cop* and are frozen. *top tock* shares its first consonant, and its final consonants alternate. An intrusion there is an added lip or tongue gesture at the end of the word. The test uses 40 new trials at each rate and leaves out trials by each rule's own limit. A mark is passed when the whole 95% interval, from resampling trials, is above zero.

1. Intrusions outnumber reductions at each rate, with both rules.
2. Intrusions are more common at 120 than at 80, with both rules.
3. At 120, errors are more common in repetitions 9 to 12 than in 1 to 4, with both rules.
4. *top tock* has more intrusions than *top cop*, averaged over the three rates, with the split rule. [Mooshammer et al. (2018)](https://doi.org/10.1159/000494140) report more intrusions at the end of the word than at the start for most word pairs.

The model passes only if it passes all four. We expect it to fail mark 4. Its clocks treat first and final consonants alike, and nothing in it makes the end of a word weaker. Only the direction is tested, because we could not check the paper's exact numbers.

**Result: failed.** The model passes 7 of the 11 comparisons.

| Mark | Control rule | Split rule |
| --- | --- | --- |
| 1. Intrusions minus reductions at 80 | Pass, .09 [.06, .11] | **Fail**, −.02 [−.04, −.01] |
| 1. At 104 | Pass, .16 [.12, .21] | **Fail**, .01 [−.02, .03] |
| 1. At 120 | Pass, .27 [.22, .33] | **Fail**, −.02 [−.05, .00] |
| 2. Intrusions at 120 minus 80 | Pass, .20 [.14, .26] | Pass, .05 [.03, .07] |
| 3. Late minus early errors at 120 | Pass, .36 [.21, .51] | Pass, .19 [.08, .29] |
| 4. *top tock* minus *top cop* | Not a mark | **Fail**, .01 [−.00, .02] |

- **Marks 2 and 3 are weak evidence.** The clocks are the same as for *top cop*, so these patterns carry over from the settings.
- **Mark 4 fails as expected.** The model needs a reason for final consonants to slip more. One candidate is a weaker learned link at the end of the word.
- **The test was run twice.** In the first run the measuring window closed too early, so gestures that were there counted as missing. That run passed mark 4 for this wrong reason and failed the same three split-rule comparisons. We found the fault by comparing measurements with the clocks, fixed the window while looking at *top cop* only, and ran the test again with the same trials, model, and marks.

## Comparing the two models

**Pass marks, written before either model ran the new phrase.** Both models use settings chosen on *top cop*, and both are now frozen. Marks 1 to 4 are unchanged. *top tock* is no longer unseen: the first model had already failed it when the rival was built, although the rival itself had not run it. The new phrase is *taa kaa taa*, repeated at the same number of words per minute.

[Pouplier (2008)](https://doi.org/10.1016/j.wocn.2007.01.002) recorded this phrase. Speakers made about 4% errors on /t/ and 1% on /k/, against 1% and 0.5% in *taa kaa*. The difference was a trend in five speakers (p = .08), so mark 5 rests on weak evidence. In the same study errors were more common at the fast rate over all phrases together.

5. *taa kaa taa* has more errors of any kind per word than *taa kaa*, averaged over the three rates, with both rules.
6. Errors in *taa kaa taa* are more common at 120 than at 80, with both rules.
7. In *top cop*, the median added gesture is held for 25 to 50 ms and is 2 to 6 mm lower than the same articulator in control phrases, at 80 and at 120. Pouplier & Goldstein (2010) report holds of 40 and 34 ms, and heights 3 to 5 mm lower. The rival was not fitted to these. The first model was, so mark 7 says nothing about it.

Intervals and trials are as before. We expect both models to fail mark 4, for the same reason as before. We expect the first model to fail mark 5, because its clocks almost never slip without a shared consonant. For the rival we have no firm expectation about mark 5.

## Checks

- `gl10/check-detect.cjs` uses movements with known errors on both sides of every threshold, and closed forms for starts and holds.
- `gl10/check.cjs` tests the clocks with no pull and with a strong pull against theory, the spread that noise causes, the wandering pull, and repeatability. It also compares measured errors with clock slips, using full-length added gestures and fixed control values. They agree on all 192 words, 41 of which contain a slip.
- `gl10/check.py` solves the clocks again with SciPy, without noise or a wandering pull.

## Limits

- **Next step.** Give the rival below the same detector and the same marks. *top tock* has now been seen, so a changed model needs another new phrase for a fair test.
- **No rival yet.** [Goldrick & Chu (2013)](https://doi.org/10.1080/01690965.2013.807347) explain small, short added gestures by partial activation, without frequency locking. That account should face the same detector.
- **Sources.** Pouplier & Goldstein (2010) was read directly. The other papers were read through automatic summaries of their full text. Check a number against the paper before reusing it.
- The model has no speakers, no words, no monitoring or repair, and no sound.
