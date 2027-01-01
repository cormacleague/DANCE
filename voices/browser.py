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
    page.set_viewport_size({'width': 320, 'height': 700})
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    assert not errors, errors
    browser.close()
print('PASS the page about the three voices')
