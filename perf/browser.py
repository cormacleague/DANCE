"""Browser benchmark of Open the Tract, on the real page with real clicks and drags.

  python perf/browser.py [--engine chromium] [--throttle 1] [--samples 7] [--out FILE.json]

It separates two things. *Compute* is the time inside build() and DanceAudio.render(). *Response* is what a person waits for:
the longest main-thread task, the time from an action to the next painted frame, and the time from a click to sound starting.
Timers are added by wrapping page functions from outside. The page itself is not changed.
"""
import argparse, functools, http.server, json, math, os, platform, statistics, subprocess, threading, time
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
args = argparse.ArgumentParser()
args.add_argument('--engine', default='chromium', choices=['chromium', 'firefox', 'webkit'])
args.add_argument('--throttle', type=float, default=1, help='CPU slowdown, Chromium only. An emulation, not a phone')
args.add_argument('--samples', type=int, default=7)
args.add_argument('--no-worker', action='store_true', help='block the worker, so the page does all the work. --throttle does not slow a worker')
args.add_argument('--loops', type=int, default=30, help='edit, play and language-switch rounds for the memory test')
args.add_argument('--root', default=str(ROOT))
args.add_argument('--out')
args = args.parse_args()

WORDS = [('en', 'computer'), ('es', 'barriga'), ('de', 'Apfelstrudel'), ('ja', 'tōkyō'), ('nv', 'yáʼátʼééh'), ('fr', 'aventure'), ('zh', '红柿')]
PROBE = r'''() => {
  const P = window.PERF = {spans: [], tasks: [], started: []};
  const wrap = (o, k, name) => {const was = o[k]; o[k] = function(...a) {const t = performance.now(); try {return was.apply(this, a)} finally {P.spans.push([name, t, performance.now() - t])}}};
  // Function declarations of a classic script are properties of window, so the page's own calls reach these.
  if (window.TractRun) wrap(TractRun, 'build', 'build'); else wrap(window, 'build', 'build');
  for (const k of ['tracks', 'draw', 'show', 'refresh', 'showRules']) wrap(window, k, k);
  wrap(DanceAudio, 'render', 'render'); wrap(postureView, 'moving', 'viewer');
  const start = AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start = function(...a) {P.started.push(performance.now()); return start.apply(this, a)};
  try {new PerformanceObserver(l => {for (const e of l.getEntries()) P.tasks.push([e.startTime, e.duration])}).observe({entryTypes: ['longtask']}); P.longtasks = true} catch {P.longtasks = false}
  // Run something, then wait until a frame has been painted and long tasks have been reported.
  P.measure = async f => {
    P.spans.length = P.tasks.length = P.started.length = 0;
    // From a timer, because browsers do not report long tasks that a debugger started.
    let t; await new Promise((yes, no) => setTimeout(() => {t = performance.now(); try {Promise.resolve(f()).then(yes, no)} catch (e) {no(e)}})); const ran = performance.now();
    await new Promise(r => requestAnimationFrame(() => {const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0)}));
    const painted = performance.now(); await new Promise(r => setTimeout(r, 60));
    return {total: ran - t, painted: painted - t, ...P.read(t)};
  };
  P.read = (from = 0) => {
    const sum = {}, calls = {};
    for (const [n, t, d] of P.spans) if (t >= from) {sum[n] = (sum[n] ?? 0) + d; calls[n] = (calls[n] ?? 0) + 1}
    const tasks = P.tasks.filter(x => x[0] + x[1] > from).map(x => x[1]);
    return {sum, calls, longest: P.longtasks ? Math.max(0, ...tasks) : null, blocked: P.longtasks ? tasks.reduce((a, b) => a + Math.max(0, b - 50), 0) : null, sound: P.started.length ? P.started[0] - from : null};
  };
}'''


def stat(raw):
    raw = [x for x in raw if x is not None]
    if not raw:
        return None
    s = sorted(raw)
    return {'n': len(s), 'median': round(statistics.median(s), 1), 'p95': round(s[math.ceil(.95 * len(s)) - 1], 1), 'raw': [round(x, 2) for x in raw]}


def fold(samples):
    """A list of measure() results as one table of medians with the raw values kept."""
    out = {k: stat([s.get(k) for s in samples]) for k in ['total', 'painted', 'longest', 'blocked', 'sound']}
    names = sorted({n for s in samples for n in s['sum']})
    out['inside'] = {n: stat([s['sum'].get(n, 0) for s in samples]) for n in names}
    out['calls'] = samples[-1]['calls']
    return {k: v for k, v in out.items() if v}


