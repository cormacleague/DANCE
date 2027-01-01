from pathlib import Path
import csv
from playwright.sync_api import sync_playwright, expect

root = Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser = pw.chromium.launch()
    page = browser.new_page(viewport={'width': 1200, 'height': 900})
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    # The two charts link to each other.
    page.goto((root/'gl08/index.html').as_uri())
    page.locator('.kinds').get_by_role('link', name='Consonants').click()
    expect(page.locator('h1')).to_have_text('Consonant chart')
    expect(page.locator('.lab-links a[href="../gl08/index.html"]')).to_have_attribute('aria-current', 'page')
    buttons = page.locator('#table button, #other button')
    expect(buttons).to_have_count(131)
    expect(page.locator('#symbol')).to_have_text('aba')
    expect(page.locator('#fit')).to_contain_text('closed for 61 ms')
    expect(page.locator('.voiced')).to_have_count(1)
    expect(page.locator('#refHead')).to_be_hidden()
    # Choosing a consonant plays it, and the picture follows.
    page.get_by_role('button', name='p, voiceless bilabial plosive').click()
    expect(page.locator('#symbol')).to_have_text('apa')
    expect(page.locator('#hear')).to_have_text('■ Stop')
    expect(page.locator('#hear')).to_have_text('▶ Play trial', timeout=5000)
    expect(page.locator('#fit')).to_contain_text('4 ms after it opens')
    before = page.locator('#tract').inner_html()
    page.locator('#time').fill('300')
    expect(page.locator('#shape')).to_contain_text('lips are closed')
    expect(page.locator('#facts')).to_contain_text('8.0 cm')
    assert page.locator('#tract').inner_html() != before
    page.get_by_role('button', name='ɹ, voiced alveolar approximant').click()
    expect(page.locator('#facts')).to_contain_text('1380 Hz')
    expect(page.locator('#fit')).to_contain_text('Klatt')
    # The larynx series.
    page.get_by_role('button', name='pʰ, voiceless aspirated bilabial plosive').click()
    expect(page.locator('#fit')).to_contain_text('89 ms after it opens')
    page.get_by_role('button', name='kʼ, velar ejective stop').click()
    expect(page.locator('#fit')).to_contain_text('vocal folds shut')
    page.get_by_role('button', name='ɓ, voiced bilabial implosive').click()
    expect(page.locator('#symbol')).to_have_text('aɓa')
    expect(page.locator('#fit')).to_contain_text('voicing continues')
    # Clicks close twice and pop when the front opens. Prenasalized stops begin with the nose open.
    page.get_by_role('button', name='ǃ, voiceless alveolar click').click()
    expect(page.locator('#symbol')).to_have_text('aǃa')
    expect(page.locator('#fit')).to_contain_text('−120 cm')
    page.get_by_role('button', name='ᵐb, prenasalized voiced bilabial plosive').click()
    expect(page.locator('#fit')).to_contain_text('Then the nose shuts')
    # Nasals, trills, and affricates describe how they close.
    page.get_by_role('button', name='n, voiced alveolar nasal').click()
    expect(page.locator('#fit')).to_contain_text('through the nose')
    expect(page.locator('#tract')).to_contain_text('Nose')
    page.get_by_role('button', name='r, voiced alveolar trill').click()
    expect(page.locator('#fit')).to_contain_text('closes 3 times')
    expect(page.locator('.closed')).to_have_count(3)
    page.get_by_role('button', name='voiceless alveolar lateral affricate').click()
    expect(page.locator('#symbol')).to_have_text('at͡ɬa')
    expect(page.locator('#fit')).to_contain_text('sides of the tongue')
    page.get_by_role('button', name='ɹ, voiced alveolar approximant').click()
    page.select_option('#vowel', 'i')
    expect(page.locator('#symbol')).to_have_text('iɹi')
    page.get_by_role('button', name='s, voiceless alveolar fricative').click()
    expect(page.locator('#fit')).to_contain_text('Voicing stops')
    with page.expect_download() as dl:
        page.click('#wav')
    noisy = dl.value.path().read_bytes()
    assert noisy[:4] == b'RIFF'
    with page.expect_download() as dl:
        page.click('#wav')
    assert dl.value.path().read_bytes() == noisy
    with page.expect_download() as dl:
        page.click('#csv')
    rows = list(csv.DictReader(dl.value.path().read_text(encoding='utf-8-sig').splitlines()))
    assert rows[0]['consonant'] == 's' and rows[0]['vowel'] == 'i' and len(rows) == 731, len(rows)
    assert max(float(r['hiss']) for r in rows) > 0 and {r['voicing_possible'] for r in rows} == {'0', '1'}
    # Only the table scrolls sideways on a small screen.
    for width in [320, 390, 765, 800, 1200]:
        page.set_viewport_size({'width': width, 'height': 850})
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'), width
    # The shared About section names its sources and says that no language user or expert has tested the sounds.
    about = page.locator('#aboutChart')
    expect(about.locator('ul')).to_be_hidden()
    about.locator('summary').click()
    expect(about).to_contain_text('No language user or expert has tested')
    expect(about.locator('a[href*="10.21437/Eurospeech.2001-254"]')).to_be_visible()
    assert not errors, errors
    print('PASS consonant chart in Chromium')
    browser.close()
