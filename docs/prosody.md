# Prosody Studio

GL-10. How speakers group words into phrases and put one word in focus, in Korean and French, and a demonstration of speech rhythm. Code: `text/phrase.js` (PHRASE/1), `gl10/rhythm.js` (RHYTHM/1), `gl10/`.

**Status.** The lengths and the size of focus were set from published studies, so they match those studies by construction. Tests check the arithmetic. Nothing here has been compared with recordings of our own, and no listener has judged the sound.

## Words we use

- **Accentual phrase (AP).** A small group of words with its own rise in pitch. Marked `|`.
- **Intonational phrase (IP).** A larger group, made of APs, with a longer end and a final fall or rise. Marked `‖`.
- **Focus.** Special prominence on a word, for example to correct someone.
- **Semitone (st).** A step of pitch. Twelve make an octave.

## What studies found

We read all of these in full except those marked †, which we read as abstracts. "By eye" means that we read a value from a figure, so it is approximate.

### Korean (Seoul)

| Topic | Finding | Source and speakers | In the model |
| --- | --- | --- | --- |
| Melody of an AP | Low, high, then low, high. It starts high after a tense or aspirated consonant, /s/, or /h/. Shorter phrases lose the middle tones | [Jun (2000)](https://linguistics.ucla.edu/people/jun/ktobi/k-tobi.html), labelling guide | Followed. Sizes are ours |
| End of an AP | Marked by tone. No reliable lengthening | Jun (2000) | No lengthening |
| End of an IP | The last syllable is longer. The vowel lasts about twice as long | Jun (2000); [Jun (2014)](https://linguistics.ucla.edu/people/jun/papers%20in%20pdf/JUN-JKL14-FINAL.pdf), a review | Last syllable × 1.5, which roughly doubles its vowel |
| Focus and phrasing | The focused word always began a new phrase, often an IP | [Jeon and Nolan (2017)](https://doi.org/10.5334/labphon.48), 4 | It begins an AP |
| Focus and pitch | The peak was higher in all speakers: 1.2, 3.7, 3.7, 5.6, 5.5 st, by eye | [Jun and Lee (1998)](https://www.isca-archive.org/icslp_1998/jun98_icslp.html), 5 | 3.8 st in the first example, 2.4 to 3.8 st over every word of the three examples |
| Focus and length | First syllable + 27%, inner + 14.3%, last + 25% | Jeon and Nolan (2017), 4 | The same |
| | Not every speaker lengthened the focused word | Jun and Lee (1998), 5 | Not modeled |
| Phrasing after focus | From complete joining into the focused phrase to almost none, depending on the speaker | Jun and Lee (1998), 5 | A choice on the page |
| Length after focus | 94.1% of neutral, on average in statements | Jun and Lee (1998), 5 | 94% |
| | No shortening | Jeon and Nolan (2017), 4 | Disagrees |
| Later peaks in a neutral sentence | Second peak lower than the first by 1.2 to 6.9 st, median 2.4, by eye | Jun and Lee (1998), 5 | 2.4 st |

### French

| Topic | Finding | Source and speakers | In the model |
| --- | --- | --- | --- |
| Melody of an AP | Low, optional early high, low, final high. Short phrases often keep only the final rise | [Jun and Fougeron (2002)](https://sunahjun.humspace.ucla.edu/pdf/Probus-French.pdf) | The early high appears from four syllables on, in the last phrase of a statement from three, and in a phrase of three with the focus next to it. Sizes and these limits are ours |
| Size of an AP | About 3.5 to 3.9 syllables on average | Jun and Fougeron (2002) | You choose |
| End of an AP and IP | Unaccented 150 ms, AP-final 203, IP-final 312. Ratios 1.35 and 2.08. By eye | [Jun and Fougeron (2000)](https://sunahjun.humspace.ucla.edu/pdf/Jun_Fougeron%20in%20Botinis.pdf), 3 | The same ratios |
| | AP-final + 31.5%, IP-final only + 36.3% | [Dohen and Lœvenbruck (2004)](https://doi.org/10.21437/Interspeech.2004-296), 1 | Disagrees for the IP |
| Focus and pitch | Peak + 20%, or 3.2 st. Peaks before it − 17.3%, or 3.3 st | Dohen and Lœvenbruck (2004), 1 | Targets move by the same amounts. The heard difference is 2.3 st for the first word of each sentence that has a rise of its own, because its peak is already high, and up to 6.9 st for a last word, which otherwise falls |
| Place of the peak | First syllable of the word, last, or both. First was more common | Jun and Fougeron (2000), 5 | First. Last in a question |
| Focus and length | Focused syllables + 33.7%, the syllable before + 20% | Dohen and Lœvenbruck (2004), 1 | The same |
| | First sound of the focused word + 59% | Dohen and Lœvenbruck (2004), 1 | Not modeled |
| After focus | Low and flat in statements. High and flat, then a final rise, in questions. Lengths stay, phrase ends included | Both studies | The same |
| Splitting before focus | A focused object was split from its verb in 62.5% of cases | Dohen and Lœvenbruck (2004), 1 | Always split. Articles stay with the word |

### Not reviewed yet

English, Standard Chinese, Japanese, and Spanish. The lab makes no claims about phrasing or focus in these languages.

## The model

**Plan.** Every word is planned as in [From spelling to movement](text.md). In Korean, sound changes such as voicing between vowels apply inside an AP. In French, a final consonant moves to a following word that starts with a vowel, unless an IP boundary comes between. Liaison is left out.

**Length.** Boundaries and focus slow the clock that runs the whole utterance, so gestures that overlap stretch together. The idea is the π-gesture of [Byrd and Saltzman (2003)](https://doi.org/10.1016/S0095-4470(02)00085-2). Theirs rises and falls smoothly. Ours holds one rate, then switches. Focus slows a whole syllable. A boundary slows its last syllable from 110 ms after its start, so that mostly the vowel stretches. The 110 ms is ours.

**Pitch.** Each tone is a pitch gesture tied to the vowel of its syllable. It aims at a target and holds it until the next tone. All pitch gestures have the same speed, so in short syllables pitch falls short of its target. This lowers neutral peaks more than focused ones. We set the Korean focus target 2.8 st higher so that the peak you hear is about 3.8 st higher.

| Target, in st from the speaker's middle | French | Korean |
| --- | --- | --- |
| Low | −2 | −2 |
| High start (Korean) or early high (French), in the first phrase. Later ones shrink with the other highs, and focus raises them too | 2 | 2 |
| First high of the sentence | 3 | 3.5 |
| Each later high, as a share of the one before, measured from the low | 0.8 | 0.45 |
| Added by focus | 3.2 | 2.8 |
| End of a statement, of a question | −5, +5 | −5, +5 |

In a Korean statement the final fall starts 60 ms into the last vowel, or 150 ms when a focused word of two syllables ends the sentence, to leave room for its rise. Both are ours, at the speed before slowing.

Limits: 14 syllables and 6 s. No pauses, no strengthening of consonants at the start of a phrase, and no change in loudness or voice quality. French is slower here than in the studies (247 ms for an ordinary syllable, against 150), so compare the proportions, not the milliseconds.

## Does speech keep a beat?

A demonstration. It is not evidence for any theory of rhythm.

**The claims.** In the strict sense, stress timing means equal time between stresses, syllable timing equal syllables, and mora timing equal moras. Measurements do not support this:

- [Nolan and Jeon (2014)](https://doi.org/10.1098/rstb.2013.0396) review the evidence and find that durations do not confirm equal units.
- [Arvaniti (2009)](https://doi.org/10.1159/000208930)† finds popular rhythm measures unreliable, and argues that timing and rhythm should be kept apart (according to PubMed).
- [Warner and Arai (2001)](https://doi.org/10.1121/1.1344156)† find that in spontaneous Japanese the number of moras predicts word length much less well than in careful speech, with no sign that sounds adjust to keep moras equal (according to PubMed).

**The data.** Time from one stress to the next, for groups of *n* = 1 to 4 syllables. These are Eriksson's lines through Dauer's averages, as given by [O'Dell and Nieminen (1999, Table 1)](https://www.internationalphoneticassociation.org/icphs-proceedings/ICPhS1999/papers/p14_1075.pdf). They are averages of averages, so they hide how much single groups vary.

| Language | Line (ms) | Relative strength *r* |
| --- | --- | --- |
| English | 201 + 102*n* | 1.97 |
| Thai | 220 + 97*n* | 2.27 |
| Spanish | 76 + 119*n* | 0.64 |
| Greek | 107 + 104*n* | 1.03 |
| Italian | 110 + 105*n* | 1.05 |

Strict stress timing would be flat, and strict syllable timing would pass through zero. None is either.

**The clocks.** After O'Dell and Nieminen (1999), a stress clock θ₁ and a syllable clock θ₂ pull on each other:

θ₁′ = ω₁ + H(φ),  θ₂′ = ω₂ − *r* H(φ),  φ = θ₂ − *n*θ₁

When they lock, the time from stress to stress is *a* + *b n*, with *r* = *a*/*b*. The slider sets *r*. Lengths are scaled so that a group of 2.5 syllables always takes 456 ms, as in English (ours). A straight line can come from other causes, such as a longer stressed syllable, so the fit does not show that speakers have such clocks. The clicks share each group equally among its syllables, which is ours too. The lines say nothing about it.

**Moras.** Three Japanese words of four moras come out at 758 to 806 ms. That is not a result. The word planner gives each mora 162 ms ([text.md](text.md)).

## Checks

`node tests/prosody.cjs` checks:

- syllable lengths against the ratios above;
- that focus raises the peak, adds a boundary, and flattens what follows;
- tones in statements, questions, and phrases of each length;
- that each example runs, is voiced, and rests at both ends;
- that the two clocks, solved step by step, settle on the published lines to within 0.5 ms;
- both strict extremes, the Japanese words, and errors for bad input.
