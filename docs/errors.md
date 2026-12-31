# GL-10 · Speech errors in repeated phrases

When people repeat *top cop* quickly, they often raise the tongue tip for /t/ and the tongue body for /k/ at the same time. This experiment simulates that and measures it as the articulography studies did. It runs from the command line and has no page yet.

**Status.** The equations and the measurements are checked. No model here is validated. Two explanations are compared: clocks that slip (LOCK/1), and two consonants partly active at once (GRAD/1, redesigned as GRAD/2). **All of them failed tests set in advance, over three rounds.** They can be made to resemble *top cop*. Each has then failed on a phrase it was not set on.

The page follows the order of the work. Tables before "Second round" use the first settings.

    node gl10/batch.cjs 20                    # measured errors by phrase and rate, about a minute
    node gl10/batch.cjs --clocks 200          # clock slips alone, with parts of the model removed
    node gl10/batch.cjs --trial top_cop 120 1 # movement of one trial, as CSV
    node gl10/batch.cjs --rival 20            # measured errors for the rival model
    node gl10/test.cjs lock                   # the tests, for lock or grad
    node gl10/test-compete.cjs new            # the test of the redesign, new or seen
    node gl10/test.cjs lock-first             # the first round again, for lock-first or grad-first

## Clocks (LOCK/1)

One clock L turns once per word. Each alternating consonant has a clock x, which should turn once every two words. n is 2 when consonants alternate and 1 when they do not. Ω is the speed of L.

> dx/dt = Ω/n + a·sin(L − n·x) + B(t)·sin(L − x) + c·sin(x − x′) + noise
>
> B(t) = (b_s + b_v) · (rate/80)^g · (s + (1 − s)(1 − e^(−t/τ))) · e^(v·z(t))

