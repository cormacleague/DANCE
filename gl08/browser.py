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
    expect(page.locator('.lab-ipa')).to_have_attribute('aria-current', 'page')
    vowels = page.locator('#chart button')
    expect(vowels).to_have_count(16)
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
    assert len(rows) == 16 and rows[0]['vowel'] == 'i' and rows[0]['place'] == '118'
    with page.expect_download() as dl:
        page.click('#wav')
    assert dl.value.path().read_bytes()[:4] == b'RIFF'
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
    for width in [320, 390, 1200]:
        page.set_viewport_size({'width': width, 'height': 850})
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'), width
        box = page.locator('#chart').bounding_box()
        for b in vowels.all():
            q = b.bounding_box()
            assert q['x'] >= box['x'] and q['x']+q['width'] <= box['x']+box['width']+8, width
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
