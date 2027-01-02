<img src="brand/logo.svg" alt="" width="84">

# DANCE

**Dynamic Articulatory Network and Coordination Environment**

DANCE is a free, open-source lab for modeling how the lips, tongue, and jaw move together during speech. It runs in your browser, for teaching and research in phonetics.

[**Open DANCE**](http://dance.cormacleague.com/) · [Documentation](docs/README.md) · [Review guide](REVIEW.md)

Speech takes choreography. As the lips close for the /p/ in *pie*, the tongue can already be moving toward the vowel. DANCE takes its name from the way these gestures overlap and coordinate in time.

> **Research preview.** The tests show that the equations are solved correctly. They do not show that the model matches speakers. The sounds are a rapid prototype: the first 52 languages were added in three days, from December 30, 2026 to January 1, 2027. Next comes working with native speakers to improve them. The one [test against a speaker](docs/validation.md#results-on-pb2007) so far could not settle its question.

## What you can do

| Page | What it does | Notes |
| --- | --- | --- |
| [Vowel chart](http://dance.cormacleague.com/gl08/) (GL-08) | Hear and see 28 IPA vowels, and glide from one to another | [Vowels](docs/vowels.md) |
| [Consonant chart](http://dance.cormacleague.com/gl09/) (GL-09) | Hear and see 131 consonants, clicks included, between two vowels. Early version | [Consonants](docs/consonants.md) |
| [Chart by language](http://dance.cormacleague.com/charts/) | See the sounds of one language as an IPA chart, and hear each one as that language says it and in a word | [Languages](docs/languages.md#charts-by-language) |
| [Vocal tract shape](http://dance.cormacleague.com/gl04/) (GL-04) | Drag the tongue, lips, and jaw, build a gestural score, or type a word in Arabic, Armenian, Basque, Chinese, Danish, Dinka, English, Estonian, Even, Finnish, French, Georgian, German, Greek, Greenlandic, Guaraní, Hadza, Haitian Creole, Hawaiian, Hindi, Indonesian, Irish, Italian, Japanese, Kabardian, Kazakh, K’iche’, Korean, Māori, Mapudungun, Mohawk, Mongolian, Nahuatl, Navajo, Nungon, Pitjantjatjara, Polish, Portuguese, Quechua, Russian, Spanish, Swahili, Tagalog, Tamil, Tashlhiyt Berber, Thai, Tok Pisin, Triqui, Turkish, Vietnamese, Xhosa, or Yoruba, and listen | [Geometry](docs/geometry.md), [scores](docs/tract-link.md), [typed words](docs/text.md), [pitch](docs/pitch.md) |
| [Languages](http://dance.cormacleague.com/languages/) | Turn a globe and read a family tree of the languages that Vocal tract shape can say, and see how they compare with the languages of the world | [Languages](docs/languages.md) |
| [Speaker feedback](http://dance.cormacleague.com/feedback/) | Listen to words in a language you know and say how they sound. Reports go into a public log, and you can be thanked by name | [Speaker feedback](docs/feedback.md) |
| [Gestural score editor](http://dance.cormacleague.com/gl06/) (GL-06) | Drag gestures along a timeline and compare the movements | [Clocks and scores](docs/clocks.md) |
| [Gestural coordination](http://dance.cormacleague.com/gl05/) (GL-05) | Couple rhythmic clocks and see when each gesture begins | [Clocks and scores](docs/clocks.md) |
| [Phrase boundaries](http://dance.cormacleague.com/gl02/) (GL-02) | Slow the speech clock near a phrase boundary | [Timing](docs/timing.md) |
| [Prosody Studio](http://dance.cormacleague.com/gl10/) (GL-10) | Group the words of a Korean, French, English, Spanish, Greek, German, Japanese, or Chinese sentence, put one in focus, give it the prosody of another language, see its ToBI labels, and hear what equal stresses or syllables would sound like | [Prosody](docs/prosody.md) |
| [Sharing the jaw](http://dance.cormacleague.com/gl03/) (GL-03) | See how the jaw serves the lips and the tongue tip at once, or push it | [Jaw sharing](docs/sharing.md) |
| [Articulatory setting](http://dance.cormacleague.com/gl07/) (GL-07) | See measured French and English resting postures, simulate a pause, and test an explanation | [Setting](docs/setting.md) |
| [Phonemes and phones](http://dance.cormacleague.com/gl11/) (GL-11) | Compare how many sounds tell words apart in each language with how many ways they are said | [Phonemes](docs/phonemes.md) |
| [Symmetry of sound systems](http://dance.cormacleague.com/gl12/) (GL-12) | See all the languages ranked by how symmetrical their sounds are, with the gaps of each | [Symmetry](docs/symmetry.md) |
| [Minimal Pair Bench](http://dance.cormacleague.com/gl13/) (GL-13) | Hear one word in one of eight languages, choose between two that differ in one sound, and get a score for the voice | [Method](experiments/minimal-pairs/README.md) |
| [EMA recording viewer](http://dance.cormacleague.com/scope/) | Explore your own articulography file. It stays on your device | [Measuring](docs/measuring.md) |

GL-01 has no page. It is a [small C++ experiment](docs/design.md#4-executable-reference-experiment-gl-01) with a known exact answer.

**To work offline,** download the repository, keep the folders together, and open `index.html`. There is nothing to install or build.

## Start here

1. **Hear a shape.** Open [Vocal tract shape](http://dance.cormacleague.com/gl04/), drag the tongue up and forward, and select **Play trial**. Then drag it down and back, which narrows the pharynx instead of the mouth.
2. **Change a word.** Type *pie* on the same page, or [open it here](http://dance.cormacleague.com/gl04/?word=pie). Drag the right edge of the lip **close** gesture to make the closure longer, then compare **Play trial** with **Original**.
3. **Build your own.** Choose **Blank score** under the diagram, then use **Add** to put a vowel, a consonant, or a single gesture at the time cursor.

**A question for class.** Can you tell how much the jaw moved just by watching the lips close? In [Phrase boundaries](http://dance.cormacleague.com/gl02/), choose **Higher jaw cost only**. Compare the closure curves first, then the jaw curves.

## Run models from the command line

These need only Node.js 18 or later.

| Command | Result |
| --- | --- |
| `node engine/run.cjs engine/examples/overlap.json > traces.csv` | Runs a [score](docs/engine.md) and writes every trajectory |
| `node engine/pie.cjs pie.svg` | Plans the [timing of *pie*](docs/planning.md) with coupled oscillators |
| `node engine/vot.cjs vot.svg` | Predicts [when the voice starts](docs/airflow.md) in *pie* and *spy* |
| `node gl03/batch.cjs run.json > traces.csv` | Replays saved [jaw-sharing](docs/sharing.md) runs |

![Gestures and simulated movement for pie](docs/pie.svg)

*Simulated movement for* pie. *The movement parameters are synthetic.*

## Check the results

    node tests/all.cjs

This runs every numerical check in the [GitHub workflow](.github/workflows/checks.yml), several at a time. It needs Python 3 with NumPy and SciPy, and a C++17 compiler named `c++` (or set `CXX`). Set `PYTHON` if yours is not called `python3`.

The browser tests also need Playwright:

    python3 -m pip install playwright

    python3 -m playwright install chromium

    node tests/all.cjs --browser

## What is tested, and what is not

- **Verified.** Separate solvers, closed forms, and hand calculations agree with the code. See each page's notes.
- **Tested on one speaker.** A shared-jaw rule showed [no demonstrated advantage](docs/validation.md#results-on-pb2007) over giving the jaw a constant share of lip closure. The test [could rarely have shown one](docs/validation.md#what-the-test-could-detect) at realistic settings.
- **Compared with published studies.** Each simulation page lists findings that agree, disagree, or are left out. The [evaluation](docs/evaluation.md) covers all of them and ranks the known problems.
- **Not tested.** Whether the vowels and consonants are recognizable, whether the postures match real speakers, and whether output agrees with TaDA.

## Where DANCE is headed

The long-term goal is to cover the workflow of [TaDA](https://www.haskinslaboratories.org/tada), from text to movement and sound, without MATLAB. The [coverage checklist](docs/tada.md) shows what exists and what is missing. The [research roadmap](docs/design.md) gives the plan, sources, and the evidence each claim would need.

DANCE is independent of TaDA and Haskins Laboratories. It contains no TaDA code and claims no equivalence.

## Find your way around the code

| Folder | Contents |
| --- | --- |
| `gl01` to `gl10`, `scope` | One folder per tool or experiment, plus the recording viewer. Checks sit beside the code |
| `voices` | The page that explains the three voices and plays the same sounds in each |
| `nav.js`, `experiments` | The [navigation bar](docs/design.md#navigation) and the list of experiments |
| `engine`, `core` | Score engine, oscillator planner, airflow model, and example files |
| `text` | Spelling to IPA, the English dictionary, and the timing rules for words |
| `charts` | The IPA chart of each language, and the script that lists its sounds |
| `embed` | “We” in every language, as a small page to [put in a blog post](docs/embedding.md) |
| `audio` | Sound synthesis, and the rules that turn air pressure into noise and voicing |
| `vtl` | The acoustic core of [VocalTractLab](docs/vocaltractlab.md), one of the three voices, with its source and build script |
| `publish` | Makes the published copy of the site. Write `?v=auto` after the address of every script and style sheet, and it fills in the version |
| `tests` | Checks that cover more than one folder |
| `validation` | The speaker test and its results. The recordings are not included |
| `docs` | Equations, assumptions, sources, and limits |
| `brand`, `theme.css`, `contrast.css` | Logo, pictures, and [themes](docs/themes.md) |

## License and citation

DANCE is free software under the [GNU General Public License, version 3](LICENSE). Copyright © 2026 Cormac League. If you share a modified version, share its source under the same license. Versions through 0.2.0-rc.1 stay available under the MIT License. The [sound engine](docs/synthesis.md) is adapted from Pink Trombone by Neil Thapen and keeps its [2017 MIT notice](THIRD_PARTY_NOTICES.md). English pronunciations come from the CMU Pronouncing Dictionary under [its own license](THIRD_PARTY_NOTICES.md).

For research use, please cite [DANCE](CITATION.cff) and report the experiment, commit, and saved settings.
