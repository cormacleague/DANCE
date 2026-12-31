# Performance checks for Open the Tract

Nothing here is loaded by the site. These tools measure the page as it is and guard its numbers while it is made faster.

| Command | What it does |
|---|---|
| `node perf/reference.cjs` | Runs 22 cases (held postures, 2 bundled words, 17 typed words covering all 16 languages, 2 three-second scores) and compares 1,146 arrays, bit for bit, with `reference.json`. Covers trajectories, geometry, areas, resonances, airflow, pitch, sound and WAV bytes |
| `node perf/reference.cjs --against DIR` | Runs another checkout beside this one and reports the largest difference in each array |
| `node perf/fuzz.cjs DIR` | Random scores through this engine and another checkout's, bit for bit |
| `node perf/bench.cjs --out FILE` | Node timings, warm and cold, with time per stage |
| `node perf/profile.cjs score computer` | CPU time by function. Also `preview` and `pcm` |
| `python perf/browser.py --out FILE` | The real page in Chromium: typing, dragging, playing, frame rate, memory, and a trace. `--throttle 4` slows the CPU |

Playwright and Chromium are needed for the Python tools. `results/` keeps every raw sample. `baseline-*` was made before any change. `page-before-*` and `page-after-*` were run in turn, with a later version of `browser.py` that times each action until its result is painted.

## Reading the numbers

- *Compute* is time inside `build()` or `DanceAudio.render()`. *Response* is the longest main-thread task, or the time to the next painted frame or to sound. Moving work to a worker improves only the second.
- *Cold* is the first run of a new process or page. *Warm* repeats it after V8 has compiled the code. People mostly meet something in between.
- p95 of 5 or 7 samples is simply the largest one.
- *Warm* typing after the change finds the finished run and does not repeat it.
- `--throttle` is an emulation, not a phone, and slows the page but not its worker. `--no-worker` makes the page do everything, which gives an upper limit. Firefox, Safari and real devices have not been measured.
- `reference.json` was made on Linux x64 with Node 22. Another JavaScript engine may round differently, so a mismatch elsewhere needs `--against` before it is called a regression. For that reason it is not in the GitHub checks yet.
- The tools restart Node with a larger stack. Before `gl04/run.js`, `build()` overflowed on three-second scores with 42 or more tract sections (see `roomy` in `pipeline.cjs`).
