# Consonants: what the model can make, and what it lacks

**This is a plan. No consonant chart has been built.** The measurements below use the current [vocal tract](geometry.md) (GL-04/2) and [sound engine](synthesis.md) (PT-oral/1), read on 2026-12-29.

## Summary

| Class | Example symbols | Tract shape | Sound | Status |
| --- | --- | --- | --- | --- |
| Glides, rhotic approximant | j w ɹ | Yes | Yes | **Possible now** |
| Other approximants | ɥ ɰ | Probably | Yes | Need reference values |
| Voiced stops | b d ɟ ɡ ɢ | Yes | Closure and transitions, no burst | **Partly possible now** |
| Taps | ɾ | Probably | Probably | Untested: a very short closure |
| Voiceless stops | p t k q | Yes | No voiceless interval, burst, or breath | Needs voice control and noise |
| Glottal | h ʔ | No tract gesture needed | No breath or voice offset | Needs voice control and noise |
| Nasals | m n ɲ ŋ | Same closures as stops | No nasal passage | Needs a nasal branch |
| Fricatives, affricates | f θ s ʃ x, tʃ | Too coarse, no teeth | No noise | Needs geometry and noise |
| Laterals | l ʎ ɬ | No channel beside the tongue | No side branch | Needs geometry and sound |
| Trills | r ʀ ʙ | No | No | Needs vibrating tissue. Not planned |
| Clicks, ejectives, implosives | ǃ pʼ ɓ | No | No | Needs two closures or a moving larynx. Not planned |

## What we measured

### Glides and /ɹ/ are within reach

