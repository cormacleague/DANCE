# Symmetry of sound systems

[Open the page](http://dance.cormacleague.com/gl12/) (GL-12). It ranks the languages of DANCE by how evenly their sounds line up. Each [chart by language](http://dance.cormacleague.com/charts/) shows the same score with the grids behind it.

## The measure

The measure is ours, in `charts/symmetry.js`. Sounds are put in grids. A column is a place in the mouth, or one vowel. A row is a way of saying it, such as voiceless or long.

| Grid | Columns | Rows |
| --- | --- | --- |
| Stops | Places, with affricates apart | Voiceless, voiced, aspirated, breathy, ejective, implosive, tense, prenasalized, long |
| Fricatives | Places, with the sides of the tongue apart | The same |
| Stops and nasals | Places | Any stop, nasal |
| Clicks | Places | The same as stops, and nasal |
| Front and back vowels | Heights, without open vowels | Front or back, rounded or unrounded |
| Vowel sets | Vowels | Short, long, overlong, each also nasal or breathy |

A grid only has the rows and columns that the language uses. Every column has at least one sound. The score of a grid is the share of its other boxes that are filled:

    score = (filled boxes − columns) / (all boxes − columns)

It is 1 when there is no gap, and 0 when no sound has a partner. A grid with one row is left out. The score for consonants adds up the boxes of its grids before dividing, and so does the one for vowels. The ranking uses the average of the two.

Labial and dental places are joined where the language does not use both for the same kind of sound: [p] lines up with [f]'s partner [v], and Hindi [t̪] with [n]. Sounds of the throat and the *l*, *r*, *w*, and *y* sounds are left out, because they rarely come in sets.

The score is given twice, for [phonemes and for phones](phonemes.md). The ranking starts with phonemes, because a variant such as Spanish [ð̞] has no partner to miss.

## What to make of a score

- **The order is not exact.** Other grids or weights would change it. Trust the top and the bottom more than the places between.
- **Small systems fill their grids easily.** Māori and Pitjantjatjara reach 100 because they have one row of stops, so no series can have a gap.
- **A system can be symmetrical in a way we do not see.** Hawaiian has [p], [k], and [ʔ] with [m] and [n], and the glottal stop has no column here.
- **A disputed list of phonemes gives a disputed score.** See the [choices](phonemes.md#choices-that-can-be-disputed).

## Compared with Dunbar and Dupoux (2016)

[Dunbar and Dupoux](https://doi.org/10.3389/fpsyg.2016.01061) measured three properties of sound systems: economy, local symmetry, and global symmetry. Local symmetry counts pairs of sounds that differ in one feature, and compares the count with what is possible for a system of that size. We count filled boxes in grids, so the numbers are not comparable, but these patterns are:

| They found | We find |
| --- | --- |
| Real systems have more local symmetry than random ones | The same. Each language scores higher than the average of 200 random systems of its size, drawn from the phonemes of all our languages by how common they are, for consonants and for vowels |
| Vowels have more local symmetry than consonants: 0.91 against 0.68 on their scale | The same direction: 84 against 68 on ours. That both have 68 is a coincidence |
| *p t k, b d g, f s x* is not symmetrical, since the fricatives have no voiced partners | We differ. Our stops have a grid of their own and get full marks. The fricatives have one row, so they have no grid |
| Consonants are no more balanced than chance in global symmetry, and systems are more economical than chance | Not tested |

Our random systems mix sounds from very different languages, so they are easy to beat. This check shows that the measure finds real structure. It does not show that the ranking is right.

`node tests/symmetry.cjs` checks scores worked out by hand, and repeats the comparison with random systems.
