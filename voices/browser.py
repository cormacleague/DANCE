"""The page about the voices: PAVANE first, every sound in every voice, and no failures on a phone."""
import functools
import http.server
import threading
from pathlib import Path
from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).parents[1]


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=ROOT))
threading.Thread(target=server.serve_forever, daemon=True).start()
with sync_playwright() as pw:
    browser = pw.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    page = browser.new_page(viewport={'width': 1280, 'height': 900})
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(f'http://127.0.0.1:{server.server_port}/voices/index.html')
    page.evaluate('''() => {window.heard = []; const o = AudioBuffer.prototype.copyToChannel;
      AudioBuffer.prototype.copyToChannel = function (a, ...r) {heard.push(Math.max(...a.map(Math.abs))); return o.call(this, a, ...r)}}''')
    assert page.locator('.voice h2').all_text_contents() == ['PAVANE', 'Pink Trombone', 'VocalTractLab']
    sounds = page.locator('#sounds button')
    for i in range(sounds.count()):
        sounds.nth(i).click()
        for voice in ['pavane', 'pt', 'vtl']:
            page.evaluate('() => {heard.length = 0}')
            page.click(f'[data-play={voice}]')
            page.wait_for_function('heard.length', timeout=20000)
            assert .05 < page.evaluate('heard[0]') <= 1, (i, voice)
            page.click(f'[data-play={voice}]')
            expect(page.locator(f'[data-play={voice}]')).to_contain_text('▶')
    # All three play in turn, and then stop.
    sounds.first.click()
    page.evaluate('() => {heard.length = 0}')
    page.click('[data-play=all]')
    page.wait_for_function('heard.length === 3', timeout=30000)
    expect(page.locator('[data-play=all]')).to_contain_text('▶', timeout=5000)
    # PAVANE has a voice for each pitch, and each sounds different.
    page.evaluate('''() => {window.singers = []; const s = VoiceSwitch.sing; VoiceSwitch.sing = (v, x, hz) => {singers.push([v, hz]); return s(v, x, hz)}}''')
    for hz in ('100', '200', '135'):
        page.check(f'[name=height][value="{hz}"]')
        page.evaluate('() => {heard.length = 0}')
        page.click('[data-play=pavane]')
        page.wait_for_function('heard.length', timeout=20000)
    assert page.evaluate('singers') == [['pavane', 100], ['pavane', 200], ['pavane', 135]]
    # Each voice has its logo. The two spindles have the same shape in different colors, and PAVANE has the P.
    logos = page.locator('.voice .symbol')
    shapes = logos.evaluate_all('all => all.map(e => e.innerHTML)')
    assert len(shapes) == 3 and shapes[1] == shapes[2] != shapes[0]
    color = 'e => getComputedStyle(e.querySelector("ellipse:last-of-type")).stroke'
    assert logos.nth(1).evaluate(color) != logos.nth(2).evaluate(color)
    # PAVANE's logo turns into the spindle and back, then rests as drawn. With reduced motion it stays still.
    state = '() => [...document.querySelectorAll("#pavane .symbol :is(path,ellipse,circle)")].map(e => {const s = getComputedStyle(e); return [s.d, s.cy, s.rx, s.r, s.strokeWidth].join()}).join("|")'
    calm = browser.new_context(reduced_motion='reduce').new_page()
    calm.goto(page.url)
    rest = calm.evaluate(state)
    calm.locator('#pavane .symbol').scroll_into_view_if_needed()
    calm.locator('#pavane .symbol').hover()
    calm.wait_for_timeout(900)
    assert calm.evaluate(state) == rest
    page.reload()
    page.locator('#pavane .symbol').scroll_into_view_if_needed()
    page.wait_for_function(f'rest => ({state})() !== rest', arg=rest, timeout=3000)
    page.wait_for_function(f'rest => ({state})() === rest', arg=rest, timeout=8000)
    # The bench: closed at first, and each of its 37 sounds plays in the chosen engine with the movement viewer under it.
    page.evaluate('''() => {window.long = []; const o = AudioBuffer.prototype.copyToChannel;
      AudioBuffer.prototype.copyToChannel = function (a, ...r) {long.push([a.length / 44100, a.reduce((m, v) => Math.max(m, Math.abs(v)), 0)]); return o.call(this, a, ...r)}}''')
    assert not page.locator('.cue button').first.is_visible() and page.locator('.cue li').count() == 37
    assert page.locator('[name=engine][value=pt]').is_checked()
    page.click('.bench summary')
    for cue, engine, least in [(18, 'pt', 1.5), (10, 'pavane', .5), (1, 'vtl', 2.5)]:
        page.check(f'[name=engine][value={engine}]')
        page.evaluate('() => {long.length = 0}')
        button = page.locator(f'.cue li[value="{cue}"] button')
        button.click()
        page.wait_for_function('long.length', timeout=60000)
        seconds, peak = page.evaluate('long[0]')
        assert least < seconds < 6 and .05 < peak <= .96, (cue, seconds, peak)
        assert page.evaluate('''n => document.querySelector(`.cue li[value="${n}"]`).closest('.cue').nextElementSibling.id''', cue) == 'viewer'
        expect(button).to_have_attribute('aria-label', f'Play {cue}', timeout=20000)
    # It stops when pressed again, when a player above starts, and when the list closes.
    for stop in ['.cue li[value="1"] button', '[data-play=pt]', '.bench summary']:
        page.locator('.cue li[value="1"] button').click()
        expect(page.locator('.cue li[value="1"] button')).to_have_text('■')
        page.click(stop)
        expect(page.locator('.cue li[value="1"] button')).to_have_text('▶')
    page.click('.bench summary')
    # The recordings with another tract load and have sound.
    lengths = page.evaluate('''() => Promise.all([...document.querySelectorAll('.own audio')].map(async a => {
      const x = await new AudioContext().decodeAudioData(await (await fetch(a.src)).arrayBuffer());
      return [x.duration, x.getChannelData(0).reduce((m, v) => Math.max(m, Math.abs(v)), 0)]}))''')
    assert len(lengths) == 13 and all(.5 < s < 6 and .1 < p <= .96 for s, p in lengths), lengths
    page.set_viewport_size({'width': 320, 'height': 700})
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    assert not errors, errors
    browser.close()
print('PASS the page about the three voices')
