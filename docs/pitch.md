# Pitch

A gesture can move pitch, as it can move the lips. Every typed word on the [vocal tract page](http://dance.cormacleague.com/gl04/) uses this, and you can add a pitch gesture to any score.

**What this is evidence for.** The tests verify that pitch follows the equations and that the sound has the pitch asked for. The timing and size of the movements were set from published measurements, so agreement with those is a fit. No language user or expert has judged a word.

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

## Chinese

Each syllable has its own tone. A tone is one or two pitch gestures that share one clock, and it starts after the vowel does, as described under [timing](text.md#7-chinese-korean-and-thai-syllables). Before the first tone, pitch moves to where that tone begins (*ours*).

| Tone | Starts from | Targets, in semitones |
| --- | --- | --- |
| ˥ | +2.5 | +2.8 |
| ˧˥ | −0.6 | −0.5 for the first 32%, then +4.8 |
| ˨˩˦ | −1.7 | −5.5 for the first 43%, then +1 |
| ˨˩, before another tone | −1.7 | −5.5 |
| ˥˩ | +4.2 | +4.1 for the first 32%, then −7.6 |

We fitted these to the four curves in Figure 2 of [Xu (1997)](https://discovery.ucl.ac.uk/id/eprint/1561943/), read by eye: the syllable *ma* said alone by eight men. Zero is 111 Hz, the middle of their range. On *ma* the model's pitch stays within 0.3 semitones of the curves on average. **This is a fit, not a prediction.** A target can lie beyond the pitch that is reached, because the syllable ends first.

A syllable without a tone drifts slowly toward −1. Chen & Xu ([2006](https://doi.org/10.1159/000091406), abstract read) argue that it has a weak target in the middle of the range. How weak is *ours*.

## Thai

Each syllable has one of five tones, in semitones from the mid tone. The tone starts 50 ms after the vowel (see [timing](text.md#7-chinese-korean-and-thai-syllables)). The last column is the pitch that a long [maː] reaches at its end.

| Tone | Start | Targets | Turn, share of the rhyme | End |
| --- | --- | --- | --- | --- |
| Mid ˧ | 0 | 0 | | 0 |
| Low ˨˩ | −1 | −2.7 | | −2.7 |
| Falling ˥˩ | +2 | +3.4, then −6 | .67 | −2.8 |
| High ˦˥ | +.5 | +.5, then +3.5 | .37 | +3.2 |
| Rising ˩˩˦ | −1 | −3.3, then +3.4 | .59 | +1.8 |

The turns are those of one man in Mixdorff and others ([2002](https://www.isca-archive.org/icslp_2002/mixdorff02_icslp.pdf), Table 2). The sizes lie between two studies, because they differ. In Mixdorff the falling tone rises by about 3.3 semitones and returns to the middle. In Prom-on & Xu ([2012](https://www.isca-archive.org/tal_2012/promon12_tal.pdf), Table 3, three men and two women) it only falls, to about −4. Their targets, run through their own equation after a mid tone, end at −2.6, −4.1, +3.6, and +2.8 for the low, falling, high, and rising tone, if a syllable lasts 250 ms (*ours*). The high tone follows both. The rising tone of the model dips lower than theirs first, as in Mixdorff. **These are choices, not predictions.** A tone does not change before another one here, and each word is a flat statement.

## Kazakh

Kazakh is often said to have a pitch accent on its last syllable. One woman saying 271 words in a sentence did not have one: pitch was highest in the first syllable and lower after it (McCollum & Chen [2021](https://doi.org/10.1017/S0025100319000185), Table 14).

| Syllable | Measured, *ы* and *а* | In semitones, mean | Model |
| --- | --- | --- | --- |
| First | 252, 236 Hz | 0 | 0 |
| Middle | 219, 234 Hz | −1.3 | −1.3 |
| Last | 227, 219 Hz | −1.6 | −1.6 |

This is a fit, not a prediction. A word of one syllable sinks by the same amount within its vowel (*ours*). Her words stood inside a sentence. A word said alone may fall further.

## Hadza

Each syllable is high or low, and a long vowel can rise or fall (Harvey, Griscom & Coburn [2026](https://journals.flvc.org/sal/en/article/view/135198)). The model puts the two tones 4 semitones apart, as for Navajo. The size is *ours*. We found no published measurement, so we looked at the recordings that Cormac League segmented for a forthcoming chapter (Jeremy Coburn made them).

| Step to the last vowel (semitones) | Measured, median | Model |
| --- | --- | --- |
| From high to low, one man, nine words | −3.7 (from +0.3 to −8.4) | −4 |
| From low to low, two men, six words | −2.7 (from +3.1 to −4.8) | 0 |

So a good part of the step in the first row is pitch sinking at the end of a word. The model leaves that sinking out, and its tones may be too far apart.

## Pitjantjatjara

The first syllable of a word is a little higher than the rest. The size is from 28 speakers telling stories (Babinski [2026](https://doi.org/10.1017/S0025100325100832)). Read sentences of seven others also had the peak there (Tabain, Fletcher & Butcher 2014, as told in Tabain & Butcher [2014](https://doi.org/10.1017/S0025100314000073)).

| Value (semitones) | Measured | Model |
| --- | --- | --- |
| Highest pitch of the first vowel, above other vowels | 0.72 | 0.7 |
| How far pitch moves within a vowel | 1.6, in any vowel | 1 to 1.6, in the last one |

In the model the movement is a fall, and only the last vowel has it. That is *ours*: the study gives its size and not its direction. Words said alone often end low, and the sentences we saw plotted did too.

## Danish

In Copenhagen the stressed syllable is low, and pitch jumps up to the next one. The values are read by eye from plots of words in a sentence (Fischer-Jørgensen [1987](https://tidsskrift.dk/ARIPUC/article/view/131884), Appendix IV, Figures 1a to 2c), three speakers.

| Value, in semitones | Measured | Model |
| --- | --- | --- |
| From the stressed syllable up to the next, *bønner* | 3.2, 3.4, and 5.3 | 4.2 |
| How much higher a syllable with stød starts | About 2, or 20 Hz for four speakers | 2 |
| Rise inside a last stressed syllable without stød, *hun* | 2.5 to 3.5 | About 3 |

These are fits, not predictions. With stød, pitch falls by about 3 semitones more as the creak begins (*ours*), and the next syllable is high again. In longer words pitch sinks slowly after the high syllable. That it sinks is well known, and how fast is *ours*. The second part of a compound has no rise of its own, as in *smørrebrød*. Other Danish accents have quite different melodies.

## Greenlandic

No syllable is stressed. In a word said alone, pitch is high, low, and high on the last three beats, where a long vowel has two beats. The values are means of three words of one woman, in semitones from the start of the word, read by eye from a plot (Nagano-Madsen [1993](https://journals.lub.lu.se/LWPL/en/article/view/2510), Figure 1).

| Place | Measured | Model |
| --- | --- | --- |
| High, on the third beat from the end | +2.3 | +2.6 |
| Low, on the next | −1.4 | −1.4 |
| High, at the end | +4.5 | +5.0 |

That is a fit, not a prediction. Words with one or two beats keep the end of the pattern (*ours*). Inside a phrase the last rise is missing, and at the end of a sentence it is weak (same paper). The page says only single words, so neither is here.

## Vietnamese

Each syllable has one of six tones, or of two before a last stop. The values are in semitones from 158 Hz, the level tone of the one man in Kirby ([2011](https://doi.org/10.1017/S0025100311000181), Figure 2), read by eye. The tone starts 50 ms after the vowel, as in Thai.

| Tone | Start | Measured path | End |
| --- | --- | --- | --- |
| Level ˧ | 0 | Flat | 0 |
| Mid falling ˨˩ | −2.3 | −1.7 in the middle | −3.4 |
| Rising ˧˦ | −2 | Flat for half, then up | +2.2 |
| Low falling ˧˩ | −2.6 | Down throughout | −6.4 |
| Broken ˦ˀ˥ | +1.5 | +.4 in the middle, then up | +6 |
| Low glottalized ˧˨ˀ | −1.2 | Nearly flat, then creak | |
| Before a stop ˦˥ | +1 | +5.8 after 145 ms | +5.7 |
| Before a stop ˧˨ | −1.7 | Down slowly | −3.1 |

The model stays within .6 semitones of these paths on [maː] and [maːt̚]. That is a fit, not a prediction. In careful speech the low falling tone can rise again at its end (Kirby), which it does not do here. Real tones also pull on their neighbors. Here they do not. Two tones have [creaky voice](creak.md#vietnamese).

## Korean

Korean has no tones, but a phrase has a melody, and its start depends on the first consonant. Here a word is one phrase with a falling end.

| Part | Value | Basis |
| --- | --- | --- |
| Start after a tense or aspirated consonant, /s/, or /h/ | +2 semitones | Order from Jun ([2014](https://linguistics.ucla.edu/people/jun/papers%20in%20pdf/JUN-JKL14-FINAL.pdf)). The 4 semitones between the two are from Choi and others ([2020](https://doi.org/10.1371/journal.pone.0240682), according to PubMed) |
| Start after any other sound | −2 | The same |
| Second syllable | +3.5 | High in Jun. The size is *ours* |
| Last syllable | Falls toward −5 | Falls in Jun. The size is *ours* |

So *불*, *풀*, and *뿔* differ in pitch as well as breath.

## Stress

In English, German, Spanish, Portuguese, Italian, Greek, and Arabic, pitch rises for the stressed syllable and then falls. A word is said alone, as a short statement. That matters: in a question or in the middle of a sentence the same syllable can have another melody, or almost none. In spontaneous English, stress hardly changed pitch in the study below.

Two gestures do this, both timed with the stressed vowel. The first raises pitch. The second lowers it, so its start sets the peak.

| Language | What was measured | Source | In the model |
| --- | --- | --- | --- |
| English | The peak comes 174 ms into the stressed syllable, 66% of its length, in 12 speakers | Grabe ([1998](https://www.phon.ox.ac.uk/files/people/grabe/thesis.html), Chapter 4, Table 1) | 178 ms. Set |
| English | Men's stressed vowels are about 2.9 semitones above unstressed ones in word lists, by eye from Figure 1. Women's differ less | Eriksson & Heldner ([2015](https://www.isca-archive.org/interspeech_2015/eriksson15_interspeech.html)) | 2.7 in *banana*. Fitted |
| German | The peak comes 205 ms in, 98% of the syllable | Grabe, the same table | 207 ms. Set |
| Spanish | In words alone, men's stressed vowels are 5 semitones above the others and nearly level. At the end of a word they fall by 2.5 | Yao ([2014](https://doi.org/10.3989/loquens.2014.011)), two men | 4.7, level, and 2.5. Fitted |
| Portuguese | The standard deviation of pitch within a stressed vowel is 1.1 semitones, or 2.0 at the end of a word | Barbosa and others ([2013](https://www.isca-archive.org/interspeech_2013/barbosa13_interspeech.html)), word lists | 1.2 and 2.0. Fitted |
| Greek | A high accent on the stressed syllable, then low, as in English statements. No sizes | Baltazani ([2003](https://www.isca-archive.org/eurospeech_2003/baltazani03_eurospeech.html)) | The English values (*ours*) |

- **German falls get cut short.** Grabe found that a short vowel leaves German speakers no time to fall, while English speakers fall faster. We did not set this. It follows from the late peak: *Schiff* falls less than 40% as far as *schief*. The English half is missing, because the model does not fall faster in a short vowel.
- **A secondary stress before the main one** is as high as the main one, as in *information*. Eriksson & Heldner found no difference between the two overall. One after the main stress stays low (*ours*).
- **Before the stress** pitch stays at the chosen frequency, and it starts to rise 60 ms early (*ours*). The German size is the English one (*ours*).
- **After the stress** Portuguese vowels are too level. Barbosa and others measured a standard deviation of 1.3 semitones there, and the model gives about 0.2.

**Italian** pitch peaks at the end of the stressed vowel and then falls. Gili Fivela ([2002](https://mail.sprosig.org/sp2002/pdf/gili.pdf)) measured this in plain statements from three speakers in Pisa. The peak came 2 ms after the vowel on average, and pitch was low 160 to 205 ms later. The model was set to that. The sizes, +2.5 and −3 semitones, are *ours*. In other cities statements are described with an earlier fall, inside the stressed syllable, so this is one variety and not a rule for all of Italy.

**Arabic** pitch rises on the stressed syllable and falls after it. In Egyptian Arabic almost every content word has such a rise (Hellmuth [2007](https://eprints.whiterose.ac.uk/43996/)). Hellmuth ([2006](https://www.sfb632.uni-potsdam.de/downloads/publications/D2_Hellmuth%202006.pdf), Figure 4) measured the range within a word for six speakers. Read by eye, their means run from about 1.5 to 6 semitones in words under contrast, with an average near 3.7. The model gives about 3.7. That was fitted. The time of the peak, late in the stressed syllable, is *ours*.

**Turkish** pitch rises on the stressed syllable. Pycha ([2006](https://linguistics.berkeley.edu/phonlab/documents/2006/Pycha_UCPLAR2006.pdf)) recorded five speakers. With stress on the last syllable, its peak was 17% above the vowel before, or 2.7 semitones, and pitch stayed nearly level to the end. With earlier stress the difference was 36%, or 5.3 semitones, and pitch then fell sharply. The model gives 2.6 and about 5. Both were fitted. Her words stood inside a sentence. A word said alone may fall at its end, and the model leaves that out.

**Navajo** has a tone on every syllable. High and low are 4 semitones apart, +2 and −2. In McDonough ([2019](https://www.sas.rochester.edu/cls/assets/pdf/working/fall-19/5mcdonoughthirdpaper.pdf), Figure 2) the low syllables of *sitsilí* lie near 189 Hz and its high one near 240, read by eye, or about 4 semitones. The paper found no pitch movement that belongs to the sentence, in statements or in questions, so the model adds none. A new target starts with the vowel of each syllable whose tone differs from the one before (*ours*). Pitch drifts down over a sentence in the figure, and is slightly lower after some consonants. The model leaves both out.

**Yoruba** has a high, mid, or low tone on every syllable: +2.3, 0, and −2.9 semitones. Shittu ([2022](https://al-kindipublisher.com/index.php/ijllt/article/view/4220), Table 3) measured a man and a woman, three tones on seven vowels. From mid to high was 2.5 semitones for him and 2.0 for her, and from low to mid 3.2 and 2.7. We use the means. That is a fit, not a prediction. A new target starts with its vowel, as in Navajo (*ours*), so pitch glides from one tone to the next. A very short vowel ends before its tone is reached, as in the second syllable of *oúnjẹ*. Pitch does not drift down over the word.

**Māori** pitch rises on the stressed syllable and falls after it. Statements are described with a high peak on the main stress and a fall to low (Biggs, Bauer, and de Lacy, in Thompson and others [2011](https://www.isca-archive.org/interspeech_2011/thompson11_interspeech.html)). We found no measured sizes, so +2.5 and −3 semitones are *ours*. That study also found that the peak was often somewhere else in the phrase.

**Quechua** pitch rises on the stressed syllable and falls after it. O'Rourke ([2009](https://doi.org/10.1017/S0025100309990144)) recorded four men from Cuzco reading statements. We use the last word of the sentence. Its peak always came inside the stressed syllable, 50 to 85 ms before the syllable ended, 69 on average. The rise was 1.9 to 4.1 semitones, 2.7 on average, and the fall to the end 2.9 to 8.6, 5.8 on average, read by eye from Figure 21. The model gives 69 ms, 2.5, and 5.5 over six words. That is a fit. We have read the pages with these results, not the whole paper.

**Polish** pitch rises on the stressed syllable and then falls. Studies reviewed by Oliver & Grice ([2003](https://www.internationalphoneticassociation.org/icphs-proceedings/ICPhS2003/papers/p15_2027.pdf)) agree that pitch marks the main stress. The sizes, +3 and −3 semitones, and the time of the peak are *ours*. In a word that begins with four consonants the peak is timed from the vowel.

**Hindi** pitch starts low, rises toward the last syllable, and falls in its vowel. Genzel & Kügler ([2010](https://www.isca-archive.org/speechprosody_2010/genzel10_speechprosody.pdf)) found that most phrases in Hindi start low and rise to a high near their right edge, and that a statement ends low. A word said alone is one phrase here. The paper gives no sizes for single words, so they are *ours*: 1.5 semitones below the middle at the start, 3 above it at the top, and 4 below at the end. Hindi has word stress, but it is weak and studies disagree on its place, so the model leaves it out.

**K’iche’** pitch rises into the stressed syllable and then falls. Wood ([2020](https://elizabethawood.github.io/files/Wood2020.pdf)) reports that Baird (2014) measured a rise there in three other dialects. We have not read that study. In Chichicastenango a phrase that is finished ends low ([Wood 2024](https://elizabethawood.github.io/files/Dissertation_Wood_final.pdf)). The sizes, +3 and −3 semitones, are *ours*.

**Mohawk** writes the pitch of its stressed vowel. We measured 18 words said by Tekahawáhkwen Onwá:ri McDonald in the recordings of the [Kanien’kéha language profile](https://languageprofiles.ca/home/kanienkeha/), six for each accent. Numbers are medians in semitones from the vowel before the stress. We have not heard from anyone whether our readings are right.

| Accent | At 5, 50, and 95 percent of the vowel | Last vowel | Model |
| --- | --- | --- | --- |
| Rising, *á:* | 2.8, 3.7, 2.0 | −3.5 | 3.4, 4.3, 0.8, then −3.8 |
| Falling, *à:* | 1.1, 2.4, −0.8 | −4.1 | 3.0, 1.4, −3.1, then −4.0 |
| High, *á* | 2.3, 4.2, 4.7 | see below | 3.6, 4.4, 4.4, then −3.9 |

The falling accent falls further and sooner in the model. That makes the two long accents easier to tell apart, and is *ours*. In the first syllable, as in *ì:’i*, there is no vowel before it to rise from, so pitch starts high and falls. That is *ours* too, since the table does not separate such words. After a high accent the last vowel was even higher in three of the six words, and low in the others. The model always ends low.

**Indonesian** pitch is *ours*: 2 semitones up on the syllable before the last, or on the last if the one before has [ə], and 4 down at the end, as in a statement. The man in the recordings of Soderberg & Olson ([2008](https://doi.org/10.1017/S0025100308003320)) mostly lets his pitch rise through each word instead, which may be how he reads a list. Studies disagree on whether Indonesian words have any stress.

**Tagalog** pitch follows the one speaker of Zuraw & Roca ([2025](https://doi.org/10.1017/S0952675725000041), Figure 1), read by eye. In *ábot* it starts high, near 220 Hz, and drops to about 170 right after the stressed vowel. In *abót* it stays near 213 to the middle of the last vowel and then falls to 172. That is 4 to 5 semitones. In the model *ábot* goes from +2 to −3, and *abót* from +2 to −2.3, with the fall at the same places. In a short open syllable such as *basâ* there is no room, and the fall is cut off halfway. Two other speakers in running sentences also moved their pitch at the stressed syllables (Sabbagh, [manuscript](https://websites.uta.edu/sabbagh/files/2021/06/Tagalog_Prosody1.pdf)). The fit is to two words, and how it carries over to others is *ours*.

**Kabardian** pitch peaks on the stressed syllable, and statements fall to the end (Applebaum & Gordon ([2007](https://icphs2007.de/conference/Papers/1279/1279.pdf))). The sizes are from two sentences there, read by eye: one rises from about 170 Hz to 213 on the stressed syllable and ends near 145, and in the other a last stressed vowel falls from about 180 Hz to 130. That is about 4 semitones up and 6 down. The model goes from 0 to about +3.5 to +4 and down to −3. A last stressed vowel has the whole fall, as the paper describes. How a single word said alone differs from these sentences is not shown, so that is *ours*.

**Armenian** pitch falls through the stressed vowel (Seyfarth and others ([2024](https://doi.org/10.1017/S0025100323000130))). In their sentences one speaker of Yerevan said *ճակատ*, forehead, with pitch that starts the stressed vowel about 2 semitones above where it ends (Figure 12, read by eye). When the word was the important one, stressed vowels averaged 181 Hz and the others 169, which is 1.2 semitones (Figure 10). Statements end low. The model rises to about +1.3 and ends near −2.3. The word said alone is the whole statement in the model, so it falls further than in the plot. How far is *ours*.

**Triqui** has nine tones. The pitch of each was measured in six speakers ([DiCanio 2008](https://www.acsu.buffalo.edu/~cdicanio/pdfs/DiCanio_dissertation_papersaver.pdf), Chapters 6 and 7), and we read it by eye from the plots. Zero is 168 Hz, between the two middle tones, in semitones.

| Tone | Open vowel | Before [h] | Before [ʔ] |
| --- | --- | --- | --- |
| ˦ | +2.7, level | +3.2 falls to +1 | none in plain words |
| ˧ | +1.7 to +0.8 | +1.5 to 0 | +1.5 to +0.3 |
| ˨ | −0.5 to −1.1 | 0 to −2 | −1.6 to −3.4 |
| ˩ | −1.3 to −2.5 | −2.6, level | −2 to −4.7 |
| ˦˧ | +3.4 falls to +1.1 | | |
| ˧˨ | +1.8 falls to −0.2 | | |
| ˧˩ | +0.7 falls to −3.3 by the middle | | |
| ˧˥ | | +3.9 rises to +5.8, then +4.8 | |
| ˩˧ | | −1.5 rises to +1.4 | |

On average the model stays within 0.5 semitones of each line while the voice sounds. It has one pitch range for everyone, and a last [h] and [ʔ] get no pitch of their own. Level tones sound the same before the last syllable, which is *ours*. So are ˦ before [ʔ], which the language has only in some verb and noun forms, and ˦˧ and ˧˨ before [h].

**Mapudungun** pitch is highest in the stressed syllable. We read it by eye from four words that one man said alone (Molineaux ([2017](https://doi.org/10.1177/0023830916628899)), Figure 1). Zero is 155 Hz, in semitones.

| Word | Read | Model |
| --- | --- | --- |
| *fillkuñ*, last syllable closed | −2 at the start, +8 at the start of the last vowel, falls to −2 by its end | rises from 0 to +7, falls to 0 |
| *domo*, stress first | −3 at the start, +4 in the first vowel, falls to −6 | +1, +4, falls to −3 |
| *kofke*, last syllable open and stressed | −1 in the first vowel, +6 to +8 in the last, no fall | 0, +7 to +8 |
| *mawün*, last syllable closed | 0, +7 early in the last vowel, falls to −3 | 0, +5, falls to −2 |

Over all points the model is off by 2.2 semitones on average, after a shift of the whole line. We follow *kofke* and let pitch stay high in a stressed last vowel with nothing after it, which rests on that one word. In a word of one syllable pitch falls, which is *ours*.

**Dinka** has four tones on the last syllable of a word. Remijsen & Manyang ([2009](https://doi.org/10.1017/S0025100308003605)) draw each as one man says it at the end of an utterance (Figure 3a), and we read the lines by eye. Zero is 110 Hz, in semitones.

| Tone | Read, from the start of the vowel |
| --- | --- |
| High | +1, up to +2 after 115 ms, then +1 |
| Falling | +2, up to +3 after 45 ms, then down to −2 after 190 |
| Low | +1, level for 90 ms, then down to −3 |
| Rising | −1, then level just below zero |

The model is within 1 semitone of each line on average. In this place the rising tone does not rise. It is level, in the middle of the voice, and it rises only when other words follow. The model always says a word alone, so it has the level kind.

**Mongolian** has no stress that tells words apart. Pitch rises over the first two beats of a word, and a long vowel has two beats. We follow two words of one speaker, read by eye from [slides by Anastasia Karlsson](https://konferens.ht.lu.se/fileadmin/user_upload/conference/waatisp/presentations/karlsson/karlsson.pdf). Zero is 102 Hz, in semitones.

| First vowel | Read | Model |
| --- | --- | --- |
| Long | +3.4 at the start, up to +4.3, then down to −2.5 in the last syllable | +1.5 to +2.3, up to +4.3, then −1.2 to −1.9 |
| Short | 0, down to −0.7, then +1.8 and down to −2.4 in the last syllable | +0.5, down to −0.6, then +1.3 and −1.8 to −2.2 |

Words of one syllable, and of three or more, are *ours*: the same rise, and a fall in the last vowel. Inside a sentence pitch is different, and often highest in the last syllable of each word.

**Guaraní** has one pitch pattern for stress: high, a dip just before the stressed syllable, and high again in it. Jun & Zubizarreta ([2022](https://www.isca-archive.org/interspeech_2022/jun22_interspeech.html)) describe it, and we read two words of one woman by eye from Figures 1 and 2. Both words have an ending, *-pe*, and close the sentence. Zero is 200 Hz, in semitones.

| Place | Read | Model |
| --- | --- | --- |
| Start of *aguara-pe* | +4.9 | +4.9 |
| Dip before the stressed syllable | −0.9 | −0.9 |
| Top of the stressed syllable | +4.5 | about +3 |
| End | −0.9 to −1.8 | −1 to −2 |

With only one syllable before the stress, pitch starts lower, at +2.8. In a word that ends in its stressed syllable the last fall is in that vowel, which is *ours*. In the middle of a sentence pitch stays up at the end of a word, and younger speakers can leave out the first high part.

**Basque** pitch is *ours*. It starts at 0, rises by 3 semitones to the stressed syllable, and ends 3 below the start. We found no measured pitch for Mixean or its neighbors. Studies of pitch exist for western and central varieties, which place their accents by other rules.

**Nahuatl** of Oapan has both stress and high tones. Guion, Amith, Doty & Shport ([2010](https://doi.org/10.1016/j.wocn.2009.03.006)) give the mean pitch of six speakers in words of three syllables (Figure 4b, at the end of a phrase). We read it by eye, in semitones from 140 Hz at the middle of each vowel.

| Word | Read | Model |
| --- | --- | --- |
| No tone, as *kokoxki* | −0.9, +1.5, −1.0 | −0.9, +1.5, −1.0 |
| Tone, then a short vowel, as *montahtli* | +0.9, −0.6, +0.8 | +0.9, −0.8, +0.8 |
| Tone, then a long vowel, as *kihkīskētl* | +0.9, +1.4, −0.3 | +0.9, +1.3, −0.4 |

The steps are small because they are means over women and men. Longer words use the same levels, which is *ours*, and so is the fall in a word of one syllable. In the middle of a phrase, pitch moves less on the last syllable, which the model leaves out.

**Tamil** has no strong stress: Balasubramanian ([1972](http://hdl.handle.net/1842/23695)) hears all syllables as about equal. In a statement, pitch climbs step by step to the second-to-last syllable and falls in the last. A word said alone can also stay level or only fall, and a question rises. We read the curves on pages 554 to 561 by eye: they start near 130 to 150 Hz, peak near 175 to 205, and end near 120 to 165.

In semitones from 140 Hz, the model starts near −0.6, climbs to about 3.8 and ends near −2.3. A word of one syllable starts higher and falls, which is *ours*.

**Haitian Creole** has stress on the last syllable of a word. [Teixeira Kalkhoff](https://alexander.teixeirakalkhoff.eu/wp-content/uploads/2019/01/Teixeira-Kalkhoff_HC-prosody-working-hypothesis-1.pdf) studied one speaker. Inside a sentence pitch often rises there. At the end of a statement it falls: in Figure 2, *kiltivab* “cultivable” stays near 175 Hz and ends near 150. We read that by eye. A word said alone is the end of a statement, so the model stays level, 0.4 semitones above 175 Hz at the start, and ends about 2.7 below.

**Tok Pisin** marks stress mainly with high pitch. [Faraclas 1987](https://www.coli.uni-saarland.de/groups/FK/speech_science/icphs/ICPhS1987/11_ICPhS_1987_Vol_6/p11.6_169.pdf) studied 30 speakers from Wewak, and reports that Wurm heard this in the Eastern Highlands: a statement begins at a middle to low pitch, rises to high, falls a little over each stressed syllable, and ends low. In Wewak many words lose their stress inside a sentence. A word said alone keeps it in the model. Pitch rises to the stressed syllable, comes down in the next one, and ends low. The sizes, 3 semitones up and 3 below the start, are *ours*.

**Irish** pitch peaks early. In Cois Fharraige, in Connemara, the peak of the last accent in a sentence is at the start of the accented syllable, and it stays there whether none, one or two syllables follow ([Dalton & Ní Chasaide 2005](https://www.isca-archive.org/interspeech_2005/dalton05_interspeech.html), two women). A low pitch comes after it. We say a word alone in that way: pitch is highest where the stressed vowel starts and falls from there. The size, 3 semitones up and 4 below the start, is *ours*.

**Even** pitch is *ours*. We found no study of it. Novikova calls the first syllable prominent (in [Aralova 2015](https://www.fon.hum.uva.nl/archive/2015/2015-PhD-NataliaAralova.pdf)), so we put the highest pitch there, 2 semitones up, and let it fall to 3 below the start at the end of the word.

**Nungon** pitch is highest on the stressed syllable, and statements fall (Sarvasy [2014](https://doi.org/10.25903/7d6p-6746), chapter 2). The size is from one plot there, read by eye: *yuugok* goes from about 221 Hz to about 171, which is 4.4 semitones, and starts high on its stressed first syllable. The model goes from about +2 to −2.6 in such words. In a last stressed vowel the fall begins once the vowel sounds, so a short one before a stop is cut off on the way down. That, and how the fall carries over to other words, is *ours*.

**Tashlhiyt** has no word stress. Pitch rises to one peak near the end of a phrase and then falls. Grice and others ([2011](https://www.internationalphoneticassociation.org/icphs-proceedings/ICPhS2011/OnlineProceedings/RegularSession/Grice/Grice.pdf)) and Röttger and others ([2012](https://www.isca-archive.org/speechprosody_2012/rottger12_speechprosody.pdf)), with three speakers each, find it on the center of a syllable that is a vowel, nasal, *l*, or *r*. Open sounds, heavy syllables, and the right edge attract it, and speakers differ. The model takes the simplest rule that fits: the last vowel, or in a word without one the last center that is a nasal, *l*, or *r*. In words with none of these the speakers' peaks were on the word before, on a short vowel between consonants, or missing. The model puts it on the last voiced center (*ours*). A word without voice has no pitch. The sizes, +3 and −3 semitones, are *ours*. When voiceless consonants end the word, the fall is cut off, as in the second study.

**Hawaiian** uses the pitch of Māori, a relative, with the peak on the main stress (*ours*). We found no measurements of Hawaiian pitch.

**Russian** pitch rises to the stressed syllable and falls from it. Makarova ([2007](https://cla-acl.artsci.utoronto.ca/pdfs/actes-2007/Makarova.pdf)) recorded five women saying 22 words of three syllables, each with its stress on the second, alone and as statements. The model says six such words, as *малина*. All pitches are semitones below the peak.

| | Measured | Model |
| --- | --- | --- |
| Where the peak comes in the stressed vowel (0 is its start, 1 its end) | 0.34 | 0.28 |
| Start of the word | −4.3 | −4.4 |
| Start of the second consonant | −1.9 | −2.3 |
| Start of the stressed vowel | −1.0 | −0.4 |
| End of the stressed vowel | −5.3 | −4.7 |
| Start of the last vowel | −7.5 | −7.4 |
| End of the word | −9.2 | −9.7 |

This is a fit, not a prediction. The peak (266 Hz) and the two values from the end of the stressed vowel to the start of the last are given in the text. The others are read by eye from Figure 2. The highest and lowest targets are +5.5 and −5.5 semitones. The peak also moved from speaker to speaker, from before the stressed syllable to halfway through its vowel. Questions peak near the end of that vowel, and exclamations go higher. The model says statements only. In a word of one syllable, or with the stress on the first, less of the rise can be heard (*ours*).

**Georgian** pitch rises on the first syllable and falls to the end. In words said alone, one speaker had a peak there, 2.64 semitones up on average (Selmer 1935, as cited by Borise [2019](https://lnborise.github.io/assets/Borise_PDA_GeorgianStress.pdf)). The model gives 2.62 over six words, which is a fit. The last fall is low in statements (Vicenik & Jun 2014, as cited by Borise), and its size, −3, is *ours*. Inside a sentence Georgian sounds different: most words start low and end high. The model does not do sentences in Georgian.

**Swahili** pitch rises on the last syllable but one and then falls. The sizes, +2.5 and −3 semitones, are *ours*.

**Xhosa** has high and low tones, 4 semitones apart as in Navajo (*ours*), and falling ones. They sound only if you type them, because the spelling leaves them out. Without them pitch falls from the long vowel to the end by about 4 semitones (*ours*). A consonant with slack voice, such as *bh*, makes its syllable start 1.5 semitones lower. That such consonants lower pitch is well known. The size is *ours*.

**Estonian** pitch helps to tell long from overlong. In short and long words it rises through the stressed vowel, peaks near its end, and falls after it. In overlong words the peak comes in the first third (Mihkla & Kalvik [2011](https://www.internationalphoneticassociation.org/icphs-proceedings/ICPhS2011/OnlineProceedings/RegularSession/Mihkla/Mihkla.pdf)). The model peaks at 81%, 80%, and 31% of the first vowel in *tada* and the same with [ɑː] and [ɑːː].

| Fall inside an overlong vowel | Semitones |
| --- | --- |
| Measured in fluent speech (Mihkla & Kalvik) | 3.1 |
| Contour made for a listening test (Meister & Meister [2012](https://www.isca-archive.org/interspeech_2012/meister12_interspeech.pdf)) | 3.6 |
| Model | 2.8 |

The rise of about 3.5 and the end 4.5 below the start also follow that contour, from 130 to 160 to 100 Hz. The model was set to match these. In a word such as *katte*, where the consonant is overlong, the fall begins inside the short vowel and goes on through the closure (*ours*).

**Finnish** pitch rises over the first beat of the word and falls over the second, whatever syllables those are. Suomi and others ([2001](https://journals.lub.lu.se/LWPL/article/view/2391)) measured this for accented words. So pitch falls in the second syllable of *tuli* but already inside the first vowel of *tuuli*. We set the timing from their text and Figures 1 and 2. The figures give changes in hertz without a starting value, so the sizes, +2 and −4.5 semitones, are *ours*.

**French** has no word stress. Pitch is high on the syllable before the last and falls over the last one, the pattern that Jun & Fougeron ([2002](https://sunahjun.humspace.ucla.edu/pdf/Probus-French.pdf)) describe for the end of a statement. The sizes, +2 and −4 semitones, are *ours*.

## Limits

- **An accent on the last beat is not heard,** because nothing follows it. Real speakers show it on a following particle, such as *ga*.
- **No downward drift** through a word, and no effect of consonants or vowels on pitch.
- **Voice quality does not change** with pitch.
- **Neighboring tones affect each other** only because pitch takes time to move. Speakers also raise a high tone before a low one.
- **No creaky voice** in the low Chinese tone, although many speakers have it. The model can [creak](creak.md), but only K’iche’ and Mohawk use it so far.
- **One accent pattern for Japanese, Tokyo.** Other regions differ.
- **One melody for stress,** that of a word said alone as a statement.

`node tests/japanese.cjs`, `node tests/chinese.cjs`, `node tests/korean.cjs`, and `node tests/stress.cjs` run the checks.
