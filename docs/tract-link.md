# LINK/1 · From score to vocal tract

[Open *pie*](https://cormacleague.github.io/DANCE/gl04/?word=pie). A coupling graph becomes a [score](planning.md), the score becomes [movement](engine.md), and the movement shapes the [GL-04 tract](geometry.md) every millisecond. The moving tract can be [heard](synthesis.md).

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
| `GLO` | No effect on the picture or the sound |

The projection has a useful consequence. Raising the tongue body narrows the palate and leaves the lower pharynx alone. Moving it forward widens the pharynx and leaves the palate alone. This is a rigid shift. A real tongue also changes shape and keeps its volume.

The lip gap at rest is 10 mm, as assumed for [lip contact](airflow.md), instead of the 9 mm of the held postures. Planned graphs run with that contact model. Saved GL-02 and GL-03 runs start with a 6 mm gap, as in those labs, because their closure target is 6 mm.

**One section count.** The sound engine cannot add or remove sections during a run. The count is fixed from the average midline length. The midline differs from the tube by at most 2.3 mm in *pie* and 2.6 mm in *spy*, about 1.5%.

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

- **Sound.** The source is voiced from start to end at a fixed F0. The glottal gesture and the [airflow model](airflow.md) are not connected. There is no burst, breath, or hiss, so *pie* is likely to sound closer to *buy*, and the /s/ of *spy* is missing.
- **/s/.** The tongue tip gap stays above 5 mm in *spy*, far too wide for a fricative.
- **Closure.** The acoustic area has a floor of 0.2 mm², so a little sound leaks through closed lips.
- **One direction.** The tract does not affect the controller. Computing tasks from the geometry would need a changing Jacobian and a new engine model.

## Files

**Open run** accepts a saved word, a coupling graph, a score, or a saved GL-02 or GL-03 run of up to 3 s. Scores may use only the articulators above. **Save run** keeps the full source, the time, and the section. **Export CSV** gives articulator positions, regional gaps, and two resonances for every millisecond. Gaps below 0.5 mm leave the resonances blank.

`node tests/link.cjs` checks each articulator by hand calculation, the lip times above, the direction of the vowel, and the sound level during closure.
