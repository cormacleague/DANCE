"""Check speaker feedback: words stay hidden until the answer, the report holds what was heard, and its links bring it back."""
import json
import re
from pathlib import Path
from urllib.parse import urlsplit, parse_qs
from playwright.sync_api import sync_playwright, expect

root = Path(__file__).resolve().parents[1]
base = root.as_uri()+'/'


def report(link):
    url = urlsplit(link.get_attribute('href'))
    assert url.netloc == 'github.com' and url.path == '/cormacleague/DANCE/issues/new', url
    query = parse_qs(url.query)
    assert query['template'] == ['speaker-feedback.yml'], query
    return json.loads(query['report'][0])


with sync_playwright() as pw:
    browser = pw.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    page = browser.new_page(viewport={'width': 1100, 'height': 900})
    page.set_default_timeout(20000)
    errors, asked = [], []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('request', lambda r: asked.append(r.url))
    page.goto(base+'feedback/index.html')
    assert page.locator('#log tbody tr').count() == page.evaluate('FeedbackLog.reduce((n,r)=>n+r.items.length,0)')
    page.select_option('#language', 'de')
    words = page.evaluate('FeedbackWords.de.words.map(w=>w[0])')
    expect(page.locator('#place')).to_have_text(f'Word 1 of {len(words)}')
    # An answer needs a sound first, and the word is nowhere on the page before it.
    page.fill('#heard', 'etwas')
    page.press('#heard', 'Enter')
    expect(page.locator('#soundStatus')).to_have_text('Play the word first.')
    seen = page.locator('main').inner_text()
    assert not [w for w in words if re.search(rf'\b{w}\b', seen)]
    page.click('#hear')
    expect(page.locator('#hear')).to_have_text('▶ Play the word')
    expect(page.locator('#soundStatus')).to_have_text('')
    page.press('#heard', 'Enter')
    expect(page.locator('#answer')).to_contain_text('The word is')
    expect(page.locator('#answer')).to_contain_text('You heard “etwas”.')
    first = page.locator('#answer b').inner_text()
    assert first in words
    page.click('#next')
    expect(page.locator('#wrong')).to_have_text('Choose how natural it sounds.')
    page.get_by_label('Mostly').check()
    page.get_by_label('A vowel').check()
    page.click('#next')
    # The second word, without an answer, and then the end.
    expect(page.locator('#place')).to_have_text(f'Word 2 of {len(words)}')
    page.click('#hear')
    expect(page.locator('#hear')).to_have_text('■ Stop')
    page.click('#nothing')
    page.get_by_label('Not at all').check()
    page.click('#finish')
    page.click('#done .primary')
    expect(page.locator('#whoWrong')).to_have_text('Say how you know German.')
    page.get_by_label('I grew up with it').check()
    page.get_by_label('Your name').fill('A. Muster')
    page.click('#done .primary')
    expect(page.locator('#report')).to_contain_text('Not sent yet.')
    r = report(page.locator('#report .go'))
    assert (r['language'], r['speaker'], r['credit'], r['page'], r['site']) == ('de', 'native', 'A. Muster', 'feedback', 'unpublished copy'), r
    a, b = r['items']
    assert (a['word'], a['heard'], a['natural'], a['off'], a['blind']) == (first, 'etwas', 4, ['vowel'], True), a
    assert 'heard' not in b and b['natural'] == 1, b
    for width in [390, 320]:
        page.set_viewport_size({'width': width, 'height': 800})
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'), width
    page.set_viewport_size({'width': 1100, 'height': 900})
    # The link in the report opens the word on the vocal tract page, with its button.
    page.goto(base+a['replay'])
    expect(page.locator('#wordTitle')).to_have_text(first)
    expect(page.locator('#ipa')).to_have_value(a['ipa'])
    page.click('.feedback-open')
    box = page.locator('dialog.feedback')
    expect(box).to_contain_text('How does this sound in German?')
    page.keyboard.press('Escape')
    expect(box).to_be_hidden()
    page.click('.feedback-open')
    box.get_by_label('Very').check()
    box.get_by_label('I study or teach it').check()
    box.get_by_label('Your name').fill('A. Muster')
    box.get_by_label('Keep my report off the DANCE website').check()
    expect(box.get_by_label('Your name')).to_be_hidden()
    box.locator('.primary').click()
    r = report(box.locator('.go'))
    assert r['unlisted'] is True and 'credit' not in r, r
    assert r['page'] == 'gl04' and r['items'] == [{'word': first, 'ipa': a['ipa'], 'blind': False, 'replay': a['replay'], 'natural': 5, 'off': []}], r
    # A pronunciation that the spelling does not give comes back too.
    page.goto(base+'gl04/index.html?lang=de&say=Haus&ipa=%CB%88ha%CA%8As.%C9%99')
    expect(page.locator('#ipa')).to_have_value('ˈhaʊs.ə')
    # Prosody Studio: a typed sentence with focus and a boundary comes back as it was.
    ready = lambda: page.wait_for_function("!document.querySelector('#status').textContent && document.querySelector('#table tbody tr')")
    page.goto(base+'gl10/index.html')
    ready()
    page.select_option('#language', 'de')
    ready()
    page.select_option('#prosody', 'en')
    ready()
    page.click('.feedback-open')
    expect(page.locator('.feedback-row [role=status]')).to_contain_text('Choose German prosody')
    page.select_option('#prosody', 'de')
    ready()
    page.fill('#sentence', 'Der Lehrer wohnt in Berlin?')
    page.click('#typed button')
    expect(page.locator('#words .word')).to_have_count(5)
    ready()
    page.locator('#words .mark').nth(1).click()
    ready()
    page.locator('#words .word').nth(4).click()
    ready()
    shown = page.locator('#table tbody').inner_text()
    page.click('.feedback-open')
    box.get_by_label('Somewhat').check()
    box.get_by_label('I learned it later').check()
    box.locator('.primary').click()
    item = report(box.locator('.go'))['items'][0]
    assert item['word'] == 'Der Lehrer wohnt in *Berlin*?', item
    page.goto(base+item['replay'])
    expect(page.locator('#words .word')).to_have_count(5)
    ready()
    assert page.locator('#table tbody').inner_text() == shown
    for bad in ['%7B', '%7B%22lang%22%3A%22constructor%22%7D']:
        page.goto(base+'gl10/index.html?say='+bad)
        expect(page.locator('#status')).to_contain_text('This link')
        expect(page.locator('#words .word').first).to_be_visible()
    # A log with a hostile report: everything in it is shown as text.
    page.add_init_script("window.x=0")
    page.route('**/feedback/log.js*', lambda route: route.fulfill(content_type='text/javascript', body='const FeedbackLog='+json.dumps([
        {'issue': 7, 'date': '2027-01-02', 'language': 'de', 'page': 'feedback', 'site': 'abcdef1', 'sound': {'engine': 'PT-oral/1', 'hz': 135}, 'speaker': 'native', 'credit': '<img src=x onerror=x=1>',
         'items': [{'word': 'Haus', 'blind': True, 'heard': '<b>aus</b>', 'natural': 2, 'off': ['length'], 'status': 'changed', 'reply': 'Shorter now.', 'link': 'https://github.com/cormacleague/DANCE/pull/1'}]}])))
    page.goto(base+'feedback/index.html?lang=fr')
    expect(page.locator('#language')).to_have_value('fr')
    expect(page.locator('#log')).to_contain_text('Heard “<b>aus</b>”.')
    expect(page.locator('#log')).to_contain_text('Changed. Shorter now.')
    expect(page.locator('#thanks li')).to_have_text('<img src=x onerror=x=1> for German')
    assert page.evaluate('x') == 0
    page.goto(base+'gl04/index.html?lang=de')
    expect(page.locator('#sources')).to_contain_text('One report from language users so far')
    assert not errors, errors
    assert not [u for u in asked if 'github.com' in u], 'Nothing is sent from the site'
    browser.close()
print('PASS speaker feedback: hidden words, reports, links back, the log and the thanks')
