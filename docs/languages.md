# Languages

The [languages page](../languages/index.html) shows where the 52 languages of the vocal tract page are from and how they are related. A globe, a family tree, and a card share one choice.

## Sources

| Part | From |
| --- | --- |
| Family, and every level under it | [Glottolog](https://glottolog.org) 5.1 (Hammarström, Forkel, Haspelmath & Bank 2024) |
| Place of each dot | The same. One point for each language. English, Spanish, and Portuguese are *ours*: the middle of the United States, Mexico City, and São Paulo |
| Counts for the world | The same. The 7,667 languages it marks as spoken and learned as a first language, in 422 families. A language without relatives counts as a family |
| Coastlines | [Natural Earth](https://www.naturalearthdata.com), at 1:110 million |
| The one branch shown between a family and a language | Our choice from Glottolog’s levels |

The page names Glottolog under the globe, the tree, and the counts, and each card links to the entry of its language there.

Glottolog’s groups are one careful reading of the evidence. Other linguists draw some of them differently. It puts Haitian Creole under French, because most of its words come from French, and Tok Pisin under English in the same way. Linguists disagree about where creoles belong in a family tree.

## What the dots leave out

A dot is not a map of where a language is spoken. It gives no idea of how far the language reaches or how many people speak it. We placed English in the middle of the United States (near Lebanon, Kansas, the center of the 48 states that touch each other), Spanish in Mexico City, and Portuguese in São Paulo, because their models follow accents of the Americas and Glottolog’s points for them are in Europe. The author chose the three places for personal reasons. The Portuguese model follows São Paulo. The other two are General American and a general Latin American accent, not those of the two places. The counts below still have all three in Eurasia, as Glottolog does. Quechua has the dot of South Bolivian Quechua, and part of its model comes from Cuzco. K’iche’ has the dot of the whole language, and its model is that of one town, Chichicastenango. Indonesian is spoken across the whole country, and its dot is in Central Java, where the man whose recordings we used comes from. Chinese has the dot of Mandarin. Armenian has the dot of Eastern Armenian. Kabardian has its dot in the Caucasus, while the speakers we follow live in Turkey. Nungon has the dot that Glottolog gives to Yau and Nungon together. Mapudungun has the dot of the whole language, and its model follows speakers of Isla Huapi. Even has the dot of the whole language, in Yakutia, and its vowels are from Kamchatka, far to the east. Nahuatl has the dot of the Nahuatl of central Guerrero, and its model is that of one town, San Agustín Oapan.

## How the sample leans

29 of the 52 languages are from Eurasia, 56 percent, while Eurasia has 23 percent of the world’s languages. 15 are Indo-European, 29 percent against 8. We chose languages with published measurements of their speakers, and those are not spread evenly. Australia has one, Pitjantjatjara. Basque and Hadza are isolates: no relative of either is known, so each is its own family in the tree. New Guinea has one, Nungon. Kabardian is the one language of its family, Abkhaz-Adyge, which is not related to Georgian as far as anyone has shown. Mapudungun is the one language of its family too, Araucanian. South America has three languages, Guaraní, Mapudungun, and Quechua.

The comparison counts languages, not speakers.

## Charts by language

[Chart by language](../charts/index.html) lays out the sounds of one language at a time as an IPA chart: vowels by height and position, consonants by place and manner, then gliding vowels, nasal vowels, and tones.

Nobody typed in the lists of sounds. `charts/build.cjs` runs the spelling rules and dictionaries of `text/pronounce.js` on everyday words and on the words to try, and collects what comes out. Each sound keeps one word that has it, preferably a short one with the sound at the start or under stress. So a chart shows the sounds that DANCE uses:

- It is close to a phonetic transcription. A sound can be listed that speakers do not count as separate, such as [ɣ̞] in Spanish *agua*.
- A sound that occurs only in rare or borrowed words can be missing.
- Long vowels share a button with the short ones when both occur. Three lengths are listed for Estonian. In Tashlhiyt the consonants that fill a syllable are listed as *syllables*, and long consonants on their own when the two halves share a syllable. Gliding vowels are listed with the lengths found.

A vowel is played alone, except for the whispered vowels of Japanese, which need voiceless consonants around them and are played in [k_ta]. A consonant is played between two open vowels of the language, or after one if it only ends syllables. The tone of these syllables, middle or low, is our choice. All of it passes through the same planner as whole words, so the timing is that of the language.

A vowel's card says whether its posture was fitted to speakers of the language or borrowed from the general vowel chart. A vowel's place on the chart follows its symbol. Shapes of consonants are mostly shared by all languages.

A section that opens under the consonants shows how symmetrical the sounds are, with the gaps in each set ([Symmetry](symmetry.md)). It counts [phonemes](phonemes.md), not every sound on the chart.

## Adding a language

1. Add a line to `LANGUAGES` in `languages/build.cjs`: the code and name used on the vocal tract page, the Glottocode, and the branch to show.
2. Run the script on the three files that it names.
3. Run `node feedback/build.cjs`, so that the [feedback page](feedback.md) has its words.

The globe, tree, card, counts, and text on the page follow from that. `tests/languages.cjs` fails when a language is in the menu of the vocal tract page and not here.

For its chart, add everyday words to `WORDS` in `charts/build.cjs` and run it. `tests/charts.cjs` fails when the chart is missing or out of date.

## The globe

It is drawn as if seen from far away (an orthographic projection), without a library, by `languages/globe.js` and `languages/view.js`. The [page for blogs](embedding.md) uses the same two. Where land passes behind the globe, its shape is closed along the edge. The test asks for land or sea at 19 known places, seen from many sides.
