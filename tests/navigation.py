"""Check the navigation bar on every page, in every theme, from phone to desktop, by pointer, touch and keyboard."""
import re
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
TOOLS = ['Vocal Tract', 'IPA Chart', 'Prosody Studio']
PLAYERS = ['gl02', 'gl03', 'gl04', 'gl05', 'gl06', 'gl08', 'gl09', 'gl10', 'charts', 'feedback']
EXPERIMENTS = ['gl02', 'gl03', 'gl05', 'gl06', 'gl07', 'gl11', 'gl12', 'gl13']
CURRENT = {'gl04': 'Vocal Tract', 'gl08': 'IPA Chart', 'gl09': 'IPA Chart', 'charts': 'IPA Chart', 'gl10': 'Prosody Studio',
           'languages': 'Vocal Tract', 'voices': 'Vocal Tract',
           'experiments': 'Experiments', **{e: 'Experiments' for e in EXPERIMENTS}}
PAGES = ['', *CURRENT, 'scope', 'feedback']
THEMES = ['default', 'aqua', 'warm', 'sage', 'earth', 'dark', 'contrast', 'contrast-dark']
url = lambda p: (ROOT / p / 'index.html').as_uri()
BAR = '''() => {
  const box = s => document.querySelector(s).getBoundingClientRect(), r = v => Math.round(v);
  const bar = box('.lab-bar'), home = box('.lab-home');
  return [r(bar.x), r(bar.y), r(bar.width), r(bar.height), r(home.x)];
}'''

