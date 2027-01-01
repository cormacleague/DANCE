# Minimal Pair Bench

[Open the page](http://dance.cormacleague.com/gl13/) (GL-13). First version, for one listener at a time.

**Question.** Which word do people hear? [Tongue Twister Bench](../pavane-listening/README.md) asks how speech sounds. This one gives a score.

**Model.** The Diagnostic Rhyme Test (Voiers) plays one word and shows two that differ in one feature of the first consonant. The Modified Rhyme Test ([House and others, 1965](https://doi.org/10.1121/1.1909295)) has six choices, and also tests last consonants. We keep two choices, and add last consonants, vowels, tone and length.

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

All pairs, with their sounds, are in [pairs.tsv](pairs.tsv). `node experiments/minimal-pairs/check.cjs` checks that every word has the sounds its dictionary gives, that the words of a pair differ in one thing only, and that DANCE can plan them all. It makes no sound, and it also checks the order and the score. After a change to the list, run it with `--write` to update the page's copy.

We also compared the sound of both words of each pair, with Pink Trombone and with PAVANE. None came out the same. The closest in both is *map/nap*, which differs only for a moment. That does not show that a listener can tell them apart. The test is for that.

**Claude picked the pairs, and no language user or expert has checked them.** A dictionary cannot tell whether a word is too rare, or whether two words sound alike in some places. Many speakers of Mandarin say 三/山 or 新/星 alike, for example. Each list needs a look from someone who speaks the language.

Two English rows, *after a nasal* (sent/send) and *hiss by [u]* (sue/shoe), are there because DANCE is weak at them. They get a score of their own and stay out of the total. A bench should not be built around one engine.

isiXhosa clicks belong here too. They wait for a speaker, because DANCE has no dictionary to check those words against.

## How it goes

1. The listener picks a language they speak. Someone who does not know Thai tones cannot say whether a tone is right.
2. The voice is hidden until the end, unless the listener picks one. It is drawn at random from PAVANE, Pink Trombone and VocalTractLab. All three get the same movements and pitch, and are equally loud.
3. Both words of each pair play once, in a new random order, and never one right after the other. That is 72 words and about 5 minutes in English, and 18 to 30 words in the others.
4. Two words are shown, in a random order. The listener picks the one they heard. They must choose.
5. At the end come the score, a row for each kind of difference, and the words that were heard as the other word, to play again. The answers can be downloaded. They are not sent anywhere.

The next word is made while the listener thinks, so that a slow voice does not give itself away.

## Score

Guessing gives 50% right. So the score is (right − wrong) ÷ all, times 100: 0 is guessing and 100 is perfect. It is given for each row too.

The page shows one listener's result. To compare voices, plan for about ten listeners per voice (our estimate, enough for large differences only), fix the number before starting, and give a 95% range that counts listeners, not answers.

Each language has its own score. They are not averaged or ranked against each other, since the pairs are not equally hard. Nine to fifteen pairs are few, so there the rows are only hints.

## Another voice

Download [the pairs](pairs.tsv), make each word with the other voice from its IPA, and keep the rules above. The page cannot play other recordings yet.

## Still missing

- A look at each list by someone who speaks the language.
- Recordings of a person. They show the best score that a listener can reach.
- A way to collect answers from several listeners, with their consent.
- isiXhosa.
