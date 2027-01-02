# Phonemes and phones

[Open the page](http://dance.cormacleague.com/gl11/) (GL-11). A phoneme is a sound that can tell two words apart. A phone is a sound as it is said. This page compares the two counts in every language that DANCE can say.

## Where the sounds come from

The phones are the sounds on the [charts by language](languages.md#charts-by-language). Those charts list what DANCE uses to say a set of everyday words, close to a phonetic transcription. So the number of phones depends on how detailed our transcription of a language is, not only on how its speakers talk. Estonian shows one phone for each phoneme because our Estonian transcription writes no variants, not because speakers have none.

The phonemes are made from the phones by the table below, which is in `charts/phonemes.js`. The choices are ours, from common descriptions. No language user or expert has checked them.

- A variant goes with the phoneme it varies with. Spanish [ð̞] is a variant of /d/.
- A few sounds stand for two phonemes in a row. German [ɐ] is /ə/ and /ʁ/. They count as phones and add no phoneme.
- German [ʔ] tells no words apart, so it counts as a phone only.
- In every language, a stop without release and a consonant that makes a syllable go with the ordinary consonant.
- Length counts where it tells words apart, so [i] and [iː] are two phonemes in Finnish and one in Italian.
- Sounds of loanwords count if one of our words has them, such as French [d͡ʒ].
- Tones and gliding vowels are left out.

## Choices that can be disputed

- **Chinese.** We count five vowels, /a ə i u y/. PHOIBLE's lists have from 7 to 21 vowels, since some count variants and gliding vowels.
- **Danish.** The vowels next to *r* go with the vowels elsewhere. Counts of Danish vowels differ widely.
- **Kabardian.** We count the long vowels [eː iː oː uː]. Some describe them as a short vowel and a glide, which leaves two or three vowels.
- **Kazakh.** [q] and [ʁ] stand as phonemes, though they mostly go with back vowels.
- **Russian.** [ɨ] goes with /i/.
- **Hindi and German.** Short [ɪ] goes with long [iː] as a pair that differs in length, and so on.
- **Guaraní.** [ᵐb] and [m] are one phoneme, as are the other pairs of that kind.
- **Tamil.** These are the phonemes of Balasubramanian’s thesis on his own speech. His central vowels /ə əː ɨ ɨː/ come from written *e* and *i*, and other descriptions leave them out. He counts a vowel said through the nose as a vowel and a nasal phoneme. We count only the vowel.
- **Haitian Creole.** The ten vowels are those of the APiCS survey. We count [t͡ʃ] and [d͡ʒ] as phonemes, which its list leaves out. [ũ] goes with /u/, and [ŋ] with /ɡ/.
- **Irish.** Broad and slender consonants are separate phonemes, with one *l* and one *n* of each kind, where some dialects have more. [w] and [v] stand apart, and so do the long vowel [ɑː] and short [a], which differ in sound as well as length.
- **Even.** [ħ] goes with /s/, as in Novikova’s description, because [ħ] starts words and [s] stands elsewhere. Short and long vowels of both sets are separate, which makes 16.
- **Tok Pisin.** We count [d͡ʒ] and [f] as phonemes, which the list in the APiCS survey leaves out.
- **Basque.** The breathy stops of Mixean stand as phonemes.

## Compared with published lists

[PHOIBLE](https://phoible.org/) 2.0.1 (Moran & McCloy, eds., 2019, [data](https://doi.org/10.5281/zenodo.2677911)) collects phoneme lists from published descriptions, often several for one language. It has 47 of our 52 languages. Haitian Creole, Kazakh, Mohawk, Nungon, and the Nahuatl of central Guerrero are missing. We compared how many consonants and vowels each list has:

- 60 of our 94 counts fall within the range of its lists, and 83 are within three of that range.
- **We count fewer** vowels in Korean (the lists add length and older vowels) and Navajo, and fewer consonants in Greenlandic (they add long ones), Xhosa, and Quechua (they add sounds of loanwords). Our words do not have every rare sound.
- **We count more** vowels in Estonian and Hadza, because we count length, and more consonants in Triqui, Mongolian, and Hadza, which we took from other descriptions.

The comparison changed our lists. Greek [z] had gone with /s/, and is now a phoneme. The long vowels of Kabardian had counted as a vowel and a glide. A count that agrees does not show that the sounds are the same ones.

## Every choice

| Language | Variant → phoneme |
| --- | --- |
| Arabic | [tʰ] → /t/, [kʰ] → /k/ |
| Armenian | [ŋ] → /n/ |
| Basque | [z̺] → /s̺/, [ŋ] → /n/, [ð̞] → /d/, [ɣ̞] → /ɡ/, [β̞] → /b/ |
| Chinese | [ɑ] → /a/, [ɛ] → /a/, [ɤ] → /ə/, [o] → /ə/, [ʊ] → /u/, [ɹ̩] → /i/, [ɻ̩] → /i/ |
| Danish | [ɑ] → /a/, [ɑː] → /aː/, [æː] → /aː/, [œ] → /ø/, [œː] → /øː/, [ɒ] → /ɔ/, [ɒː] → /ɔː/, [ʌ] → /ɔ/, [ɐ] → /ə/ and /ʁ/ |
| English | [pʰ] → /p/, [tʰ] → /t/, [kʰ] → /k/, [ɾ] → /t/ |
| Even | [q] → /k/, [ɣ] → /ɡ/, [ɫ] → /l/, [lʲ] → /l/, [ħ] → /s/, [ə] → /e/, [ɐ] → /a/ |
| Finnish | [x] → /h/, [ç] → /h/ |
| French | [χ] → /ʁ/ |
| German | [pʰ] → /p/, [tʰ] → /t/, [kʰ] → /k/, [ç] → /x/, [ɪ] → /i/, [ʊ] → /u/, [ʏ] → /y/, [ɛ] → /e/, [ɔ] → /o/, [œ] → /ø/, [ɐ] → /ə/ and /ʁ/, [ʔ] → none |
| Greek | [c] → /k/, [ɟ] → /ɡ/, [ç] → /x/, [ʝ] → /ɣ/, [ɲ] → /n/, [ʎ] → /l/, [ŋ] → /n/ |
| Greenlandic | [o] → /u/, [oː] → /uː/, [ɑ] → /a/, [ɑː] → /aː/, [ə] → /i/, [əː] → /iː/, [t͡s] → /t/, [f] → /v/, [x] → /ɣ/, [χ] → /ʁ/, [ɬ] → /l/ |
| Guaraní | [ᵐb] → /m/, [ⁿd] → /n/, [ᵑɡ] → /ŋ/, [ᵑɡʷ] → /ŋʷ/, [ɲ] → /d͡ʒ/ |
| Haitian Creole | [ŋ] → /ɡ/, [ũ] → /u/ |
| Hawaiian | [v] → /w/ |
| Hindi | [ɪ] → /i/, [ʊ] → /u/, [ə] → /a/, [ɛ] → /a/, [ɪ̃] → /ĩ/, [ə̃] → /ã/ |
| Indonesian | [ɪ] → /i/, [ʊ] → /u/, [ɛ] → /e/, [ɔ] → /o/ |
| Italian | [ŋ] → /n/, [aː] → /a/, [eː] → /e/, [iː] → /i/, [oː] → /o/, [uː] → /u/, [ɔː] → /ɔ/, [ɛː] → /ɛ/ |
| Japanese | [ç] → /h/, [ɸ] → /h/, [ŋ] → /n/, [ɴ] → /n/, [ɰ̃] → /n/, [d͡z] → /z/, [d͡ʑ] → /ʑ/, [i̥] → /i/, [ɯ̥] → /ɯ/ |
| Kabardian | [p] → /pʰ/, [t] → /tʰ/, [ɐ] → /a/ |
| Kazakh | [l] → /ɫ/ |
| Korean | [b] → /p/, [d] → /t/, [ɡ] → /k/, [d͡ʑ] → /t͡ɕ/, [ç] → /h/, [ɦ] → /h/, [ɕ] → /s/, [ɕ͈] → /s͈/, [l] → /ɾ/ |
| Mohawk | [tʰ] → /t/, [kʰ] → /k/, [d] → /t/, [ɡ] → /k/, [ɡʷ] → /kʷ/, [z] → /s/, [d͡z] → /t/ and /s/, [d͡ʒ] → /t/ and /j/, [ɲ] → /n/ and /j/, [ɦ] → /h/ |
| Mongolian | [b] → /p/, [ɡ] → /k/, [ɢ] → /k/, [ɬ] → /ɮ/ |
| Nahuatl | [ɬ] → /l/, [ç] → /w/ |
| Navajo | [ɛ] → /e/, [ɪ] → /i/ |
| Nungon | [k̚] → /kʰ/, [p̚] → /pʰ/, [t̚] → /tʰ/ |
| Polish | [c] → /k/, [ɟ] → /ɡ/, [ç] → /x/, [ŋ] → /n/ |
| Portuguese | [t͡ʃ] → /t/, [d͡ʒ] → /d/, [ɐ] → /a/, [ɐ̃] → /ã/ |
| Quechua | [ŋ] → /n/, [ɴ] → /n/, [χ] → /q/, [ʁ] → /q/, [e] → /i/, [o] → /u/ |
| Russian | [æ] → /a/, [ɐ] → /a/, [ə] → /a/, [ɛ] → /e/, [ɪ] → /i/, [ɨ] → /i/, [ɵ] → /o/, [ʉ] → /u/, [ʊ] → /u/ |
| Spanish | [ŋ] → /n/, [ð̞] → /d/, [ɣ̞] → /ɡ/, [β̞] → /b/ |
| Tagalog | [o] → /ɔ/ |
| Tamil | [β] → /b/, [ð] → /d̪/, [ɽ] → /ɖ/, [n̪] → /n/, [ŋ] → /n/, [r] → /ɾ/, [ɦ] → /h/, [ɪ] → /i/, [ʊ] → /u/, [ɛ] → /e/, [ʌ̃] → /ə/, [ɯ̃] → /ɨ/, [ãː] → /aː/, [ɛ̃] → /e/, [ʊ̃] → /u/, [ẽː] → /eː/, [w] → none |
| Tashlhiyt Berber | [ɦ] → /h/ |
| Turkish | [pʰ] → /p/, [tʰ] → /t/, [kʰ] → /k/, [cʰ] → /k/, [c] → /k/, [ɟ] → /ɡ/, [ŋ] → /n/, [ɲ] → /n/ |
| Vietnamese | [ŋ̟] → /ŋ/, [ŋ͡m] → /ŋ/, [k̟̚] → /k/, [k͡p̚] → /k/ |

Languages not in the table have no variants on their chart beyond the two kinds that hold for every language.

`node tests/symmetry.cjs` checks that every choice names a sound on its chart, that no sound is lost, and that this table matches the code.
