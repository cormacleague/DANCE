# DANCE

**Dynamic Articulatory Network and Coordination Environment**

Speech takes choreography. As the lips close for the /p/ in *pie*, the tongue can already be moving toward the vowel. DANCE takes its name from the way these gestures overlap and coordinate in time.

DANCE is an experimental toolkit for teaching and studying articulatory phonology and task dynamics. The first two experiments ask how the lips and jaw can produce the same amount of closure in different ways, and how slowing a gesture schedule near a prosodic boundary changes the resulting movements.

**Early research preview.** Both experiments use synthetic inputs. The numerical checks test the implementation. How well the models predict human speech remains an open question.

## Try the timing experiment

Download and extract the repository, then open [gl02/index.html](gl02/index.html) locally in a browser. No server or installation is required.

1. Select **Centered slowing**. Two 80 ms activations in score time each last about 94.97 ms in physical time. The intervening 40 ms interval stretches to 76.33 ms. The clock slows most near the middle of that interval.
2. Select **Lower natural frequency only**. The activations keep their original durations. The slower approach to the target changes how far the closure progresses before release.
3. Select **Higher jaw cost only**. The closure curves coincide. Compare the jaw traces to see what a closure measurement alone would miss.

Save a JSON run to reopen the settings or export both traces as CSV. See [timing assumptions](docs/timing.md) for the meaning of each clock and the limits of the comparison.

## Reproduce the results

From the repository root, use Python 3 with NumPy and SciPy, a C++17 compiler named c++ (or set CXX), and Node.js 18 or later.

    python3 gl01/check.py
    node gl02/check.cjs

Both commands should print PASS. GL-01 compares an exact C++ transition against a separate constrained ODE integration. GL-02 checks the JavaScript embedded in the demo. Neither test requires network access once dependencies are installed.

To generate GL-01 trajectories in seconds, millimeters, and millimeters per second, run

    c++ -std=c++17 -O2 gl01/demo.cpp -o demo
    ./demo > reproduced.csv

At 100 ms both conditions reach 5.450531 mm of closure. Increasing jaw cost from 1 to 8 reduces the jaw contribution from 1.816844 to 0.320619 mm. The lower lip column measures motion relative to the jaw. Adding the jaw twice would inflate closure.

## What would count as progress?

GL-01 assigns constant shares under the current starting conditions. A simple proportional model can reproduce them exactly. The next useful experiment needs a condition where competing models disagree, such as imposing a second task that shares the jaw. Specify the predictions before collecting or inspecting test data.

## Where DANCE is headed

The goal is to let students and researchers edit a gestural score, see how the articulators move, and compare those predictions with recordings of speech. A score specifies which gestures are active and when.

- **Build an interactive score editor.** Move a gesture earlier or later and inspect synchronized plots of activation, movement, and velocity. Start with a native macOS app and bring the same experiments to the browser.
- **Model coordination across gestures.** Use networks of coupled oscillators to generate candidate timings. Explore how consonants coordinate with a vowel and how prominence and phrase boundaries affect timing.
- **Test predictions against measured movement.** Compare simulated lip and jaw trajectories with electromagnetic articulography (EMA) recordings from utterances held out of model fitting. Test whether the model improves on simple proportional allocation.
- **Connect gestures to sound.** Explore how phonetic input and recorded speech can suggest editable scores. Add acoustic synthesis once the vocal tract geometry and sound sources have been independently tested.

The [research roadmap](docs/design.md) describes the proposed models, validation criteria, and development sequence.

DANCE is independent of TaDA. No equivalence or institutional endorsement is claimed.

[Review guide](REVIEW.md) · [Research roadmap and references](docs/design.md) · [Timing model](docs/timing.md)

This preview has no open-source license yet.
