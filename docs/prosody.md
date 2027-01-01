# Prosody Studio

GL-10. How speakers group words into phrases and put one word in focus, in Korean, French, English, Spanish, Greek, German, Japanese, and Chinese. The words of one language can take the prosody of another, except where pitch is part of the word. It also has a demonstration of speech rhythm. Code: `text/phrase.js`, `text/tobi.js` (PHRASE/3), `gl10/rhythm.js` (RHYTHM/1), `gl10/`.

**Status.** The lengths and the size of focus were set from published studies, so they match those studies by construction. Tests check the arithmetic. Nothing here has been compared with recordings of our own, and no language user or expert has judged the sound.

## Words we use

- **Accentual phrase (AP).** A small group of words with its own rise in pitch. Marked `|`.
- **Intermediate phrase (ip).** The small group in English, Spanish, Greek, and German. It has at least one stressed word. Also marked `|`.
- **Intonational phrase (IP).** A larger group, made of small ones, with a longer end and a final fall or rise. Marked `‖`.
- **Phonological phrase.** The small group in Chinese. Also marked `|`.
- **Fall.** In Japanese, the place where the pitch of a word drops. Each word has one place or none. Studies call such words accented and unaccented.
- **Tone.** The pitch pattern of a Chinese syllable, such as high, rising, low, or falling.
- **Downstep.** A later high pitch is lower because of what came before it.
- **Focus.** Special prominence on a word, for example to correct someone.
- **Main stress.** The last stressed syllable that carries a peak of pitch, or the focused one. Studies call it the nuclear accent.
- **Semitone (st).** A step of pitch. Twelve make an octave.

## What studies found

We read all of these in full except those marked †, which we read as abstracts. "By eye" means that we read a value from a figure, so it is approximate.

### Korean (Seoul)

