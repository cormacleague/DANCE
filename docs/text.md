# WORD/2 · From spelling to movement

Type one English or Spanish word on the [vocal tract page](https://cormacleague.github.io/DANCE/gl04/). DANCE turns it into IPA, then into a timing graph, then into a gestural score that moves the tract and makes the sound. You can correct the IPA or edit the score at any step.

    spelling → IPA and syllables → coupling graph → score → movement → air and sound
             text/pronounce.js     text/plan.js     PHASE/1  engine     LINK/5

**What this is evidence for.** The tests verify that the rules below are applied as written. They do not show that people time words this way, or that listeners recognize the words. No listener has judged one. Every value marked *ours* is a choice, not a measurement.

## 1. Pronunciation

**English** comes from the [CMU Pronouncing Dictionary](https://github.com/cmusphinx/cmudict) (124,926 words here). It loads the first time you ask for an English word. We leave out entries with dots, hyphens, or digits. A word with several entries offers each one. A word that is not listed needs its IPA typed in.

The dictionary lists sounds, not fine detail. We add these, for General American:

| Rule | Example |
| --- | --- |
| /p t k/ are aspirated at the start of a word or stressed syllable, but not after /s/ | *pie* [pʰaɪ], *spy* [spaɪ] |
| /t d/ become a tap between a vowel, or a vowel and /ɹ/, and an unstressed vowel. Not before /ən/, as in *button* | *water* [ˈwɔ.ɾəɹ] |
| ER is a vowel followed by /ɹ/: [ɜɹ] with stress, [ə] + [ɹ] without | *bird* [bɜɹd] |
| A final /oʊ/ with second stress counts as unstressed | *tomato* [tʰəˈmeɪ.ɾoʊ] |

**Spanish** comes from its spelling, for a general Latin American accent. *C* before *e i* and *z* are /s/. *Ll* and *y* are /ʝ/. *R* at the start of a word, after *l n s*, and *rr* are the trill. *H* is silent. *N* becomes [ŋ] before velars and [m] before lips. Between vowels, and in most other places, *b d g* are the softer [β̞ ð̞ ɣ̞]. They stay [b d ɡ] at the start of a word and after a nasal, and so does *d* after *l*. An unaccented *i* or *u* next to another vowel glides. The written accent marks stress. Without one, stress falls on the next to last syllable after a vowel, *n*, or *s*, and otherwise on the last. A few words with *x* as in *México* are listed by hand. We wrote these rules from the standard spelling system and checked them on 30 words. They have not been checked against a pronunciation dictionary.

**Syllables.** Consonants between vowels join the later vowel if they can begin a syllable in that language. In typed IPA, dots and stress marks decide instead. A mark under a vowel, as in [oi̯], makes it glide.

## 2. Timing

Each consonant, vowel, and glide has one oscillator at 2 Hz (*ours*; a cycle lasts 500 ms). [PHASE/1](planning.md) finds the timing they settle on. The page lists each link, its rule, and what it settled at under **How this word was timed**.

| Link | Asked for | Basis |
| --- | --- | --- |
| Consonant that begins a syllable, and its vowel | Together, strength 10 | In-phase coupling, as in [*pie*](planning.md) |
| Two consonants that begin a syllable | Half a cycle apart, strength 6.5 (10 before a tap) | Competing coupling, as in *spy*. The strengths are *ours* |
| Three consonants that begin a syllable | 150° from each neighbor, strength 10 | *Ours*. With 180° the three have no single best order |
| First consonant after the vowel | Half a cycle later | Anti-phase coupling |
| Later consonants after the vowel | When the one before ends, less 15 ms | *Ours*, so that the mouth does not open between them, as in *hand* |
| Second half of a diphthong | Half a cycle later | As in *pie* |
| Next syllable | 333 ms after a simple vowel, 417 ms after a diphthong, or right after the last consonant | *Ours* |
| Nose | 50 ms before the closure | As in the [score editor](tract-link.md#postures-as-gestures) |

Two consonants pull against their shared vowel and settle 79° (110 ms) apart, with their center on the vowel. Three settle 75° apart. In words such as *truena*, the glide follows the tap and does not join the cluster.

**Length, before stress.** Stops and nasals last 111 ms, as in *pie*, or 125 for unaspirated /p t k/. Fricatives last 150 ms, affricates 190, /l/ 110, /ɹ j w/ 120, the trill 130, and the tap 50 (all *ours*). A vowel lasts until the next one begins. Words can last up to 3 s.

## 3. Stress

Two changes, both from the framework DANCE already uses. [Saltzman et al. (2008)](https://www.isca-archive.org/speechprosody_2008/saltzman08_speechprosody.pdf) describe *modulation gestures* that change the rate of time or the size of movements in part of an utterance.

**1. The clock.** They slow the clock during a stressed syllable. Here an unstressed syllable runs 1.32 times as fast as a stressed one, which is the same idea stated the other way round. Everything in the syllable shortens together: vowel, consonants, and gaps. The planner stores this as `tempo`, and it is applied after the phases settle, so the coupling does not change.

- The number comes from [Zhang, Nissen & Francis (2008)](https://doi.org/10.1121/1.2902165). Ten speakers of American English read seven noun and verb pairs such as *permit*. Stressed syllables averaged 329 ms and unstressed ones 250. Every word occurs with both stresses, so place in the word is balanced. We read these values in a machine-made summary of the article's table and have not checked them against the page.
- Saltzman et al.'s own simulation gives 1.39 for two syllables and 1.36 for three.
- Spanish uses the same number, because we found no balanced Spanish measurement we could read. See the comparison below.

**2. The size of vowels.** A vowel without stress stops 23% of the way from its posture toward [ə]. The number comes from the ten native speakers in [Bland's thesis (2016)](https://vtechworks.lib.vt.edu/server/api/core/bitstreams/8a24097a-96a8-415b-bf81-66d24f3bed52/content), Table E-2. Their unstressed Spanish /e/ and /o/ lay 23% closer to the middle of the vowel space in F2, averaged over two tasks. We apply it to all vowels in both languages, which is *ours*. English also has [ə] in many unstressed syllables, from the dictionary.

Shorter vowels alone were not enough. At this slow rate they still reached their targets.

| Test words *tata, tete, toto*, stressed on either syllable | Model | Measured |
| --- | --- | --- |
| Length, stressed over unstressed, same place in the word | 1.29 | 1.32 for English syllables (used to set it). About 1.5 for native Spanish vowels (Bland, Table E-4), where place in the word was not balanced |
| Share of F2 distance kept by unstressed /e/, /o/ | 0.89, 0.69 | 0.82, 0.67 (their average was used to set it) |
| F1 of /a/ | About 823 Hz with stress, 768 without | Higher with stress in Argentine Spanish ([Romanelli et al. 2018](https://doi.org/10.1159/000484611), abstract only). Not used to set anything |

Only the last row is a comparison with something we did not fit, and it checks a direction, not a size.

Secondary stress counts as stress. If no syllable is marked, none is reduced. Stress does not yet change pitch or loudness, which speakers also use.

## 4. Spanish *b d g*

[Parrell (2011)](https://doi.org/10.1515/labphon.2011.016) (read in full) recorded lip movement in Spanish /p/ and /b/. He proposed that /b/ does not have two versions. It has one target, only just past contact, and between vowels it is too short to get there. In his TaDA simulations a target 0.5 mm past contact stayed open at 80 ms and closed at 200 ms.

DANCE uses that account. [b d ɡ] and [β̞ ð̞ ɣ̞] share one target, 0.5 mm past contact, against 3 mm for the lips in /p/. Only the length differs: 180 ms at the start of a word, 90 between vowels (80 for *g*), all before stress. After a nasal the closure simply continues. The *b* and *d* of *boda* show both cases.

**Try it.** Type *nada* and stretch the [ð̞]. It closes.

| What follows without being built in | |
| --- | --- |
| Tighter in a stressed syllable | [aˈβ̞a] narrows to 19 mm², [ˈa.β̞a] to 68. Studies cited by Parrell report the same direction |
| Tighter next to a close vowel | [ˈi.β̞i] narrows to 26 mm². For *g*, a study cited by Parrell found more closure in *aga* than *ugu*, so this may be wrong |

**Not from Parrell.** He measured only the lips, and we extend the account to the tongue. The spelling rule still decides which length a sound gets, so where softening happens is given, not predicted. His /b/ averaged 72 ms between vowels.

## 5. Gestures

- **Vowels** use the postures of the [vowel chart](vowels.md).
- **Stops and nasals of the tongue** close with the same slit as an affricate, 1.5 mm past contact, so contact does not depend on the vowels around it. This differs from **Add** in the score editor, which searches for a tongue target.
- **/l ɹ j w/** use the whole postures of the [consonant chart](consonants.md). In /l/ the sides open to 30 mm².
- **The tap** is one brief contact. **The trill** is four contacts, 36 ms apart or close to it. The beat is imposed. It does not come from the air, as it would in a speaker.
- **Glottis.** Aspirated stops open it 55 ms after the closure begins. Plain ones open it 3.7 mm for the first 70 ms, so voicing can start soon after release (*ours*).
- **Breath.** Lung pressure rises as the first sound forms and falls after the last. Without this the model voices the resting tract, which sounds like an extra vowel. Older scores have no breath gesture and keep constant pressure, so *pie* and *spy* are unchanged.

## 6. What we checked

`node tests/text.cjs` checks:

- 30 Spanish and 10 English spellings against pronunciations written by hand
- that writing and reading IPA agree, for every 97th word in the dictionary
- that every link settles where the analysis says it should, for every 388th word
- in 20 words, that each stop, nasal, affricate, and tap closes the airway, each vowel is voiced for over 60 ms, and nothing is voiced before or after the word
- that Spanish [β̞ ð̞ ɣ̞] leave a gap, close when the same gesture lasts 200 ms, and are tighter with stress
- that stressed vowels are 1.2 to 1.4 times as long, and unstressed ones nearer to the middle
- that full breath gives exactly the old air pressure, breath noise, and hiss. Only the start of the voice differs, because it begins from silence

## Limits

- **Pitch is flat.**
- **The same stress rule for both languages.** Reviews describe a larger stress difference in English than in Spanish. Here English differs only through its [ə].
- **No lengthening at the end of a word,** although speakers do this.
- **Slow and careful.** Two cycles per second is slower than conversation. It leaves room for vowels in closed syllables.
- **No blending rule between sounds.** English /l/ is the same at both ends of a word, and nasals do not spread beyond their own 50 ms.
- **One word at a time.** Four consonants cannot begin a syllable.
- **Not compared with TaDA** or with recordings. See the [coverage list](tada.md).
