# Performance

How [the vocal tract page](../gl04/index.html) turns a score into movement and sound without freezing. None of this changes a model, a step size, or a number.

## Where the work happens

| File | Part |
|---|---|
| `gl04/run.js` | Makes a run, packs it into flat arrays, and opens it again |
| `gl04/worker.js` | Runs scores and renders sound away from the page |
| `gl04/jobs.js` | Sends work to the worker, and keeps the last three runs |

- The worker loads the same scripts as the page, at the same addresses, so there is one copy of every model.
- A page opened from a folder cannot start a worker. It does the work itself, as it also does when the worker fails.
- A run is handed over as arrays, without copying. The page makes objects only for the frame on show.
- While a gesture is dragged, one preview runs and one waits. A newer preview replaces the one that waits.
- After an edit, the lanes change at once and the tract follows. The next edit, a save, or an export finishes the first one before it starts. Playback waits for it.
- Sound is kept with its run, at one pitch. A changed score is a new run, so old sound cannot be heard. The movement viewer renders its own sound, because it plays scores at a flat pitch.
- A closed movement viewer does nothing until it opens.

- The [VocalTractLab voice](vocaltractlab.md) has its own worker, `vtl/worker.js`, because it takes longer. Its 310 KB core is fetched when that voice first plays. All pages share it through `VtlAudio.sing`, which keeps the last four sounds.

## What makes the calculation shorter

- **Midline.** Each frame needs its length first and its sections later. Both now use one pass.
- **Areas.** They are calculated only where they are read.
- **Slits.** The gap that leaves a given area depends on protrusion only past 153 mm. Elsewhere one answer serves every frame. Past it, the last answer is the first guess, and both neighbors on the search grid are checked.
- **Score engine.** The active gestures are found once between two events. The matrix factor is kept while the gains stay the same.
- **Japanese.** Falls in pitch are found by searching the dictionary's text, not by building an index of all its readings.

## How the numbers are kept the same

`node perf/reference.cjs` compares 1,146 arrays from 22 cases with saved values, bit for bit. `node perf/fuzz.cjs DIR` compares random scores with another version of the engine. `node tests/run.cjs` checks that packing loses nothing, and `python tests/worker.py` that the worker and the page agree. See [the tools and results](../perf/README.md).

## Limits

- Timings come from one Linux machine and Chromium. Firefox, Safari, and phones have not been measured.
- The saved values belong to one processor type and Node version. Others may round differently, so this check is not part of the GitHub checks.
- Making a 3-second score takes more memory for a moment than before. Keeping it takes less.
- When a gesture is let go, its full run waits for a preview that has already begun.
