"""Check the globe and family tree: one choice shown in both, the address, the keyboard, and the link to the model."""
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

root = Path(__file__).resolve().parents[1]
url = (root/'languages/index.html').as_uri()
with sync_playwright() as pw:
    browser = pw.chromium.launch()
    page = browser.new_page(viewport={'width': 1200, 'height': 900}, reduced_motion='reduce')
    page.set_default_timeout(5000)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(url)
    tongues, pressed = page.locator('#tree .tongue'), page.locator('#tree [aria-pressed=true]')
    count = page.evaluate('LanguageMap.languages.length')
    expect(tongues).to_have_count(count)
    expect(page.locator('#many')).to_have_text(str(count))
    expect(pressed).to_have_count(0)
    # Choosing in the tree turns the globe to the language, so the middle of the globe is its dot.
    page.click('#tree [data-id=haw]')
    expect(pressed).to_have_text(['Hawaiian'])
    expect(page.locator('#tree .kin')).to_have_text(['Māori', 'Tagalog', 'Indonesian'])
    expect(page.locator('#card h2')).to_have_text('Hawaiian')
    assert page.url.endswith('#haw')
    page.wait_for_timeout(100)
    globe = page.locator('#globe')
    globe.click()
    expect(pressed).to_have_count(0)
    globe.click()
    expect(pressed).to_have_text(['Hawaiian'])
    # A drag turns it and chooses nothing. The keyboard turns and zooms too.
    box = globe.bounding_box()
    x, y = box['x']+box['width']/2, box['y']+box['height']/2
    before = globe.evaluate('c=>c.toDataURL()')
    page.mouse.move(x, y)
    page.mouse.down()
    page.mouse.move(x+120, y+20, steps=4)
    page.mouse.up()
    page.wait_for_timeout(100)
    after = globe.evaluate('c=>c.toDataURL()')
    assert after != before
    expect(pressed).to_have_text(['Hawaiian'])
    globe.focus()
    for key in ['ArrowLeft', '+']:
        page.keyboard.press(key)
        page.wait_for_timeout(100)
        now = globe.evaluate('c=>c.toDataURL()')
        assert now != after, key
        after = now
    expect(page.locator('#further')).to_be_enabled()
    # A family can be chosen, and an address can name either.
    page.click('#tree [data-family=Uralic]')
    expect(page.locator('#tree .kin')).to_have_text(['Estonian', 'Finnish'])
    page.goto(url+'#xh')
    page.reload()
    expect(pressed).to_have_text(['Xhosa'])
    # On a phone, a choice in the tree brings the globe and the card into view.
    page.set_viewport_size({'width': 390, 'height': 844})
    page.click('#tree [data-id=tr]')
    expect(page.locator('#card h2')).to_be_in_viewport()
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
    # The link opens the model with its demo word, and the model links back.
    page.click('#card .open')
    expect(page.locator('#language')).to_have_value('tr')
    expect(page.locator('#spelling')).to_have_value('kırmızı')
    expect(page.locator('#onGlobe')).to_have_attribute('href', '../languages/index.html#tr')
    expect(page.locator('#onChart')).to_have_attribute('href', '../charts/index.html#tr')
    assert not errors, errors
    browser.close()
print('PASS globe, family tree and links')
