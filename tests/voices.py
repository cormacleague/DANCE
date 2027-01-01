"""The switch between the voices, on every page that plays a sound, and in the movement viewer."""
import functools
import http.server
import sys
import threading
import wave
from pathlib import Path
from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).parents[1]
PAGES = sys.argv[1:] or ['gl02', 'gl03', 'gl04', 'gl05', 'gl06', 'gl08', 'gl09', 'gl10', 'charts']


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=ROOT))
threading.Thread(target=server.serve_forever, daemon=True).start()
# Note every sound that reaches an audio buffer, and every one that the other voices make.
SPY = '''() => {window.heard = []; window.made = []; const o = AudioBuffer.prototype.copyToChannel, p = HTMLMediaElement.prototype.play;
  AudioBuffer.prototype.copyToChannel = function (a, ...r) {heard.push([a.length, Math.max(...a.map(Math.abs))]); return o.call(this, a, ...r)};
  HTMLMediaElement.prototype.play = function () {heard.push([this.src, 1]); return p.call(this)};
  for (const V of [VtlAudio, PavaneVoice]) {const s = V.sing; V.sing = (x, base) => {made.push(x); return s(x, base)}}}'''

HOST = '[data-voice]:not(.voice-corner)'


def pick(page, v):
    """Open the list in the corner and pick a voice. The list closes, and the button says which voice it is."""
    page.click('.voice-now')
    page.click(f'.voices label:has([value={v}])')
    expect(page.locator('#voiceList')).to_be_hidden()
    expect(page.locator('.voice-now')).to_have_accessible_name('Voice: ' + {'pavane': 'PAVANE', 'pt': 'Pink Trombone', 'vtl': 'VocalTractLab'}[v])
    expect(page.locator('.voice-corner')).to_have_attribute('data-voice', v)
    # PAVANE has a logo of its own, the only one with dots. The other two share one.
    expect(page.locator('.voice-now svg circle')).to_have_count(2 if v == 'pavane' else 0)


