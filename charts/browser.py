"""Check the chart by language: the choice and its address, sounds and lengths, playing, links, and fit on a phone."""
from pathlib import Path
from unicodedata import normalize
from playwright.sync_api import sync_playwright, expect

root = Path(__file__).resolve().parents[1]
url = (root/'charts/index.html').as_uri()
with sync_playwright() as pw:
    browser = pw.chromium.launch()
    page = browser.new_page(viewport={'width': 1200, 'height': 900})
    page.set_default_timeout(10000)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(url)
    language, name, pressed = page.locator('#language'), page.locator('#name'), page.locator('[data-sound][aria-pressed=true]')
    expect(language).to_have_value('en')
    names = page.locator('#language option').all_inner_texts()
    assert names == sorted(names, key=lambda n: normalize('NFD', n).replace('\u0304', '').replace('’', '')) and len(names) == page.evaluate('Object.keys(LanguageSounds).length'), names
    # Every sound of every language has exactly one button, counting the lengths of a vowel as one, and nothing runs off a phone.
    for lang in page.evaluate('Object.keys(LanguageSounds)'):
        page.set_viewport_size({'width': 1200, 'height': 900})
        language.select_option(lang)
        assert page.url.endswith('#'+lang)
        want = page.evaluate('''l=>{const s=LanguageSounds[l];return new Set([...s.v.map(x=>'v'+x[0].replace(/ː+$/,'')),...s.g.map(x=>'g'+x[0]),...s.c.map(x=>'c'+x[0]),...s.t.map(x=>'t'+x[0])]).size}''', lang)
        expect(page.locator('[data-sound]')).to_have_count(want)
        expect(pressed).to_have_count(1)
        assert page.evaluate('''()=>{const r=[...document.querySelectorAll('#chart button')].map(b=>b.getBoundingClientRect());
          return r.every((a,i)=>r.every((b,j)=>i>=j||Math.min(a.right,b.right)-Math.max(a.left,b.left)<8||Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)<8))}'''), lang+': vowels overlap'
        for width in [390, 320]:
            page.set_viewport_size({'width': width, 'height': 800})
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'), (lang, width)
    page.set_viewport_size({'width': 1200, 'height': 900})
    # A length, and a sound that plays by itself when chosen.
    page.goto(url+'#et')
    page.reload()
    page.click('[data-sound="ve"]')
    expect(page.locator('#hear')).to_contain_text('Stop')
    page.click('#lengths button:has-text("Overlong")')
    expect(page.locator('#symbol')).to_have_text('eːː')
    expect(page.locator('#origin')).to_contain_text('Fitted to speakers')
    language.select_option('xh')
    page.click('[data-sound="ck͡ǃ"]')
    expect(name).to_have_text('Plain click behind the teeth ridge')
    language.select_option('es')
    expect(page.locator('#origin')).to_contain_text('Not fitted to this language')
    # The word opens on the vocal tract page.
    language.select_option('fi')
    page.click('[data-sound="cs"]')
    word = page.locator('#word b').inner_text()
    page.click('#word a')
    expect(page.locator('#language')).to_have_value('fi')
    expect(page.locator('#spelling')).to_have_value(word)
    expect(page.locator('#onChart')).to_have_attribute('href', '../charts/index.html#fi')
    assert not errors, errors
    browser.close()
print('PASS charts by language')
