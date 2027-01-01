# Creaky voice

In creaky voice the vocal folds open slowly and unevenly, and stay shut for most of each cycle. Single pulses can be heard. Many languages use it: as part of a vowel, of a tone, or beside a glottal stop.

Keating, Garellek & Kreiman ([2015](https://www.internationalphoneticassociation.org/icphs-proceedings/ICPhS2015/Papers/ICPHS0821.pdf)) give the usual kind three properties: a low rate, an uneven rate, and a tight glottis with a long closed phase and little airflow. They describe other kinds that lack one of the three. DANCE makes the usual kind only.

## In a score

`CREAK` is one more thing a gesture can move, from 0 (none) to 1 (full). Below 0 it is [breathy voice](#breathy-voice). It is separate from the opening of the glottis and from pitch. In the score editor choose **Single gesture → Creak**. Both voices of the page follow the same values.

| Property | In the model | Source |
| --- | --- | --- |
| Rate | 40 to 70 Hz in full creak, whatever the voice. Half the creak goes half of the way there, in ratio | The usual range, given by Drugman, Kane & Gobl ([2020](https://arxiv.org/abs/2006.00518)) after Blomgren and others (1998) and Hollien & Wendahl (1968), which we have not read |
| Unevenness | Each cycle has a rate of its own, spread evenly over that range. Neighboring cycles differ by 16 percent on average | That it is uneven is from Keating and others. How much is *ours* |
| Closed phase, Pink Trombone | The pulse is shorter: Rd goes from 1.2 to 0.4, so the folds are open for 42 percent of a cycle instead of 74 | Wright, Mansfield & Panfili ([2019](https://doi.org/10.4000/anglophonia.1952)) give about a third for creaky and a half for plain voice. Childers & Lee (1991), known to us only from a search result, measured 25 to 45 percent in vocal fry and 65 to 70 in plain voice |
| Closed phase, VocalTractLab | The folds lie closer together, where they also lie when the glottis is shut | *Ours* |
| How fast it comes and goes | Within about 50 ms | *Ours* |

The order of long and short cycles never changes, so that a score always gives the same sound.

On a held vowel at 135 Hz, full creak lowers the first harmonic beside the second by 9 dB in our own voice, measured at one steady rate. Creak is also quieter, by 4 dB in our own voice and 10 dB in VocalTractLab. A weaker first harmonic and less loudness are both typical of creak (Keating and others; Wright and others). Nobody fitted these sizes to a speaker.

## K’iche’

Wood ([2025](https://doi.org/10.1017/S0025100325100698), Table 14) sorted recordings of glottalized vowels, and of plain vowels with a glottal stop at the end of the word:

| | Creaky | Dip in loudness | Plain | Fully closed |
| --- | --- | --- | --- | --- |
| Glottalized, before a voiceless consonant, *pö’t* | 35% | 45% | 19% | almost never |
| Glottalized, before *l m n* and the like, *k’a’n* | 14% | 43% | 44% | almost never |
| Plain vowel and a last glottal stop, *ka’* | 62% | 14% | 14% | 10% |

The model always says a word the same way, so it needs one choice for each:

- *pö’t* has a creaky part and a dip, about six cycles long.
- *k’a’n* has the dip only.
- *ka’* turns creaky about 60 ms before the folds shut, for about four cycles.

Where creak starts within the vowel is *ours*.

## Mohawk

A vowel before a glottal stop is creaky, as in *raksá:’a*. Renard ([2023](https://www.wailconference.org/proceedings)) describes this for one man, and then a silence of about 101 ms. In the model the voice creaks for the last 60 ms before the stop (*ours*), always in the same way.

## Vietnamese

Two of the six tones of Hanoi have creak. The model follows two words of one woman (Kirby [2011](https://doi.org/10.1017/S0025100311000181), Figure 3, read by eye).

- The broken tone, as in *mã*, turns creaky about 75 ms into the vowel, for about 70 ms. Then the voice is plain again and high.
- The low glottalized tone, as in *mạ*, has about 100 ms of plain voice, then creak. At the end of a word the folds then shut.

Before a last *p t c ch* the low tone has no creak, as in Michaud (2004), cited by Kirby. Kirby also sees some uneven cycles late in the low falling tone, as in *mả*, and says that speakers differ. That tone has no creak here.

## Danish

Stød is a short stretch of creaky voice that belongs to some syllables and not to others: *hun*, “she,” lacks it and *hund*, “dog,” has it. It needs a long vowel, or a short vowel with a voiced consonant after it. The voice is plain and a little higher at first, and then uneven, weaker, and lower.

| Property | In the model | Source |
| --- | --- | --- |
| Where creak starts | About 65 ms after the vowel does | 60 ms on average, from 10 to 130 (Grønnum & Basbøll [2003](https://www.internationalphoneticassociation.org/icphs-proceedings/ICPhS2003/papers/p15_0455.pdf), who cite their work of [2002](https://www.isca-archive.org/speechprosody_2002/grnnum02_speechprosody.html)) |
| The same whether a vowel or a consonant carries it | Yes | Same papers |
| Where it ends | With the sound that carries it | *Ours*. They say only that it is strongest toward the end of the syllable |
| Lengths | See [typed words](text.md) | Fischer-Jørgensen [1987](https://tidsskrift.dk/ARIPUC/article/view/131884) |
| Pitch | See [pitch](pitch.md#danish) | The same |

Real stød varies a great deal. Vibration was uneven in 71 percent of about 1,700 words, and in the others the voice was only pressed or weaker. The model always creaks.

## Triqui

Triqui creaks before a last glottal stop, as in *chunh*, and around one between vowels, as in *páháj*. DiCanio ([2010](https://doi.org/10.1017/S0025100310000034)) describes this. A consonant that begins with a glottal stop, as in *ahníj*, starts in creaky voice too. In the model the voice turns creaky 30 ms before the sound, and a glottal stop between vowels is creaky all through (timing *ours*).

## Breathy voice

`CREAK` below zero is breathy voice, down to −1. The folds stay a little apart and close more softly, so the first harmonic is stronger and some breath can be heard.

Only Dinka uses it, where it tells words apart, as in *ròoor*, “forest,” and *rö̀oor*, “men.” A master’s thesis at the University of Edinburgh ([2012](https://era.ed.ac.uk/items/7ea4d484-78ed-47b8-8431-eeacac23da2a), Table 4.3) compared the first two harmonics in two speakers of Rek dialects. In the man the first was 4.9 dB stronger in breathy vowels than in the others, and in the woman 8.8 dB.

| Property | In the model | Source |
| --- | --- | --- |
| Pulse, Pink Trombone | Rounder and longer: Rd goes from 1.2 to 1.8 | Chosen so that the first harmonic gains 5 dB, as in the man |
| Pulse, VocalTractLab | The ends of the folds lie 0.2 mm farther apart | *Ours* |
| Breath | The glottis opens by 1.8 mm more while the vowel sounds, which leaves most of the voice | *Ours* |

The thesis calls the other Dinka vowels creaky, and Remijsen & Manyang ([2009](https://doi.org/10.1017/S0025100308003605)) call them modal, with a creaky or brassy sound. In the model their voice is plain. Hindi [bʱ] and Triqui [h] are breathy too, and there only the glottis opens.

## Limits

- **One kind of creak.** No regular fry, no doubled pulses, and no creak with an open glottis, as at the end of many English sentences.
- **Airflow does not change.** The [airflow model](airflow.md) sees only the opening of the glottis, so it does not know that creak lets less air through.
- **The pitch line** on the page has a gap where the voice creaks, because creak has no steady pitch.
- **Only K’iche’, Mohawk, Vietnamese, Danish, and Triqui creak so far.** The low Chinese tone is creaky for many speakers, and is not here.
- No language user or expert has judged it.

`node tests/creak.cjs` runs the checks.
