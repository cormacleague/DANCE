"""Check the navigation bar on every page, in every theme, from phone to desktop, by pointer, touch and keyboard."""
import re
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
TOOLS = ['Vocal Tract', 'IPA Chart', 'Prosody Studio']
EXPERIMENTS = ['gl02', 'gl03', 'gl05', 'gl06', 'gl07']
CURRENT = {'gl04': 'Vocal Tract', 'gl08': 'IPA Chart', 'gl09': 'IPA Chart', 'gl10': 'Prosody Studio',
           'experiments': 'Experiments', **{e: 'Experiments' for e in EXPERIMENTS}}
PAGES = ['', *CURRENT, 'scope']
THEMES = ['default', 'aqua', 'warm', 'sage', 'earth', 'dark', 'contrast', 'contrast-dark']
url = lambda p: (ROOT / p / 'index.html').as_uri()
BAR = '''() => {
  const box = s => document.querySelector(s).getBoundingClientRect(), r = v => Math.round(v);
  const bar = box('.lab-bar'), home = box('.lab-home'), sign = box('.signature');
  return [r(bar.x), r(bar.y), r(bar.width), r(bar.height), r(home.x), r(sign.right), r(sign.height)];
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
        # Same bar on every page. The links fit on one line down to the width where the menu takes over.
        for width in [1440, 1024, 940]:
            page.set_viewport_size({'width': width, 'height': 800})
            assert page.evaluate(BAR) == [0, 0, width, 47, 20, width-20, 34], (name, width, page.evaluate(BAR))
            assert len({round(a.bounding_box()['y']) for a in links.all() if a.is_visible()}) == 1, (name, width)
            assert links.last.bounding_box()['x']+links.last.bounding_box()['width'] < width-80, (name, width)
            expect(page.locator('.lab-menu')).to_be_hidden()
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'), (name, width)
        for width in [320, 390, 900]:
            page.set_viewport_size({'width': width, 'height': 800})
            assert page.evaluate(BAR)[:4] == [0, 0, width, 47], (name, width)
            # Only DANCE shows, and it is the menu button.
            assert page.locator('.lab-bar').inner_text().strip() == 'DANCE', (name, width)
            expect(page.locator('.lab-home')).to_be_hidden()
            expect(page.locator('.signature')).to_be_hidden()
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
        # Every theme gives the bar readable colors, and the drawing stays drawn.
        page.set_viewport_size({'width': 1280, 'height': 800})
        for theme in THEMES:
            page.locator('#labTheme select').select_option(theme)
            page.evaluate('scrollTo(0,0)')
            assert page.locator('.signature path').last.evaluate('e => getComputedStyle(e).stroke').startswith(('rgb', 'color')), (name, theme)
            assert page.evaluate(BAR) == [0, 0, 1280, 47, 20, 1260, 34], (name, theme)
            assert links.nth(1).evaluate('e => getComputedStyle(e).fontSize') == '14px', (name, theme)
        assert not errors, (name, errors)

    # A wide font still leaves the links on one line, clear of the drawing.
    page.goto(url(''))
    page.set_viewport_size({'width': 940, 'height': 800})
    page.add_style_tag(content='.lab-bar *{font-family:"DejaVu Sans",Verdana,sans-serif!important}')
    assert links.last.bounding_box()['x']+links.last.bounding_box()['width'] < page.locator('.signature').bounding_box()['x']-10
    page.set_viewport_size({'width': 1280, 'height': 800})

    # The catalog lists each experiment once, and nothing else. Every link in it and on the home page opens a page.
    page.goto(url('experiments'))
    cards = [a.get_attribute('href') for a in page.locator('.cards a').all()]
    assert sorted(cards) == [f'../{e}/index.html' for e in EXPERIMENTS], cards
    assert page.locator('.cards p').count() == page.locator('.cards small').count() == len(cards)
    page.goto(url(''))
    for a in page.locator('.places a, .more a').all():
        assert (ROOT / re.sub(r'\?.*', '', a.get_attribute('href'))).is_file()
    # Old addresses on the home page still lead somewhere, and the sections open.
    for part in ['about', 'sources', 'experiments', 'ipa', 'coordination']:
        page.goto('about:blank')
        page.goto(url('')+'#'+part)
        expect(page.locator('#'+part)).to_be_in_viewport()
        if part in ['about', 'sources']:
            expect(page.locator('#'+part)).to_have_attribute('open', '')

    # The tongue moves once, then rests as drawn. With reduced motion it never moves.
    shape = '() => {const p = document.querySelector(".signature animate").parentNode; return getComputedStyle(p).d}'
    page.goto(url('gl03'))
    rest = page.evaluate(shape)
    page.wait_for_function(f'rest => ({shape})() !== rest', arg=rest)
    page.wait_for_timeout(4600)
    assert page.evaluate(shape) == rest
    page.locator('.signature').hover()
    page.wait_for_function(f'rest => ({shape})() !== rest', arg=rest)
    calm = browser.new_context(reduced_motion='reduce').new_page()
    calm.goto(url('gl03'))
    for _ in range(12):
        calm.wait_for_timeout(100)
        assert calm.evaluate(shape) == rest
    calm.locator('.signature').hover()
    calm.wait_for_timeout(300)
    assert calm.evaluate(shape) == rest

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
