# Review guide

Thank you for looking for mistakes. You do not need to cover everything. Pick one section below and report what you find in a [GitHub issue](https://github.com/cormacleague/DANCE/issues).

## Before you start

1. Read the [README](README.md). Write one sentence on what you think DANCE predicts. After reviewing, note where that first impression was wrong.
2. From a clean copy, run `node tests/all.cjs`. Record the commit, operating system, and versions of Node, Python, NumPy, SciPy, and the compiler.
3. Say which findings come from running something and which from reading.

Keep two questions apart. Is the calculation right? Is the model right about speech? Passing tests answer only the first.

## What to report

For each finding, give the file and section, how to reproduce it, what you expected, what happened, and the smallest useful fix. Say whether it is a bug, a doubtful assumption, an unsupported claim, or something confusing. Please write down your own conclusions before reading other reviews.

## Listen to the sounds

This is where help is needed most. No language user or expert has judged any sound in DANCE.

- If you know one of the languages, start on the [feedback page](http://dance.cormacleague.com/feedback/). It plays words without showing them and writes the report for you. [How it works](docs/feedback.md)
- Have someone play sounds from the [vowel](http://dance.cormacleague.com/gl08/) and [consonant](http://dance.cormacleague.com/gl09/) charts while you look away. Write down what you hear before you check.
- Report which symbols sound wrong and what they sound like instead. Name your headphones or speakers and the languages you speak.
- Compare your list with [how far we trust each group](docs/consonants.md). Which rating is too generous?
- On the [vocal tract page](http://dance.cormacleague.com/gl04/), play one word in both voices. Which consonants are clearer in which? [What we measured](docs/vocaltractlab.md#what-we-measured) says nothing about how they are heard.
- Check whether the text ever treats a formant that was fitted as if it were predicted.

## Look at the vocal tract

- Compare the wall coordinates GL-04 exports with the gaps it reports. Check that the tube follows the midline as posture and protrusion change.
- Compare the area formulas and the jaw joint with Mermelstein (1973), pp. 1072–1074.
- Drag every part to its limits. Look for shapes no one could make, unstable sound, or clicks.
- Name conclusions that would need real anatomy, airflow, or acoustic data.

## From score to tract

- Run *pie* in GL-04 and compare its lip closure with [the airflow notes](docs/airflow.md#5-results).
- Check the jaw leverage table in [the link notes](docs/tract-link.md#what-it-shows) by hand.
- Find a score whose task reaches its target in the engine and clearly misses it in the tract.
- Add a fricative and move the vowel under it. Does the slit hold? It follows a geometric rule, not control of constriction degree. Is that clear on the page?
- Save, reopen, and export a run. Do the numbers agree?

## Score engine

- Derive the partial-gain law in [the engine notes](docs/engine.md#equations) and check it at zero and full gain.
- Check the [comparison with Saltzman & Munhall (1989)](docs/engine.md#checked-against-saltzman--munhall-1989) against the paper, especially Eqs. 1–5 and the sign in Eq. A4.
- Find a valid score on which `tests/engine.py` and the engine disagree.

## Shared jaw and the speaker test

- Derive the [allocation](docs/sharing.md#always-controlled-solution) yourself. Find a case where constant shares fail, or say exactly which assumptions force them. Which extra sensor would tell the models apart?
- Test whether a lip-only refit fails at staggered onsets, and whether two inputs reproduce every schedule.
- Read the [plan and results](docs/validation.md) for choices that favor one model. Look for information that leaks from the jaw into a baseline or timing input.
- Rerun the test from a fresh download. Check the claim that the corpus README swaps the lip channels.
- Propose a comparison that could fail even if every numerical test passes.

## Timing and planning

- Check the [clock equation](docs/timing.md) against Byrd & Saltzman (2003), p. 169, Eq. 4. Work out the default event times yourself. Try zero strength, maximum slowing, and the instant of release.
- Derive the settled phases for *spy* by hand and compare them with `node engine/run.cjs --plan engine/examples/spy.json`.
- Find a graph where the reported order is wrong but no error appears.
- Check which statements about *pie* in [the planning notes](docs/planning.md) were put in by the graph.

## Airflow

- Check in the git history that the constants and comparisons in [the airflow notes](docs/airflow.md) were committed before any result.
- Find a published limit on glottal opening for voicing that would replace the assumed one.
- Find a setting within the stated ranges where *spy* has a longer voice onset time than *pie*.

## Teaching and access

- Can a first-time student explain why identical closure traces can hide different jaw movements? Find a label that misleads.
- Try the [high-contrast themes](docs/themes.md) on a projector, or with low vision or color blindness. No one has.
- Try the pages with only a keyboard, or with a screen reader.

## Sources and scope

- Check citations against the primary sources, with page or equation numbers. Mark sources you could not open as unverified.
- Check the [TaDA coverage checklist](docs/tada.md) against TaDA itself, and record the version you used.
