# Pitch

A gesture can move pitch, as it can move the lips. Japanese words on the [vocal tract page](https://cormacleague.github.io/DANCE/gl04/) use this, and you can add a pitch gesture to any score. Words in the other languages have a flat pitch.

**What this is evidence for.** The tests verify that pitch follows the equations and that the sound has the pitch asked for. The timing and size of the movements were set from published measurements, so agreement with those is a fit. No listener has judged a word.

## The gesture

Pitch is one more articulator in the [score engine](engine.md), called `F0`. It is measured in semitones above or below the voice frequency chosen on the page. A pitch gesture has a target and pulls F0 toward it as a critically damped spring, like every other gesture. With no gesture, F0 returns to 0.

    frequency = chosen frequency × 2^(semitones / 12)

This leaves out how the larynx works. The target is a pitch, not a position of a muscle or cartilage. Tilsen, Burgess & Lantz ([2013](https://zenodo.org/records/3726928/files/CWP3_2013_Tilsen1.pdf)) make the same point about tone gestures: their goal is acoustic, unlike the goals of the lips and tongue. They treat high and low tones as gestures timed with those of the mouth.

**Speed.** The spring has ω = 19 rad/s. A critically damped movement of size D has a top speed of Dω/e. Lee ([2015](https://discovery.ucl.ac.uk/id/eprint/1470249/1/Submmission.pdf), sections read) found a mean fall of 9.35 semitones after an accent, and cites Xu & Sun (2002) for the fastest falls speakers make, 61 to 67 semitones per second. With 64, ω = 64e/9.35 ≈ 19. We have not read Xu & Sun.

**Sound.** The [sound engine](synthesis.md) takes one frequency for each millisecond. The length of each vocal fold cycle follows it. A single frequency gives exactly the earlier sound.

## Japanese

A Japanese word has at most one place where pitch falls sharply, the *accent*. In IPA here, ꜜ marks it.

| Part | Value | Basis |
| --- | --- | --- |
| Rise in a word with an accent | +4 semitones | *Ours*, so that the peak is near the 2.9 and 3.7 we read by eye from Lee's Figure 8 |
| Rise in a word without one | +2.5 semitones, held to the end | Read by eye from the same figure |
| Fall | To −6 semitones | *Ours*, so that the fall is near 9.35 |
| Start of the rise | Second beat. First beat if the accent is there, or if the first syllable fills two beats | Lee, citing Beckman & Pierrehumbert, for the long first syllable |
| Delay | Each pitch gesture starts 70 ms after its beat | *Ours*, set so that the peak comes as late as in the figure |

Results for four beats, *na na me mo*, with beats counted from the first closure:

| Accent on | Peak in the model | In Lee's figure, by eye | Fall |
| --- | --- | --- | --- |
| Beat 1 | +3.2 at 2.2 | +2.9, middle of beat 2 | 9.2 |
| Beat 2 | +3.2 at 3.2 | +3.7, early in beat 3 | 9.2 |
| Beat 3 | +3.9 at 4.1 | Beat 4 | 8.9 |

The peak comes in the beat *after* the accent, as in Lee's speakers. The delay was set with beat 2, so the other two rows are not set. For beat 1 the model is about a quarter of a beat early.

## Limits

- **An accent on the last beat is not heard,** because nothing follows it. Real speakers show it on a following particle, such as *ga*.
- **No downward drift** through a word, and no effect of consonants or vowels on pitch.
- **Voice quality does not change** with pitch.
- **One accent pattern, Tokyo.** Other regions differ.
- **No pitch for stress** in English, Spanish, or Greek, although speakers use it.

`node tests/japanese.cjs` runs the checks.
