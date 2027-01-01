# DANCE
## Research roadmap for a task dynamics laboratory

Research design 0.1 · 29 December 2026 · Independent implementation proposal

**First claim worth testing.** Given a fully specified gestural score and independently calibrated geometry, how accurately does a shared task controller predict the division of movement between the upper lip, lower lip, and jaw on previously unseen utterances? This is narrower than synthesizing a language. It makes a scientific prediction that can fail even if the animation looks excellent.

**Status on 30 December 2026.** Working in the browser: boundary timing ([GL-02](timing.md)), a shared jaw ([GL-03](sharing.md)), a schematic tract that [scores can move](tract-link.md) ([GL-04](geometry.md)), [coupled clocks and a score editor](clocks.md) (GL-05, GL-06), [resting postures](setting.md) (GL-07), and [vowel](vowels.md) and [consonant](consonants.md) charts (GL-08, GL-09). Working from the command line: [one score engine](engine.md), a [timing planner](planning.md), and an [airflow model](airflow.md). The [first empirical test](validation.md) found no demonstrated advantage for the shared-jaw rule on one speaker. Desktop applications, text input, control of constriction degree through the tract geometry, and linguistic profiles are still proposed work. No TaDA software was run. “Verified” below applies only to the indicated tests. This is a targeted source review, not a systematic review or a claim of novelty.

### 1. What to preserve from the existing work