with sync_playwright() as pw:
    browser = pw.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    for name, v in [(n, v) for n in PAGES for v in ('vtl', 'pavane')]:
        page = browser.new_page(viewport={'width': 1280, 'height': 800})
        page.set_default_timeout(20000)
        errors, asked = [], []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.on('request', lambda r: asked.append(r.url))
        page.goto(f'http://127.0.0.1:{server.server_port}/{name}/index.html')
        page.wait_for_load_state('networkidle')
        if name == 'charts':
            page.click('[data-sound="cs"]')
            page.click('#hear')
        host, play = page.locator(HOST), '#play' if name in ('gl05', 'gl06') else '#hear'
        page.wait_for_function("!/orking/.test(document.getElementById('status')?.textContent)")
        # PAVANE is first in the list, and Pink Trombone is the default. No voice is fetched before it plays.
        assert page.locator('.voices input').evaluate_all('a => a.map(x => x.value)') == ['pavane', 'pt', 'vtl'], name
        expect(host).to_have_attribute('data-voice', 'pt')
        assert page.locator('.voices [value=pt]').is_checked()
        assert not any('vtl/core.js' in u or 'vtl/worker.js' in u or 'audio/pavane.js' in u or 'pavane-worker' in u for u in asked), name + ' fetched a voice early'
        page.evaluate(SPY)
        # The switch changes the color of Play, and the other voice reaches the speakers.
        before = page.evaluate(f"getComputedStyle(document.querySelector('{play}')).backgroundColor")
        pick(page, v)
        expect(host).to_have_attribute('data-voice', v)
        page.wait_for_timeout(400)
        assert page.evaluate(f"getComputedStyle(document.querySelector('{play}')).backgroundColor") != before, name
        page.click(play)
        page.wait_for_function('heard.length && made.length', timeout=20000)
        assert page.evaluate('heard[0][1] > .03'), (name, v)
        assert not page.evaluate("typeof VtlCore !== 'undefined'"), name + ' did the work itself'
        if play == '#hear' and v == 'pavane':
            assert page.locator('#pitch option').all_text_contents() == ['100 Hz', '135 Hz', '200 Hz'], name
            page.evaluate('() => {made.length = 0; heard.length = 0}')
            page.select_option('#pitch', '200')
            page.click(play)
            page.wait_for_function('heard.length && made.length', timeout=20000)
            pick(page, 'pt')
            expect(page.locator('#pitch')).to_have_value('200')
            pick(page, 'pavane')
        if play == '#hear':
            pick(page, v)
            page.evaluate('() => {heard.length = 0}')
            page.click('#compare')
            page.wait_for_function('heard.length', timeout=20000)
            expect(page.locator('#soundStatus')).to_have_text('')
        # Switching back stops the sound, and a file says which voice made it.
        pick(page, 'pt')
        expect(page.locator(play)).to_contain_text('▶')
        pick(page, v)
        if name == 'gl06':
            page.click('#exportMenu')
        with page.expect_download() as got:
            page.click('#wav')
        assert {'vtl': 'VTL', 'pavane': 'PAVANE'}[v] in got.value.suggested_filename, got.value.suggested_filename
        with wave.open(str(got.value.path())) as w:
            assert w.getnframes() > 4000, name
        # The switch fits a phone.
        page.set_viewport_size({'width': 320, 'height': 700})
        page.wait_for_function('document.documentElement.scrollWidth <= innerWidth')
        for scrolled in (0, 400):
            page.evaluate(f'scrollTo(0, {scrolled})')
            expect(page.locator('.voice-corner')).to_have_class('voice-corner away' if scrolled else 'voice-corner')
            button = page.locator('.voice-now').bounding_box()
            assert button['y'] >= 0 and button['y'] + button['height'] <= 47 and 230 < button['x'] + button['width'] <= 320 or not scrolled and button['x'] + button['width'] <= 320, (name, button)
            page.click('.voice-now')
            box = page.locator('#voiceList').bounding_box()
            assert box['x'] >= 0 and box['x'] + box['width'] <= 320, name
            page.keyboard.press('Escape')
            expect(page.locator('#voiceList')).to_be_hidden()
        assert not errors, (name, errors)
        page.close()

    # The movement viewer follows the voice of its page.
    for name, v in [(p, v) for p in PAGES if p in ('gl02', 'gl03', 'gl04', 'gl05', 'gl06') for v in ('vtl', 'pavane')]:
        page = browser.new_page(viewport={'width': 1280, 'height': 900})
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.goto(f'http://127.0.0.1:{server.server_port}/{name}/index.html')
        page.wait_for_load_state('networkidle')
        page.evaluate(SPY)
        page.evaluate('() => Motion.open()')
        # The score editor has its own playback, so its viewer shows only the spectrum.
        if name != 'gl06':
            page.wait_for_selector('#go')
            page.click('#go')
            page.wait_for_function('heard.length')
            assert page.evaluate('made.length') == 0, name
            pick(page, v)
            expect(page.locator('#go')).to_have_text('▶ Play')
            page.evaluate('() => {heard.length = 0}')
            page.click('#go')
            page.wait_for_function('heard.length && made.length')
            expect(page.locator('#go')).to_have_text('Pause')
            expect(page.locator('#scopeStatus')).to_have_text('')
        pick(page, v)
        # Its spectrum is of the same voice, and changes with it.
        ink = "(Motion.panel.shadowRoot ?? Motion.panel.getRootNode()).querySelector('#heat').toDataURL()"
        page.select_option('#mode', 'audio')
        expect(page.locator('#scopeStatus')).to_have_text('', timeout=20000)
        other = page.evaluate(ink)
        pick(page, 'pt')
        expect(page.locator('#scopeStatus')).to_have_text('', timeout=20000)
        first = page.evaluate(ink)
        pick(page, v)
        expect(page.locator('#scopeStatus')).to_have_text('', timeout=20000)
        assert other != first and page.evaluate(ink) == other, name
        expect(page.locator('#scopeStatus')).to_have_text('')
        assert not errors, (name, errors)
        page.close()

    # A picked voice holds on the next page and after a reload. A reset keeps it, and a file does not change it.
    home = f'http://127.0.0.1:{server.server_port}/'
    context = browser.new_context()
    page = context.new_page()
    page.goto(home + 'gl04/index.html')
    pick(page, 'vtl')
    for name in PAGES:
        page.goto(home + name + '/index.html')
        if name == 'charts':
            page.click('[data-sound="cs"]')
        expect(page.locator(HOST)).to_have_attribute('data-voice', 'vtl')
        assert page.locator('.voices [value=vtl]').is_checked(), name
    page.goto(home + 'gl04/index.html')
    page.evaluate('() => sound.restore({engine: "PT-oral/1", hz: 200})')
    expect(page.locator('#sound')).to_have_attribute('data-voice', 'pt')
    page.evaluate('() => sound.restore()')
    expect(page.locator('#sound')).to_have_attribute('data-voice', 'vtl')
    page.evaluate("localStorage.setItem('dance-voice', 'nobody')")
    page.reload()
    expect(page.locator('#sound')).to_have_attribute('data-voice', 'pt')
    # The keyboard opens the list, moves through it and closes it, and so does a click elsewhere.
    page.goto(home + 'gl04/index.html')
    button = page.locator('.voice-now')
    # The logo on it is as large as the symbol beside it, and each voice colors it differently.
    size = "s => {const b = document.querySelector(s).getBoundingClientRect(); return [b.width, b.height, b.y]}"
    assert page.evaluate(size, '.voice-now svg') == page.evaluate(size, 'svg.signature')
    inks = []
    for v in ('pt', 'vtl', 'pavane'):
        pick(page, v)
        inks.append(page.evaluate("getComputedStyle(document.querySelector('.voice-now [stroke=\"var(--logo-tongue)\"]')).stroke"))
    assert len(set(inks)) == 3, inks
    pick(page, 'pt')
    button.focus()
    page.keyboard.press('Enter')
    expect(button).to_have_attribute('aria-expanded', 'true')
    expect(page.locator('.voices [value=pt]')).to_be_focused()
    page.keyboard.press('ArrowDown')
    expect(page.locator('#sound')).to_have_attribute('data-voice', 'vtl')
    expect(page.locator('#voiceList')).to_be_visible()
    page.keyboard.press('Enter')
    expect(page.locator('#voiceList')).to_be_hidden()
    expect(button).to_be_focused()
    button.click()
    page.click('h1')
    expect(page.locator('#voiceList')).to_be_hidden()
    pick(page, 'pt')
    # On a phone, the list and the menu of the bar are never open together.
    page.set_viewport_size({'width': 375, 'height': 700})
    page.click('.lab-menu')
    button.click()
    expect(page.locator('#labLinks')).to_be_hidden()
    page.click('.lab-menu')
    expect(page.locator('#voiceList')).to_be_hidden()
    page.set_viewport_size({'width': 1280, 'height': 800})
    # PAVANE has a voice for each pitch. A tune does not change it, even one that is high on average.
    page.goto(home + 'gl04/index.html')
    page.evaluate('''() => {window.singers = []; const p = Worker.prototype.postMessage; Worker.prototype.postMessage = function (m, ...r) {if (m.speaker) singers.push(m.speaker); return p.call(this, m, ...r)}}''')
    page.evaluate('''async () => {const x = hz => TractVoice.held(Geometry.shape(Geometry.neutral), 201, hz);
      for (const hz of [100, 135, 200]) await VoiceSwitch.sing('pavane', x(hz), hz);
      for (const hz of [100, 135, 200]) await VoiceSwitch.sing('pavane', x(Array(201).fill(hz * 1.3)), hz)}''')
    assert page.evaluate('singers') == ['low', 'middle', 'high'] * 2, page.evaluate('singers')
    # PAVANE also sings where its worker is missing, and where the page is opened from a folder.
    context.route('**/pavane-worker.js*', lambda r: r.abort())
    for url in (home + 'gl04/index.html', (ROOT / 'gl04/index.html').as_uri()):
        page.goto(url)
        page.evaluate(SPY)
        pick(page, 'pavane')
        page.click('#hear')
        page.wait_for_function('heard.length && made.length', timeout=20000)
        assert page.evaluate("heard[0][1] > .03 && typeof PavaneModel !== 'undefined'"), url
    browser.close()
print('PASS the three voices on ' + ', '.join(PAGES) + ' and in the movement viewer')
