# Minimal Pair Bench: outline

Draft for Cormac League to look over. The word lists exist, and the listening page does not. The name is a working title.

**Question.** Which word do people hear? [Tongue Twister Bench](../pavane-listening/README.md) asks how speech sounds. This one gives a score.

**Model.** The Diagnostic Rhyme Test (Voiers) plays one word and shows two that differ in one feature of the first consonant. The Modified Rhyme Test (House and others, 1965) has six choices, and also tests last consonants. We would keep two choices, and add last consonants, vowels, tone and length.

## Words

Eight languages, 121 pairs. Each has the contrasts that English lacks or that matter most in it.

| Language | Pairs | What differs |
|---|---|---|
| English | 36 | Voice, nose, place, manner, last consonant, vowel |
| Hindi | 15 | Breath (ताल/थाल), breathy voice (बात/भात), voice, curled tongue (दाल/डाल), vowel |
| Mandarin | 14 | Tone (妈/马), breath (八/趴), place, vowel, manner |
| Thai | 14 | Tone (ไกล/ใกล้), breath (ตา/ทา), voice, long vowel |
| Japanese | 12 | Long vowel (ビル/ビール), long consonant (来て/切って), pitch accent (箸/橋), voice, manner |
| Italian | 12 | Long consonant (*pala/palla*), voice, place |
| Russian | 9 | Soft consonant (брат/брать), voice |
| Danish | 9 | *Stød* (*hun/hund*), long vowel, breath |

All pairs, with their sounds, are in [pairs.tsv](pairs.tsv). `node experiments/minimal-pairs/check.cjs` checks that every word has the sounds its dictionary gives, that the words of a pair differ in one thing only, and that DANCE can plan them all. It makes no sound.

**Claude picked the pairs, and no language user or expert has checked them.** A dictionary cannot tell whether a word is too rare, or whether two words sound alike in some places. Many speakers of Mandarin say 三/山 or 新/星 alike, for example. Each list needs a look from someone who speaks the language.

Two English rows, *after a nasal* (sent/send) and *hiss by [u]* (sue/shoe), are there because DANCE is weak at them. They get a score of their own and stay out of the total. A bench should not be built around one engine.

isiXhosa clicks belong here too. They wait for a speaker, because DANCE has no dictionary to check those words against.

## How it goes

1. Both words of each pair are played once, in a new random order for each listener: 72 answers and about 6 minutes in English, 18 to 30 answers and under 3 minutes in the others. The listener clicks the word they heard. They must choose.
2. Listeners only hear languages they speak. Someone who does not know Thai tones cannot say whether a tone is right.
3. The listener does not know which engine speaks.
4. One listener hears one engine, or several in a balanced order.
5. Recordings of a person are one of the "engines." They show what the best possible score is.

## Score

Guessing gives 50% right. So the score is (right − wrong) ÷ all, times 100: 0 is guessing and 100 is perfect. It is given for each row too, with the number of listeners and a 95% range that counts listeners, not answers. We also show which word was heard for which, such as "*bat* heard as *pat*."

Ten listeners are enough to see large differences. We would fix the number before starting.

Each language has its own score. They are not averaged or ranked against each other, since the pairs are not equally hard. Nine to fifteen pairs are few, so there the rows are only hints.

## To decide

- The name.
- Who looks over the pairs of each language.
- Which English. *cot/caught* was left out because many Americans say them alike.
- Where answers go. On the page they can stay in the browser, with a file to download. Collecting them from others needs their consent and a place to keep them.
- Who records the human voice, in each language.