Klatt ([1980](https://doi.org/10.1121/1.383940), Table III) lists formants for synthesizing English consonants before front vowels. A search over whole-number slider settings, with every gap at least 1.5 mm, gave these. Sliders not listed are at zero.

| | Klatt F1, F2, F3 | Model | Difference (%) | Settings in [GL-04](https://cormacleague.github.io/DANCE/gl04/) |
| --- | --- | --- | --- | --- |
| j | 260, 2070, 3020 | 255, 2138, 2991 | −2, +3, −1 | root 1, body 15 at 126 |
| w | 290, 610, 2150 | 283, 657, 2042 | −2, +8, −5 | root −10, body 16 at 92, lip 7, protrusion 2 |
| ɹ, tongue tip up | 310, 1060, 1380 | 304, 1075, 1349 | −2, +1, −2 | root −10, body 10 at 72, tip 14 at 136, lip 4, protrusion 3 |
| ɹ, bunched | 310, 1060, 1380 | 309, 1088, 1619 | 0, +3, +17 | jaw 2, root −10, body 16 at 119, lip 9, protrusion 3 |

- **The tip-up /ɹ/ uses the tip slider at its maximum.** The bunched one keeps F3 too high. According to PubMed, Zhou et al. ([2008](https://doi.org/10.1121/1.2902168)) report that the two types have similar F1 to F3 in speakers, so the gap is a shortcoming of our tract. Espy-Wilson et al. ([2000](https://doi.org/10.1121/1.429469)) needed the space under the tongue to reach the lower F3 values. GL-04 has no such space.
- **Matching formants does not make the right consonant.** The same search also matched Klatt's /l/ (310, 1050, 2880 Hz) exactly, with no tongue tip contact and no side channels. It is not an /l/.
- **Narrow gaps are sensitive.** Near /j/, 1 mm of tongue body changes F1 by up to about 100 Hz.

### Closures exist at most places

With whole-number sliders the airway closes at the lips, tongue tip, palate, velum, and pharynx. Negative numbers are overlap in mm: lips −1.0, tip −0.3, palate −2.8, velum −0.8, pharynx −6.7. The uvular setting only touches (0.0).

- **The tip barely closes.** It overlaps by 0.3 mm at the slider's maximum and does not close at 135 mm, where a retroflex or postalveolar stop would need it.
- **The sound almost stops.** In a synthetic lip closure in /ɑ/, the level fell by 41 dB. The rest leaks through the 0.2 mm² minimum area.

### /d/ needs the tongue body, not only the tip

We held a 1 mm tongue tip gap, as if /d/ were being released into /ɑ/ (975 Hz F2 in this model):

| Tongue body | F1, F2, F3 |
| --- | --- |
| Stays where /ɑ/ has it | 352, **861**, 3052 |
| Raised 8 mm at 118 mm, lips open, jaw 2° | 340, **1817**, 2880 |

With the vowel's tongue body, F2 *rises* from /d/ into /ɑ/. With a fronted body it falls. Falling is the pattern usually described for /dɑ/. Klatt's F2 for /d/ is 1600 Hz, but his table covers only front vowels. The planned check is locus equations, which relate F2 at release to F2 in the vowel (Sussman, McCaffrey & Matthews, [1991](https://doi.org/10.1121/1.401923)). We have read only abstracts from that literature, so its numbers must be collected first.

### /s/ would sound too low

- **Where the resonance falls.** With the tip as far forward as it goes, the space in front of it is about 24 mm long. Closed at the tongue, its first resonance is about 3.3 kHz. Klatt puts the main energy of [s] near 6 kHz.
- **Why.** The model has no teeth, and the tip cannot move farther forward than 151 mm on a tract about 175 mm long. According to PubMed, Yoshinaga et al. ([2019](https://doi.org/10.1121/1.5122793)) found that the size of the space in front of the constriction is a key factor in sibilants.
- **The sliders are too coarse.** A 10 mm² slit needs a gap of about 0.7 mm. One step of the tip slider is about 1 mm, from 0.69 mm to closed.

## What is missing, and what each part unlocks

1. **Consonant targets joined to vowels.** Vowel movements exist in [GL-08](vowels.md#movement-between-vowels) and gestures in the [score engine](tract-link.md), but there is no stored set of consonant targets. *Unlocks j w ɹ, and b d ɡ without a burst.*
2. **Voice control and noise at the glottis.** The [airflow model](airflow.md) already predicts when voicing is possible. The sound engine ignores it and voices everything. *Unlocks h ʔ, and the voiceless interval of p t k.*
3. **A release burst.** *Unlocks p t k, and improves b d ɡ.*
4. **A nasal branch and a velum.** *Unlocks m n ɲ ŋ, and later nasal vowels.* According to PubMed, Dang et al. ([1994](https://doi.org/10.1121/1.410150)) measured nasal area functions with MRI and found that the sinuses matter.
5. **Noise at a narrow gap, finer tongue control, and teeth.** *Unlocks fricatives and affricates.*
6. **Side channels around the tongue, and space under it.** *Unlocks l, and improves ɹ.* According to PubMed, Narayanan et al. ([1997](https://doi.org/10.1121/1.418030)) measured the channels for /l/.

**Items 2 to 5 do not start from nothing.** Pink Trombone, the MIT-licensed source of our sound engine, already has breath noise, noise at a constriction, a nasal passage, and a release click. DANCE left them out. They were made for live play, so their loudness follows the user's touch, not air pressure. They need a deterministic noise source and a link to the airflow model.

## Proposed order

| Step | Sounds | Why here |
| --- | --- | --- |
| 1 | j w ɹ, then b d ɡ | Uses only what exists. Settles how a consonant and a vowel overlap |
| 2 | h, p t k | Connects the airflow model to the sound, and gives *pie* its /p/ |
| 3 | m n ŋ | Reuses the closures from step 1 |
| 4 | s ʃ f θ and voiced partners | The hardest geometry. Gives *spy* its /s/ |
| 5 | l | Needs a new kind of branch |

The page would follow the IPA consonant table, by place and manner. Symbols we do not model stay gray, as in the vowel chart. Each consonant would be shown with a vowel, since a held stop is silent.

## Checks to fix before building

These are **verification**: they test that the model does what we intended.

- **Step 1.** j, w, and tip-up ɹ within 10% of Klatt's F1, F2, and F3. Every stop closes fully and reopens. For /d/, F2 falls into /ɑ/ and rises into /i/.
- **Step 2.** Voicing starts at the time the airflow model gives, within 1 ms. Repeated runs give identical sound.
- **Step 3.** With the velum shut, every existing vowel sound is unchanged.
- **Step 4.** The noise of /s/ is centered higher than that of /ʃ/. Jongman et al. ([2000](https://doi.org/10.1121/1.1288413)) measured English fricatives. We have read only the abstract.

**Validation** needs people or measurements. The first test would ask listeners to identify the consonants, with the answer choices and the analysis fixed beforehand. A second would compare tract shapes with MRI: Story et al. ([1996](https://doi.org/10.1121/1.415960)) give area functions for three nasals and three plosives from one speaker.

## Limits of this plan

- Klatt's values were chosen for a formant synthesizer, for one speaker and before front vowels. They are synthesis settings, not population averages.
- Papers described "according to PubMed", and Sussman et al. and Jongman et al., were read as abstracts only.
- The measurements are of still shapes. Timing was not tested.
- A one-dimensional tube is a poor description of sound at high frequencies, so fricatives will be the least reliable class.
