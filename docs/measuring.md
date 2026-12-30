# Compare two windows in an EMA recording

Open the EMA recording viewer and load head-corrected sagittal coordinates. Choose two intervals in the same recording. Both intervals can contain the same samples. Boundaries snap to samples and include both endpoints. The synthetic example illustrates how movement definitions affect timing.

## Two questions for a phonetics lab

1. **Coordination.** In the synthetic example, compare decreasing lip marker distance in A with increasing tongue-tip height in B. Their directional velocity peaks are 400 ms apart. At 20% of peak velocity the onset difference is about 417.09 ms. The example adds a small jaw contribution to lip motion. That contribution affects the denominator in the velocity threshold and can affect which part of the trajectory is selected. Try smaller windows or other thresholds. Do not interpret the difference as evidence about speakers.
2. **Posture.** Choose two comparable pauses in the same speaker’s aligned recording. Select the same coordinate in both. Check the position trace and sample SD for drift before comparing B minus A. Compare raw tongue height with tongue height relative to jaw Y. Subtracting vertical translation does not correct rotations. No test of group differences is provided. Samples within a pause are serially dependent.

## Operational definitions

For a scalar position signal, use the centered derivative at interior samples. Use a single forward or backward difference at each window edge. This avoids using the surrounding gesture to estimate an edge velocity. The viewer above uses the full recording for its own derivatives. They can differ at the edges, and the viewer’s tangential speed is two-dimensional.

Reverse velocity for decreasing movements. Choose the first highest positive sample and find its connected interval at or above the specified fraction of this peak. Estimate boundary times by linear interpolation. The two boundary times must exist to compute duration. If either threshold crossing is outside the selected window, its time stays blank. If the highest speed falls on the first or last sample of the window, the true peak may lie outside it. A threshold taken from that speed would be too low and would shift the onset, so the peak, threshold, onset, offset, and duration all stay blank, with the flag `peak_at_edge`. A movement that never goes in the requested direction has no peak. Tied peaks, multiple separate bouts above threshold and truncation are flagged. Tiny noise fluctuations can still produce peaks, especially in pauses. No smoothing or detection of actual gestural activation is implied.

Recheck the onset comparison at several thresholds. These are sensitivity calculations for the same signal, not independent observations. Both peak and onset lags are signed B minus A. Means are compared only when channels match. A native position and a jaw-relative position are different channels. An identical mean does not imply identical movement.

## Export

- Measurements CSV contains each window’s metadata, channel, direction, moments, peak, interpolated landmarks, flags, and signed differences.
- Samples CSV contains the selected raw positions and signed derivatives, including duplicated samples if the windows overlap.
- Thresholds CSV recomputes crossings at 10%, 20%, 30%, 40%, and the selected value.
- Praat TextGrid uses the [long text format](https://praat.org/manual/TextGrid_file_formats.html). Each window gets an interval tier and a point tier. Times preserve the original recording origin and end at the final sample. Annotations use seconds. Check alignment with the sound file separately.

Local files are processed in the browser. Exports omit the original filename. Keep a separate record of source files, coordinate correction, filtering, sampling, trial IDs, and window decisions. The software does not anonymize trajectories.

Run `node scope/analysis-check.cjs` from the repository root for synthetic regression tests.