| Topic | Finding | Source and speakers | In the model |
| --- | --- | --- | --- |
| Melody of an AP | Low, high, then low, high. It starts high after a tense or aspirated consonant, /s/, or /h/. Shorter phrases lose the middle tones | [Jun (2000)](https://sunahjun.humspace.ucla.edu/ktobi/K-tobi.html), labelling guide | Followed. Sizes are ours |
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

### English

| Topic | Finding | Source and speakers | In the model |
| --- | --- | --- | --- |
| Stress and length | Medians: unstressed 145 ms, stressed 225, main stress 278. Ratios 1.55 and 1.92. By eye | [Prieto et al. (2010)](https://doi.org/10.21437/SpeechProsody.2010-44), 8, Southern British | The same ratios on average in each sentence. 1.43 to 1.55 in our examples without focus. The main stress ranges more with its sounds, 2.22 in the one example where it is not last |
| Ends of phrases | ip-final 298 ms, IP-final 328 (text). Median ratios to other syllables 1.75 and 1.93. By eye | Prieto et al. (2010), 8 | The same ratios. In the last syllable, stress multiplies this by 1.55, which is ours |
| Focus and pitch | A steeper rise in the stressed syllable. Peak about 1.5 st higher, by eye | [Greif and Skopeteas (2021)](https://doi.org/10.3389/fpsyg.2021.648478), 16, British | 1.5 st higher where the word already had a peak |
| | Peak not significantly higher, but earlier, and a larger range | [Arnhold (2021)](https://doi.org/10.1121/10.0003594), 28, Canadian | Disagrees on height. The earlier peak is not modeled |
| Focus and length | Focused subjects of three syllables 6% longer, by eye | Arnhold (2021), 28 | Stressed syllable + 14%, which makes *Melanie* 6% longer |
| | Focused words longer. Less added at the end of a sentence | [Cooper et al. (1985)](https://doi.org/10.1121/1.392372)†, according to PubMed | The smaller effect at the end is not modeled |
| After focus | Low and flat. Words 2 to 4% shorter, by eye | Greif and Skopeteas (2021); Arnhold (2021) | Low and flat, 4% shorter |

### Spanish

| Topic | Finding | Source and speakers | In the model |
| --- | --- | --- | --- |
| Stress and length | Medians: unstressed 138 ms, stressed 163, main stress 212. Ratios 1.18 and 1.54. By eye | Prieto et al. (2010), 8, Madrid area | The same ratios on average in each sentence. 1.13 to 1.23 in our examples |
| | Stressed and unstressed syllables do not differ reliably, in work they review | [Gabriel and Heidinger (2025)](https://doi.org/10.5565/rev/isogloss.404) | Disagrees |
| Ends of phrases | ip-final 250 ms, IP-final 224 (text). Median ratios 1.72 and 1.54. By eye | Prieto et al. (2010), 8 | The same ratios, so a small phrase ends slower than a big one |
| Place of the peak | Before the main stress, low on the stressed syllable and high after it. Early in the last stressed word and in focus | [Face and Prieto (2007)](https://doi.org/10.5334/jpl.147); [van Rijswijk and Muntendam (2014)](https://doi.org/10.1177/1367006912456103), both reviewing Castilian | The same |
| Focus and length | Stressed syllable 204 and 216 ms | van Rijswijk and Muntendam (2014), Cuzco bilinguals, adjectives | + 6% |
| | 155 ms, and 6.6 more in focus, not significant | [Martínez García and Uth (2019)](https://doi.org/10.3390/languages4040084), 34, Yucatán | Close |
| | Longer in Madrid and Mexico City, in studies we know only from these reviews | | Not modeled. Sizes unread |
| After focus | Smaller range of pitch, sometimes no peaks | Face and Prieto (2007) | No peaks |

### Greek (Athens)

| Topic | Finding | Source and speakers | In the model |
| --- | --- | --- | --- |
| Stress and length | Syllables 241.8 ms with stress and 163.5 without, or 1.48 times. Made-up words | [Botinis et al. (2001, Table II)](https://glossologia.phil.uoa.gr/documents/161/05_botinis.pdf), 4 women | The same ratio on average in each sentence |
| Main stress | An accent adds no reliable length to the movements of a stressed syllable | [Katsika and Tsai (2021)](https://doi.org/10.1016/j.wocn.2021.101085), 5, read through PubMed | As long as other stressed syllables |
| Ends of phrases | Last syllable, without stress: 177 against 115 ms, and 212 against 130. Ratios 1.54 and 1.63. Normal rate | [Baltazani and Nicolaidis (2022, Table 3)](https://doi.org/10.21437/SpeechProsody.2022-182), 8 | × 1.58. The study does not separate small and big groups, so both get the same. At the end of a sentence this is our guess |
| | The stressed vowel before it 161 against 129 ms | Baltazani and Nicolaidis (2022), 8 | Not modeled |
| Place of the peak | Before the last accent, low at the start of the stressed syllable and high early in the next vowel. In the last accent and in focus, inside the stressed vowel | [Arvaniti and Baltazani (2005)](https://ora.ox.ac.uk/objects/uuid:18ed537e-ffe8-4964-9146-8e3ed3ab86a3), labelling guide | The same |
| Focus and pitch | The peak is higher than in a neutral sentence, with a dip before it. Given in units of each speaker's spread, not in semitones | [Arvaniti, Katsika, and Hu (2024)](https://doi.org/10.1353/lan.2024.a929737), 13 | Target 1.5 st higher, which is ours |
| Focus and length | Syllables in focus 0.96 times as long as others. The authors conclude that focus has no constant effect | Botinis et al. (2001), 4 | No change |
| After focus | No accents, and pitch stays low | Arvaniti and Baltazani (2005) | The same |
| Rises inside a sentence | Low on the last stressed syllable, then high. A big group ends 30 Hz higher than a small one on average | Arvaniti and Baltazani (2005), 4 | The same, 2 st apart, which is 30 Hz at 230 Hz |
| Yes-no questions | Low on the word asked about. If another word follows, the late peak is on the last stressed syllable. If not, it is near the end. Then pitch falls | Arvaniti and Baltazani (2005); [Baltazani (2003)](https://doi.org/10.21437/Eurospeech.2003-58) | The same. The times of the late rise and fall inside one syllable are ours |
| | In a neutral question, the word asked about is the verb | Baltazani (2003) | You choose the word. Without a choice it is the last one, as in questions with *μήπως* |

We found sizes of Greek pitch movements in hertz or semitones only for the two rises. All other sizes are ours.

### German

| Topic | Finding | Source and speakers | In the model |
| --- | --- | --- | --- |
| Stress and length | The same verb prefix 140 ms with stress and 117 without, or 1.20 times, in accented verbs | [Samlowski et al. (2014, Table 3)](https://doi.org/10.3389/fpsyg.2014.00500), 30 | × 1.2, on top of what the sounds do by themselves, because the study compared like with like |
| Main stress | Vowels 170 against 154 ms, and 136 against 124, with an accent and without one. Ratio 1.10 both times | [Roessig et al. (2022, Table 1)](https://doi.org/10.3389/frai.2022.842546), 27 | × 1.32, which is 1.2 × 1.1 |
| End of a sentence | Separated prefixes 229 ms, against 140 for stressed ones inside. Ratio 1.63 | Samlowski et al. (2014), 30 | × 1.63 |
| Two sizes of phrase | Last syllables of short words 1.10, 1.17, 1.20, and 1.20 times as long at a big boundary as at a small one. Radio news | [Yuen et al. (2024, Table 2)](https://doi.org/10.5281/zenodo.13383799), 9 | × 1.40 at a small one, which is 1.63 / 1.17. No study here measured it directly |
| Neutral sentence | First peak 263 Hz, last one 236, or 1.9 st lower | [Kügler and Gollrad (2015, Table 3)](https://doi.org/10.3389/fpsyg.2015.01254), 8 women | Targets 1.9 st apart. Peaks between them come down in even steps (*ours*) |
| Focus and pitch | Peak above the low end of the sentence: 2.9 and 4.4 st neutral, 4.4 and 5.8 in a contrast. Mean difference 1.5 | Roessig et al. (2022, Table 1), 27 | + 1.5 st |
| | The same peak 236 and 241 Hz, or only 0.3 st apart, and some speakers did not raise it | Kügler and Gollrad (2015), 8 | We took the larger study |
| Before a contrast | First peak 234 Hz instead of 263, or 2 st lower | Kügler and Gollrad (2015), 8 | − 2 st |
| Focus and length | Stressed syllable 261 against 247 ms | Kügler and Gollrad (2015), 8 | × 1.06 |
| After or outside the focus | Vowels without an accent 0.1 and 0.8 st above the low end | Roessig et al. (2022), 27 | Target 0.6 above it |
| | Small peaks can remain, in a very narrow range | [Kügler and Féry (2017)](https://doi.org/10.1177/0023830916647204), abstract only, through PubMed | Not modeled |
| Yes-no questions | Mostly `H-^H%`, a high rise | [Braun et al. (2019)](https://doi.org/10.1177/0023830918816351), abstract only, through PubMed | Low accent, then high, then a steep rise. Sizes are ours |
| Place of the peak | `L*+H` is low in the stressed syllable and peaks in the next one or later | [Grice and Baumann (2002)](https://ifl.phil-fak.uni-koeln.de/sites/linguistik/Phonetik/pdf-publications/2002/Grice_Baumann-Deutsche_Intonation_und_GToBI_2002.pdf), labelling guide | The same |

Two things are simpler than in speech. Many speakers give a neutral sentence an early peak (Roessig et al. report a mean movement of −0.8 and +0.4 st into the accented vowel). The model stays up from the peak before, as in the hat pattern that the same guide describes. And the peak of a contrast came 103 and 125 ms after its syllable began. Here it comes later, near the end of the syllable. We did not set this.

### Japanese (Tokyo)

| Topic | Finding | Source and speakers | In the model |
| --- | --- | --- | --- |
| Downstep | The second word peaked at 207 Hz after one of 260, or 3.9 st lower, if words fall. 227 after 237, or 0.7 st, if they do not. By eye | [Lee and Xu (2012)](https://www.isca-archive.org/speechprosody_2012/lee12_speechprosody.html), 7 | 4.0 and 0.6 st |
| | The third word was no lower than the second, and the last was lower again | Lee and Xu (2012), 7 | Disagrees. Each word with a fall lowers the next by the same share |
| Words with and without a fall | First peaks 260 and 237 Hz, or 1.6 st apart. By eye | Lee and Xu (2012), 7 | 1.8 st |
| Focus and pitch | With a fall + 1.4, 5.3, 3.1, and 4.8 st in the first to the fourth word. Without one + 1.1, 1.3, 1.7, and 0.5. By eye | Lee and Xu (2012), 7 | + 1.4, 4.6, 5.6, and 5.7. Without one + 1.2, 1.2, 0.8, and 1.2. Focus undoes the downstep and adds 1.35 or 1.2 |
| Focus and length | Words × 1.10 inside a phrase, from 1.04 to 1.17 by speaker. First syllable × 1.14, last × 1.05. Compared with the same words after a focus | [Seo, Kim and Cho (2021)](https://doi.org/10.17632/ht52gbr4gk.1), open data, our means, 14 | The same. Inner syllables × 1.1, which is ours |
| | Focused words longer, with no size given | Lee and Xu (2012), 7 | Agrees |
| After focus | Peaks 1 and 2 st lower in the next two words, if words fall. If they do not, mainly the low points are lower. By eye | Lee and Xu (2012), 7 | Later falls 1.5 st lower, if the focused word falls too. The lower low points are not modeled |
| | Words 2 to 4% shorter, by eye | Lee and Xu (2012), 7 | 3% |
| End of an IP | Last syllable of one beat × 1.69 in words without a fall and × 1.52 in words that fall after the first beat. With a nasal × 1.26 and × 1.18. Means over speakers, who range from 1.30 to 1.95 and from 0.99 to 1.56 | Seo, Kim and Cho (2021), open data, our means, 14 | The same. We use the lower values for a fall anywhere in the word, and treat a long vowel like a nasal. Both are ours |
| | The same speakers, in two papers | [Seo et al. (2019)](https://www.internationalphoneticassociation.org/icphs-proceedings/ICPhS2019/papers/ICPhS_686.pdf); [Seo et al. (2019b)](https://doi.org/10.1121/1.5122191)†, according to PubMed | Agrees |
| End of an AP | We found no sizes | | No lengthening |

### Standard Chinese

| Topic | Finding | Source and speakers | In the model |
| --- | --- | --- | --- |
| Focus and pitch | Targets of tones 1, 2, and 4 + 2.4, 2.5, and 3.3 st. Tone 3 − 1.6 | [Lee, Wang and Liberman (2016)](https://doi.org/10.3389/fpsyg.2016.01058), 5 | High parts of tones + 2.6, low parts − 1.5. Heard: + 2.6 in the first example, and − 0.4 to − 2.6 for low tones, which have little time to get lower |
| | + 2.8 st between high tones, + 2.1 next to a low one | [Wang, Kügler and Genzel (2022)](https://doi.org/10.3389/fpsyg.2022.884102), 8 | The same as above |
| Focus and length | One syllable + 40% (166 to 232 ms) | Wang, Kügler and Genzel (2022), 8 | × 1.4 |
| | One digit + 20 to 32% | Lee, Wang and Liberman (2016), 5 | Disagrees on size |
| | Words of two syllables + 20 and 15%, or + 21 and 18%. Words of four + 7 to 17% | [Chen (2003)](https://www.isca-archive.org/eurospeech_2003/chen03b_eurospeech.html), 4 | × 1.18 and × 1.1. × 1.14 for three, which is ours |
| | Syllables next to the focus a little longer too | Chen (2003), 4 | Not modeled |
| After focus | High tones about 3.5 st lower, low points about the same. Lengths nearly the same. By eye | [Wang, Li, et al. (2012)](https://www.isca-archive.org/interspeech_2012/wang12b_interspeech.html), 4 | The same |
| Before focus | About the same | Both | No change |
| Downstep | A high tone after a low one about 2.8 st lower. The next ones climb back over 3 to 5 syllables. Focus weakens this | Wang, Kügler and Genzel (2022), 8 | 3.9 st lower, then 1.4. 1.5 st of it is set. The rest comes from the time pitch needs |
| | A high tone after a focused low one is raised | Wang, Kügler and Genzel (2022), 8 | Not modeled |
| Falling tone before another | It falls only a little. By eye, one sentence | Wang, Li, et al. (2012), 4 | The same, except in focus |
| Small boundary | The syllable before it + 20 to 24 ms, about 13%. No change in pitch, and no link with focus | Wang, Kügler and Genzel (2022), 8 | × 1.13. Focus adds no boundary |
| End of a group | In groups of four high tones 191, 183, 189, and 242 ms | [Xu and Wang (2009)](https://doi.org/10.1016/j.wocn.2009.08.003) | × 1.3 for tone 1. Other tones keep their own proportions from single words |
| Questions | 2.7 st higher on average without 吗. The difference shrinks at the end of a falling tone | [Juhász and Bartos (2023)](https://www.internationalphoneticassociation.org/icphs-proceedings/ICPhS2023/full_papers/520.pdf) | 2.7 st higher, but not the low part of the last tone |
| | The whole curve is higher, and the last tones are stronger | [Yuan, Shih and Kochanski (2002)](https://www.isca-archive.org/speechprosody_2002/yuan02_speechprosody.html), 1 | Stronger last tones are not modeled |

The papers of Lee, Wang and Liberman, of Wang, Kügler and Genzel, and of Xu and Wang were found and read through PubMed. We read the last one only in part.

## The model

**Plan.** Every word is planned as in [From spelling to movement](text.md). In Korean, sound changes such as voicing between vowels apply inside an AP. In French, a final consonant moves to a following word that starts with a vowel, unless an IP boundary comes between. Liaison is left out.

English words come from the CMU dictionary, in General American, although the lengths were measured in British speech. Small words such as *the* and *of* take their weak form and no stress, and their full form in focus. Spanish words come from spelling rules. Spanish /b d ɡ/ soften after a vowel inside a phrase. The lists of small words are ours.

Greek words come from spelling rules, where the written accent marks the stress. They can also be typed in Latin letters. Small words such as *το*, *και*, and *μου* have no stress, except in focus. We did not build the changes of sound between words, such as /n/ plus /p/ becoming [mb].

German words come from the same dictionary as on the [vocal tract page](text.md). It has no words of more than four syllables and few names. Where it lists several pronunciations, we take the first, but not one where a last *n* became [m] or [ŋ], and we give *die*, *in*, *im*, *an*, *am*, and *es* by hand. Small words keep their full vowels, without stress. Those with a diphthong, such as *mein*, run at three quarters of their length (*ours*), or they would last as long as a stressed word. Consonants do not move to the next word, since German starts a word afresh.

Japanese words come with their fall from the Kanjium dictionary, and particles such as が take the pitch of their word. Without an entry a word gets no fall, unless you mark it with ↓. Verb forms that are not in the dictionary need kana. Words joined into one small phrase keep only the first fall.

Chinese sentences are cut into the longest words of CC-CEDICT, which can be wrong. A low tone rises before another low tone unless a boundary comes between, counted from the end of the sentence, so in a row every second one rises. Inside a word the same rule comes from the word planner. 不 and 一 change before the next tone. A low tone turns up at its end only before a big boundary. The order from the end and that limit are ours.

**Words and prosody.** Two separate choices. The words give the sounds and the stressed syllables. The prosodic model gives the tones, the ratios of length, and what focus and boundaries do. The rate of speech goes with the words.

| Prosody | Words it can take | Rule |
| --- | --- | --- |
| Korean, French | Korean, French, English, Spanish, Greek, German | Every word that is not a small word makes a small phrase, unless you change it |
| Japanese, Chinese | Only their own | Pitch is part of their words, so they take no other model, and other words lack the pitch that these models need |
| English, Spanish, Greek, German | English, Spanish, Greek, German, French | They need stressed syllables. French words take stress on their last full syllable. Korean words have none, so they are left out |
| Every syllable equal | All | Each syllable gets the mean length of the sentence |
| Every stress group equal | English, Spanish, Greek, German, French | Each stretch from one stressed syllable to the next gets the same time |

Strict timing keeps the melody of the words' own language, and boundaries and focus then change pitch only. A mix is a demonstration. No study here measured such speech, and it is not a model of an accent: sounds do not change, and unstressed English vowels stay weak.

**Stress and length.** English stressed syllables are already 1.18 times as long as the others in our examples, before any prosody, because they hold more diphthongs and consonants. Prieto and colleagues' ratios include such differences. So the lab plans a sentence once without prosody, measures it, and sets one factor for all its stressed syllables, so that their average is right. English words with Spanish prosody therefore come out at 1.09 to 1.18, and Spanish words with English prosody at 1.48 to 1.61.

**Length.** Boundaries and focus slow the clock that runs the whole utterance, so gestures that overlap stretch together. The idea is the π-gesture of [Byrd and Saltzman (2003)](https://doi.org/10.1016/S0095-4470(02)00085-2). Theirs rises and falls smoothly. Ours holds one rate, then switches. Focus slows a whole syllable. A boundary slows its last syllable from 110 ms after its start, so that mostly the vowel stretches. The 110 ms is ours.

**Pitch.** Each tone is a pitch gesture tied to the vowel of its syllable. It aims at a target and holds it until the next tone. Within a language all pitch gestures have the same speed, so in short syllables pitch falls short of its target. This lowers neutral peaks more than focused ones. We set the Korean focus target 2.8 st higher so that the peak you hear is about 3.8 st higher.

| Target, in st from the speaker's middle | French | Korean | English | Spanish | Greek | German |
| --- | --- | --- | --- | --- | --- | --- |
| Low | −2 | −2 | −1 | −1.5 | −2 | −1.5 |
| High start (Korean) or early high (French), in the first phrase. Later ones shrink with the other highs, and focus raises them too | 2 | 2 | – | – | – | – |
| First high of the sentence | 3 | 3.5 | 2.5 | 3 | 3 | 3 |
| Each later high, as a share of the one before, measured from the low | 0.8 | 0.45 | 0.85 | 0.8 | 0.8 | 0.58 over the whole sentence |
| Added by focus | 3.2 | 2.8 | 1.5 | 1 | 1.5 | 1.5 |
| Level after focus | −5 | −3 | −3 | −3 | −3.5 | −2.5 |
| End of a statement, of a question | −5, +5 | −5, +5 | −4, +5 | −4, +6 | −4.5, and +4 before the same low end | −3.1, +6 |
| End of a small and a big group inside the sentence | | | | | 2.5, 4.5 | 2, or after a focus −2.5 and 1 |

| Target, in st | Japanese |
| --- | --- |
| Low start of a phrase, skipped if its first syllable has two beats or the fall comes after the first beat | −3 |
| High of the first word, with and without a fall | 4, 2.5 |
| Added if the fall comes after the first beat, since there is little time to rise | 0.9 |
| Share that stays after a word with a fall, and for each phrase, measured from the low | 0.45, 0.9 |
| After a fall, inside a sentence and at its end | −4.5, −6 |
| End of a question | +6 |

The Japanese lows, ends, and the 0.9 in the third row are ours. The high and the fall sit in the word as in [single words](pitch.md).

A Chinese tone keeps its targets from [single words](pitch.md). Focus and questions then move its high parts and its low parts by the amounts in the table of studies, and everything between them in proportion. In a question with a focus, the tones after the focus are lowered by half as much. That is our guess.

In Japanese and Chinese sentences, pitch moves 1.25 times as fast as in single words. The syllables are shorter by the same amount, so the tones keep their shape (ours).

In a Korean statement the final fall starts 60 ms into the last vowel, or 150 ms when a focused word of two syllables ends the sentence, to leave room for its rise. Both are ours, at the speed before slowing.

Limits: 15 syllables and 6 s. No pauses, no strengthening of consonants at the start of a phrase, and no change in loudness or voice quality. French, English, Spanish, Greek, and German are slower here than in the studies (about 220 to 250 ms for an ordinary syllable, against 140 to 150), so compare the proportions, not the milliseconds.

## ToBI labels

ToBI (Tones and Break Indices) is a family of systems for writing down prosody, one for each language. `text/tobi.js` turns the pitch targets and boundaries of a planned sentence into such labels. People normally label recordings by ear and eye. These labels describe what the model was told to do. They cannot test the model, and no trained labeler has checked them.

The labels follow the prosody, not the words, so English words with Spanish prosody get Spanish labels. With strict timing they follow the words, since the pitch does.

| Language | System | Source, all read in full text | Numbers: inside a group, small, big | After a small word |
| --- | --- | --- | --- | --- |
| English | MAE_ToBI | [Beckman, Hirschberg, and Shattuck-Hufnagel (2005)](https://www.cs.columbia.edu/speech/PaperFiles/2004/BeckHirschShattuckToBI.pdf), authors' draft | 1, 3, 4 | 0 |
| Spanish | Sp_ToBI | [Estebas-Vilaplana and Prieto (2008)](https://clt.uab.cat/publicacions_clt/reports/pdf/GGT-08-03.pdf) | 1, 3, 4. It gives no numbers, so these are the English ones | 0 |
| German | GToBI | [Grice and Baumann (2002)](https://ifl.phil-fak.uni-koeln.de/sites/linguistik/Phonetik/pdf-publications/2002/Grice_Baumann-Deutsche_Intonation_und_GToBI_2002.pdf); [Baumann et al. (2001)](https://www.cs.columbia.edu/~julia/papers/baumannetal.pdf) | 1, 3, 4. The guide writes only 3 and 4 | – |
| Greek | GRToBI | [Arvaniti and Baltazani (2005)](https://ora.ox.ac.uk/objects/uuid:18ed537e-ffe8-4964-9146-8e3ed3ab86a3) | 1, 2, 3 | 0, also before a small word that ends a group |
| French | F_ToBI | [Delais-Roussarie and others (2015)](https://sunahjun.humspace.ucla.edu/pdf/FrenchToBI2014.pdf), authors' draft | 1, 2, 4. 3 is a middle size that the lab lacks | 0 |
| Korean | K-ToBI 3.1, phonetic tier | [Jun (2000)](https://sunahjun.humspace.ucla.edu/ktobi/K-tobi.html) | 1, 2, 3 | |
| Japanese | J_ToBI | [Maekawa and others (2002)](https://doi.org/10.21437/ICSLP.2002-468) and [Jun (2022)](https://sunahjun.humspace.ucla.edu/pdf/J54-ToBI%20Ch04%20ToBI%20and%20commentary-MIT%20Press2022.pdf). We did not get the J_ToBI guide itself | 1, 2, 3 | |
| Chinese | Pan-Mandarin ToBI | [Peng and others (2005)](https://www.ling.sinica.edu.tw/upload/researcher_manager_result/303aeaeb1934d126ef600bb0ba44c096.pdf), authors' draft | 1, 2, 4, and 5 at the end | |

From target to label:

| Language | In the model | Label |
| --- | --- | --- |
| English | Peak, peak in focus, low accent of a question | `H*`, `L+H*`, `L*` |
| | End of a statement, a question, a big group inside the sentence, a small group | `L-L%`, `H-H%`, `L-H%`, `H-` |
| Spanish | Peak after the stressed syllable | `L+>H*`, or `L+<H*` in [a newer study](https://doi.org/10.3390/languages9020057) |
| | Peak inside it after a low point, after another peak, and in focus | `L+H*`, `H*`, `L+H*` |
| | Low accent and end of a question | `L* HH%` |
| | End of a statement, and a big group that rises, straight or after a dip | `L%`, `H%`, `LH%` |
| | End of a small group | `H-` |
| German | Low, then a peak in the next syllable. A peak inside the syllable, if the next accent follows at once | `L*+H`, `L+H*` |
| | Last peak of a neutral sentence after another one, or alone. Peak in focus. Low accent of a question | `!H*`, `H*`, `L+H*`, `L*` |
| | End of a statement, of a question, of a big group, of a big group after focus | `L-%`, `H-^H%`, `H-%`, `L-H%` |
| | End of a small group, and after focus | `H-`, `L-` |
| Greek | Low, then a peak in the next syllable. The same with an early peak, if the next accent follows at once | `L*+H`, `>L*+H` |
| | Last peak, peak in focus, low accent of a question or before a rise | `H*`, `L+H*`, `L*` |
| | End of a statement, of a question, of a big group, of a big group after focus | `L-L%`, `H-L%`, `H-H%`, `L-H%` |
| | End of a small group, and after focus | `H-`, `L-` |
| French | Low start, early high, low before the rise, high end of a small group | `aL`, `Hi`, `L`, `H*` |
| | End of a statement, and of a question or a big group | `L* L%`, `H* H%` |
| | Focus | `Hi` on the first syllable, or `H*` on the last in a question |
| Korean | First syllable, early high, low before the end, high end | `L` or `H`, `+H`, `L+`, `Ha` |
| | End of a big group | `L%`, `H%` |
| Japanese | Low start, early high, fall, low end | `%L`, `H-`, `H*+L`, `L%` |
| | Rise at the end, without and with a fall before it | `H%`, `L%H%` |
| Chinese | Start of a big group, of a question, of the focus, and of what follows it | `%reset`, `%q-raise`, `%e-prom`, `%compressed` |

Where the fit is not exact:

- **English `H*` and `L+H*`.** Beckman and others report that this distinction is controversial, and that labelers disagree on it more than on any other pair.
- **The last Spanish accent of a neutral statement.** The guide of 2008 has a low accent, `L*`. Our model keeps a peak, as older descriptions do, so the label is `L+H*` or `H*`. In focus the label can be the same, and only the height differs.
- **Spanish `H-`.** The guide finds this sign unnecessary. We use it to tell a small group from a big one.
- **German early peaks.** The guide also has `H+L*` and `H+!H*`, where the high comes before the stressed syllable. The model does not make them.
- **Greek `H*+L`.** The guide has a fifth accent, for stating the obvious. The model does not make it.
- **Greek `H-` in questions.** The guide writes it where the peak is. Here it stands with `L%` at the end, as `H-L%`, and the explanation says where the peak is.
- **French focus.** The guide has a low accent at the end of the focused word (`Hi L* L-`). Our model has no target there, so there is no label.
- **French questions with a focus.** Pitch stays at a middle height after the focus. The guide has no sign for that.
- **A dip before `H-`.** In English and Spanish the model dips between the last peak and the high end of a small group. The label does not show it.
- **Korean `L+`.** The guide has it on the next-to-last syllable. In long groups our low comes earlier, and the label stands where the low is.
- **Japanese `L%`.** Every small group should end in it. We leave it out where the model stays high from one group to the next.
- **Chinese.** Word tones are not labels here, because the system writes them in a separate place. The tone shown under the curve is the one after tone changes. `%reset` stands at each big group because the lowering after low tones starts afresh there. The model has no general downtrend.
- **The end of a Chinese sentence.** 5 is for a boundary with a long pause. Our sound just ends. The guide's example sentences end with 5.
- **Lowered peaks (`!`).** We do not mark them, though most later peaks in the model are a little lower. The guides differ on when to do so.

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

`node tests/prosody.cjs`, `node tests/mixes.cjs`, `node tests/east.cjs`, and `node tests/tobi.cjs` check:

- syllable lengths against the ratios above;
- that focus raises the peak, adds a boundary, and flattens what follows;
- the average length of stressed syllables, for each pair of words and prosody that is allowed;
- strict timing, where all syllables or all stress groups must be equal to within 1 ms;
- in German, stress on top of the sounds' own length, a last peak below the first, lower peaks before a contrast, and a question that is low and then high;
- in Greek, late peaks, focus without extra length, and the low accent, late peak, and fall of questions;
- late peaks in Spanish and early ones in focus;
- tones in statements, questions, and phrases of each length;
- in `tests/east.cjs`, downstep, focus, tones next to each other, boundaries, questions, and typing in Japanese and Chinese;
- that each example runs, is voiced, and rests at both ends;
- in `tests/tobi.cjs`, that each label belongs to its system, sits where the model has that target, and has a source on the page and here;
- that the two clocks, solved step by step, settle on the published lines to within 0.5 ms;
- both strict extremes, the Japanese words, and errors for bad input.
