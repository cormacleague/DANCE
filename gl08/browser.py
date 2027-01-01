from pathlib import Path
from urllib.parse import quote
import csv
from playwright.sync_api import sync_playwright, expect

root = Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser = pw.chromium.launch()
    page = browser.new_page(viewport={'width': 1200, 'height': 900})
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto((root/'gl08/index.html').as_uri())
    expect(page.locator('.lab-links a[href="../gl08/index.html"]')).to_have_attribute('aria-current', 'page')
    vowels = page.locator('#chart button')
    expect(vowels).to_have_count(28)
    expect(page.locator('#name')).to_have_text('Close front unrounded vowel')
    expect(page.locator('#fit')).to_be_hidden()
    page.get_by_role('button', name='ɒ, open back rounded vowel').click()
    expect(page.locator('#symbol')).to_have_text('ɒ')
    expect(page.locator('#hear')).to_have_text('■ Stop')
    expect(page.locator('#fit')).to_contain_text('one broad peak')
    expect(page.locator('#chart button[aria-pressed=true]')).to_have_count(1)
    expect(page.locator('#hear')).to_have_text('▶ Play trial', timeout=5000)
    with page.expect_download() as dl:
        page.click('#csv')
    rows = list(csv.DictReader(dl.value.path().read_text(encoding='utf-8-sig').splitlines()))
    assert len(rows) == 28 and rows[16]['reference_source'] == 'Peterson & Barney 1952' and rows[0]['vowel'] == 'i' and rows[0]['place'] == '118'
    with page.expect_download() as dl:
        page.click('#wav')
    assert dl.value.path().read_bytes()[:4] == b'RIFF'
    # A central vowel that misses its reference says so. Schwa has no rounding label.
    page.get_by_role('button', name='ɨ, close central unrounded vowel').click()
    expect(page.locator('#fit')).to_contain_text('does not reach')
    page.get_by_role('button', name='ə, mid central vowel').click()
    expect(page.locator('#fit')).to_be_hidden()
    # Length, tone, an open nose, and no voice are marked in the symbol. Nasal vowels have their own postures.
    page.get_by_role('button', name='a, open front unrounded vowel').click()
    page.select_option('#length', 'long')
    page.select_option('#tone', '51')
    expect(page.locator('#symbol')).to_have_text('aː˥˩')
    with page.expect_download() as dl:
        page.click('#wav')
    assert abs(len(dl.value.path().read_bytes())-44-2*round(.32*44100)) <= 2
    page.check('#voiceless')
    expect(page.locator('#symbol')).to_have_text('a\u0325ː˥˩')
    expect(page.locator('#soundNote')).to_contain_text('without voice')
    page.uncheck('#voiceless')
    page.select_option('#tone', '')
    page.select_option('#length', 'hold')
    page.locator('#nasals button').first.click()
    expect(page.locator('#symbol')).to_have_text('ɑ\u0303')
    expect(page.locator('#nose')).to_be_disabled()
    # Move from one vowel to another. The tract, table and formant path follow the sound.
    page.get_by_role('button', name='a, open front unrounded vowel').click()
    page.select_option('#to', 'i')
    expect(page.locator('#symbol')).to_have_text('a → i')
    expect(page.locator('#hear')).to_have_text('■ Stop')
    expect(page.locator('#path')).to_have_count(1)
    expect(page.locator('#hear')).to_have_text('▶ Play trial', timeout=5000)
    expect(page.locator('#now')).to_have_text('814 ms')
    before = page.locator('#tract').inner_html()
    page.locator('#time').fill('0')
    expect(page.locator('#facts')).to_contain_text('850 Hz')
    assert page.locator('#tract').inner_html() != before
    page.select_option('#reach', '100')
    expect(page.locator('#time')).to_have_attribute('max', '557')
    page.get_by_role('button', name='u, close back rounded vowel').click()
    expect(page.locator('#symbol')).to_have_text('u → i')
    with page.expect_download() as dl:
        page.click('#wav')
    assert abs(len(dl.value.path().read_bytes())-44-2*round(.557*44100)) <= 2
    for width in [320, 390]:
        page.set_viewport_size({'width': width, 'height': 850})
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'), width
    page.select_option('#to', '')
    expect(page.locator('#symbol')).to_have_text('u')
    expect(page.locator('#path')).to_have_count(0)
    expect(page.locator('#timer')).to_be_hidden()
    for width in [320, 390, 765, 800, 1200]:
        page.set_viewport_size({'width': width, 'height': 850})
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'), width
        box = page.locator('#chart').bounding_box()
        for b in vowels.all():
            q = b.bounding_box()
            assert q['x'] >= box['x'] and q['x']+q['width'] <= box['x']+box['width']+8, width
        # No button covers another.
        boxes = [b.bounding_box() for b in vowels.all()]
        for i, a in enumerate(boxes):
            for b in boxes[:i]:
                assert (a['x']+a['width'] <= b['x']+.5 or b['x']+b['width'] <= a['x']+.5 or
                        a['y']+a['height'] <= b['y']+.5 or b['y']+b['height'] <= a['y']+.5), (width, a, b)
    # The shared About section names its sources and says that no language user or expert has tested the sounds.
    about = page.locator('#aboutChart')
    expect(about.locator('ul')).to_be_hidden()
    about.locator('summary').click()
    expect(about).to_contain_text('No language user or expert has tested')
    expect(about.locator('a[href*="10.21437/Eurospeech.2001-254"]')).to_be_visible()
    # The posture opens in GL-04, including the tongue front.
    page.get_by_role('button', name='ɑ, open back unrounded vowel').click()
    expect(page.locator('#fit')).to_be_hidden()
    page.click('#open')
    expect(page.locator('h1')).to_have_text('Vocal tract shape')
    expect(page.locator('#status')).to_contain_text('/ɑ/')
    expect(page.locator('#place')).to_have_value('74')
    expect(page.locator('#front')).to_have_value('12')
    page.goto((root/'gl04/index.html').as_uri()+'?vowel='+quote('?'))
    expect(page.locator('#place')).to_have_value('116')
    assert not errors, errors
    print('PASS vowel chart in Chromium')
    browser.close()
