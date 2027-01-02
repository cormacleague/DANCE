# First session
**Tongue Twister Bench 0.1 · PAVANE, high voice · 1 January 2027**

The baseline for later versions. All 66 rows were rendered, 8 of them as separate words. The reel has all 37 cues and lasts 67 seconds. [baseline.json](baseline.json) has the versions, the timings and every measurement. No language user or expert has listened yet, so this says nothing about what people hear.

## Make it again

`node experiments/pavane-listening/controls.cjs` checks the controls. `node experiments/pavane-listening/render.cjs OUT` makes everything, in about 45 seconds:

| In `OUT` | |
| --- | --- |
| `reel.wav`, `cues.md` | The reel, and its cue sheet for the second pass |
| `clips/` | Every row, as the model made it |
| `trials/` | The families shuffled three times, without names |
| `key.json` | What each trial was. **Keep it away from listeners and out of the repository** |
| `manifest.json` | Versions, timings and measurements |

The same version makes the same clips, so sound is not kept here. The manifest has a SHA-256 for each clip. The trials are shuffled anew each time.

## What we had to decide

- **The long /iː/ of League.** The reader gets the word without its length mark, and the clock then slows in the middle of the vowel for 80 ms. Voice in the vowel lasts 274 ms against 194. The closure and the sounds around it stay as they were. The engine does not change.
- **Rate.** The clock of the whole phrase runs at 0.8 or 1.25 times its speed. The reel has 2.4, 3.0 and 3.7 syllables per second.
- **Separate words.** Swahili, isiXhosa and Danish have no connected phrases in DANCE. P2, P3, T2 and T3 are words with 70 ms added between them, beside the silence each word already has. They say nothing about rhythm across words. The names N1 to N4 are joined the same way, as the README asks.
- **赤い花** is one small phrase. With a boundary between the words the planner stops with an error, because 花 has no fall in pitch here.
- **Pauses in the reel** are counted from sound to sound. Silence at the ends of clips is cut first.

## Since then

The two lost sounds were fixed the same day, in the plan, so in every voice. `baseline.json` and the table below show how it was before.

- **X2.** A click raises the jaw, which carried the lips of a rounded vowel shut. The lips now keep the opening of that vowel, as in the consonant chart. The click is 16 dB below the vowel, not 46. This was so in every click before [ɔ] and [u] in isiXhosa, and before [u] in Hadza.
- **X4.** The nose now shuts as the ejective forms. The pressure before the release is 21 cm H₂O, not 0. This was so for every nasal before an ejective in isiXhosa, Hadza, K'iche' and Georgian.

The other 64 clips did not change then. Still open: after a nasal, plain [t] and [k] in English, German, Spanish and others are also released with the nose a little open, so their bursts are weaker than they should be.

On 2 January 2027 PAVANE's clicks got pockets in the order measured in speakers, and [ǀ] and [ǁ] a slow, hissing release ([notes](../../docs/pavane.md)). Only the ten clips with clicks changed.

- **C1, C3 to C5.** Sound above 1 kHz is now 2 to 5 dB stronger than below it in C1, C3 and C4, where it was 16 to 20 weaker. C5 has voice in the nose at the same time, and went from 18 to 9 dB weaker. Against the vowel [ǀ] is 4 to 8 dB softer than before, [ǁ] 1 to 3 softer, and [ǃ] about 3 louder.

## What the measurements show

Faults to look at first. None of them is a matter of taste, and the first three come from the plan, so the other voices have them too.

| Row | What happens |
| --- | --- |
| X2, *isiXhosa* | **The click is lost.** The lips are already rounding for [ɔ] and are all but shut (0.4 mm²) when the click opens behind them. It is 46 dB below the vowel. In the other rows clicks are 0 to 16 below |
| X4, *amkela* | **The ejective is lost.** The nose is still open after [m̩], so no pressure builds (0 cm H₂O, against 20 in [akʼa]) |
| E5, [apʼa] | The ejective is weak: 3 cm H₂O, and a burst 26 dB below the vowel |
| X1, *iqanda* | An extra tick, 11 dB below the vowel, as the tip of the tongue touches, 92 ms before the click itself. *Ixhego* has one too, at the same moment |
| E3, [atʼa] | The burst is louder than the vowel, by 2 dB |
| C1, C3 to C5 | The low pop: [ǀ] and [ǁ] are strongest at 500 to 825 Hz, and what lies above 1 kHz is 16 to 20 dB weaker |

What works, as far as numbers can say:

- **Nasals.** The closure is 4 to 5 dB below the vowels, and 36 to 37 below in [b d ɡ]. No sharp ms at the edges.
- **Implosives.** Just before the release the pressure is −6 to −7 cm H₂O, and −3 to 0 in the plain stops.
- **Breath.** The voice starts 16 ms after [t] and 81 after [tʰ].
- **切手** is closed for 232 ms, 来て for 69. *Perro* has three contacts and *pero* one.
- **Stød.** The creak is there only in *hund* and *bønder*, and the pitch falls to about 180 Hz against 200.
- **T3.** All four clicks are made, in the right places: 544 ms into *ndiqhele*, 701 into *ukucheba*, 474 into *ixhego*, 469 into *inkqayi*.
- **Melody.** Nina rises to 288 Hz in the question. In focus Maya reaches 272 Hz and Nina 258, against 249 and 241 without.

Hiss and bursts are means of four runs with different noise. Resonances are those of the model's tract, not measured from the sound, because the voice is too high to read them well.