def serve(folder):
    # Under /DANCE/, as on GitHub Pages without the custom domain.
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def translate_path(self, path):
            return super().translate_path(path.removeprefix('/DANCE'))

        def log_message(self, *a):
            pass
    server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=folder))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return f'http://127.0.0.1:{server.server_port}/DANCE/gl04/index.html'


out, errors = {}, []


def note(name, value):
    out[name] = value
    def short(v):
        if isinstance(v, dict) and 'median' in v:
            return f"{v['median']:.0f}/{v['p95']:.0f}"
        return {k: short(x) for k, x in v.items() if k not in ('calls', 'raw')} if isinstance(v, dict) else v
    print(name, json.dumps(short(value), ensure_ascii=False), flush=True)


with sync_playwright() as pw:
    options = {'args': ['--autoplay-policy=no-user-gesture-required']} if args.engine == 'chromium' else {}
    browser = getattr(pw, args.engine).launch(**options)
    url = serve(args.root)

    def fresh(query='', **kw):
        context = browser.new_context(viewport={'width': 1280, 'height': 900}, **kw)
        page = context.new_page()
        page.set_default_timeout(120000)
        if args.no_worker:
            page.route('**/worker.js*', lambda r: r.abort())
        page.on('pageerror', lambda e: errors.append(str(e)))
        cdp = None
        if args.engine == 'chromium':
            cdp = context.new_cdp_session(page)
            cdp.send('Emulation.setCPUThrottlingRate', {'rate': args.throttle})
        page.goto(url + query)
        page.wait_for_selector('#inspect:not(:empty)')
        page.evaluate(PROBE)
        return context, page, cdp

    # 1. Opening the page, held posture. Local server, so transfer time is not included.
    loads = []
    for _ in range(args.samples):
        context, page, _c = fresh()
        loads.append(page.evaluate('''() => {const n=performance.getEntriesByType('navigation')[0], r=performance.getEntriesByType('resource');
          return {ready:n.domContentLoadedEventEnd, load:n.loadEventEnd, paint:performance.getEntriesByName('first-contentful-paint')[0]?.startTime??null,
                  bytes:n.decodedBodySize+r.reduce((a,x)=>a+x.decodedBodySize,0), files:1+r.length}}'''))
        context.close()
    note('open', {**{k: stat([x[k] for x in loads]) for k in ['ready', 'load', 'paint']}, 'bytes': loads[-1]['bytes'], 'files': loads[-1]['files']})

    # 2. Typing a word. Cold: a new page, with its dictionary. Warm: the same word again on that page.
    for lang, word in WORDS:
        cold, warm = [], []
        go = f'''() => PERF.measure(() => {{document.getElementById('language').value={json.dumps(lang)};document.getElementById('spelling').value={json.dumps(word)};return say(false)}})'''
        for i in range(args.samples):
            context, page, _c = fresh()
            cold.append(page.evaluate(go))
            assert page.evaluate('word !== null'), (word, page.inner_text('#status'))
            if i < 3:
                warm += [page.evaluate(go) for _ in range(5)]
            context.close()
        note(f'say {word}', {'cold': fold(cold), 'warm': fold(warm)})

    # 3. Dragging a gesture along its lane, by mouse. Each step gives one preview. Letting go gives a full run.
    # Each time runs from the input to the painted frame that shows its result, wherever that was computed.
    after = '''name => new Promise(r => {const see = () => PERF.spans.some(s => s[0] === name && s[1] >= PERF.at) ? requestAnimationFrame(() => {const c = new MessageChannel(); c.port1.onmessage = () => {const painted = performance.now() - PERF.at; setTimeout(() => r({painted, total: painted, ...PERF.read(PERF.at)}), 60)}; c.port2.postMessage(0)}) : setTimeout(see, 1); see()})'''
    mark = '() => {PERF.spans.length = PERF.tasks.length = 0; PERF.at = performance.now()}'

    def drag(page, steps=25):
        g = page.locator('#lanes .gesture:not(.picked)').first
        g.scroll_into_view_if_needed()
        box = g.bounding_box()
        x, y = box['x'] + min(8, box['width'] / 3), box['y'] + box['height'] / 2
        page.mouse.move(x, y)
        page.mouse.down()
        page.mouse.move(x + 20, y)
        page.wait_for_timeout(500)
        moves = []
        for i in range(1, steps + 1):
            page.evaluate(mark)
            page.mouse.move(x + 20 + 5 * i, y)
            moves.append(page.evaluate(after, 'tracks'))
        page.evaluate(mark)
        page.mouse.up()
        return moves, page.evaluate(after, 'refresh')

    for query, name in [('?word=pie', 'pie'), ('?say=computer&lang=en', 'computer'), ('?say=Apfelstrudel&lang=de', 'Apfelstrudel')]:
        moves, ends = [], []
        for _ in range(3):
            context, page, _c = fresh(query)
            page.wait_for_function('word !== null')
            m, e = drag(page)
            moves += m
            ends.append(e)
            context.close()
        note(f'drag {name}', {'preview': fold(moves), 'release': fold(ends)})

    # 4. Pressing Play, then Play again with nothing changed. The page renders the same sound again each time.
    for query, name in [('?word=pie', 'pie'), ('?say=computer&lang=en', 'computer'), ('?say=Apfelstrudel&lang=de', 'Apfelstrudel')]:
        first, again = [], []
        for _ in range(args.samples):
            context, page, _c = fresh(query)
            page.wait_for_function('word !== null')
            for into in [first, again, again]:
                into.append(page.evaluate('''() => {let t;PERF.spans.length=PERF.tasks.length=PERF.started.length=0;setTimeout(()=>{t=performance.now();document.getElementById('hear').click()});
                  return new Promise(r=>{const wait=()=>PERF.started.length?setTimeout(()=>{const x=PERF.read(t);document.getElementById('hear').click();r({...x,total:x.sound})},120):setTimeout(wait,1);wait()})}'''))
            context.close()
        note(f'play {name}', {'first': fold(first), 'again': fold(again)})

    # 5. Smoothness during playback, with panels as they first open and with every panel open.
    for opened in [False, True]:
        context, page, _c = fresh('?say=computer&lang=en')
        page.wait_for_function('word !== null')
        if opened:
            page.evaluate("() => {for (const e of document.querySelectorAll('.panel')) e.open = true; Motion.open()}")
            page.wait_for_timeout(300)
        runs = [page.evaluate('''() => new Promise(r => {const gaps=[];let last=0;PERF.spans.length=PERF.started.length=0;document.getElementById('hear').click();
          const tick=t=>{const on=PERF.started.length&&document.getElementById('hear').textContent.includes('Stop');if(on&&last)gaps.push(t-last);if(on)last=t;if(PERF.started.length&&!on)r({gaps,show:PERF.spans.filter(x=>x[0]==='show').slice(1).map(x=>x[2])});else requestAnimationFrame(tick)};requestAnimationFrame(tick)})''') for _ in range(5)]
        gaps = [g for x in runs for g in x['gaps']]
        note('playback ' + ('all panels' if opened else 'default panels'), {'frame': stat(gaps), 'fps': round(1000 / statistics.mean(gaps), 1), 'late': round(sum(g > 34 for g in gaps) / len(gaps), 3), 'show': stat([s for x in runs for s in x['show']])})
        context.close()

    # 6. The movement viewer: open, step through time, and draw the spectrogram.
    context, page, _c = fresh('?say=computer&lang=en')
    page.wait_for_function('word !== null')
    closed = [page.evaluate('() => PERF.measure(() => refresh())') for _ in range(args.samples)]
    page.evaluate('() => Motion.open()')
    page.wait_for_timeout(200)
    shown = [page.evaluate(f'() => PERF.measure(() => show({100 + 7 * i}))') for i in range(20)]
    pick = lambda mode: f'''() => PERF.measure(() => {{const s=document.getElementById('motion').shadowRoot.getElementById('mode');s.value='{mode}';s.onchange()}})'''
    first = page.evaluate(pick('audio'))
    page.evaluate(pick('anatomy'))
    heat = []
    for _ in range(args.samples):
        heat.append(page.evaluate(pick('audio')))
        page.evaluate(pick('anatomy'))
    note('viewer', {'refresh while closed': fold(closed), 'step while open': fold(shown), 'spectrogram first': fold([first]), 'spectrogram again': fold(heat)})
    context.close()

    # 7. Where main-thread time goes, from a browser trace: script, style and layout, painting, collection.
    if args.engine == 'chromium':
        def traced(name, act):
            context, page, _c = fresh('?say=computer&lang=en')
            page.wait_for_function('word !== null')
            browser.start_tracing(page=page, categories=['devtools.timeline', 'disabled-by-default-devtools.timeline', 'v8'])
            act(page)
            events = json.loads(browser.stop_tracing())['traceEvents']
            main = {(e['pid'], e['tid']) for e in events if e.get('name') == 'thread_name' and e['args'].get('name') == 'CrRendererMain'}
            groups = {'style and layout': {'UpdateLayoutTree', 'Layout', 'HitTest'}, 'paint': {'PrePaint', 'Paint', 'Layerize', 'Commit', 'UpdateLayer'},
                      'HTML parsing': {'ParseHTML'}, 'collection': {'MinorGC', 'MajorGC', 'V8.GCScavenger'}}
            spent = {}
            # Script includes any layout it forces, so the groups overlap and do not add up to the total.
            for e in events:
                if e.get('ph') != 'X' or (e['pid'], e['tid']) not in main:
                    continue
                for group, members in {**groups, 'all tasks': {'RunTask', 'ThreadControllerImpl::RunTask'}, 'script': {'FunctionCall', 'EvaluateScript', 'FireAnimationFrame'}}.items():
                    if e['name'] in members and (group != 'script' or e['name'] != 'FireAnimationFrame'):
                        spent[group] = spent.get(group, 0) + e.get('dur', 0) / 1000
            note(f'trace {name}', {k: round(v, 1) for k, v in spent.items()})
            context.close()
        traced('drag computer', drag)
        traced('playback computer', lambda page: (page.click('#hear'), page.wait_for_function("document.getElementById('hear').textContent.includes('Play')")))

    # 8. Memory after forced collection: at rest, after each dictionary, and over repeated use.
    if args.engine == 'chromium' and args.throttle == 1:
        context, page, cdp = fresh()

        def heap():
            for _ in range(2):
                cdp.send('HeapProfiler.collectGarbage')
            use = cdp.send('Runtime.getHeapUsage')
            return round(use['usedSize'] / 2**20, 1)
        table = {'at rest': heap()}
        for lang, word in WORDS + [('it', 'cappuccino'), ('ar', 'طبيعة'), ('pt', 'tradição')]:
            page.evaluate(f"() => {{document.getElementById('language').value='{lang}';document.getElementById('spelling').value='{word}';return say(false)}}")
            table[f'after {lang} {word}'] = heap()
        page.evaluate("() => document.getElementById('unscore').click()")
        table['back to a posture'] = heap()
        loops = []
        for i in range(args.loops):
            lang, word = WORDS[i % len(WORDS)]
            page.evaluate(f'''async () => {{document.getElementById('language').value='{lang}';document.getElementById('spelling').value='{word}';await say(false);
              document.getElementById('gOn').value=+document.getElementById('gOn').value+5;document.getElementById('gOn').onchange();document.getElementById('undo').onclick();document.getElementById('redo').onclick();
              PERF.started.length=0;document.getElementById('hear').click();await new Promise(r=>{{const w=()=>PERF.started.length?r():setTimeout(w,2);w()}});document.getElementById('hear').click();PERF.spans.length=PERF.tasks.length=0}}''')
            loops.append(heap())
        table['repeated use'] = loops
        # Growth is judged on rounds that end in the same word.
        same = loops[len(WORDS) - 1::len(WORDS)]
        table['same word, later rounds'] = same
        note('heap MB', table)
        context.close()
    version = browser.version
    browser.close()

git = lambda *a: subprocess.run(['git', '-C', args.root, *a], capture_output=True, text=True).stdout.strip()
report = {'commit': git('rev-parse', 'HEAD'), 'engine': args.engine, 'version': version, 'headless': True, 'throttle': args.throttle, 'worker': not args.no_worker, 'samples': args.samples, 'cpu': next((l.split(':')[1].strip() for l in open('/proc/cpuinfo') if l.startswith('model name')), platform.processor()) if os.path.exists('/proc/cpuinfo') else platform.processor(),
          'cores': os.cpu_count(), 'system': platform.platform(), 'when': time.strftime('%Y-%m-%dT%H:%M:%S%z'), 'page errors': errors, 'unit': 'ms, median and p95 with raw samples', 'results': out}
if args.out:
    Path(args.out).write_text(json.dumps(report, ensure_ascii=False, indent=1) + '\n')
print('page errors:', errors)
