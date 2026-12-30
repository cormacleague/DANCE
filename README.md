<img src="brand/logo.svg" alt="" width="84">

# DANCE

**Dynamic Articulatory Network and Coordination Environment**

[**GL-04 · Vocal tract shape**](https://cormacleague.github.io/DANCE/gl04/) · [**GL-03 · Sharing the jaw**](https://cormacleague.github.io/DANCE/gl03/) · [**GL-02 · Phrase boundaries**](https://cormacleague.github.io/DANCE/gl02/)

Speech takes choreography. As the lips close for the /p/ in *pie*, the tongue can already be moving toward the vowel. DANCE takes its name from the way these gestures overlap and coordinate in time.

DANCE is a browser-based lab for exploring how speech gestures share articulators. Seven browser experiments and a recording viewer support phonetics teaching and model exploration. The long-term goal is to cover the full functionality of [TaDA](https://www.haskinslaboratories.org/tada) independently, without MATLAB.

**Research preview.** GL-01 verifies a linear allocation model. GL-02 explores boundary timing. GL-03 adds overlapping lip and tongue tip targets with prescribed timing. GL-04 can [run *pie* and *spy*](docs/tract-link.md) from planned gestures through a moving tract to sound, and you can [edit their gestures](docs/tract-link.md#editing-the-score). GL-05 and GL-06 connect a [coupled-clock experiment and score editor](gl05/README.md). GL-07 explores published interspeech postures with simulated transitions. GL-08 gives [28 vowel symbols](docs/vowels.md) a posture and a synthesized sound. See the [movement viewer](docs/movement.md) for data conventions and EMA import. A score engine, an oscillator planner, and a simple airflow model run from the command line. The numerical tests check the implementation. The one [test against a speaker](docs/validation.md#results-on-pb2007) so far could not settle the shared-jaw rule.

## Listen to the [vocal tract](https://cormacleague.github.io/DANCE/gl04/)

Drag the circles on the tongue, lips, or jaw to shape the airway. Choose **High front**, play the trial, and compare with **Neutral**. Then choose **Low back** to narrow the pharynx instead of the mouth. Try moving the tongue tip or extending the lips at the same F0. Select a cross section to see its location, gap, and estimated area. Export the shape as CSV or the sound as WAV.

To work with gestures, choose **pie**. Drag the right edge of the lip **close** gesture to make the closure longer, then compare **Play trial** with **Original**. **Start a score with this posture** turns the shape you made into a gesture. **Blank score** starts without gestures. **Add** puts a vowel, a consonant, or a single gesture at the time cursor.

The browser experiments use a [local adaptation of Pink Trombone](docs/synthesis.md) by Neil Thapen. GL-02 and GL-03 use simplified movement-to-area mappings. GL-04 uses its own [schematic geometry](docs/geometry.md). Sound illustrates the consequences of those assumptions. It has not been validated against a speaker. For offline use keep the full directory tree together and open index.html.

## Explore [Sharing the jaw](https://cormacleague.github.io/DANCE/gl03/)

Select **Together**. A constant lip share refitted to the simulated jaw now gives zero error. Select **Tip leads** or **Tip lags**. Can the same kind of refit still follow the jaw? Compare it with the fixed share from an isolated lip task.

This lab keeps the idle tongue tip under control, a simplification. For research we recommend [releasing idle tasks](docs/engine.md#an-assumption-the-engine-makes-visible), following Saltzman & Munhall (1989).

See the [derivation and baseline choices](docs/sharing.md). Save a run as JSON and replay one or more saved runs with `node gl03/batch.cjs run.json > traces.csv`.

## Write your own score

`DANCE-score/1` describes articulators, tasks, overlapping gestures, and local slowing in one JSON file. One controller runs it and reproduces GL-01, GL-02, and GL-03. Start from [the example](engine/examples/overlap.json).

    node engine/run.cjs engine/examples/overlap.json > traces.csv

See the [equations, assumptions, and checks](docs/engine.md). The engine builds on the task dynamics of [Saltzman & Munhall (1989)](https://doi.org/10.1207/s15326969eco0104_2) and [departs from it in stated ways](docs/engine.md#checked-against-saltzman--munhall-1989). It has been verified numerically. Its movements have not been tested against recorded speech.

A [first empirical test](docs/validation.md#results-on-pb2007) of the shared-jaw rule used articulography from one French speaker. It showed no demonstrated advantage over a constant share of lip closure. The test [could rarely have shown one](docs/validation.md#what-the-test-could-detect) at realistic jaw costs, so it does not settle the question. Tongue tip height alone predicted the jaw slightly better.

## Plan the timing of *pie*

Coupled oscillators can set the timing. In [the *pie* example](engine/examples/pie.json), the lips and tongue body are set to start together, so the tongue is already lowering when the lips meet. In [*spy*](engine/examples/spy.json), two consonants compete for the vowel and the /p/ starts later.

    node engine/pie.cjs pie.svg

![Gestures and simulated movement for pie](docs/pie.svg)

The movement parameters are synthetic. The glottis opens later than published studies report, which the next section corrects. See [what is specified, what follows, and how it compares with published movement](docs/planning.md).

## Predict when the voice starts

Say *pie*, then *spy*, with a hand in front of your mouth. The puff of air in *pie* fills the gap between the lips opening and the voice starting. That gap is the voice onset time.

    node engine/vot.cjs vot.svg

DANCE now stops the lips when they meet and tracks air pressure in the mouth. With the glottis widest at release, as published studies describe, the model gives 81 ms for *pie* and 8 ms for *spy*. Both are within published ranges, but this is weak evidence. Constants the literature leaves uncertain allow 4 to 170 ms for *pie*. There is no aspiration sound yet. See [the model, sources, and planned comparisons](docs/airflow.md).

![Lip opening, glottal area, and mouth pressure around release](docs/vot.svg)

## One question for the classroom and the lab

Can you tell how much the jaw moved just by watching the lips close?

- **In a phonetics class**, predict what will happen when the model makes jaw movement more costly. Try **Higher jaw cost only** in the timing experiment. Compare the closure curves first, then the jaw curves. Which measurement lets you distinguish the two runs?
- **In a modeling study**, ask whether the predicted division of movement holds up when a second gesture also uses the jaw. A [first test on one speaker](docs/validation.md#results-on-pb2007) found no demonstrated advantage for the shared-jaw rule.

## Try the timing experiment

[Launch the timing experiment](https://cormacleague.github.io/DANCE/gl02/) in your browser. No installation is required. For offline use, download and extract the repository, then open `gl02/index.html` locally.

1. Select **Centered slowing**. Two 80 ms activations in score time each last about 94.97 ms in physical time. The intervening 40 ms interval stretches to 76.33 ms. The clock slows most near the middle of that interval.
2. Select **Lower natural frequency only**. The activations keep their original durations. The slower approach to the target changes how far the closure progresses before release.
3. Select **Higher jaw cost only**. The closure curves coincide. Compare the jaw traces to see what a closure measurement alone would miss.
4. Increase **Ramp per edge**. Compare closing time, excursion, and peak velocity. Does the peak change in the same direction as peak divided by excursion?

Save a JSON run to reopen the settings or export both traces as CSV. See [timing assumptions](docs/timing.md) for the meaning of each clock and the limits of the comparison.

## Reproduce the results

From the repository root, use Python 3 with NumPy and SciPy, a C++17 compiler named c++ (or set CXX), and Node.js 18 or later.

    python3 gl01/check.py
    node gl02/check.cjs
    node tests/themes.cjs
    node tests/models.cjs
    node tests/acoustics.cjs
    node tests/physics.cjs
    node gl05/check.cjs
    node gl07/check.cjs
    node gl08/check.cjs
    node gl09/check.cjs
    node scope/check.cjs
    node tests/link.cjs
    node tests/engine.cjs
    python3 tests/engine.py
    python3 tests/saltzman.py
    python3 tests/validation.py
    node tests/planner.cjs
    python3 tests/planner.py
    node tests/airflow.cjs
    python3 tests/airflow.py
    node gl03/batch.cjs

Every command except the last should print PASS. The batch command prints a three-condition table. GL-01 compares an exact C++ transition against a separate constrained ODE integration. GL-02 checks the JavaScript module used by the demo. The cross-check compares 324 events with C++, checks ramp convergence, and tests 45 shared-jaw schedules. For interface tests install Playwright for Python and Chromium with `python -m pip install playwright` and `python -m playwright install chromium`, then run `python tests/browser.py`, `python gl05/browser.py`, `python gl08/browser.py`, `python gl09/browser.py`, and `python scope/browser.py`.

To generate GL-01 trajectories in seconds, millimeters, and millimeters per second, run

    c++ -std=c++17 -O2 gl01/demo.cpp -o demo
    ./demo > reproduced.csv

At 100 ms both conditions reach 5.450531 mm of closure. Increasing jaw cost from 1 to 8 reduces the jaw contribution from 1.816844 to 0.320619 mm. The lower lip column measures motion relative to the jaw. Adding the jaw twice would inflate closure.

## What would count as progress?

GL-03 separates a lip-only refit from the shared-jaw model when onsets differ. A two-input linear model can still reproduce it exactly. The first test on recorded speech compared both with a constant share. The next one should add a vowel task, freeze baseline coefficients on training data, include staggered and synchronous trials, and compare held-out jaw errors with measured sensor uncertainty. Our [initial scale comparison](docs/timing.md#an-exploratory-comparison-with-recorded-speech) uses published lip measurements only.

## What DANCE draws from

[TaDA](https://www.haskinslaboratories.org/tada) is the main reference for functionality. Its three linked models let a user begin with text, a coupling graph describing timing relationships, or a gestural score. DANCE aims to preserve all three entry points and support the full path from text to movement and sound. The current experiments cover only small parts of that path.

| Reference | What inspires DANCE | What we plan to do with it |
| --- | --- | --- |
| [TaDA](https://www.haskinslaboratories.org/tada) | Linking linguistic structure, gesture timing, and articulator motion | Let users change one stage, hold the others fixed, and trace the effect through a reproducible run. |
| [VocalTractLab](https://www.vocaltractlab.de/index.php?page=vocaltractlab-features) | Connecting vocal tract geometry to synthesized speech | Show how a change in a gesture affects constriction, tract shape, and sound. Document and test how controls translate between models. |
| [PyPhonPlan](https://arxiv.org/abs/2603.16299) | Connecting dynamic neural fields to task dynamics | Compare alternative planning models under matched movement assumptions, with explicit mappings between their outputs. |
| [FACTS](https://doi.org/10.1371/journal.pcbi.1007321) | Reading gestural scores and modeling feedback control | Separate the supplied score from assumptions about sensed and estimated state. |
| [DYNARTmo](https://arxiv.org/abs/2511.08372) | Generating continuous movements from a gesture inventory and score | Compare how alternative movement generators realize a shared task. |

The aim is to let a student take a browser exercise into a research workflow. A saved run should preserve the same equations, parameters, units, and timing when reopened in a desktop editor or repeated in a batch analysis. Researchers should be able to change one assumption and test its effect against measured speech.

See the [TaDA coverage checklist](REVIEW.md#tada-coverage-checklist) for what remains to be built and how to assess it.

## Where DANCE is headed

- **Connect the browser editor to the general score engine.** The current editor uses independent tracks and a separate JSON schema. Develop in the browser first. Plan desktop versions for Windows, macOS, and Linux with the same model definitions and saved runs.
- **Model coordination across gestures.** Coupled oscillators now [generate candidate timings](docs/planning.md) for *pie* and *spy*. Next, explore how prominence and phrase boundaries affect timing.
- **Test predictions against measured movement.** Compare simulated lip and jaw trajectories with electromagnetic articulography (EMA) recordings from utterances held out of model fitting. The first test, on one speaker, showed no demonstrated improvement on simple proportional allocation. A test with a vowel task and more speakers comes next.
- **Connect gestures to sound.** Explore how phonetic input and recorded speech can suggest editable scores. Test [the acoustic preview](docs/synthesis.md) against independent geometry and sound measurements before using it to make speech predictions.

The [research roadmap](docs/design.md) describes the proposed models, validation criteria, and development sequence. [Consonants](docs/consonants.md) describes the 91 consonants, how far to trust each group, and what is missing.

DANCE is independent of TaDA. No equivalence or institutional endorsement is claimed.

[Review guide](REVIEW.md) · [Themes](docs/themes.md) · [Research roadmap and references](docs/design.md) · [Timing model](docs/timing.md)

## License and citation

DANCE is free software under the [GNU General Public License, version 3](LICENSE). Copyright © 2026 Cormac League. If you share a modified version, share its source under the same license. Versions through 0.2.0-rc.1 stay available under the MIT License. The [adapted acoustic engine](audio/engine.js) retains Neil Thapen’s 2017 MIT notice. For research use, please cite [DANCE](CITATION.cff) and report the experiment, commit, and saved settings.
