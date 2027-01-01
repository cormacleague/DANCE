# The VocalTractLab voice · VTL-2.4.2/1

Every page with a player has three voices. **PAVANE** is [DANCE's own](pavane.md), and first in the list. **Pink Trombone** is the [adapted engine](synthesis.md), and the default because it is the fastest. **VocalTractLab** sends the same tract through the acoustic core of [VocalTractLab](https://www.vocaltractlab.de) by Peter Birkholz.

The shapes and their timing stay DANCE's. Only what turns them into sound changes, so a difference that you hear comes from the acoustic model.

**Status.** Synthetic. No language user or expert has judged any of the voices. This is not VocalTractLab's own speech: its speaker, its tongue and its gestures are not used.

## What is used

- `vtl/src` holds the tube, the time-domain simulation and the geometric model of the vocal folds from the [backend](https://github.com/TUD-STKS/VocalTractLabBackend-dev), API 2.4.2, under GPL-3.0. See the [notices](../THIRD_PARTY_NOTICES.md).
- `vtl/dance.cpp` runs them, one frame per ms. `vtl/build.sh` makes `vtl/core.js`, WebAssembly held as text.
- **No speaker file is included or needed.** The areas come from DANCE, and the settings of the vocal folds below are ours.
- One line of VocalTractLab is changed. It lets a jet strike the teeth only from within 2 cm. DANCE's ʃ, ɕ and ʂ form farther back, so for sibilants the distance no longer matters.

## Mapping

| DANCE | VocalTractLab |
| --- | --- |
| 36 to 52 sections of 3.97 mm | 16 sections of throat and 24 of mouth. Neighbours that stay wide for the whole sound are joined in pairs. Of a pair, the narrower counts for more (harmonic mean). A short tract has wide sections cut in two |
| Contact | A closed tube, 0.01 mm² |
| Nose opening, after 17 sections | The same area, after its 16th section. Its nose and sinuses are its own |
| Glottis area | Distance between the folds, 0.1 mm at rest. They swing less as they part, and stop at the limit of the [airflow notes](airflow.md) or when pressed shut |
| Lung pressure, 8 cm H₂O | The same. Below about 3 cm H₂O the folds stop swinging |
| Pitch | The same, with no flutter |
| [Creak](creak.md) | Slow and uneven pitch, and folds that lie closer together |
| Hiss, breath, voicing levels | Not passed. It computes them from its own airflow |
| Volume change in voiced stops and implosives | The same flow, entering just above the glottis |
| Place of the teeth | 164 mm along the wall for sibilants, and 163 mm otherwise. While a sibilant lasts, the space before the teeth and the gap between them are also narrowed ([why](pavane.md#changes-of-1-january-2027)) |

Two sounds need help, because the pressure is set and not computed:

- **Ejectives.** Behind the closure, the air is held at the pressure of our own air model until the release. Its walls give more than ours, so the same squeeze would press the air less.
- **Clicks.** The pocket is held at the pressure of the [score](tract-link.md) until its front opens. VocalTractLab also slows fast changes of narrow areas. A click is exempt.

### What each page passes

Every page sends its areas. The rest depends on what the page models (`gl04/voice.js`).

| Page | Passed besides the areas |
| --- | --- |
| [Vocal tract](http://dance.cormacleague.com/gl04/), Prosody Studio, chart by language | Glottis, nose, volume changes, lung effort, slits and clicks of the score, with its pitch |
| Consonant chart | The same, from its own timing. Its comparison keeps the vocal folds together, because this voice cannot leave out the noise |
| Vowel chart | Pitch, an open nose, or the widest glottis for *No voice* |
| GL-02, GL-03, GL-05, GL-06 | No larynx is modeled. The folds stay together, and the space behind a closure grows by 9 ml, as in [b] |

The movement viewer uses the voice that its page has chosen, at a flat pitch.

One fixed gain serves every sound, followed by the same soft limiter and 10 ms edges as in the other voice. The first shape is held for 60 ms before the sound starts, so that pressure can build.

## What we measured

`node tests/voice.cjs` repeats these.

- **Vowels.** For the six example postures, the first resonance is within 10% of the lossless tube. The second is up to 16% lower, because here the lips radiate and the walls give.
- **Air pressure.** Behind [tʰ], [pʰ] and French [k], the two air models agree within 0.8 cm H₂O. They share the areas and the lung pressure, but no code.
- **Sibilants.** They are 11 to 16 dB weaker than the vowel. [s] is the brightest (mean of 1 to 12 kHz near 6200 Hz), then [ʂ] (5500), [ʃ] and [ɕ] (3900). Before the teeth were added on 1 January 2027 they were 6 to 10 dB weaker, and [s] was at 4900 Hz.
- **[f]** is much weaker, about 28 dB below the vowel. In VocalTractLab with its own speaker it was 21 dB below.
- **Bursts** of stops and ejectives are weaker than in our own voice, and those of clicks much duller. A click makes no hiss, because VocalTractLab makes noise only for air that flows out.

## Limits

- The [page for blogs](embedding.md) uses Pink Trombone only, to stay small and simple.
- On the consonant chart, this voice is weakest for [f], [x], [χ] and similar sounds, about 25 dB or more below the vowel. Held voiced fricatives such as [v] and [z] fade by about 20 dB, because the pressure behind them rises until the folds hardly swing.
- It takes about half as long as the sound lasts on the machine used for development. Phones have not been measured. A page opened from a folder has no worker, so it stands still meanwhile.
- Neither voice is evidence for the other. They share the areas, the timing and the pressure of the lungs.
- Where a score leaves a fricative too wide, this voice makes little hiss, because it follows the area strictly. Typed words with short fricatives no longer do so, because [these now move faster](text.md#2-timing).
