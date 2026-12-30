# Independent review request

Read the README first. In one sentence, state what you think DANCE predicts. Then inspect the implementation and report where that first impression was inaccurate.

1. Reproduce all checks from a clean checkout. Record the revision, OS, compiler, Python, NumPy, SciPy, and Node versions. Distinguish executed tests from code inspection.
2. Derive the allocation from the constrained problem independently. Find a counterexample to constant shares, or specify exactly which assumptions force them. Which additional sensor would discriminate candidate models?
3. Check the timing law against the primary paper. Derive the default event times independently or integrate the clock numerically. Test zero strength, maximum slowing, asymmetric placement, and the instant of release. Check the difference between a gesture offset and peak closure.
4. Try to falsify an empirical claim. Identify any information leaking from the predicted channel into a calibration, timing input, or baseline. Propose a comparison that could fail even if every numerical test passes.
5. Save and reopen a run, compare JSON endpoints with CSV traces, and flag any labels that imply measured anatomy or data. Check citations against primary sources and give page or equation numbers. Flag inaccessible sources as unverified.

For each finding give severity, file and function or section, a reproducible example, expected and observed behavior, and the smallest useful fix or test. Separate implementation bugs, model assumptions, unsupported claims, and usability concerns. Include unresolved questions. Independent reviewers should record their conclusions before seeing other reports.

## TaDA coverage checklist

Full functional coverage is a development goal. Use the [Haskins overview](https://www.haskinslaboratories.org/tada) and [Nam & Goldstein manual v0.91](https://static1.squarespace.com/static/6463dc0cc0fa823cfe25e5fd/t/647f8ea67dc58526b1a6b0a5/1686081191000/TADA_manual_v091.pdf) as starting points. Haskins lists software version 0.982. Record the version behind each observation and add missing workflows to this initial inventory.

| Workflow | Current DANCE coverage | Example acceptance test for future work |
| --- | --- | --- |
| Orthography or phonetic transcription to coupling graph | Planned | Generate a graph from both inputs for a matched pronunciation. Trace each gesture and coupling to a language-specific rule or dictionary entry. |
| Coupling graph to gestural score | Partial. [PHASE/1](docs/planning.md) settles phase oscillators, reports phases, and writes a score. Second-order oscillators and an editor remain planned. | Load a graph independently, inspect oscillator phases, save the initial conditions, and reproduce the timing. Check alternative stable solutions. |
| Score editing and prosodic timing | Partial. GL-02 adjusts a fixed pair of gestures, ramps, and a local clock. The score engine loads and reruns independent JSON scores. No editor yet. | Load a score independently, edit timing, ramps, targets, and weights, apply a π gesture, and reopen the edited score without losing the original. |
| Task dynamics and articulator trajectories | Partial. GL-03 shares a jaw between two linear tasks with fixed constraints. The [score engine](docs/engine.md) adds overlap, blending, and release for any constant task map. | Run overlapping constrictions with shared articulators. Compare task and articulator trajectories separately under matched assumptions. |
| Synchronized inspection and animation | Partial. GL-02 provides plots, playback, and a time cursor. GL-04 shows gestures, gaps, tract shape, and areas at one cursor for [*pie* and *spy*](docs/tract-link.md). | At one cursor time, check agreement among activation, trajectories, tract shape, area function, and numerical readouts. |
| File interchange, synthesis, and playback | GL-02 and GL-03 save settings and export CSV. GL-03 also supports batch replay. GL-02 through GL-04 support voiced previews and WAV export. TaDA interchange remains planned. | Test graph and score round trips, trajectory exports, HLSyn-compatible output, and acoustic playback and export. Identify any external software required. |

Report workflow coverage, file compatibility, and numerical agreement separately. A working editor alone establishes neither file compatibility nor model equivalence. For any numerical comparison, document the reference version, inputs, units, initial conditions, and tolerances. Mark comparisons you could not run as unverified.

## Try to falsify GL-03

Derive the weighted projection independently. Test whether a lip-only refit fails at staggered onsets and whether a two-input linear baseline reproduces every schedule. Explain how removing a constraint at offset would alter the predictions. Check that replaying a browser run from the command line reproduces the exported traces.

## Try to falsify the score engine

Derive the partial-gain law in [the engine notes](docs/engine.md#equations) and check its limits at zero and full gain. Check the [comparison with Saltzman & Munhall (1989)](docs/engine.md#checked-against-saltzman--munhall-1989) against the paper, especially Eqs. 1–5 and the sign in Eq. A4. Find a valid score on which `tests/engine.py` and the engine disagree. Read the [validation plan and results](docs/validation.md) for choices that favor one model. Rerun the test from a fresh download and check the claim that the corpus README swaps the lip channels.

## Try to falsify the planner

Derive the settled phases for *spy* by hand and compare them with `--plan`. Find a graph where the reported order is wrong but no error appears. Check which statements about *pie* in [the planning notes](docs/planning.md) were put in by the graph. Compare the full text of Löfqvist & Gracco (1999) with the summary there, which relies on the abstract.

## Try to falsify the airflow model

Check in the git history that the constants and comparisons in [the airflow notes](docs/airflow.md) were committed before any result. Look up the values marked as read through a summary. Find a published limit on glottal opening for voicing that would replace the assumed one. Find a setting within the stated ranges where *spy* has a longer voice onset time than *pie*.

## Review the acoustic preview and GL-04

At fixed F0, test for identical GL-03 samples when only jaw cost changes and for differences with onset lag. Compare GL-04 exported wall coordinates with reported gaps. Check that the tube follows the midline as posture and protrusion change. Compare the area formulas and jaw joint position with Mermelstein (1973), pp. 1072–1074. Separate the plotted area from the acoustic floor at contact. Inspect numerical stability and audible artifacts at extremes. Identify which conclusions would require independent anatomy, airflow, or acoustic data.

## Try to falsify the link from score to tract

Run *pie* in GL-04 and compare its lip closure with [the airflow notes](docs/airflow.md#5-results). Check the jaw leverage table in [the link notes](docs/tract-link.md) by hand. Find a score whose task reaches its target in the engine and clearly misses it in the tract.

## Evaluate the proposed extensions

- **Teaching.** Can a first-time student explain why identical closure traces can conceal different jaw movements? Identify a misleading label or a missing observation that would make the exercise harder.
- **Research.** What information would be needed to rerun a classroom example in a batch experiment? Check whether the same inputs and measurement definitions are available to each competing model.
- **Related tools.** Look for existing examples of each proposed extension. Cite the relevant version and source before making a claim of novelty. Distinguish a useful combination of capabilities from a new scientific method.
