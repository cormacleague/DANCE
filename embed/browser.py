"""The page for blogs, in a frame on a page from another address: playing, the tour, links, and fit from wide to narrow."""
import functools
import http.server
import threading
from pathlib import Path

from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]


class Quiet(http.server.SimpleHTTPRequestHandler):
    def do_GET(self):
        if self.path != '/post':
            return super().do_GET()
        self.send_response(200)
        self.send_header('Content-Type', 'text/html; charset=utf-8')
        self.end_headers()
        self.wfile.write(POST.encode())

    def log_message(self, *args):
        pass


def serve():
    server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=ROOT))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return server.server_port


dance, blog = serve(), serve()  # Two ports are two origins.
# The code that docs/embedding.md gives, with the address changed.
SNIPPET = (ROOT / 'docs/embedding.md').read_text(encoding='utf-8').split('```html\n')[1].split('```')[0]
assert 'https://dance.cormacleague.com/' in SNIPPET
POST = '<!doctype html><meta name="viewport" content="width=device-width"><body style="margin:16px auto;max-width:720px;padding:0 12px"><p style="height:300px">Before</p>' + SNIPPET.replace('https://dance.cormacleague.com/', f'http://127.0.0.1:{dance}/') + '<p style="height:1500px">After</p>'

with sync_playwright() as pw:
    browser = pw.chromium.launch()  # Sound needs a tap here, as it does for readers.
    page = browser.new_page(viewport={'width': 1000, 'height': 900})
    page.set_default_timeout(20000)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('response', lambda r: errors.append(r.url) if r.status >= 400 and 'favicon' not in r.url else None)
    page.goto(f'http://127.0.0.1:{blog}/post')
    frame = page.frame_locator('iframe')
    inside = page.frames[1]
    expect(frame.locator('#tract path').first).to_be_attached()
    inside.evaluate('''()=>{window.started=[];const s=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...a){started.push([word.textContent,this.buffer.getChannelData(0).some(x=>Math.abs(x)>.01)]);return s.apply(this,a)}}''')
    assert inside.evaluate('TractJobs.working()'), 'the worker did not start'
    expect(frame.locator('#word')).to_have_text('we')
    buttons = frame.locator('#list button')
    expect(buttons).to_have_count(inside.evaluate('Object.keys(WeWords).length'))
    # A language plays at once, moves the picture, and ends by itself.
    frame.locator('[data-lang=mi]').click()
    expect(frame.locator('#hear')).to_contain_text('Stop')
    expect(frame.locator('#forms button')).to_have_count(4)
    first = frame.locator('#tract').inner_html()
    page.wait_for_timeout(200)
    assert frame.locator('#tract').inner_html() != first
    expect(frame.locator('#hear')).to_contain_text('Play')
    frame.locator('#forms button', has_text='mātou').click()
    expect(frame.locator('#ipa')).to_have_text('[ˈmaː.tou̯]')
    expect(frame.locator('#more')).to_have_attribute('href', '../gl04/index.html?lang=mi&say=m%C4%81tou')
    # Only the last of several quick choices is heard.
    expect(frame.locator('#hear')).to_contain_text('Play')
    inside.evaluate("()=>{started.length=0;for(const l of ['yo','sw','tr'])document.querySelector('[data-lang='+l+']').click()}")
    expect(frame.locator('#hear')).to_contain_text('Stop')
    expect(frame.locator('#hear')).to_contain_text('Play')
    assert inside.evaluate('started') == [['biz', True]], inside.evaluate('started')
    # The slider shows a moment without sound.
    frame.locator('#time').fill('0')
    rest = frame.locator('#tract').inner_html()
    frame.locator('#time').fill('300')
    assert frame.locator('#tract').inner_html() != rest
    # The tour goes in order, and leaves the blog post where it is.
    inside.evaluate('started.length=0')
    at = page.evaluate('scrollY')
    frame.locator('#all').click()
    inside.wait_for_function('started.length>=4')
    frame.locator('#all').click()
    expect(frame.locator('#all')).to_contain_text('Hear them all')
    assert [w for w, loud in inside.evaluate('started') if loud] == inside.evaluate('Object.values(WeWords).slice(0,4).map(x=>x.words[0][0])')
    page.wait_for_timeout(600)
    assert inside.evaluate('started.length') == 4 and page.evaluate('scrollY') == at
    # Every language fits at every width: nothing runs off sideways, and the list keeps room for at least two rows.
    heights = {inside.evaluate('l=>{document.querySelector(`[data-lang=${l}]`).click();return tract.clientHeight}', lang) for lang in ['en', 'haw', 'zh']}
    assert len(heights) == 1, heights  # The picture does not jump between languages.
    for width in [1000, 768, 600, 390, 320]:
        page.set_viewport_size({'width': width, 'height': 800})
        for lang in ['en', 'haw', 'zh', 'ja', 'shi', 'ar', 'qu']:
            inside.evaluate('l=>document.querySelector(`[data-lang=${l}]`).click()', lang)
            expect(frame.locator('#list [aria-pressed=true]')).to_have_attribute('data-lang', lang)
            fits = inside.evaluate('''()=>{const d=document.documentElement,m=document.querySelector('main');
              return [d.scrollWidth<=innerWidth,d.scrollHeight<=innerHeight,m.scrollHeight<=m.clientHeight+1,card.scrollWidth<=card.clientWidth,list.scrollWidth<=list.clientWidth,
                [...list.querySelectorAll('button')].every(b=>b.scrollWidth<=b.clientWidth+1),list.clientHeight>=95]}''')
            assert all(fits), (width, lang, fits)
    # The address chooses the language and the theme, and ignores nonsense.
    url = f'http://127.0.0.1:{dance}/embed/index.html'
    page.goto(url + '?lang=ko&theme=dark')
    expect(page.locator('#word')).to_have_text('우리')
    expect(page.locator('html')).to_have_attribute('data-theme', 'dark')
    page.goto(url + '?lang=toString&theme=x')
    expect(page.locator('#word')).to_have_text('we')
    expect(page.locator('html')).to_have_attribute('data-theme', 'default')
    # The themes are those of the site.
    site = browser.new_page()
    site.goto(f'http://127.0.0.1:{dance}/charts/index.html')
    for theme in site.locator('#labTheme option').evaluate_all('o=>o.map(x=>x.value)'):
        page.goto(url + '?theme=' + theme)
        expect(page.locator('html')).to_have_attribute('data-theme', theme)
    # From a folder there is no worker, and the page does the work itself.
    page.goto((ROOT / 'embed/index.html').as_uri() + '?lang=fr')
    page.click('#hear')
    expect(page.locator('#hear')).to_contain_text('Stop')
    expect(page.locator('#hear')).to_contain_text('Play')
    expect(page.locator('#status')).to_be_empty()
    assert not errors, errors
    browser.close()
print('PASS the page for blogs')
