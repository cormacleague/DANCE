# GL-05 and GL-06 · From clocks to movement

Open [GL-05](../gl05/index.html) in a browser with the repository intact. Choose **Edit in GL-06** to pass the planning parameters to [the editor](../gl06/index.html) through the URL fragment. Everything runs locally. Use **Save score** to keep edits before leaving the editor. Loading another file replaces the current undo history. No score is uploaded.

## Teaching sequence

1. Compare CV and VC with a base frequency of 4 Hz. After convergence the model predicts roughly 0 and 125 ms of consonant lag respectively. Halve the rate and allow the same planning interval. The VC lag doubles. Check the speed spread before interpreting a lag.
2. Select the drifting pair. The unwrapped curve can continue through a full cycle while the onset readout jumps between cycles. Increase coupling and inspect the late slope.
3. Select CCV and vary competition from 0 to 6 per second with both C–V links at 6. At equal rates and symmetric starting phases, the two consonant onsets can move apart without moving their midpoint. Reverse the sign of the initial lag, then detune C1. The symmetry is an experimental assumption. The midpoint uses planning onsets, not measured constriction landmarks. It cannot establish an empirical C-center effect. [Studies of clusters](evaluation.md#gl-05-in-detail) agree with the direction of this shift.
4. Send the cluster to GL-06. Delay only the tip gesture by 40 ms. Lip and body movements should remain unchanged even as the area profile and sound change. This is a negative control for independent execution. A shared jaw controller could break this invariance.
5. Duplicate the tip gesture and place both copies at the same onset. Change the second target. Compare the dashed command and realized peak. Use the overlay to measure the change against the opened score.

## Planning model

[Open the ICPhS paper by Nam and Saltzman (2003)](https://www.internationalphoneticassociation.org/icphs-proceedings/ICPhS2003/papers/p15_2253.pdf) for the competitive coupling proposal. [Goldstein, Nam, Saltzman, and Chitoran](https://sail.usc.edu/~lgoldste/ArtPhon/Papers/save/Week%2012/LG_final.pdf) discuss onset and coda coupling. DANCE uses a deterministic first-harmonic teaching model inspired by those ideas. Its parameters and readout are design choices. It does not reproduce the full published simulations or TaDA.

Start each phase velocity at 2π times its intrinsic frequency in Hz. For each oriented edge (i,j), subtract K sin(θᵢ − θⱼ − δ) from velocity i and add it to j. Phases are in radians, time in seconds, K in inverse seconds. Reciprocal pulls preserve the network mean velocity. The solver uses fixed-step fourth-order Runge–Kutta at 1 ms. Replay slows planning threefold. The clocks and unwrapped phase plot concern planning time only.

For a pair, i is V and j is C1. Positive δ requests a later consonant. The phase error e = θᵥ − θ꜀ − δ satisfies e′ = −2πΔf − 2K sin(e), where Δf is the consonant frequency minus the vowel frequency. Stable locking requires |πΔf| < K on the stable branch. Equal rates give tan(e(t)/2) = tan(e(0)/2) exp(−2Kt) away from the unstable equilibrium. Instantaneous speed agreement can also occur at an unstable equilibrium or with no coupling.

In CCV, both consonants seek zero lag to V and their mutual target is π. Only C1 is detuned. C2 starts opposite C1 relative to V. At matched rates on this symmetric trajectory the positive separation half-angle α satisfies α′ = −K sin(α) + J sin(2α), where J is competition. For J > K/2 the nonzero equilibrium has cos(α) = K/(2J). With equal positive strengths this gives ±60°, or ±41.67 ms at 4 Hz. Exact synchrony can remain at an unstable equilibrium. The sign of the seed supplies order.

At the chosen planning time, convert V minus C phase to cycles, selecting the representative nearest the target in the half-open interval [target − 0.5, target + 0.5). Divide by mean intrinsic frequency. This freezes offsets even during drift. The score rounds onsets to milliseconds, sets the earliest to 100 ms, and assigns fixed durations and displacements. Only the relative onset offsets come from the network. C1 is lip narrowing for a pair, tip raising for CCV. C2 is lip narrowing. V raises the tongue body. These are abstract examples.

## Score and execution

The JSON schema is `dance.score/1` with build `05-06.preview.1`. The optional origin (null for a manual score) records the planning settings. The authoritative events array has 1–48 integer-valued gestures with track, start (ms), duration (at least 10 ms), and target (mm). The end must be at most 1800 ms. Target ranges are 0–10 for lip, 0–14 for tip and 0–16 for body. GL-05 reopens only reproducible planner scores. GL-06 accepts edits. Restore uses the file as opened. The preview reader currently requires the same build.

Each command is the arithmetic mean of active targets on its track over half-open intervals, or zero if inactive. At each integer millisecond record the continuous state and right-hand command. Advance x″ + 2ωx′ + ω²(x − u) = 0 exactly for constant command u with ω = 40 rad/s, initially at rest. Include 200 ms of return after the last offset. The two overlap counts measure time with at least two active tracks and time with any within-track overlap. They may coincide. RMS differences use all common time samples from zero through the earlier run end. Playback and CSV use the current score only.

## Score editor layout

The [editor](../gl06/index.html) places the gesture lanes and the movement plot on one time axis with one cursor. The selected gesture and a small tract drawing sit beside them. At 1280 × 720 these all fit on the first screen. Below 820 px wide, the page splits into Score, Tract, and Details views with the playback controls fixed at the bottom.

There is one playback area. Choose 1×, ½×, or ¼× speed, and turn Sound on or off. For the earlier silent half-speed playback, choose ½× and turn Sound off. Slower playback lowers the pitch, as in the movement viewer. **Expand** opens the full movement viewer, which follows the page's playback.

Solid lines show the current version. Dashed lines show the opened score where it differs. Filled steps show targets. The shaded strip at the right marks times after the last sample. Movement CSV and Sound WAV are in the **Export** menu.

The layout changes no equations, score fields, or exported values. GL-05 still uses `gl06/view.js` and `gl06/lab.css`. The editor uses `gl06/editor.js` and `gl06/editor.css`.

## Integration and checks

Keep the full repository together. See [movement and geometry assumptions](movement.md). The browser editor uses its own preview schema, `dance.score/1`. The score engine uses `DANCE-score/1`. Only the letter case of the names differs, but the contents do too. Each reader refuses the other's files and says where to open them.

From the repository root run `node gl05/check.cjs`. With Python Playwright and Chromium installed, run `python gl05/browser.py` and `python gl06/browser.py`. `node tests/all.cjs --browser` runs these with everything else. The first browser suite exercises the offline handoff, playback, downloads, drag, resize, undo, file validation and narrow layouts. The second checks that lanes, plot, and cursor agree within 1 px, and that the main editing task fits on the first screen.