| Reference | What it contributes | Decision for DANCE |
|---|---|---|
| [Browman & Goldstein 1992](https://doi.org/10.1159/000261913) | Gestures with temporal extent as units of contrast | Retain gesture identity through overlap. A transcription can annotate a score without partitioning it into phones. |
| [Saltzman & Munhall 1989](https://doi.org/10.1207/s15326969eco0104_2), especially appendices 1–3 | Task control, geometry, weighted inverse, damping and competitive blending | Implement traceable model variants. Separate parameter tuning, transformation gating and neutral return. |
| [Haskins TaDA](https://www.haskinslaboratories.org/tada) and [Nam & Goldstein manual, v0.91](https://static1.squarespace.com/static/6463dc0cc0fa823cfe25e5fd/t/647f8ea67dc58526b1a6b0a5/1686081191000/TADA_manual_v091.pdf), pp. 1–11 | Independent entry at text, coupling graph and score. Exposes parameters, trajectories, ramps and timing | Open, inspect, edit and export every intermediate representation. Retain the parent run when editing a generated score. |
| [Nam & Saltzman 2003](https://www.internationalphoneticassociation.org/icphs-proceedings/ICPhS2003/papers/p15_2253.pdf) and [Saltzman et al. 2008](https://www.isca-archive.org/speechprosody_2008/saltzman08_speechprosody.pdf), §2 | Competitive phase constraints and planning oscillators | Benchmark phase locking, alternative stable solutions, and onset cluster patterns separately from movement execution. |
| [Byrd & Saltzman 2003](https://doi.org/10.1016/S0095-4470(02)00085-2) and [Katsika 2016](https://doi.org/10.1016/j.wocn.2015.12.003) | Boundary lengthening and its interaction with prominence | Keep time modulation, activation duration, target, and stiffness independently controllable. Report the scope of effects. |
| [Parrell 2011](https://doi.org/10.1515/shll-2011-1112) | Spanish gestural dictionary precedent | Put linguistic hypotheses in versioned profiles. Document variety, context and evidence for each rule. |
| [Kirkham 2026, PyPhonPlan](https://www.isca-archive.org/interspeech_2026/kirkham26_interspeech.pdf) and [tadaR](https://samkirkham.com/resources.html) | Neural-field planning with tract dynamics, and an R interface to MATLAB TaDA | Support alternate planners and transparent R/Python export. Compare models only when input and output meanings match. |
| [DYNARTmo](https://arxiv.org/abs/2511.08372) | Continuous movement from a gesture inventory and score | Compare how alternative movement generators realize a shared task. |
| [Simko & Cummins 2010](https://doi.org/10.1037/a0020490) | Effector-based tasks and cost optimization | A competing explanation of timing. Explicitly mark when timing is supplied, optimized, or independently predicted. |
| [FACTS](https://pmc.ncbi.nlm.nih.gov/articles/PMC6743785/) and [DIVA](https://sites.bu.edu/guentherlab/research-projects/the-diva-model-of-speech-motor-control/) | State estimation, sensory feedback, and learned sensorimotor mappings | Separate true simulated state, estimated state and observations. An ideal-state controller cannot establish how people use sensory feedback. |
| [Haskins ASY](https://www.haskinslaboratories.org/asy-details), [VocalTractLab](https://www.vocaltractlab.de/index.php?page=vocaltractlab-features), [VTL backend](https://github.com/TUD-STKS/VocalTractLabBackend-dev) | Geometry, area functions, gestural synthesis and acoustics | Prototype offline comparison with explicitly translated controls. VTL scores and TaDA scores have different semantics. Validate each conversion. |
| [ArtiSynth](https://www.artisynth.org/Demo/IntegratedFaceTongueJaw) and [Pink Trombone](https://github.com/IMAGINARY/pink-trombone) | Biomechanical and interactive acoustic modeling at very different levels | Keep contact mechanics and acoustic previews separately labeled. Neither follows from a sagittal drawing alone. |
| [EMU-webApp](https://ips-lmu.github.io/The-EMU-SDMS-Manual/chap-emu-webApp.html) | Gesture landmark detection in measured signals | Provide editable landmark definitions and explicit links to the signals used to derive them. |

**Rights and independence.** Haskins lists TaDA as unsupported, for noncommercial use, with permission required for redistribution. Use published descriptions to write original code and examples. Keep an inventory of software, geometric assets, dictionaries, data, and their permissions. Obtain clearance before bundling third-party material. Check the exact [VTL release and license](https://www.vocaltractlab.de/index.php?page=vocaltractlab-download) before deciding on linkage. The [acoustic preview](synthesis.md) adapts Pink Trombone with its MIT notice retained. The [second voice](vocaltractlab.md) runs VocalTractLab's acoustic core under GPL-3.0. No external speaker model is bundled.

### 2. Architecture and data model

Develop the interactive editor in the browser first. Target Windows, macOS, and Linux for desktop builds. Put the deterministic model in a portable C++17 library behind a narrow C interface. Use a command-line runner for batch runs and continuous integration. Keep Python as an independent verification and analysis route. Later compile the supported numerical subset to WebAssembly. Record compiler and floating-point options. Run the same fixtures on Windows, macOS, Linux and the browser. Reject unsupported model IDs explicitly. Desktop and web may differ in batch size, fitting and available geometry. A shared model ID must have the same semantics.

**Data flow**

1. Optional linguistic input → structured pronunciation, syllables, prominence, boundaries, language spans and alternatives.
2. Optional planner → coupling graph, oscillator traces, phase crossings and ordered activation events.
3. Editable score → time-dependent activation, target, dynamic coefficients and effector weights.
4. Controller and articulator geometry → integrated state, realized tract variables and task residuals.
5. Independent observation operators → virtual sensor locations, projected contours, derived landmarks and optional acoustics.
6. Evaluation → comparison with observed data, uncertainty, error decomposition and export.

A score may enter at step 3. A fitted score must retain its observed inputs, fitting objective and provenance. An edit creates a derived run. Keep raw measurements immutable. Do not let playback frame rate, display interpolation or scrub position set integration time.

**Minimum project record**

| Object | Required fields |
|---|---|
| Manifest | schema and engine versions, source revision, model IDs, run ID and parent ID, units, coordinate convention, source checksums, solver, tolerances, initial state, random generator and seed if used |
| Gesture | stable ID, optional linguistic links, activation envelope and clock, onset/offset, list of controlled dimensions, targets and units, natural frequencies and damping ratios, blending policy and articulator cost references |
| Geometry | coordinate frames, neutral configuration, degrees of freedom, sensor offsets, palate reference and calibration provenance, map version, bounds and contact policy |
| Plan | node IDs, edge orientation, coupling law, strength, target relative phase, start state, trigger phases, cycle indices, convergence rule and achieved phases |
| Data | observation type, participant/session pseudonym, reference clock, acquisition rate, synchronization, missingness, preprocessing, uncertainty, permissions |
| Results | event table, states, velocities, desired and realized accelerations, rank, condition estimate, residuals, warning flags, derived measures and extraction settings |

Use seconds internally, milliseconds in the editor, radians for angles, Hz for cycles per second, and explicit length units. Separate lip aperture and protrusion, tongue-tip and tongue-body constriction degree and location, velic and glottal apertures. Keep fundamental frequency as a separately specified or predicted source property. Coordinate labels must distinguish signed closure, nonnegative physical aperture, soft-tissue compression and sensor distance. A location needs a reference curve and direction. A scalar “alveolar” label cannot supply a distance.

### 3. Mathematical contract

Notation follows the structure of Saltzman & Munhall (1989), equations A1–A3. Extension choices below are identified explicitly. Let q be the articulator coordinates, v their velocity, z = f(q) the active task coordinates, and J the derivative of f. For smooth fixed geometry,

$$
\\dot z=Jv,\\qquad \\ddot z=J\\ddot q+\\dot J v,\\qquad
(\\dot J v)_i=v^T H_{f_i}v.
$$

For diagonal positive mass M, damping B and stiffness K, prescribe task acceleration

$$
a_z=M^{-1}[-B\\dot z-K(z-z^*)].
$$

This is damping against current task velocity. Replacing it with relative target velocity defines a different tracking law. For one component, ω = 2πfₙ, k/m = ω² and b/m = 2ζω. Unit mass is a convention. Scaling mass, damping and stiffness together leaves trajectories unchanged. Estimate identifiable ratios. A planning frequency and a constriction natural frequency have different jobs.

For independent active rows and positive definite articulator cost W, the minimum-cost acceleration satisfying the task, including optional secondary command u, is

$$
J_W^+=W^{-1}J^T(JW^{-1}J^T)^{-1},\\qquad
\\ddot q=J_W^+(a_z-\\dot Jv)+(I-J_W^+J)u.
$$

This minimizes (a−u)ᵀW(a−u) over accelerations a satisfying Ja = a_z−J̇v. Larger diagonal cost restricts that coordinate. The projector is orthogonal in the W metric. Multiplying W by one positive scalar does not change the solution. Use linear solves and rank-revealing factorizations after nondimensionalization. Never infer physiology from arbitrary raw weights.

**Implementation decisions that materially change the model**

* Select active rows before solving. Retaining a zero-command inactive row can impose an unintended constraint. Explicitly define idle behavior and how unused articulators return to neutral. A projected spring toward neutral is one candidate secondary law, distinct from the historical details of neutral gating and null-space dissipation.
* For overlapping gestures on the same variable, trace the original competitive tuning equations and their separate weight rules before claiming historical fidelity. As an independently named comparison, for nonnegative activation aᵢ and prominence weight hᵢ form pᵢ = aᵢhᵢ/Σⱼaⱼhⱼ when the denominator is positive. Blend commands as Σᵢpᵢ[−2ζᵢωᵢż−ωᵢ²(z−zᵢ*)]. This yields a stiffness-weighted effective target. It does not generally preserve critical damping. Normalization alone cancels an isolated ramp. Specify an additional gain or neutral mixture if absolute activation should change force. Test zero activation separately.
* For dependent constraints, report numerical rank and residuals. A possible regularized model minimizes ‖D(Ja+J̇v−a_z)‖² + λ²‖W½(a−u)‖². D sets task scales. Record λ, scales and units. Regularization can introduce task error and secondary motion can leak into the task. Never silently switch model variants.
* At tongue contact, a closest-point map can switch branches. Define the palate parameterization, allowed regions, tie policy, and behavior when a location is unobservable. A virtual target beyond closure needs a separate contact or compression model. Clipping a display trace cannot enforce contact in the state.
* Split integration at every activation discontinuity. Use half-open intervals [on, off), preserve q and v across ordinary transitions and define one-sided acceleration at each event. For smooth nonlinear segments compare a production solver with an independent high-accuracy reference. Check event convergence as well as position. Report failures on stiff or infeasible cases.

### 4. Executable reference experiment GL-01

This is an original, deliberately constrained test fixture. It isolates redundancy with a known exact answer. Three coordinates in mm increase toward closure. They are upper lip displacement, lower lip displacement relative to the jaw, and the jaw contribution at the lip. In a fixed reference frame the lower lip displacement equals the last two terms summed. Closure z = q₁ + q₂ + q₃ is a displacement from baseline. An anatomical gap would additionally require the starting aperture and a contact model.

Start at rest at zero. Apply a constant 6 mm closure target for 100 ms with ω = 40 rad/s and ζ = 1. Let u = −24²q − 48v in the projected secondary space. At 100 ms remove the task and apply u to all coordinates until 300 ms. Compare W = diag(1,1,1) and diag(1,1,8). Values are synthetic. The 1 ms output interval is arbitrary.

For J = [1 1 1], define p = W⁻¹Jᵀ/(JW⁻¹Jᵀ). Then Jp = 1. Within an active interval decompose q = pz + r. The residual r follows a critically damped neutral system because J is constant and the neutral gains are uniform. With d = x(0)−x*, b = v(0)+ωd, the exact scalar update for either component is

$$
x(t)=x^*+(d+bt)e^{-\\omega t},\\qquad v(t)=[v(0)-\\omega bt]e^{-\\omega t}.
$$

The target step from rest reaches 1−(1+ωt)exp(−ωt) of its excursion. Peak velocity occurs at 1/ω = 25 ms. At 100 ms the model has traversed only 90.84% of the target distance. A deactivation time is not necessarily a kinematic extremum. The positive velocity at offset initially carries closure further.

| Jaw cost | Upper lip | Lower lip relative to jaw | Jaw | Closure at 100 ms |
|---|---:|---:|---:|---:|
| 1 | 1.816844 | 1.816844 | 1.816844 | 5.450531 mm |
| 8 | 2.564956 | 2.564956 | 0.320619 | 5.450531 mm |

The C++ transition and a Python DOP853 integration of the constrained system agree to within 9 × 10⁻¹³ mm and 4 × 10⁻¹¹ mm/s at the sampled points on the tested Linux build. The independent formulation solves for acceleration and a Lagrange multiplier directly. The two implementations still share the same assumptions. The observed maximum difference in closure between conditions was 4.45 × 10⁻¹⁵ mm or less. The code also tests time subdivision from a nonzero state and rejects invalid weights.

To write the trajectories in seconds, millimeters, and millimeters per second:

    c++ -std=c++17 -O2 gl01/demo.cpp -o demo

    ./demo > reproduced.csv

The lower lip column is relative to the jaw. Adding the jaw twice would inflate closure.

**Interpretation.** Even an exact trace of z leaves the relative costs unidentifiable here. With fixed weights and zero initial state the allocation is exactly proportional, so a matched constant-share baseline gives identical predictions. A jaw trace alone cannot separate the two lip costs. Additional measurements such as jaw displacement can distinguish the two runs. This result holds by construction under this mapping. It does not establish human compensation, physiological gain values, or agreement with TaDA. An informative next test changes jaw availability during movement and compares predicted recovery with an independent measurement. State how external constraints enter the controller.

### 5. Planning and prosody

A sustained limit-cycle planning oscillator can trigger a finite gesture. The executed constriction can be a critically damped point attractor with no oscillation at all. Give these processes separate parameters, state histories and visual displays.

Use a graph incidence matrix C with −1 at an edge origin and +1 at its destination. Relative phases are Cφ, modulo 2π. For a transparent reduced comparator use

$$
\\dot\\phi=\\Omega-C^T D_\\kappa \\sin(C\\phi-\\delta).
$$

This is a proposed phase-only comparator. The 2008 model includes second-order nonlinear oscillators and a transformation of coupling forces. Implement that separately using the typeset equations, verifying signs and derivative marks against figures. For a single edge with equal intrinsic frequencies and κ > 0 the phase error obeys ė = −2κ sin e. The target is locally stable. A π error is an unstable stationary solution. Test both. Detuning above 2κ prevents locking for this pair.

For a cluster with C₁–V and C₂–V targets both zero, their difference implies a C₁–C₂ phase of zero. An additional π target is incompatible. Report the achieved compromise, phase dispersion, phase drift and initialization sensitivity. A symmetric graph may permit mirrored orders. Specify a justified ordering mechanism, trigger crossing direction, cycle assignment, time origin and conversion to seconds. Never silently reorder the output to match the transcription. Compare center-to-anchor stability with first- and last-consonant alternatives using the same kinematic landmarks. A center fixed in the input is not a predicted center effect.

GL-02 implements the clock with rate linear in activation described in [the timing notes](timing.md). For a separate, unimplemented local slowing comparator let dτ/dt = 1/(1+γP(t)), with P ≥ 0, γ ≥ 0 and τ(0)=0. Drive score activation with τ and integrate movement in physical time t. This changes available movement time. Warping the entire trajectory instead also changes its derivatives via dq/dt = q′(τ)τ̇ and d²q/dt² = q″(τ)τ̇² + q′(τ)τ̈. Keep these distinct from planning-frequency modulation and from stiffness changes. Check identity at γ = 0 and distinguish unchanged clock rate after a boundary from a remaining cumulative delay.

### 6. Validation protocol and stopping rules

| Claim | Required evidence | What would weaken the claim |
|---|---|---|
| Correct numerical implementation | Exact step, split-step, continuity, units, independent solver, timestep refinement, reproducible fixtures across platforms | Error changes materially with display rate or timestep. Event times drift. |
| Correct geometry and allocation | Finite-difference checks of J and J̇v, weighted projection identities, inactive-row removal, rank loss, perturbations | Target residuals hidden by clipping or a singular solve. |
| Faithfulness to a particular historical implementation | Authorized reference runs with version, parameters, geometry, neutral state, timing, initial conditions and units matched. Compare each layer. | Matching plots only after time warping or retuning. Unexplained differences must be published. |
| Predictive adequacy for a defined population | Independent observations and held-out speakers, items or sessions matching the claim | Improvements disappear against a simpler baseline or depend on fitting test trajectories. |
| Recovery of gesture parameters | Simulation-based recovery with realistic noise, alternative generators, multiple initializations and uncertainty coverage | Equally good predictions from conflicting parameter settings. Report an equivalence class or a more limited estimand. |
| Pedagogical usefulness | Users complete defined tasks and distinguish activation, movement, and measurement | Users infer tongue contact from a schematic or mistake a proposed score for a measurement. |

**First empirical study.** Use [USC-TIMIT](https://sail.usc.edu/span/usc-timit/index.php) for a feasibility analysis. Its four EMA speakers are a limited sample. Its MRI and EMA recordings come from separate sessions. Do not treat them as simultaneous observations. [MOCHA-TIMIT](https://www.cstr.ed.ac.uk/research/projects/artic/mocha.html) offers a separate instrumentation and corpus check under its terms. Confirm available sensors, reference channels, dropouts and usable repetitions before fixing the comparison. Public availability does not imply permission to redistribute raw files.

1. Define inclusion, exclusion, signal filtering, head correction, occlusal alignment, time registration and missing-data rules before evaluation. Retain unfiltered data. Record sensor location uncertainty and synchronization error. Estimate annotation reliability on a blinded subset.
2. Predeclare the prediction problem. With measured aperture supplied, predict how movement is allocated to withheld articulator channels. This is conditional reconstruction. With only a prescribed score and calibration supplied, predict unseen sensor trajectories. This is a forward test. Report these separately. If aperture was derived from the same lip sensors, disclose the dependency. A jaw channel independent of the aperture calculation is especially informative.
3. Fit calibration and parameters using training observations only. Compare equal costs, a training-derived constant proportional allocation and a regularized task model under identical information. For forward trajectories include a time-normalized training template with equally available timing inputs. Avoid giving one model oracle event times.
4. Separate within-speaker generalization to held-out items from leave-one-speaker-out transfer. Specify any new-speaker calibration budget. Keep overlapping windows and repeated versions of one token in a single fold. Use inner splits for tuning. A four-speaker pilot should report all speaker results and avoid population-level certainty.
5. For the allocation test use jaw displacement RMSE in mm over a predeclared window as the primary measure. Compute per token, average within speaker, then weight speakers equally. Report signed bias, lip errors, peak speed, landmark errors in ms, contact misses and failure rates. Inspect residuals by context. Correlation alone ignores amplitude bias. Avoid post hoc warping in primary timing analyses.
6. Estimate measurement and annotation uncertainty on separate calibration data. Set meaningful error margins before opening the test set. Compare paired errors with uncertainty appropriate to the independent units. A numerical tolerance is not an empirical acceptance threshold. If the fitted model fails to improve on the baseline, retain the result and narrow the claim.
7. Simulate recovery over target, onset, duration, stiffness, damping, sensor offset and neutral posture. Inspect profile likelihoods or posterior dependence and sensitivity matrix singular values after parameter scaling. Include misspecified dynamics and missing channels. Fix arbitrary mass and weight scales. Prefer predictions of observable features when parameters remain confounded.

### 7. Future input and sound

**Text.** Start with manually checked phonetic input, alternatives, stress and boundaries. Add orthography through versioned pronunciation dictionaries and syllabification. Generate a candidate graph and score with rule-level provenance. Permit multiple analyses and unknown symbols. Validate against independent data by context and variety.

**Recording.** Import audio and optional [MFA](https://montreal-forced-aligner.readthedocs.io/en/v3.4.1/user_guide/index.html) phone alignment. Phone intervals constrain timing only indirectly. [The 2012 analysis-by-synthesis study](https://pubmed.ncbi.nlm.nih.gov/23231127/) provides a precedent for refining a prototype score. Fit a restricted set of parameters first. Retain alternative solutions, fit residuals and uncertainties. Evaluate against withheld sensor data, not only the acoustic features optimized. [Lian et al. 2022](https://www.isca-archive.org/interspeech_2022/lian22b_interspeech.html) provides a separate data-driven decomposition approach whose components need an explicit correspondence test before being called phonological gestures.

**Acoustics.** See [synthesis options](synthesis.md). A computed area function needs independent geometric support. A fixed-source resonance preview cannot establish aspiration, nasal coupling, frication or voice onset. Include separate sources and aerodynamic assumptions for those claims. Validate acoustic landmarks against measured waveforms. Distinguish oral release, glottal aperture and the onset of periodic voicing. Recordings stay local by default.

### 8. Development order and publication package

This is the original order. Parts of steps 1 to 4 exist. The [coverage checklist](tada.md) tracks them against TaDA.

1. **Browser experiment viewer.** Load GL-01. Show a score, synchronized plots, schematic geometry, numerical inspector, and overlay of both allocations. A changed weight should alter the predicted jaw trace while preserving the closure trace. Save and reopen the complete run. Export lossless JSON and tidy CSV.
2. **Multiple tasks.** Add a second independently measurable task sharing the jaw. Test changes of active rank, conflicting commands, same-variable overlap, ramps and release to neutral. Show a per-task residual plot. Define separate historical and experimental model IDs.
3. **Geometry and data.** Introduce speaker calibration, virtual sensors, nonlinear tongue and palate geometry, contact tests, and measured overlays. Add Praat TextGrid import/export with distinct tiers for overlapping events. Keep continuous trajectories and full precision in the native record.
4. **Planning.** Add editable coupling graphs, convergence plots, timing and prosody comparators. Verify published qualitative phenomena under prespecified inputs and report sensitivity.
5. **Empirical release.** Archive versioned software, tests, small redistributable fixtures, data-access instructions, exclusion log, fitted parameters, analysis scripts, figures generated from raw outputs, and a limitations statement. Ask an independent researcher to reproduce a figure from a clean machine. Version any corrections.
6. **Desktop builds and automatic inputs.** Port verified modules with shared tests. Preserve model IDs and run provenance. Keep fitting, supported input size, and unsupported capabilities explicit.

A methods article can report software verification and clearly bounded benchmarks. A claim about human speech needs evidence matched to that claim. A score can illustrate a hypothesis before it can support inference about a speaker.

## Logo and pictures

| Design | Role | Where |
| --- | --- | --- |
| Tract D, `brand/logo.svg` and `brand/icon.svg` | Identity | Beside the home page title, navigation bar, tab icon, README, the page for blogs |
| Tongue in motion, `brand/tongue.svg` | Articulation | Top of the home page. Small, with fewer and heavier lines, at the right end of the bar on the Vocal Tract page |
| Symbols, `brand/ipa.svg`, `prosody.svg`, `voices.svg`, `languages.svg`, `ema.svg` and `experiments.svg` | One for each area | Beside its entry on the home page and at the right end of the bar on its pages |
| PAVANE, `brand/pavane.svg` | The PAVANE voice | On the Voice engines page. Small, with a heavier P, on the voice button and on the page for blogs |
| Falling into step, `brand/settling.svg` | Dynamics | Bottom of the home page. Small at the foot of other pages |

`node brand/make.cjs` draws all of them. On the site their colors follow the theme.

- **Tract D** is a drawing, not model output. Its gaps are transparent. It has three sets of proportions, for about 70, 31 and 16 px. The smaller ones have heavier lines and a larger dot.
- **Tongue in motion** joins two GL-04 postures, Low back and High front. The lines between them are blends, not simulated movement. On the home page the tongue travels through the same blends once when the picture comes into view, and again under the pointer or at a tap. It stays still if the reader prefers reduced motion. The small copy does not move. Narrow screens leave it out.
- **Vowel space**, the IPA Chart symbol, has the outline of the IPA vowel chart. Its lines run from an open back vowel to the close ones. They show the idea of a glide and are not measured or simulated paths.
- **The symbols** are drawings, not model output, except the widths in the spindle: the vowel space with a glide, pitch over two phrases, the spindle, a globe, three sensors on a rising tongue, and a gestural score. Each has a heavy blue structure, thin amber lines and a bold red part, like the small tract. Every experiment shares one symbol.
- **The spindle** stands for Voice engines. It is one swing of the vocal folds, stacked in time: closed, wide open, closed again. The width of each ring follows the area between the folds in PAVANE's low voice. Their depth is drawn to suit the eye, and the real gap is a narrow slit, not a ring. On the Voices page, Pink Trombone and VocalTractLab have the same spindle in their own colors, though their folds move differently. The voice button in the navigation bar shows the spindle in the color of the voice, or the logo of PAVANE, at the size of the symbol beside it.
- **PAVANE** has a P, with the dot of the Tract D, in the middle of the spindle, as if it stood in the tract with air all around it. Every ring passes behind the P and in front of it. A small ring takes the place of each end line. On the Voices page the P folds into the end lines, the folds close and open once, and the P returns. It does so once when it comes into view, and again under the pointer or at a tap. It stays still if the reader prefers reduced motion. The copy on the voice button has a heavier P that stands clear of the rings behind it, and does not move.
- **Falling into step** solves dψ/dθ = −K sin ψ with K = 0.27, starting at ψ = 168°. In phase is the only stable state of this equation. With other coupling, anti-phase can also be stable, so do not describe the picture as what coupled oscillators always do. On the home page the dot draws the curve once when the picture comes into view, and again under the pointer or at a tap. It moves at the speed the equation gives and takes under 5 seconds. With reduced motion the picture is complete from the start. The small copies do not move.

## Navigation

`nav.js` draws the bar on every page: the three main tools, then **Experiments**. On the home page, **About**, **Sources** and **GitHub** take the place of **Experiments**. Below 58 em the bar shows only DANCE, which opens and closes a menu that starts with **Home**.

`experiments/index.html` is the only list of experiments. To add one, copy a card there and add the page's folder to `experiments` in `nav.js`, which marks **Experiments** as current on that page. The home page does not change.
