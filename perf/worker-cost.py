"""What a Web Worker would cost: the main thread still has to receive the run. python perf/worker-cost.py [--out FILE.json]

An echo worker returns a finished run. Reading `event.data` is where the browser rebuilds the objects, on the main thread.
The same numbers packed in one Float64Array are transferred for comparison."""
import json, statistics, sys
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
CODE = r'''async ([lang, w]) => {
  document.getElementById('language').value = lang; document.getElementById('spelling').value = w; await say(false);
  const worker = new Worker(URL.createObjectURL(new Blob(['onmessage=e=>{const d=e.data;postMessage(d,d.buffer?[d.buffer]:[])}'])));
  const echo = (x, move) => new Promise(r => {worker.onmessage = e => {const t = performance.now(), d = e.data; void (d.frames?.length ?? d.length); r([performance.now() - t, sent])}; const t = performance.now(); worker.postMessage(x, move); const sent = performance.now() - t});
  const src = word.source, out = {receive: [], send: [], packed: [], compute: []};
  for (let i = 0; i < 8; i++) {
    let t = performance.now(); const run = build(src); const made = performance.now() - t;
    const [receive, send] = await echo(run, []);
    const flat = Float64Array.from(run.frames.flatMap(f => f.rows.flatMap(r => [r.s, r.wall, r.x, r.y, r.lx, r.ly, r.mx, r.my, r.raw, r.gap, r.area])));
    out.values = flat.length;
    const [packed] = await echo(flat, [flat.buffer]);
    if (i) {out.compute.push(made); out.receive.push(receive); out.send.push(send); out.packed.push(packed)}
  }
  worker.terminate(); return out;
}'''
out = {}
with sync_playwright() as pw:
    browser = pw.chromium.launch()
    for lang, word in [('en', 'computer'), ('de', 'Apfelstrudel')]:
        page = browser.new_page()
        page.goto((ROOT / 'gl04/index.html').as_uri())
        out[word] = page.evaluate(CODE, [lang, word])
        print(word, {k: round(statistics.median(v), 2) if isinstance(v, list) else v for k, v in out[word].items()})
if '--out' in sys.argv:
    Path(sys.argv[sys.argv.index('--out') + 1]).write_text(json.dumps(out, ensure_ascii=False, indent=1) + '\n')