with sync_playwright() as pw:
    browser = pw.chromium.launch()
    page = browser.new_page()
    page.set_default_timeout(5000)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    links = page.locator('.lab-links a')
    for name in PAGES:
        page.set_viewport_size({'width': 1280, 'height': 800})
        page.goto(url(name))
        assert [a.inner_text() for a in links.all() if a.is_visible()] == TOOLS + (['Experiments'] if name else ['About', 'Sources', 'GitHub ↗']), name
        marked = [a.inner_text() for a in page.locator('.lab-links a[aria-current]').all() if a.is_visible()]
        assert marked == ([CURRENT[name]] if name in CURRENT else []), (name, marked)
        expect(page.locator('footer #labTheme select')).to_have_count(1)
        # A small button to feedback in the bottom corner, except where feedback already is.
        corner = page.locator('.lab-feedback')
        expect(corner).to_have_count(0 if name in ('', 'feedback') else 1)
        if corner.count():
            at = corner.bounding_box()
            assert at['x']+at['width'] == 1268 and abs(at['y']+at['height']-788) < 1, (name, at)
        # Small pictures everywhere but home, which has them large. The closing one is centered under everything else.
        expect(page.locator('.lab-bar .signature')).to_have_count(1 if name else 0)
        expect(page.locator('.settling')).to_have_count(1 if name else 0)
        if name:
            end, foot = page.locator('.settling').bounding_box(), page.locator('.site-foot').bounding_box()
            assert end['width'] == 60 and abs(end['x']+30-640) < 1 and end['y'] >= foot['y']+foot['height'], (name, end, foot)
        # Same bar on every page. The links fit on one line down to the width where the menu takes over.
        for width in [1440, 1024, 940]:
            page.set_viewport_size({'width': width, 'height': 800})
            assert page.evaluate(BAR) == [0, 0, width, 47, 20], (name, width, page.evaluate(BAR))
            assert len({round(a.bounding_box()['y']) for a in links.all() if a.is_visible()}) == 1, (name, width)
            assert links.last.bounding_box()['x']+links.last.bounding_box()['width'] < width-80, (name, width)
            expect(page.locator('.lab-menu')).to_be_hidden()
            if name:
                sign = page.locator('.signature').bounding_box()
                assert (round(sign['x']+sign['width']), sign['height']) == (width-20, 34), (name, width, sign)
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'), (name, width)
        for width in [320, 390, 900]:
            page.set_viewport_size({'width': width, 'height': 800})
            assert not corner.count() or corner.evaluate('e=>getComputedStyle(e).position') == 'static', (name, width)
            assert page.evaluate(BAR)[:4] == [0, 0, width, 47], (name, width)
            # Only DANCE shows, which is the menu button, and the voice on a page with a player.
            assert page.locator('.lab-bar').inner_text().split('\n') == ['DANCE'], (name, width)
            # Pages with a player have the voice button there, and no other choice of voice.
            assert page.get_by_role('button', name='Voice: Pink Trombone').count() == (name in PLAYERS), (name, width)
            assert page.locator('.voices [value=vtl]').count() == (name in PLAYERS), (name, width)
            expect(page.locator('.lab-home')).to_be_hidden()
            assert not page.locator('.signature').count() or page.locator('.signature').is_hidden(), (name, width)
            expect(links.first).to_be_hidden()
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'), (name, width)
        # The menu: open, move with the keyboard, close with Escape, close on leaving.
        page.set_viewport_size({'width': 390, 'height': 700})
        menu = page.get_by_role('button', name='DANCE menu', exact=True)
        menu.press('Enter')
        expect(menu).to_have_attribute('aria-expanded', 'true')
        page.keyboard.press('Tab')
        expect(links.first).to_be_focused()
        assert links.first.inner_text() == 'Home' and links.first.get_attribute('href').endswith('/index.html')
        assert (links.first.get_attribute('aria-current') == 'page') == (name == ''), name
        for a in links.all():
            box = a.bounding_box()
            assert box['height'] >= 44 and box['x'] >= 0 and box['x']+box['width'] <= 390 and box['y']+box['height'] <= 700, name
        page.keyboard.press('Escape')
        expect(menu).to_be_focused()
        expect(links.first).to_be_hidden()
        menu.click()
        expect(links.first).to_be_visible()
        menu.click()
        expect(links.first).to_be_hidden()
        menu.click()
        page.mouse.click(200, 690)
        expect(links.first).to_be_hidden()
        menu.click()
        links.last.focus()
        page.keyboard.press('Tab')
        expect(links.first).to_be_hidden()
        # Every theme gives the bar the same size and type.
        page.set_viewport_size({'width': 1280, 'height': 800})
        for theme in THEMES:
            page.locator('#labTheme select').select_option(theme)
            page.evaluate('scrollTo(0,0)')
            assert page.evaluate(BAR) == [0, 0, 1280, 47, 20], (name, theme)
            assert links.nth(1).evaluate('e => getComputedStyle(e).fontSize') == '14px', (name, theme)
        assert not errors, (name, errors)

    # A wide font still leaves the links on one line, inside the bar.
    page.goto(url(''))
    page.set_viewport_size({'width': 940, 'height': 800})
    page.add_style_tag(content='.lab-bar *{font-family:"DejaVu Sans",Verdana,sans-serif!important}')
    assert links.last.bounding_box()['x']+links.last.bounding_box()['width'] < 920
    page.set_viewport_size({'width': 1280, 'height': 800})

    # Each area has its own symbol: the same drawing beside its entry on the home page and in the bar on its pages.
    drawn = lambda s: page.locator(s).evaluate('e => [...e.querySelectorAll("path,circle")].map(p => p.getAttribute("d") || p.getAttribute("cx")).join()')
    page.goto(url(''))
    area = {k: drawn(f'#{k} h2 .symbol') for k in ['ipa', 'prosody', 'voices', 'languages', 'ema', 'experiments']}
    # Only the vocal tract and the closing picture are large on the home page. The symbols are one size and line up.
    assert page.locator('.art svg').count() == 2 and page.locator('.intro .art svg').bounding_box()['width'] > 300
    boxes = [s.bounding_box() for s in page.locator('.symbol').all()]
    assert len({(b['x'], b['width'], b['height']) for b in boxes}) == 1 and boxes[0]['width'] == 104, boxes
    assert page.locator('animate').count() == page.locator('.intro .art animate').count() == 1
    # No symbol covers the text or the button of its entry.
    for width in [320, 599, 600, 820, 1280]:
        page.set_viewport_size({'width': width, 'height': 800})
        assert page.evaluate('''() => [...document.querySelectorAll('.symbol')].every(s => {
          const a = s.getBoundingClientRect(), n = s.closest('section');
          return [n.querySelector('p'), n.querySelector('a')].map(e => e.getBoundingClientRect())
            .every(b => b.right <= a.left || b.bottom <= a.top || b.top >= a.bottom);
        })'''), width
    page.goto(url('gl04'))
    area['tract'] = drawn('.signature')
    page.goto(url('gl08'))
    assert drawn('.signature') == area['ipa']
    assert len(set(area.values())) == 7
    for name, key in {'gl08': 'ipa', 'gl09': 'ipa', 'charts': 'ipa', 'gl10': 'prosody', 'languages': 'languages', 'voices': 'voices', 'scope': 'ema', 'experiments': 'experiments', **{e: 'experiments' for e in EXPERIMENTS}}.items():
        page.goto(url(name))
        assert drawn('.signature') == area[key], (name, key)

    # The catalog lists each experiment once, and nothing else. Every link in it and on the home page opens a page.
    page.goto(url('experiments'))
    cards = [a.get_attribute('href') for a in page.locator('.cards a').all()]
    assert sorted(cards) == [f'../{e}/index.html' for e in EXPERIMENTS], cards
    assert page.locator('.cards p').count() == page.locator('.cards small').count() == len(cards)
    page.goto(url(''))
    for a in page.locator('.start a').all():
        assert (ROOT / re.sub(r'\?.*', '', a.get_attribute('href'))).is_file()
    # Old addresses on the home page still lead somewhere.
    for part in ['about', 'sources', 'experiments', 'ipa', 'coordination']:
        page.goto('about:blank')
        page.goto(url('')+'#'+part)
        expect(page.locator('#'+part)).to_be_in_viewport()

    # The tongue moves once, then rests as drawn. With reduced motion it never moves. The small copy never does.
    shape = '() => {const p = document.querySelector(".intro .art animate").parentNode; return getComputedStyle(p).d}'
    page.goto(url(''))
    rest = page.evaluate(shape)
    page.wait_for_function(f'rest => ({shape})() !== rest', arg=rest)
    page.wait_for_timeout(4600)
    assert page.evaluate(shape) == rest
    page.locator('.intro .art svg').hover()
    page.wait_for_function(f'rest => ({shape})() !== rest', arg=rest)
    page.goto(url('gl03'))
    expect(page.locator('.signature animate')).to_have_count(0)
    calm = browser.new_context(reduced_motion='reduce').new_page()
    calm.goto(url(''))
    for _ in range(12):
        calm.wait_for_timeout(100)
        assert calm.evaluate(shape) == rest
    calm.locator('.intro .art svg').hover()
    calm.wait_for_timeout(300)
    assert calm.evaluate(shape) == rest

    # Falling into step waits at its start, draws itself once when seen, and ends as drawn. With reduced motion it is always complete.
    still = (ROOT / 'brand/settling.svg').read_text()
    whole = [*re.findall(r'<path d="([^"]+)"', still), re.search(r'<circle cx="([^"]+)"', still)[1]]
    orbit = '''() => [...document.querySelectorAll('#coordination .art :is(path,circle)')]
      .filter(e => getComputedStyle(e).visibility !== 'hidden').map(e => e.getAttribute('d') || e.getAttribute('cx'))'''
    assert calm.evaluate(orbit) == whole
    page.goto(url(''))
    page.wait_for_timeout(600)
    assert len(page.evaluate(orbit)) == 2
    picture = page.locator('#coordination .art svg')
    picture.scroll_into_view_if_needed()
    page.wait_for_function(f'() => {{const n = ({orbit})().length; return n > 6 && n < 20}}')
    page.wait_for_function(f'whole => JSON.stringify(({orbit})()) === JSON.stringify(whole)', arg=whole, timeout=8000)
    page.mouse.move(0, 0)
    picture.hover()
    page.wait_for_function(f'() => ({orbit})().length < 20')
    page.emulate_media(reduced_motion='reduce')
    page.wait_for_function(f'whole => JSON.stringify(({orbit})()) === JSON.stringify(whole)', arg=whole, timeout=1000)
    page.emulate_media(reduced_motion='no-preference')

    # On a phone the picture starts below the fold, so it waits to be seen.
    low = browser.new_page(viewport={'width': 390, 'height': 500})
    low.goto(url(''))
    low.wait_for_timeout(900)
    assert low.evaluate(shape) == rest
    low.locator('.intro .art svg').scroll_into_view_if_needed()
    low.wait_for_function(f'rest => ({shape})() !== rest', arg=rest)
    # Touch: open the menu, go to the catalog, then to an experiment.
    phone = browser.new_context(viewport={'width': 390, 'height': 664}, has_touch=True, is_mobile=True).new_page()
    phone.goto(url('gl04'))
    phone.locator('.lab-menu').tap()
    phone.locator('.lab-links a', has_text='Experiments').tap()
    expect(phone.locator('h1')).to_have_text('Experiments')
    phone.locator('.cards a').first.tap()
    expect(phone.locator('h1')).to_have_text('Gestural coordination')
    assert not errors, errors
    browser.close()
print(f'PASS navigation: {len(PAGES)} pages, {len(THEMES)} themes, menu, catalog, old addresses and reduced motion')
