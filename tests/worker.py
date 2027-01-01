"""The vocal tract page over HTTP, where a worker makes its runs. The other browser tests open files, where the page makes them itself.
Checks that both give the same numbers and sound, and that slow answers never replace newer ones. See docs/performance.md."""
import functools
import http.server
import threading
from pathlib import Path

from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]


class Quiet(http.server.SimpleHTTPRequestHandler):
    def translate_path(self, path):  # Below a folder, as on GitHub Pages without the domain.
        return super().translate_path(path.removeprefix('/DANCE'))

    def log_message(self, *args):
        pass


server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=ROOT))
threading.Thread(target=server.serve_forever, daemon=True).start()
URL = f'http://127.0.0.1:{server.server_port}/DANCE/gl04/index.html'
# Sums of every number on show, so that two pages can be compared.
SUMS = '''async () => {
  const sum = a => {let h = 0; for (const x of a) h = (h * 31 + x) % 1e9; return h};
  const pcm = await TractJobs.render(word.run, 135, () => [word.areas(), word.tune ? Array.from(word.tune, st => 135 * 2 ** (st / 12)) : 135, word.air.flow]);
  return [word.last, word.sections, word.peak, sum(word.frames().flatMap(f => f.areas)), sum(word.air.mouth), sum(pcm), pcm.length];
}'''


def say(page, lang, word):
    page.select_option('#language', lang)
    page.fill('#spelling', word)
    page.evaluate('() => say(false)')


