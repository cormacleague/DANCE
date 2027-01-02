"""Minimal Pair Bench: a whole test in every voice, the score, the keyboard, stopping early, the file, and small screens."""
import functools
import http.server
import threading
from pathlib import Path
from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).parents[1]


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


# What the page is about to play is known here only from the sounds it asks for.
SPY = '''() => {window.heard = []; window.peaks = [];
  const o = AudioBuffer.prototype.copyToChannel; AudioBuffer.prototype.copyToChannel = function (a, ...r) {peaks.push(Math.max(...a.map(Math.abs))); return o.call(this, a, ...r)};
  const order = PairBench.order; PairBench.order = (...a) => window.trials = order(...a)}'''
server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=ROOT))
threading.Thread(target=server.serve_forever, daemon=True).start()
with sync_playwright() as pw:
    browser = pw.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    page = browser.new_page(viewport={'width': 1280, 'height': 900})
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(f'http://127.0.0.1:{server.server_port}/gl13/index.html')
    page.evaluate(SPY)
    assert page.locator('#language option').all_text_contents() == ['English', 'Mandarin', 'Hindi', 'Thai', 'Japanese', 'Italian', 'Russian', 'Danish']
    choices, trial, result = page.locator('.choice'), page.locator('#trial'), page.locator('#result')

    def answer(right, key=False):
        """Wait for the word, then choose the word that was played, or the other one."""
        expect(choices.first).to_be_enabled(timeout=30000)
        n = int(page.locator('#count').inner_text().split()[1]) - 1
        i = page.evaluate('([n, right]) => {const t = trials[n]; return (t.side ^ t.flip ^ !right)}', [n, right])
        page.keyboard.press('12'[i]) if key else choices.nth(i).click()
        page.wait_for_function('n => document.getElementById("trial").hidden || !document.getElementById("count").textContent.startsWith("Word " + (n + 1) + " ")', arg=n)
        return n

    # A whole test in Danish with PAVANE. Only the third answer is wrong, and the keyboard works too.
    page.select_option('#language', 'da')
    expect(page.locator('#length')).to_have_text('18 words, about 1 minute')
    page.select_option('#voice', 'pavane')
    page.click('#start')
    expect(page.locator('#ask')).to_be_focused()
    assert page.locator('.choice[lang=da]').count() == 2
    for n in range(18):
        assert answer(n != 2, key=n % 2) == n
    expect(result).to_be_visible()
    expect(trial).to_be_hidden()
    expect(page.locator('#resultTitle')).to_have_text('Danish, PAVANE')
    expect(page.locator('#score')).to_have_text('89')
    expect(page.locator('#right')).to_have_text('17 of 18 right')
    assert page.locator('#missed li').count() == 1
    peaks = page.evaluate('peaks')
    assert len(peaks) == 18 and all(.05 < p <= 1 for p in peaks), peaks
    page.locator('#missed button').first.click()
    page.wait_for_function('peaks.length === 19')
    with page.expect_download() as file:
        page.click('#save')
    assert file.value.suggested_filename == 'minimal-pairs-da-pavane.tsv'
    rows = [line.split('\t') for line in Path(file.value.path()).read_text('utf-8').rstrip('\n').split('\n')]
    assert len(rows) == 19 and {len(r) for r in rows} == {11} and [r[9] for r in rows[1:]].count('0') == 1

    # Stopping early gives a score for what was answered. The voice stays hidden until then.
    for lang, voice, name in [('ja', 'vtl', 'Japanese, VocalTractLab'), ('zh', 'pt', 'Mandarin, Pink Trombone'), ('en', '', None)]:
        page.click('#restart')
        page.select_option('#language', lang)
        page.select_option('#voice', voice)
        page.click('#start')
        for n in range(2):
            answer(False)
        assert not any(v in trial.inner_text() for v in ['PAVANE', 'Pink', 'VocalTractLab'])
        page.click('#stop')
        title = page.locator('#resultTitle').inner_text()
        assert title == name if name else title.split(', ')[1] in ['PAVANE', 'Pink Trombone', 'VocalTractLab']
        expect(page.locator('#right')).to_contain_text('You stopped after 2 of')
        assert page.locator('#missed li').count() == 2
    # Stopping when only words outside the score were answered still says how many were.
    page.click('#restart')
    page.select_option('#language', 'en')
    page.select_option('#voice', 'pavane')
    page.evaluate('''() => {const o = PairBench.order; PairBench.order = (pairs, ...r) => {const weak = t => PairBench.score(pairs, [{...t, chosen: t.side}]).total ? 1 : 0, l = o(pairs, ...r);
      l.sort((a, b) => weak(a) - weak(b)); PairBench.order = o; return window.trials = l}}''')
    page.click('#start')
    for n in range(2):
        answer(True)
    page.click('#stop')
    expect(page.locator('#right')).to_have_text('No answers that count in the score. You stopped after 2 of ' + str(page.evaluate('trials.length')) + ' words')
    # A sound that fails can be tried again.
    page.click('#restart')
    page.evaluate('() => {const s = VoiceSwitch.sing; let bad = true; VoiceSwitch.sing = (...a) => bad ? (bad = false, Promise.reject(Error())) : s(...a)}')
    page.select_option('#voice', 'pavane')
    page.click('#start')
    page.click('#again', timeout=10000)
    answer(True)
    page.click('#stop')
    page.click('#restart')
    page.click('#try')
    # Nothing runs off a small screen, in any part.
    for width in [320, 390]:
        page.set_viewport_size({'width': width, 'height': 700})
        for part in ['setup', 'trial', 'result']:
            page.evaluate('p => {for (const s of ["setup", "trial", "result"]) document.getElementById(s).hidden = s !== p}', part)
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), (width, part)
    assert not errors, errors
    browser.close()
print('PASS Minimal Pair Bench: whole test, score, keyboard, early stop, hidden voice, file and small screens')
