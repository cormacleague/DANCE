# Other engines with their own tracts

Tongue Twister Bench, by Cormac League. The page plays all 37 cues in three engines, but always with the tract of DANCE. Here an engine keeps its own tract and its own sound, and gets only the timing from DANCE.

**Status.** Trial. Five cues in Pink Trombone: 2, 7, 13, 17, and 27. Eight more that it cannot make: 6, 9, 10, 11, 12, 18, 19, and 37. They were checked on spectrograms. No language user or expert has judged them.

## The timing sheet

[timing.json](timing.json) has all 37 cues. It says when each sound comes and how long it lasts, when the mouth is shut, when there is hiss, when the voice is on, when the nose is open, when a click opens, and the pitch. It has no mouth shapes. Any engine can follow it with its own. `node timing.cjs` writes it from DANCE's plan.

So a comparison says how each tract and sound engine carries out the same plan. It does not say how well an engine plans speech. Timing made for that engine might sound better.

## Pink Trombone

Pink Trombone (Neil Thapen, 2017, MIT license) has no text input. People play it with a finger on a picture of the mouth. We used [pink-trombone-mod 0.1.0](https://www.npmjs.com/package/pink-trombone-mod), Christian d'Heureuse's version of 1.1 as separate files, without changing it. Our script puts fingers on the picture at the times of the sheet, through the same code as a real finger. It uses the sizes of Pink Trombone's own picture, tract, nose, and voice.

What we chose ourselves:

- **Vowels.** For each vowel we tried 108 places for the tongue, and kept the one whose first two resonances come closest to those of DANCE's vowel. Only [ɔ] and [u] also narrow the lips, with three sizes tried. [vowels.json](vowels.json) has both sets. The worst is [a]: 690 and 1515 Hz, where 850 and 1610 were wanted.
- **Consonants.** One place each: [m b v] at the lips, [n t d s l] behind the teeth, and [k ɡ ŋ] at the back. It has no sides of the tongue, so [l] is a loose narrowing. [j] is a short [i], and a syllable [m̩] has the tongue of [ə].
- **Starting early.** Its tract needs 50 ms to shut, its hiss 100 ms to come or go, and its nose 110 ms to open and 270 ms to shut. So the fingers start and let go earlier than the sheet says, by fixed amounts.
- **Voice.** Its usual tenseness, 0.6, with 135 Hz as the middle. Without voice the tenseness is 0, which leaves breath. Its slow wandering of pitch is off, and its smaller unsteadiness is on.
- **Loudness.** The loudest 40 ms is the same as for the other sounds on the page.

[movements.json](movements.json) is the whole script: each finger, its place, and its times.

Our first try pressed [m] with one finger that also opened the nose, as a person might. The nose opened too slowly and two of the [m] had a burst like [b]. So the nose now follows the sheet.

**Limits**

- A mistake can be ours and not the engine's. Someone who plays Pink Trombone well might do better.
- It works in steps of 12 ms.
- It has no air pressure and no moving larynx, so it cannot make clicks, ejectives, or [ɓ ɗ ɠ]. Cues 6, 9, 10, 11, 12, 18, 19, and 37 need one of those. They count as missing. See below.

**What it cannot make**

We recorded those eight anyway, as the closest that it can do. They are marked `missing` in [movements.json](movements.json).

- [ɓ ɗ ɠ] become [b d ɡ], and [tʼ kʼ] become [t k].
- A click is two closures at once, at the places of [t] and [k]. The front one opens when DANCE's click opens, and the back one at least 15 ms later. Nothing pulls the tongue down between them, so no air rushes in.
- All three clicks have the same front place, so cues 10, 11, and 12 are nearly the same sound, and 11 and 12 are exactly the same. It has no sides of the tongue for [k͡ǁ]. Someone might find two places that differ more.

This shows a difference in what the engines can do. It is not a fault of Pink Trombone, which was made for something else. It also does not show that DANCE's clicks, ejectives, and implosives sound right. No language user or expert has judged them.

**Do it again**

```bash
npm pack pink-trombone-mod@0.1.0 && tar xzf pink-trombone-mod-0.1.0.tgz
node experiments/pavane-listening/compare/trombone.mjs package fit
node experiments/pavane-listening/compare/trombone.mjs package experiments/pavane-listening/compare/sounds
```

## VocalTractLab

Not done. Its own tract belongs to a speaker file that is not part of DANCE, and we will ask its author first.
