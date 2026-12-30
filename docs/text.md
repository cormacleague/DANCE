# WORD/1 · From spelling to movement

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

**Spanish** comes from its spelling, for a general Latin American accent. *C* before *e i* and *z* are /s/. *Ll* and *y* are /ʝ/. *R* at the start of a word, after *l n s*, and *rr* are the trill. *H* is silent. *N* becomes [ŋ] before velars and [m] before lips. An unaccented *i* or *u* next to another vowel glides. The written accent marks stress. Without one, stress falls on the next to last syllable after a vowel, *n*, or *s*, and otherwise on the last. A few words with *x* as in *México* are listed by hand. We wrote these rules from the standard spelling system and checked them on 24 words. They have not been checked against a pronunciation dictionary.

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

**Length.** Stops and nasals last 111 ms, as in *pie*. Fricatives last 150 ms, affricates 190, /l/ 110, /ɹ j w/ 120, the trill 130, and the tap 50 (all *ours*). A vowel lasts until the next one begins. Words can last up to 3 s.

## 3. Gestures

- **Vowels** use the postures of the [vowel chart](vowels.md).
- **Stops and nasals of the tongue** close with the same slit as an affricate, 1.5 mm past contact, so contact does not depend on the vowels around it. This differs from **Add** in the score editor, which searches for a tongue target.
- **/l ɹ j w/** use the whole postures of the [consonant chart](consonants.md). In /l/ the sides open to 30 mm².
- **The tap** is one brief contact. **The trill** is four contacts, 36 ms apart or close to it. The beat is imposed. It does not come from the air, as it would in a speaker.
- **Glottis.** Aspirated stops open it 55 ms after the closure begins. Plain ones open it 3.7 mm for the first 70 ms, so voicing can start soon after release (*ours*).
- **Breath.** Lung pressure rises as the first sound forms and falls after the last. Without this the model voices the resting tract, which sounds like an extra vowel. Older scores have no breath gesture and keep constant pressure, so *pie* and *spy* are unchanged.

## 4. What we checked

`node tests/text.cjs` checks:

- 24 Spanish and 10 English spellings against pronunciations written by hand
- that writing and reading IPA agree, for every 97th word in the dictionary
- that every link settles where the analysis says it should, for every 388th word
- in 15 words, that each stop, nasal, affricate, and tap closes the airway, each vowel is voiced for over 60 ms, and nothing is voiced before or after the word
- that full breath gives exactly the old air pressure, breath noise, and hiss. Only the start of the voice differs, because it begins from silence

## Limits

- **Stress is shown but not used.** Stressed and unstressed vowels are equally long and equally full.
- **Pitch is flat.**
- **Spanish *b d g* are always full stops.** Between vowels, as in *nada*, speakers usually soften them. You can type [ˈna.ða] to hear the softer sound.
- **Slow and careful.** Two cycles per second is slower than conversation. It leaves room for vowels in closed syllables.
- **No blending rule between sounds.** English /l/ is the same at both ends of a word, and nasals do not spread beyond their own 50 ms.
- **One word at a time.** Four consonants cannot begin a syllable.
- **Not compared with TaDA** or with recordings. See the [coverage list](tada.md).
