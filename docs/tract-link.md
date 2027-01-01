# LINK/5 · From score to vocal tract

[Open *pie*](http://dance.cormacleague.com/gl04/?word=pie). A coupling graph becomes a [score](planning.md), the score becomes [movement](engine.md), and the movement shapes the [GL-04 tract](geometry.md) every millisecond. The moving tract can be [heard](synthesis.md).

**Status.** Synthetic. The link was written after the scores, and no score was changed to suit it. No recording was used.

## Mapping

Engine coordinates are displacements from rest in mm. Wall distance s, normals n, and the weight B are those of [GL-04](geometry.md#coordinate-conventions-gl-042).

| Articulator | In the tract |
| --- | --- |
| `UL` | Lowers the upper lip and narrows the lip gap |
| `LL` | Raises the lower lip and narrows the lip gap |
| `JAW` | Turns the jaw about its joint, so that the lower lip rises by the same amount, within 3% at s = 165 |
| `TB`, `TBX` | Shift the tongue body as a whole, up and forward. The gap changes by the shift projected on n, weighted by B((s−10)/30) × B((140−s)/25). |
| `TT` | Raises the tongue tip around s = 145, like the GL-04 slider |
| `GLO` | Spreads the glottis. No effect on the picture. 8 mm gives 0.30 cm², the peak in the [airflow notes](airflow.md) |
| `F0` | Pitch, in semitones instead of mm. No effect on the picture. See [Pitch](pitch.md) |
| `CRK` | Creaky voice, from 0 to 1. No effect on the picture. See [Creaky voice](creak.md) |
| `VEL` | Opens the nose, 10 mm² for each mm. No effect on the picture |
| `RND` `VT` `BODY` `PLACE` `FRONT` `ROOT` `BLADE` `EXT` | The [held tract's sliders](geometry.md) for lips, tongue tip, and so on, as distances from neutral |

The projection has a useful consequence. Raising the tongue body narrows the palate and leaves the lower pharynx alone. Moving it forward widens the pharynx and leaves the palate alone. This is a rigid shift. A real tongue also changes shape and keeps its volume.

The lip gap at rest is 10 mm, as assumed for [lip contact](airflow.md), instead of the 9 mm of the held postures. Planned graphs run with that contact model. Saved GL-02 and GL-03 runs start with a 6 mm gap, as in those labs, because their closure target is 6 mm.

**One section count.** The sound engine cannot add or remove sections during a run. The count is fixed from the average midline length. The midline differs from the tube by at most 2.3 mm in *pie* and 2.6 mm in *spy*, about 1.5%.

## Postures as gestures

A held posture can enter a score. It becomes nine gestures, one for each slider, that start, stop, and move together. The engine then treats it like any other gesture, so postures blend where they overlap. Held long enough, a posture settles on the held shape within 0.0001 of a slider unit in all 28 vowels.

- **The posture sets the jaw** while it lasts. Consonants then reach their targets with the lips and tongue only.
- **Lips and tongue tip have extra parts** for the posture, so a consonant adds to a vowel's lip rounding. These parts are 1000 times as costly to other gestures. Adding them to *pie* moves it by less than 0.005 mm.
- **New and blank scores** return the lips and tongue to rest at 50 rad/s and give the upper lip a cost of 4, so that it moves less than the lower lip. These are our choices.

**Consonants.** Add places /p b m t d n k ɡ ŋ/ as a 111 ms closing gesture, the length used in *pie*. /p t k/ also spread the glottis 55 ms later. /m n ŋ/ open the nose 50 ms before the closure and 50 ms after. The tongue target depends on the vowel, so the page searches for one about 3 mm past contact (within 5 mm in the vowels checked). Moving the vowel later does not repeat the search. This is simpler than the [consonant chart](consonants.md), which also shapes the tongue body and the size of a fricative's slit. Use the chart for the best version of a single sound.

**Fricatives.** Add also places these ten pairs, /ɸ β f v θ ð s z ʃ ʒ ʂ ʐ ç ʝ x ɣ χ ʁ ħ ʕ/, and /h ɦ/. Hiss needs an opening near 10 mm² (5 mm² if voiced), too fine for a fixed target while the tongue and lips move. So the gesture sets only *how far* the slit has formed, from 0 to 1. At every millisecond, the page works out how much narrowing the current tract needs:

    needed = smallest over s of (gap(s) − gap for the wanted area) / bump(s)
    applied = strength · needed

The bump is a Gaussian at the place of articulation, with the places and widths of the [consonant chart](consonants.md). The rest of the tongue is pulled toward the chart's targets by blending weights: a pull of 0.8 is a weight of 4 against the vowel's 1. Each lasts 200 ms. Voiceless ones spread the glottis for the same time.

- **The slit follows the vowels.** In /a i u/, and in /ai/ and /iu/ with the vowel changing during the hiss, the opening stays between 0.9 and 1.5 times the wanted area once formed. If a vowel is already narrower there, the slit adds nothing.
- **Close to the chart, not equal.** Hiss level for /s z ʃ f x/ in /a/ and /i/ is within 5 dB of the chart. The jaw stays with the vowel here, because raising it nearly closed the lips in /u/. The chart moves the lips to compensate.
- **Place of the noise in /ʃ ʒ/.** Sibilant noise forms at the teeth, 169 mm along the wall. Rounding that up to a whole tube section can move it 4 mm. In /ʃ/ next to /u/ this put 18 dB more of the energy above 16 kHz (−5 against −23 dB). As in the chart, /ʃ ʒ/ use the exact place, shared between the two nearest sections. The strongest frequency is near 1.3 kHz both ways.
- **The other sibilants keep the rounding.** We tried the exact place for all of them. /ʂ/ then peaked at 8.8 kHz next to /i/, above /ʃ/, when it should be lower. So this is a choice by sound, not a general rule. It shows how much the hiss depends on millimeters in a one-dimensional tube, which is unreliable at these frequencies.
- **/h/ and /ɦ/** are glottal gestures of 8 and 2 mm.
- **This is a geometric rule, not control.** The engine does not know the size of the slit, so this is not yet task dynamics on constriction degree. No language user or expert has judged these sounds.

**Lateral fricatives.** In /ɬ ɮ/ the tip of the tongue stays in contact, and a second part opens the sides. Tube sections within 14 mm of the contact keep at least 10 mm² (5 mm² in /ɮ/), as in the chart.

**Affricates.** Add places /t͡s d͡z t͡ʃ d͡ʒ ʈ͡ʂ ɖ͡ʐ t͡ɬ d͡ɮ/ and aspirated /t͡sʰ t͡ʃʰ ʈ͡ʂʰ t͡ɬʰ/. Each is two gestures in a row on the same slit:

1. **Close, 111 ms.** The strength of the slit goes on from 1 (the fricative's opening) to 2 (1.5 mm past contact).
2. **Open, 120 ms.** It returns to 1 at 100 rad/s, and the fricative follows. In /t͡ɬ d͡ɮ/ the tip stays and only the sides open.

These times are the chart's, and they are our choices. The glottis opens 55 ms after the start, for 176 ms, or 236 ms if aspirated. The parts move, stretch, and copy together. The glottis is a separate gesture, as in the fricatives.

- **Against the chart.** In /a/ and /i/, the closure lasts within 20 ms of the chart's (65 to 95 ms), and the hiss is within 4 dB. The two share their places, openings, and times, so this checks the connection and is not evidence about speech.
- **Voicing pauses in voiced affricates** for about 30 ms as the closure opens. The chart does the same next to /i/, but not next to /a/ for most of them.
- **Ejectives** came with Navajo. The glottis shuts with the closure (−2 mm) and the larynx rises 10 mm, which squeezes out 5 ml, as in the chart. The walls of the throat tense as it rises, from 0.68 to 0.20 ml/cm H₂O. In Navajo words this gives 18 to 26 cm H₂O, against 20 to 30 in general and 26 and 31 in two speakers ([consonant notes](consonants.md)). In Hausa the larynx rises only about 5 mm, so part of our 10 mm stands in for a throat that also narrows. All these settings are *ours*. **Larynx** is a lane of its own, and a negative value lowers it. The tube does not get shorter as the larynx rises.

**/k͡p ɡ͡b/** came with Yoruba. They are a /k/ or /ɡ/ and a lip closure at the same time. The tongue is planned to close and open 20 ms before the lips (*ours*). In the model it leads by 4 to 18 ms at the start and 6 to 9 at the end. [Wikipedia](https://en.wikipedia.org/wiki/Labial%E2%80%93velar_consonant) describes this order, with 90% of the closures shared. In some languages the space between the two closures grows and draws air in. The model leaves that out.

**/p͡f/ and /ʔ/** came with German. /p͡f/ closes at the slit of /f/, between the lower lip and the teeth. /ʔ/ presses the vocal folds shut (−2 mm).

**Whole words.** [Typed words](text.md) also use /l ɹ j w ɾ r ɲ c ɟ ʎ ɥ/, French nasal vowels, and a breath gesture. **Add** places the consonants too. They take the postures of the consonant chart, and the slit makes their contacts.

## Dragging the tract

Each circle changes one part. On a held posture, the shape passes through the pointer as closely as the sliders allow. In a score, the drag applies at the time shown:

1. If the selected gesture is active and controls that part, it changes.
2. Otherwise a gesture already moving that part changes.
3. Otherwise an active posture changes.
4. Otherwise a new 120 ms gesture is added.

For a single gesture, the page runs the score once more to see how far a change of target carries at that moment, then scales your movement to match. A posture's target follows the pointer directly, so the tract can lag behind it.

## Airflow and sound

Scores use the airflow model of the [consonant chart](consonants.md#how-it-works). Air pressure decides when the vocal folds can vibrate and sets the breath, burst, and hiss. While the airway is closed with the glottis and nose at rest, the space behind it grows by 9 ml, as for /b/ in the chart. In *pie*, voicing stops at 129 ms and can start again at 290 ms, 124 ms after the lips part. The [airflow notes](airflow.md) give 126 ms for the same gestures. This checks the connection and is not new evidence. A held posture is always voiced.

## Clicks

The clicks [ǀ ǃ ǁ] can stand in a word or be added to a score. The other two clicks of the [consonant chart](consonants.md) are not used yet.

1. The back of the tongue closes at the soft palate for 175 ms.
2. The front closes later, behind the teeth, at the ridge, or with one side down. It stays shut for 105 ms in [ǀ] and 80 ms in the others.
3. The tongue between them sinks by 3 mm, and the air there thins.
4. The front opens 30 ms before the back. The pop and the hiss begin at that moment, with the loudness and length of the consonant chart.

The times in 1 and 2 are for Zulu, a close relative of Xhosa (Thomas-Vilakati [2010](https://www.ucpress.edu/flyer/books/coproduction-and-coarticulation-in-isizulu-clicks/paper)). We saw them only in search results and have not read the book. The 30 ms is *ours*.

**The pressure is set, not computed.** The chart derives −120 cm H₂O from the change in volume. In a moving score that change is smaller than the tract's steps, so here the pressure follows how far the tongue has sunk, down to the same −120. It reaches −36 to −113 in the vowels we tried, least next to [ɔ].

A voiced, nasal, breathy, or ejective click is the same movement with other gestures of the nose and the vocal folds.

The raised jaw would close the lips of a rounded vowel, and the click would sound behind them. So the lips then move to keep the opening that the vowel has with its own jaw, as in the consonant chart. This is *ours*. In the same way, the nose shuts at once when an ejective follows a nasal, as in *amkela*, because pressure cannot build while it is open.

**Correction, 2027-01-01.** The same now holds for every stop and affricate without voice after a nasal, as in *winter*, *think*, or Italian *tanto*. Before, the nose was often still open when the mouth opened, so the pressure leaked away. We looked at 178 such words in 21 languages: in 106 the nose was open by more than 5 mm² at the release, and now in 11. In those the nose already opens for another nasal that comes right after. Also, the lips of an unstressed syllable in a phrase now shut faster, because the [m] of *me* in *Mi mamá me mima* stopped at 10 mm². That speed is *ours*.

## Editing the score

The page turns the word's coupling graph into a score, and edits change that score. Drag a gesture to move it, or drag its right edge to resize it. Both snap to 5 ms. The arrow keys move the selected gesture by 5 ms, and Shift with an arrow key resizes it. Target and stiffness are typed in. Every edit runs the full engine again, so blending and jaw sharing apply as they do in the original word.

- **Coordination is not recalculated.** Moving one gesture does not move the others, because the edited score no longer uses the oscillators that planned it.
- **Dragging shows every fifth frame** of the same simulation. Letting go recomputes the tract for every millisecond.
- **Limits** on typed targets keep the schematic tract usable. They are not anatomical limits. Lips −6 to 14 mm, tongue height and tip −15 to 26 mm, tongue front ±12 mm, glottis −2 to 12 mm, nose 0 to 20 mm.
- **Rejected edits.** If an edit would open a section beyond 2000 mm², or the engine refuses it, the page goes back to the last valid score.
- **Compare** plays the unedited word. **Save run** keeps both the edited score and its original.
- **Not editable here:** GL-02 and GL-03 runs, and scores with a slowed clock.

An edited score shows what this model predicts. It is not evidence about speech.

## Panels

**About the … model**, on the left, appears with every typed word. It says what the model of that language is based on, with links, and what we chose ourselves. Its text is in `text/sources.js`.

The tract, the score, the controls and the sound always show. Four readings and the movement viewer are panels: **Narrowest points**, **Area along the airway**, **Gaps and resonances over time**, and **Articulators**. Only Narrowest points starts open. The browser remembers which panels are open, and saved runs do not include them. Closing a panel hides a reading and changes nothing in the model or the exported files.

## What it shows

**Lip timing carries over, as it should.** The tract uses the same engine, 10 mm gap, and contact settings as the airflow notes. Agreement checks the connection and is not new evidence. In the tract, the lips meet and part within 1 ms of the times in the [airflow notes](airflow.md#5-results): 111 and 166 ms in *pie*, 219 and 277 ms in *spy*.

**The vowel moves the right way, but not far enough.** First two resonances in Hz:

| | 50 ms after the lips part | Highest second resonance |
| --- | --- | --- |
| *pie* | 569, 1643 | 507, 1929 |
| *spy* | 541, 1741 | 510, 1939 |

F1 falls and F2 rises, as expected from /a/ to /ɪ/. The start stays close to the resting tract at 597 and 1794 Hz, well short of an open vowel. The tongue targets were chosen before they had a tract to act on.

Tried afterwards, not adopted: making all tongue body targets in *pie* 2.5 times larger gives 566, 1273 rising to 398, 2005 Hz. F2 then covers a wide range, while F1 still begins too low. Larger targets alone do not produce /a/. That probably needs a lower jaw or a narrower pharynx.

**Equal jaw leverage does not survive the geometry.** The engine assumes that 1 mm of jaw moves the lips, tongue tip, and tongue body by 1 mm each. With the jaw turning about a joint, the neutral gap changes by

| Lips, s = 165 | Tongue tip, 145 | Front of tongue body, 120 | Middle of tongue body, 105 |
| ---: | ---: | ---: | ---: |
| 0.97 | 0.81 | 0.61 | 0.45 |

So the tongue body target that the controller believes it has reached is missed in the tract. The jaw moves no more than about 2.5 mm in these words, so the miss is under 1.5 mm. The numbers depend on GL-04's synthetic jaw weight as well as its joint. They still give a reason to test unequal leverage against the [equal-leverage rule](validation.md#results-on-pb2007).

## Limits

- **Sound.** F0 is fixed. No language user or expert has judged whether *pie* or an added consonant sounds as intended.
- **/s/ in *spy*.** Its published score uses a plain tongue tip gesture. The gap stays above 5 mm, far too wide for a fricative, so the hiss is weak. Added fricatives do not have this problem.
- **Closure.** The acoustic area has a floor of 0.2 mm², so a little sound leaks through closed lips.
- **One direction.** The tract does not affect the controller. Computing tasks from the geometry would need a changing Jacobian and a new engine model.

## Files

**Open run** accepts a saved word, a coupling graph, a score, or a saved GL-02 or GL-03 run of up to 3 s. Scores may use only the articulators above. **Save run** keeps the full source, the time, and the section. Files saved by LINK/1 to LINK/4 still open. **Export CSV** gives articulator positions, mouth pressure, voicing, regional gaps, and two resonances for every millisecond. Gaps below 0.5 mm leave the resonances blank.

`node tests/link.cjs` checks each articulator by hand calculation, the lip times above, the direction of the vowel, the sound level during closure, postures as gestures in 28 vowels, closures in six vowels, 20 fricatives in five vowel settings, and voicing with the glottis or nose open.
