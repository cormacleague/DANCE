# DANCE

**How can the same closure movement arise from different combinations of lip and jaw motion?** DANCE is an experimental toolkit for studying speech gestures. Its first two demonstrations let you change how motion is distributed across articulators and how a prosodic boundary changes the time available for movement.

This is an early research preview for students, instructors, and model reviewers. Both examples use synthetic inputs. They make predictions about simplified mathematical systems. Agreement with human speech remains an open question.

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

The longer-term goal is to test predictions of held-out articulator trajectories from a supplied gesture schedule and independent calibration. The [research roadmap](docs/design.md) includes proposed methods for that study. A native app, linguistic planner, contact mechanics, and acoustic synthesis remain future work. DANCE is independent of TaDA. No equivalence or institutional endorsement is claimed.

[Review guide](REVIEW.md) · [Research roadmap and references](docs/design.md) · [Timing model](docs/timing.md)

This preview has no open-source license yet.