with sync_playwright() as pw:
    browser = pw.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    page = browser.new_page(viewport={'width': 1000, 'height': 900})
    page.set_default_timeout(20000)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(URL)
    page.wait_for_selector('#inspect:not(:empty)')
    assert page.evaluate('TractJobs.working()')
    page.evaluate('''() => {window.here = 0; const was = TractRun.build; TractRun.build = (...a) => {here++; return was(...a)};
      window.sung = 0; const r = DanceAudio.render; DanceAudio.render = (...a) => {sung++; return r(...a)};
      window.started = []; const s = AudioBufferSourceNode.prototype.start; AudioBufferSourceNode.prototype.start = function (...a) {started.push(this.buffer.length); return s.apply(this, a)}}''')

    # 1. The worker makes the run, and its numbers are those of a page without one.
    plain = browser.new_page()
    plain.goto((ROOT / 'gl04/index.html').as_uri())
    assert not plain.evaluate('TractJobs.working()')
    for lang, word in [('en', 'computer'), ('nv', 'yáʼátʼééh'), ('ja', 'tōkyō')]:
        say(page, lang, word)
        say(plain, lang, word)
        assert page.evaluate(SUMS) == plain.evaluate(SUMS), word
    assert page.evaluate('[here, sung]') == [0, 0], 'the page did the work itself'

    # 2. Playing again uses the same sound. Another pitch does not.
    say(page, 'en', 'papa')
    page.evaluate('window.seen = []')
    for _ in range(2):
        page.click('#hear')
        page.wait_for_function('started.length')
        page.click('#hear')
        page.evaluate('() => {seen.push(TractJobs.render(word.run, 135, () => {throw Error("made again")})); started.length = 0}')
    assert page.evaluate('seen[0] === seen[1] && seen[0].length > 1000')
    page.select_option('#pitch', '200')
    assert page.evaluate('(() => {try {TractJobs.render(word.run, 200, () => {throw Error("new")})} catch (e) {return e.message}})()') == 'new'
    page.select_option('#pitch', '135')

    # 3. A slow word cannot replace a later one.
    page.evaluate('''async () => {const l = document.getElementById('language'), s = document.getElementById('spelling');
      l.value = 'en'; s.value = 'computer'; const a = say(false); s.value = 'papa'; const b = say(false); await Promise.all([a, b])}''')
    expect(page.locator('#wordTitle')).to_have_text('papa')
    page.evaluate('''async () => {const s = document.getElementById('spelling'); s.value = 'spaghetti'; const a = say(false); document.getElementById('unscore').onclick(); await a}''')
    assert page.evaluate('word === null')

    # 4. An edit appears in the lanes at once, and playing it straight away plays the edit.
    page.evaluate("start('pie', TractWords.pie)")
    before = page.evaluate('word.last')
    page.evaluate('''() => {started.length = 0; const g = document.getElementById('gLength'); g.value = 900; g.onchange(); document.getElementById('hear').click()}''')
    page.wait_for_function('started.length')
    assert before != 900 and page.evaluate('started[0]') == 39690
    page.click('#hear')
    # Several quick edits, then undo each one.
    page.evaluate('''() => {const g = document.getElementById('gLength'); for (const v of [1000, 1100, 1200]) {g.value = v; g.onchange()}}''')
    page.wait_for_function('word.last === 1200')
    for value in [1100, 1000, 900, before]:
        page.click('#undo')
        page.wait_for_function(f'word.last === {value}')
    expect(page.locator('#undo')).to_be_disabled()
    page.click('#redo')
    page.wait_for_function('word.last === 900')
    # Saving finishes a waiting edit first.
    page.evaluate("() => {const g = document.getElementById('gLength'); g.value = 950; g.onchange(); document.getElementById('save').click()}")
    assert page.evaluate('word.last') == 950

    # 5. A drag moves the tract as it goes, and ends in a full run.
    gesture = page.locator('#lanes .gesture:not(.picked)').first
    box = gesture.bounding_box()
    page.mouse.move(box['x'] + 5, box['y'] + 8)
    page.mouse.down()
    for i in range(12):
        page.mouse.move(box['x'] + 15 + 4 * i, box['y'] + 8)
        page.wait_for_timeout(20)
    page.wait_for_function('word.every === 5')
    page.mouse.up()
    page.wait_for_function('word.every === 1')
    assert page.evaluate('JSON.stringify(word.score) === JSON.stringify(word.source)')
    # The keyboard keeps its place after the run arrives.
    page.locator('#lanes .gesture').first.focus()
    page.keyboard.press('ArrowRight')
    page.wait_for_timeout(600)
    assert page.evaluate("document.activeElement.classList.contains('gesture')")

    # 6. A typed word reaches the 3 s limit.
    say(page, 'en', 'computer')
    page.fill('#gLength', '3000')
    page.press('#gLength', 'Tab')
    page.wait_for_function('word.last === 3000')

    # 7. The movement viewer waits until it opens, then follows the time on show.
    page.evaluate('() => show(321)')
    assert page.evaluate("Motion.sample() === 0 || !Motion.panel.open")
    page.evaluate('() => Motion.open()')
    page.wait_for_function('Motion.sample() === 321')

    # 8. The VocalTractLab voice. Its core is fetched only when it sings, both workers agree with the page, and files remember the choice.
    asked = []
    page.on('request', lambda r: asked.append(r.url))
    say(page, 'en', 'papa')
    assert page.locator('#sound').get_attribute('data-voice') == 'pt'
    page.evaluate('() => {started.length = 0}')
    page.click('#hear')
    page.wait_for_function('started.length')
    page.click('#hear')
    assert not any('vtl/core.js' in u for u in asked)
    page.click('.voice-now')
    page.click('.voices label:has([value=vtl])')
    page.evaluate('() => {started.length = 0}')
    page.click('#hear')
    page.wait_for_function('started.length')
    page.click('#hear')
    assert page.evaluate('started[0] === Math.round(word.last * 44.1)')
    assert not page.evaluate("typeof VtlCore !== 'undefined'"), 'the page did the work itself'
    SUNG = '''async () => {const pcm = await TractJobs.render(word.run, 135, () => TractVoice.moving(word.run, Array.from(word.tune ?? Array(word.last + 1).fill(0), s => 135 * 2 ** (s / 12))), 'vtl');
      let h = 0; for (const x of pcm) h = (h * 31 + x) % 1e9; return [pcm.length, h]}'''
    say(plain, 'en', 'papa')
    assert page.evaluate(SUNG) == plain.evaluate(SUNG), 'worker and page sing the same'
    assert page.evaluate('sound.settings().engine') == 'VTL-2.4.2/1'
    with page.expect_download() as got:
        page.click('#wav')
    assert got.value.suggested_filename == 'DANCE-GL04-VTL-135Hz.wav'
    page.evaluate('() => sound.restore({engine: "PT-oral/1", hz: 200})')
    assert page.locator('#sound').get_attribute('data-voice') == 'pt' and page.input_value('#pitch') == '200'
    page.evaluate('() => sound.restore({engine: "VTL-2.4.2/1", hz: 100})')
    assert page.locator('.voices [value=vtl]').is_checked() and page.input_value('#pitch') == '100'
    page.click('.voice-now')
    page.locator('.voices [value=vtl]').press('ArrowLeft')
    assert page.locator('#sound').get_attribute('data-voice') == 'pt'

    # 9. Without its worker, the page carries on.
    lost = browser.new_page()
    lost.route('**/gl04/worker.js*', lambda r: r.abort())
    lost.goto(URL)
    lost.wait_for_selector('#inspect:not(:empty)')
    say(lost, 'en', 'computer')
    assert lost.evaluate('word.last > 500') and not lost.evaluate('TractJobs.working()')
    assert not errors, errors
    browser.close()
print('PASS worker runs, sound, races, edits and fallback')
