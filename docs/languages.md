# Languages

The [languages page](../languages/index.html) shows where the 26 languages of the vocal tract page are from and how they are related. A globe, a family tree, and a card share one choice.

## Sources

| Part | From |
| --- | --- |
| Family, and every level under it | [Glottolog](https://glottolog.org) 5.1 (Hammarström, Forkel, Haspelmath & Bank 2024) |
| Place of each dot | The same. One point for each language |
| Counts for the world | The same. The 7,667 languages it marks as spoken and learned as a first language, in 422 families. A language without relatives counts as a family |
| Coastlines | [Natural Earth](https://www.naturalearthdata.com), at 1:110 million |
| The one branch shown between a family and a language | Our choice from Glottolog’s levels |

Glottolog’s groups are one careful reading of the evidence. Other linguists draw some of them differently.

## What the dots leave out

A dot is not a map of where a language is spoken. It gives no idea of how far the language reaches or how many people speak it. The dots of English, Spanish, and Portuguese are in Europe, although their models follow accents of the Americas. Quechua has the dot of South Bolivian Quechua, and part of its model comes from Cuzco. Chinese has the dot of Mandarin.

## How the sample leans

19 of the 26 languages are from Eurasia, 73 percent, while Eurasia has 23 percent of the world’s languages. 10 are Indo-European, 38 percent against 8. We chose languages with published measurements of their speakers, and those are not spread evenly. No language of Australia or of New Guinea is here yet.

The comparison counts languages, not speakers.

## Adding a language

1. Add a line to `LANGUAGES` in `languages/build.cjs`: the code and name used on the vocal tract page, the Glottocode, and the branch to show.
2. Run the script on the three files that it names.

The globe, tree, card, counts, and text on the page follow from that. `tests/languages.cjs` fails when a language is in the menu of the vocal tract page and not here.

## The globe

It is drawn as if seen from far away (an orthographic projection), without a library. Where land passes behind the globe, its shape is closed along the edge. The test asks for land or sea at 19 known places, seen from many sides.