- **a** holds the learned pattern, one gesture every second word.
- **B** draws each clock toward one gesture in every word. This is the frequency locking that [Goldstein et al. (2007)](https://doi.org/10.1016/j.cognition.2006.05.010) proposed. The part b_s is there only if the words share a consonant.
- **z** wanders at random with mean 0 and standard deviation 1, and forgets its past over about w seconds. It lets errors come and go within a trial.
- **c** keeps the two consonants apart. It is 0 at first.
- Each clock starts a trial slightly off the learned pattern.
- A gesture starts when its clock completes a turn. An extra turn is an added gesture.

| Setting | First value | Origin |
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

## Partial activation (GRAD/1)

[Goldrick & Chu (2013)](https://doi.org/10.1080/01690965.2013.807347) propose that both consonants are partly active in the plan, and that a weaker plan gives a smaller, shorter gesture. They do not model rate, build-up, or the shared consonant. The memory below is our addition. We could not open the paper again to compare equations, so GRAD/1 is a model of that idea and not a copy of theirs.

Each consonant k leaves a trace R of its recent activations. In a word that needs consonant w, the other consonant o becomes active by A_o:

> A_o = σ((b_s + b_v)·R_o − θ + noise)
>
> A_w = σ(h − q·A_o + noise)
>
> R_k → (R_k + A_k)·e^(−T/m)

σ(x) = 1/(1 + e^(−x)), and T is the length of a word. There are no clocks. **Nothing in the equations mentions rate or build-up.** Faster speech leaves less time to forget, so traces are stronger. They also add up over the first words.

Activation scales both the rise of a gesture from the vowel posture and its length. Both consonants start on the beat, so equal starts are built in. A gesture below 10% activation is left out.

| Setting | First value | Meaning |
| --- | --- | --- |
| m | 0.32 s | How long a trace lasts |
| b_s, b_v | 8.8, 2.2 | Effect of a trace with and without a shared consonant. The ratio is fixed at four, as in LOCK/1 |
| θ, h, q | 8.1, 7.2, 3.2 | Threshold, strength of the intended consonant, and competition |
| Noise | 3 | Standard deviation, new for every word and consonant |
| First trace | 0.1 | Trace of both consonants before the trial |

These seven settings come from the same search and the same published *top cop* numbers as LOCK/1, which has ten.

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
| Both gestures start together | Nearly. The added gesture starts a median of 1 to 15 ms later. An earlier version of this page said under 5 ms, because the detector skipped gestures that began before its window |
| The added gesture is smaller and shorter | Set from the data |

**What the build-up costs.** The first version of this model kept the averages closer to the published ones, but every fast trial was perfect for about four repetitions and then wrong in nearly every word. During the search we could match the whole published curve only with settings where more than half of the fast trials reached 75% errors and had to be left out. We do not know how many trials Goldstein et al. left out. If it was few, this kind of clock model has a real problem.

## First test of LOCK/1, on *top tock*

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

**Result on *top cop*, used for the settings.** 40 trials, control rule, trials below 75% errors.

| Phrases per minute | Published intrusions | LOCK/1 | GRAD/1 |
| --- | --- | --- | --- |
| 80 | .13 | .07 | .22 |
| 104 | .28 | .13 | .32 |
| 120 | .37 | .21 | .43 |
| Fast trials left out | Not reported | 10 of 40 | 1 of 40 |

GRAD/1's build-up at 120, in errors per articulator, is .11, .23, .28, .30, .32, .32, .33, and then level. The study gives .09 at repetition 1, .32 at repetition 7, and no significant change after repetitions 5–8.

**Results of the tests. Both models fail.** *C* is the control rule and *S* the split rule.

| Mark | LOCK/1 | GRAD/1 |
| --- | --- | --- |
| 1. *top tock*: intrusions above reductions, three rates | C pass, S **fail** at all three | Pass, all six |
| 2. *top tock*: intrusions rise with rate | Pass, both | Pass, both |
| 3. *top tock*: errors build up | Pass, both | C pass, S **fail**, .06 [−.02, .13] |
| 4. *top tock* above *top cop* | **Fail**, .01 [−.00, .02] | Pass, .02 [.01, .04] |
| 5. *taa kaa taa* above *taa kaa* | Pass, both, C .04 [.01, .07], S .02 [.01, .04] | **Fail**, both, C −.01 [−.02, .00], S .00 [−.00, .01] |
| 6. *taa kaa taa*: errors rise with rate | **Fail**, both | **Fail**, both |
| 7. Hold and height of the added gesture | Fitted, so not a test | Pass at 120, 35 ms and 4.3 mm lower. **Fail** at 80, 24 ms and 8.4 mm lower |

Three of these need care:

- **GRAD/1's pass on mark 4 is not an explanation.** It gives exactly the same activations for *top tock* and *top cop*. The difference comes from how our synthetic lips and tongue tip move, and from thresholds that differ between them. We expected a fail, and the mark should have been written to exclude this.
- **LOCK/1's pass on mark 5 comes from its starts.** All slips are in 3 or 4 of 40 trials, where random starting phases put the three clocks in the wrong order. Without that spread there are none.
- **Neither model does anything useful without a shared consonant.** Its effect was set to one quarter, and at that strength almost nothing happens. The settings came from *top cop* alone, which says nothing about that share.

**What this suggests.** For *top cop*, partial activation gives the rate effect, the build-up, and at the fast rate the short hold and lower height from one idea. LOCK/1 needs a separate assumption for each. This favors the rival but does not settle it: seven settings were chosen on about a dozen numbers, most errors in the model are small, and it fails on the new phrase.

## Second round, with new settings

**New settings.** Both models were searched again, now on *top cop* and *taa kaa* together. The share of the pull or trace that needs a shared consonant is no longer fixed. *taa kaa* should have .14 times the errors of *top cop*, the ratio of the means in Pouplier (2008). Settings that lose more than 5% of fast trials are penalized, because Mooshammer et al. (2018) lost only 2 of 280. The clocks may now also repel each other.

**Pass marks, written before either model ran the new phrases.** The new phrases are *top op* and *cop op*, where every second word has no first consonant. Mooshammer et al. (2018) recorded these, with similar gaps at the end of words, in five speakers. Counted per chance, both added gestures (β = −0.80, SE 0.20) and missing ones (β = −1.91, SE 0.50) were rarer than when two consonants alternate, both p < .001. An added gesture has a chance in *op* only, and a missing one in *top* or *cop* only.

8. Added gestures, with or without a missing one, are rarer per chance in *top op* and *cop op* together than in *top cop*, averaged over the three rates.
9. Missing gestures without an added one are rarer per chance in the same comparison.

Each mark must hold with the control rule, with the split rule, **and in the model's own plan before any movement**. The last condition is there because the rival passed mark 4 only through the movement of our synthetic lips. Both comparisons use the same two articulators.

We expect both models to fail mark 8. In LOCK/1 a consonant that alternates with nothing has a clock of its own and loses the push from the other clock. In GRAD/1 the trace of /t/ is about as strong in *op* as in *cop*. We expect GRAD/1 to pass mark 9, because nothing competes with the consonant. Marks 1 to 7 are run again and reported, but every phrase in them has been seen.

| Setting | First | Now |
| --- | --- | --- |
| LOCK/1: a, b_s, b_v, c | 4, 2.6, 0.65, 0 | 7.8, 8.4, 3.9, 3 |
| LOCK/1: g, s, τ | 3, 0.25, 4.4 s | 2, 0.12, 7 s |
| LOCK/1: v, w, starting spread, noise | 0.65, 1.8 s, 0.45, 0.55 | 0.5, 0.86 s, 0.14, 1.2 |
| GRAD/1: m, b_s, b_v | 0.32 s, 8.8, 2.2 | 0.36 s, 2.9, 1.6 |
| GRAD/1: θ, h, q | 8.1, 7.2, 3.2 | 4.5, 8.2, 8.8 |
| GRAD/1: noise, first trace | 3, 0.1 | 1.5, 0.3 |

**Result: both models fail both marks.** Values are *top cop* minus *top op* and *cop op*, so speakers would give positive numbers.

| | LOCK/1 | GRAD/1 |
| --- | --- | --- |
| 8. Added gestures, control rule | **Fail**, −.15 [−.19, −.11] | **Fail**, −.05 [−.08, −.03] |
| 8. Split rule | **Fail**, −.15 [−.18, −.13] | **Fail**, .01 [−.00, .02] |
| 8. In the plan | **Fail**, −.15 [−.19, −.11] | **Fail**, −.01 [−.03, .01] |
| 9. Missing gestures, control rule | **Fail**, −.15 [−.17, −.13] | **Fail**, −.01 [−.02, −.01] |
| 9. Split rule | **Fail**, −.10 [−.12, −.09] | Pass, .002 [.001, .004] |
| 9. In the plan | **Fail**, −.14 [−.16, −.12] | **Fail**, none in either phrase |

- **LOCK/1 goes the wrong way.** It makes more errors in *top op*, because the push between the two clocks, which the new settings use, is gone.
- **GRAD/1 is nearly indifferent.** We expected it to pass mark 9. We were wrong: at these settings, its plan has no missing gesture without an added one, so there was nothing to reduce.
- **What both lack.** In each model a consonant slips almost on its own. The data suggest that errors need two consonants competing for the same place. Mooshammer et al. give a similar reading: *top op* has one 1:2 relation and *top cop* has two.

**Did the new settings help?** Partly.

- LOCK/1 now makes more of the added gestures in *top cop* that it should (.13, .24, .29 against published .13, .28, .37), and loses 3 of 40 fast trials instead of 12. Yet it still fails mark 1 with the split rule and mark 6, and *taa kaa* still has almost no slips in the clocks.
- GRAD/1 got worse. Most of its added gestures are now tiny, held for 4 to 5 ms and 10 to 11 mm too low, so it fails mark 7 at both rates. It also fails mark 3 with both rules, where it had passed with one. The search counted errors in the plan and did not look at their size. That was a mistake in our method.

| Seen phrases, comparisons passed | LOCK/1 first | LOCK/1 now | GRAD/1 first | GRAD/1 now |
| --- | --- | --- | --- | --- |
| Marks 1 to 6, of 15 | 9 | 10 | 10 | 9 |

**A further problem for both.** Mooshammer et al. also recorded pairs such as *pop tot*, where both consonants change and only the vowel is shared. Tiede et al. ([2019](https://doi.org/10.3389/fpsyg.2019.02459)) left similar pairs out of their analysis because they had too many errors. A shared consonant is what drives errors in both of our models, so they would predict few.

## Third round, a redesign (GRAD/2)

GRAD/2 changes two things in GRAD/1. The rest is the same.

- **Errors need competition for a place.** Each word has a place for a first and a last consonant. A place where only one consonant ever occurs has no competition and never slips. Where a word leaves the place empty, as in *op*, the trace of the other consonant counts for less:

  > A_o = σ(D·(b_s + b_v)·R_o − θ + noise), with D = 1, or D = d < 1 when the word has no consonant there

- **Traces belong to consonants, not to places.** The /p/ at the end of *pop* also strengthens a /p/ at the start of the next word. Traces fade in real time between places.

| Setting | m | b_s, b_v | θ, h, q | d | Noise | First trace |
| --- | --- | --- | --- | --- | --- | --- |
| Value | 0.6 s | 3.9, 0.7 | 7.8, 11.3, 7.6 | 0.48 | 3.5 | 0.68 |

These nine settings come from one search on phrases already seen: *top cop* and *taa kaa* as before, *top op* (.45 times the added gestures of *top cop*, from the published β), and now the size of added gestures. The hold needs a median activation of .59 at the slow rate and .71 at the fast one. **So GRAD/2 is not tested by any of those phrases.**

**Pass marks, written before the model ran the new phrase.** The new phrase is *pop tot*, where both places alternate and no consonant is shared. It is compared with *top pop*, where only the first consonant alternates, and *pop pot*, where only the last one does. Mooshammer et al. (2018) measured only missing gestures in such pairs, in seven speakers. Missing last consonants rose from 5.8% to 14.5% (p < .05) when both places alternated, and missing first consonants from 0.5% to 0.8%. The measure counts every intended gesture that is too small, with or without an added one.

10. Missing last consonants are more common in *pop tot* than in *pop pot*.
11. Missing consonants in both places together are more common in *pop tot* than in *top pop* and *pop pot*.
12. In *pop tot*, more last consonants than first consonants are missing.

Each mark must hold with the split rule and in the plan, over 85, 100, and 115 phrases per minute, the range of that study. The test uses 60 trials at each rate. Gestures last at most 40% of a word in these phrases, or the lips would not open between the two /p/s of *pop*.

**We expect all three to fail.** The published numbers were known when this was written. In GRAD/2 a shared consonant is what makes traces strong, and *pop tot* has none. Nothing makes the end of a word weaker. We did not add a rule for either, because a rule made to fit this one result would not be tested by it.

**Result: all three marks fail, as expected, and two of them in the wrong direction by a wide margin.** Values are shares of intended consonants.

| Mark | Split rule | In the plan | Speakers |
| --- | --- | --- | --- |
| 10. Last consonants, *pop tot* minus *pop pot* | **Fail**, −.22 [−.23, −.21] | **Fail**, −.15 [−.16, −.14] | About +.09 |
| 11. Both places, *pop tot* minus the other two | **Fail**, −.21 [−.22, −.20] | **Fail**, −.15 [−.16, −.14] | More when both alternate, β = 0.80 |
| 12. *pop tot*, last minus first | **Fail**, −.00 [−.01, −.00] | **Fail**, −.00 [−.01, .00] | About +.14 |

- **The model has the difficulty backwards.** *pop tot*, one of the hardest pairs for speakers, is almost free of errors. *top pop* and *pop pot* become far too hard: up to 62% of words get an added gesture in the plan, and with the split rule most trials at the faster rates pass 50% errors and are left out.
- **The cause is the shared consonant.** All three models treat it as what drives errors. That matches *top cop* against *taa kaa*, and contradicts *pop tot*. Something else must differ, such as whether the word has a final consonant at all, or how the lips and tongue are timed to each other. Mooshammer et al. suggest the second.
- **Traces that belong to a consonant make it worse.** An extra /p/ in *top pop* strengthens the wrong /p/. The published data show no such penalty, though that study did not report these pairs separately.

**On phrases already seen,** GRAD/2 passes mark 8 with both rules and in the plan, which was partly used to set it. It passes mark 9 only with the split rule, and 10 of the 15 comparisons in marks 1 to 6, as LOCK/1 does now. Added gestures in *top cop* are held for 40 ms at both rates. They are 4.5 mm lower at 120, which passes mark 7, and 7.2 mm lower at 80, which does not.

## Checks

- `gl10/check-detect.cjs` uses movements with known errors on both sides of every threshold, and closed forms for starts and holds.
- `gl10/check.cjs` tests the clocks with no pull and with a strong pull against theory, the spread that noise causes, the wandering pull, and repeatability. It also compares measured errors with clock slips, using full-length added gestures and fixed control values. They agree on all 192 words, 41 of which contain a slip.
- `gl10/check-rival.cjs` compares traces with geometric series, and measured movement with activations. All 172 clear cases are named correctly.
- `gl10/check-compete.cjs` compares GRAD/2's traces with sums of fading copies, and its activations with GRAD/1's where the two should agree. All 949 clear cases are measured as planned.
- `gl10/check.py` solves the clocks again with SciPy, and recomputes the rival's activations as explicit sums over earlier words, both without noise.

## Limits

- **Next step.** We recommend stopping the simulation here and looking at recordings. Published averages have been enough to reject these models, and too few to show what should replace them. Tiede et al. (2019) say their data are available to qualified researchers on request.
- **Sources.** Pouplier & Goldstein (2010) was read directly. The other papers were read through automatic summaries of their full text. Check a number against the paper before reusing it.
- The model has no speakers, no words, no monitoring or repair, and no sound.
