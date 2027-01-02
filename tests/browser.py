"""Run the real browser controls, load saved runs and verify downloaded data."""
import csv
import json
import math
import subprocess
from pathlib import Path

from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]


def download(selector):
    with page.expect_download() as event:
        page.click(selector)
    return event.value.path()


def load_run(data):
    page.set_input_files('#file', {
        'name': 'trial.json', 'mimeType': 'application/json',
        'buffer': json.dumps(data).encode()
    })
    page.wait_for_function("document.querySelector('#file').files.length === 0")


def trace():
    with download('#csv').open() as stream:
        return list(csv.DictReader(stream))


def open_lab(name):
    page.goto((ROOT / name / 'index.html').as_uri())
    page.wait_for_selector('#inspect:not(:empty)' if name == 'gl04' else '#read:not(:empty)')
    expect(page.locator('.lab-home')).to_have_attribute('href','../index.html')
    expect(page.locator('.lab-links a').last).to_have_text('Experiments')
    # The logo is the same size on every page.
    logo = page.locator('header .logo:visible').bounding_box()
    assert 30 <= logo['height'] <= 32 and logo['width'] > 25, (name, logo)
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')


with sync_playwright() as pw:
    browser = pw.chromium.launch()
    page = browser.new_page(viewport={'width': 390, 'height': 844})
    page.set_default_timeout(5000)
    errors = []
    page.on('pageerror', lambda exc: errors.append(str(exc)))
    open_lab('gl02')
    for preset in range(5):  # Ramps must work with slowing, not only without it.
        page.select_option('#preset', index=preset)
        page.locator('#ramp').press('ArrowRight')
        assert page.locator('#ramp').input_value() != '0'
        rows = trace()
        assert {r['condition'] for r in rows} == {'reference', 'trial'}
        assert not errors, (preset, errors)
    page.reload()
    page.wait_for_selector('#read:not(:empty)')
    expect(page.locator('#metrics')).to_contain_text('94.97')
    for i, (alpha, center, omega, cost) in enumerate([
        (.5, 140, 40, 1), (.5, 100, 40, 1), (.5, 180, 40, 1),
        (0, 140, 25, 1), (0, 140, 40, 8)
    ]):
        page.select_option('#preset', index=i)
        saved = json.loads(download('#save').read_text())
        assert saved['parameters'] == dict(alpha=alpha, center=center, width=80,
                                            omega=omega, cost=cost, duration=80, ramp=0)
        assert saved['reference_ms'] == [40, 120, 160, 240]
    rows = trace()
    trial = [r for r in rows if r['condition'] == 'trial']
    assert len(trial) == 401
    for r in trial:
        z = float(r['closure_mm'])
        for k, numerator in [('jaw_mm', 1), ('upper_mm', 8), ('lower_relative_mm', 8)]:
            assert math.isclose(float(r[k]), z*numerator/17, abs_tol=1e-10)
    # Independent return to neutral from the first offset, 20 ms later.
    x = 6*(1-4.2*math.exp(-3.2))
    v = 6*40*3.2*math.exp(-3.2)
    expected = (x+.02*(v+24*x))*math.exp(-.48)
    assert math.isclose(float(trial[140]['closure_mm']), expected, abs_tol=1e-9)
    page.click('#reset')
    load_run(saved)
    expect(page.locator('#cost')).to_have_value('8')
    for key, value in [('alpha', .85), ('cost', 0), ('duration', 80.5), ('ramp', 21)]:
        load_run(dict(saved, parameters={**saved['parameters'], key: value}))
        expect(page.locator('#status')).to_contain_text('Could not')
        expect(page.locator('#cost')).to_have_value('8')
    page.locator('#ramp').press('End')
    assert any(0<float(r['activation'])<1 for r in trace())
    old = dict(saved, model='GL-02/0.1')
    del old['parameters']['ramp']
    load_run(old)
    expect(page.locator('#ramp')).to_have_value('0')
    open_lab('gl03')
    expect(page.locator('#fit')).to_have_text('0.203 mm')
    page.get_by_text('Together', exact=True).click()
    expect(page.locator('#fit')).to_have_text('0.000 mm')
    page.get_by_text('Tip leads', exact=True).click()
    run = download('#save')
    data = json.loads(run.read_text())
    assert data['parameters'] == dict(cost=3, lag=-50, duration=100, neutralOmega=40)
    exported = download('#csv').read_text()
    replayed = subprocess.check_output(
        ['node', ROOT / 'gl03/batch.cjs', run], text=True).strip()
    # V8 versions can round exp differently. Require exact metadata and
    # compare physical values with a 1e-12 mm absolute tolerance.
    actual = list(csv.reader(exported.splitlines()))
    expected_rows = list(csv.reader(replayed.splitlines()))
    assert len(actual) == len(expected_rows) == 602
    assert actual[0] == expected_rows[0]
    max_error = 0
    for i, (a, b) in enumerate(zip(actual[1:], expected_rows[1:])):
        assert a[:7] == b[:7] and len(a) == len(b) == 19, (i, a, b)
        for col in range(7, 19):
            diff = abs(float(a[col]) - float(b[col]))
            assert diff < 1e-12, (i, col, a[col], b[col])
            max_error = max(max_error, diff)
    print("Maximum browser vs Node difference (mm)", max_error)
    sample = list(csv.DictReader(exported.splitlines()))[120]
    assert float(sample['lip_mm']) == 0
    assert math.isclose(float(sample['jaw_mm']), 8*(1-3*math.exp(-2))/9)
    page.click('#reset')
    load_run(data)
    expect(page.locator('#lag')).to_have_value('-50')
    load_run(dict(data, parameters={**data['parameters'], 'lag': -101}))
    expect(page.locator('#status')).to_contain_text('Invalid')
    page.set_viewport_size({'width': 1280, 'height': 900})
    page.click('.lab-links a[href="../experiments/index.html"]')
    page.click('.cards a[href="../gl02/index.html"]')
    expect(page.locator('h1')).to_have_text('Phrase boundaries')
    # Check real Web Audio playback and PCM files, including a narrow viewport.
    import wave

    def check_audio(milliseconds):
        page.click('#hear')
        expect(page.locator('#hear')).to_have_text('■ Stop')
        expect(page.locator('#hear')).to_have_text('▶ Play trial')
        expect(page.locator('#soundStatus')).to_be_empty()
        with wave.open(str(download('#wav')), 'rb') as stream:
            assert stream.getframerate() == 44100 and stream.getnchannels() == 1
            assert stream.getsampwidth() == 2
            assert stream.getnframes() == round(milliseconds*44.1)
            assert any(stream.readframes(stream.getnframes()))

    check_audio(500)
    centered = download('#wav').read_bytes()
    page.select_option('#preset',index=1)
    assert download('#wav').read_bytes() != centered
    assert json.loads(download('#save').read_text())['version']
    open_lab('gl03')
    check_audio(600)
    expect(page.locator('#difference')).to_contain_text('0.043 mm')
    page.select_option('#neutral','24')
    expect(page.locator('#difference')).to_contain_text('0.170 mm')
    page.click('.lab-links a[href="../gl04/index.html"]')
    expect(page.locator('h1')).to_have_text('Vocal tract shape')
    page.set_viewport_size({'width': 390, 'height': 844})
    page.goto((ROOT / 'index.html').as_uri())
    expect(page.locator('main')).to_contain_text('Dynamic Articulatory Network and Coordination Environment')
    assert page.locator('.start a').all_inner_texts() == ['Vocal Tract', 'IPA Chart', 'Prosody Studio', 'Voice engines', 'Languages', 'EMA Viewer', 'Experiments', 'Speaker Feedback']
    expect(page.locator('footer #labTheme select')).to_have_count(1)
    page.click('.lab-menu')
    page.click('header a[href="#about"]')
    expect(page.locator('#about')).to_be_in_viewport()
    # The logo is beside the title, not in the bar.
    expect(page.locator('header svg')).to_have_count(0)
    mark, title = (page.locator(q).bounding_box() for q in ['.brand .mark', 'h1'])
    assert 64 <= mark['height'] <= 72 and mark['x']+mark['width'] < title['x']
    assert abs(mark['y']+mark['height']/2 - title['y']-title['height']/2) < 3
    assert page.locator('#sources .refs li').count() == 28
    for link in page.locator('header a[href^="#"]').all():
        expect(page.locator(link.get_attribute('href'))).to_have_count(1)
    expect(page.locator('#about .caveats li')).to_have_count(4)
    expect(page.locator('#evidence')).to_have_count(0)
    # The pictures have no box behind them, and every theme gives them and the buttons a color.
    for theme in ['default', 'aqua', 'warm', 'sage', 'earth', 'dark', 'contrast', 'contrast-dark']:
        page.evaluate('t => document.documentElement.dataset.theme = t', theme)
        for part in ['.intro .art path', '#coordination .art path']:
            assert page.locator(part).last.evaluate('e => getComputedStyle(e).stroke') != 'none', (theme, part)
        clear = 'rgba(0, 0, 0, 0)'
        assert page.locator('.intro .art').evaluate('e => getComputedStyle(e).backgroundColor') == clear
        assert page.locator('.start a').first.evaluate('e => getComputedStyle(e).backgroundColor') != clear, theme
    page.evaluate("document.documentElement.dataset.theme = 'default'")
    # Six standard themes, a divider, then the two high-contrast themes.
    assert page.locator('#labTheme select').evaluate('e => [...e.children].map(o => o.tagName === "HR" ? "-" : o.text)') == [
        'Alpine Slate', 'Aqua Splash', 'Coastal Dune', 'Desert Sage', 'Red Earth', 'Spectral Reef', '-', 'High Contrast Light', 'High Contrast Dark']
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
    open_lab('gl04')
    # Named postures and bundled words have no buttons. Tests set them directly.
    hold = lambda name: page.evaluate('name => { p = {...presets[name]}; hold(); update() }', name)
    run_word = lambda name: page.evaluate('name => start(name, TractWords[name])', name)
    check_audio(900)
    hold('Rounded lips')
    page.select_option('#pitch', '200')
    # Panels start closed, except the narrowest points, and stay as they were left.
    expect(page.locator('#sites')).to_be_visible()
    expect(page.locator('#area')).to_be_hidden()
    expect(page.locator('#scene')).to_be_hidden()
    page.locator('#areaPanel > summary').press('Enter')
    expect(page.locator('#area rect').first).to_be_visible()
    page.locator('#station').press('End')
    expect(page.locator('#inspect')).to_contain_text('Gap 5.00 mm')
    saved = json.loads(download('#save').read_text())
    count = saved['section']
    assert saved['model'] == 'GL-04/2' and count > 40 and saved['audio']['hz'] == 200
    page.click('#reset')
    load_run(saved)
    expect(page.locator('#pitch')).to_have_value('200')
    expect(page.locator('#station')).to_have_value(str(count))
    load_run(dict(saved, section=count + 1))
    expect(page.locator('#status')).to_contain_text('Invalid')
    # Files from the first geometry still open, with a notice.
    old = dict(saved, model='GL-04/1', section=47)
    old['parameters'] = {k: v for k, v in saved['parameters'].items() if k != 'root'}
    load_run(old)
    expect(page.locator('#status')).to_contain_text('GL-04/1')
    expect(page.locator('#root')).to_have_value('0')
    expect(page.locator('#formants')).to_contain_text('Hz')
    page.locator('#lip').press('End')
    table = trace()
    assert len(table) == int(page.locator('#station').get_attribute('max'))
    assert float(table[-1]['area_mm2']) == 0
    assert math.isclose(float(table[-1]['audio_area_mm2']), math.pi/16)
    expect(page.locator('#warning')).to_contain_text('0.5 mm')
    page.locator('#sites button').first.click()
    expect(page.locator('#inspect')).to_contain_text('Pharynx')
    page.click('#compare')
    expect(page.locator('#compare')).to_have_text('■ Stop')
    page.click('#reset')
    expect(page.locator('#compare')).to_have_text('▶ Neutral')
    # At laptop size, a slider, the tract, the area plot and Play share the first screen.
    page.set_viewport_size({'width': 1280, 'height': 720})
    page.evaluate('scrollTo(0,0)')
    for part in ['#jaw', '#extension', '#tract', '#area', '#sites', '#hear']:
        box = page.locator(part).bounding_box()
        assert box['y'] >= 0 and box['y']+box['height'] <= 720, part
    for width in [320, 390, 800, 1280]:
        page.set_viewport_size({'width': width, 'height': 844})
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'), width
    page.set_viewport_size({'width': 390, 'height': 844})
    # Words from the score engine move the same tract.
    run_word('pie')
    expect(page.locator('#held')).to_be_hidden()
    expect(page.locator('#inspect')).to_contain_text('Contact')
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
    check_audio(700)
    expect(page.locator('#now')).to_have_text('700')
    table = trace()
    assert len(table) == 701 and list(table[0])[0] == 'time_ms'
    closed = [int(r['time_ms']) for r in table if float(r['lips_gap_mm']) <= 0]
    assert abs(closed[0] - 111) <= 1 and abs(closed[-1] - 165) <= 1
    # The score has its own time marks. Its plot is drawn when opened.
    expect(page.locator('#ticks text').first).to_be_visible()
    expect(page.locator('#tracks')).to_be_hidden()
    page.click('#plotPanel > summary')
    expect(page.locator('#tracks polyline')).to_have_count(4)
    left = [n.bounding_box()['x'] for n in page.locator('.needle').all()]
    assert len(left) == 2 and abs(left[0]-left[1]) < .5, left
    page.locator('#time').fill('300')
    word = json.loads(download('#save').read_text())
    assert word['link'] == 'LINK/5' and word['time_ms'] == 300
    run_word('spy')
    for link in ['LINK/1', 'LINK/2', 'LINK/3', 'LINK/4']:
        run_word('spy')
        load_run(dict(word, link=link))
        expect(page.locator('#wordTitle')).to_have_text('pie')
    run_word('spy')
    load_run(word)
    expect(page.locator('#now')).to_have_text('300')
    expect(page.locator('#wordTitle')).to_have_text('pie')
    # Titles and notes follow the contents, not the name in the file.
    spy = json.loads((ROOT / 'engine/examples/spy.json').read_text())
    load_run(dict(word, source=spy))
    expect(page.locator('#wordTitle')).to_have_text('spy')
    edited = dict(word, source=dict(spy, title='changed'))
    load_run(edited)
    expect(page.locator('#wordTitle')).to_have_text('pie (edited)')
    expect(page.locator('#wordNote')).to_contain_text('Opened from a file')
    del edited['name']
    load_run(edited)
    expect(page.locator('#wordTitle')).to_have_text('trial')
    load_run(word)
    load_run(dict(word, time_ms=5000))
    expect(page.locator('#status')).to_contain_text('Cannot run')
    expect(page.locator('#now')).to_have_text('300')
    load_run(spy)
    expect(page.locator('#wordTitle')).to_have_text('spy')
    expect(page.locator('#status')).to_be_empty()
    load_run(saved)
    expect(page.locator('#timeline')).to_be_hidden()
    assert page.evaluate("controls.every(([k]) => p[k] === presets['Rounded lips'][k])")
    # Edit the score. The movement, sound comparison and saved file follow the edit.
    page.set_viewport_size({'width': 1280, 'height': 800})
    run_word('pie')
    closed = lambda: sum(float(r['lips_gap_mm']) <= 0 for r in trace())
    before = closed()
    expect(page.locator('#undo')).to_be_disabled()
    expect(page.locator('#state')).to_be_hidden()
    # Exporting scrolled the page, and the mouse only reaches what is on screen.
    page.locator('.gesture.picked').scroll_into_view_if_needed()
    handle = page.locator('.gesture.picked i').bounding_box()
    lane = page.locator('.lane > div').first.bounding_box()
    x, y = handle['x']+handle['width']/2, handle['y']+handle['height']/2
    page.mouse.move(x, y)
    page.mouse.down()
    page.mouse.move(x+70, y, steps=5)
    page.mouse.up()
    long = float(page.locator('#gLong').input_value())
    assert abs(long-(111+70*700/lane['width'])) <= 4, long
    assert closed() > before
    expect(page.locator('#state')).to_be_visible()
    expect(page.locator('#compare')).to_have_text('▶ Original')
    edited = json.loads(download('#save').read_text())
    assert edited['source']['schema'] == 'DANCE-score/1' and edited['original'] == word['source']
    page.click('#undo')
    assert closed() == before
    expect(page.locator('#compare')).to_have_text('▶ Neutral')
    page.click('#redo')
    assert closed() > before
    page.click('#restore')
    expect(page.locator('#state')).to_be_hidden()
    load_run(edited)
    expect(page.locator('#gLong')).to_have_value(f'{long:g}')
    expect(page.locator('#state')).to_be_visible()
    load_run(dict(edited, original=dict(edited['original'], duration_ms=-1)))
    expect(page.locator('#status')).to_contain_text('Cannot run')
    expect(page.locator('#gLong')).to_have_value(f'{long:g}')
    # Keyboard: move, resize and delete the selected gesture.
    page.locator('.gesture.picked').press('ArrowRight')
    expect(page.locator('#gOn')).to_have_value('55')
    page.locator('.gesture.picked').press('Shift+ArrowLeft')
    expect(page.locator('#gLong')).to_have_value(f'{long-5:g}')
    count = page.locator('.gesture').count()
    page.locator('.gesture.picked').press('Delete')
    expect(page.locator('.gesture')).to_have_count(count-1)
    # A typed word becomes a score, and can be corrected in IPA.
    page.select_option('#language', 'es')
    page.fill('#spelling', 'pato')
    page.click('#sayWord')
    expect(page.locator('#ipa')).to_have_value('ˈpa.to')
    expect(page.locator('#wordTitle')).to_have_text('pato')
    expect(page.locator('#rules tbody tr')).to_have_count(5)
    assert closed() > 0
    # Each language brings up a demo word.
    for lang, word, ipa in (('fr', 'aventure', 'a.vɑ̃.tyʁ'), ('hi', 'घोड़ा', 'ɡʱoː.ɽaː'), ('haw', 'ʻāina', 'ˈʔaːi̯.na'), ('kbd', 'щӏакхъуэ', 'ˈʃʼaː.qʷʰɐ'), ('hy', 'խնձոր', 'χənˈd͡zoɾ'), ('trq', 'chunh', 't͡ʃũʔ˧'), ('arn', 'mapudungun', 'mɐ.pʊ.θʊˈŋʊn'), ('din', 'cól', 'cól'), ('mn', 'морь', 'mɔrʲ'), ('gn', 'tupa', 'tuˈpa'), ('eu', 'zu', 'su'), ('ngu', 'kamohtli', 'ká.moˈt͡ɬi'), ('ta', 'குடை', 'ko.ɽɛ'), ('ht', 'kreyòl', 'kɣeˈjɔl'), ('tpi', 'kaikai', 'ˈkai̯.kai̯'), ('ga', 'Gaeilge', 'ˈɡeːlʲ.ɟə'), ('eve', 'эвэн', 'ˈe.wən'), ('yuw', 'yaarop', 'ˈjaː.ɾɔp̚'), ('shi', 'tbdgt', 'tb̩.dɡ̩t'), ('quc', "k'iche'", 'kʼiˈt͡ʃeʔ'), ('moh', "kanien'kéha'", 'ɡa.ɲʌ̃ʔˈɡé.ɦaʔ'), ('kl', 'qajaq', 'qa.jɑq'), ('kk', 'домбыра', 'd̪om.bə.rɑ'), ('hts', "háq'ákó", 'ɦá.ŋ̊͡ǃˀá.kó'), ('pjt', 'aṉangu', 'ˈa.ɳa.ŋu'), ('da', 'rødgrød', 'ˈʁøð̞ˌɡ̊ʁøð̞ˀ'), ('id', 'bahasa', 'baˈha.sa'), ('tl', 'ngitî', 'ŋiˈt̪iʔ'), ('it', 'cappuccino', 'kap.putˈt͡ʃiː.no'), ('el', 'ψυχολογία', 'psi.xo.loˈʝi.a'), ('ja', 'いらっしゃい', 'i.ɾaɕ.ɕaꜜ.i'), ('ko', '떡볶이', 't͈ʌk̚.p͈o.k͈i'), ('th', 'สวัสดี', 'sa˨˩.wat̚˨˩.diː˧'), ('vi', 'phở', 'fəː˧˩'), ('zh', 'xīhóngshì', 'ɕi˥.xʊŋ˧˥.ʂɻ̩˥˩'), ('pt', 'tradição', 'tɾa.d͡ʒiˈsɐ̃ũ̯'), ('de', 'Apfelstrudel', 'ˈa.p͡fəlˌʃtʁuː.dəl'), ('ar', 'طبيعة', 'tˤaˈbiː.ʕa'), ('nv', 'yáʼátʼééh', 'jɑ́.ʔɑ́.tʼéːh'), ('mi', 'whanaungatanga', 'faˈnau̯.ŋa.ta.ŋa'), ('yo', 'ìgbàgbọ́', 'ì.ɡ͡bà.ɡ͡bɔ́'), ('tr', 'kırmızı', 'kʰɯɾ.mɯˈzɯ'), ('et', 'saada', 'ˈsɑː.tɑ'), ('ka', 'მწვრთნელი', 'ˈmt͡sʼfɾtʰnɛ.li'), ('ru', 'здравствуйте', 'ˈzdras.tvʊj.tʲɪ'), ('pl', 'szczęście', 'ˈʂʈ͡ʂɛĩ̯ɕ.t͡ɕɛ'), ('qu', "q'uñi", 'ˈqʼo.ɲi'), ('sw', 'kidogo', 'kiˈɗɔ.ɠɔ'), ('xh', 'isiXhosa', 'i.si.k͡ǁʰɔː.sa'), ('fi', 'kaappikello', 'ˈkɑːp.piˌkel.lo'), ('es', 'pato', 'ˈpa.to')):
        page.select_option('#language', lang)
        expect(page.locator('#spelling')).to_have_value(word)
        expect(page.locator('#ipa')).to_have_value(ipa, timeout=20000)
        # The panel on the left says what the model of this language rests on.
        name = page.locator('#language option:checked').inner_text()
        expect(page.locator('#sourceName')).to_have_text('About the ' + name + ' model')
        expect(page.locator('#sources dd a').first).to_be_visible()
    # Words to try belong to the chosen language. Two of them can share a spelling.
    page.select_option('#language', 'et')
    tries, tried = page.locator('#demos button'), page.locator('#demos [aria-pressed=true]')
    expect(tried).to_contain_text('saada')
    for i, ipa in ((2, 'ˈlin.nɑ'), (3, 'ˈlinː.nɑ')):
        tries.nth(i).click()
        expect(page.locator('#ipa')).to_have_value(ipa)
        expect(tried).to_have_count(1)
        expect(tries.nth(i)).to_have_attribute('aria-pressed', 'true')
    expect(page.locator('#wordNote')).to_contain_text('to town')
    page.fill('#spelling', 'tere')
    page.click('#sayWord')
    expect(tried).to_have_count(0)
    # Characters are looked up. A kanji with two readings offers both.
    for lang, word, ipa in (('zh', '西紅柿', 'ɕi˥.xʊŋ˧˥.ʂɻ̩˥˩'), ('ko', 'hangugeo', 'han.ɡu.ɡʌ'), ('ja', '橋', 'ha.ɕiꜜ')):
        page.select_option('#language', lang)
        page.fill('#spelling', word)
        page.click('#sayWord')
        expect(page.locator('#ipa')).to_have_value(ipa, timeout=20000)
    expect(page.locator('#variants button')).to_have_count(2)
    page.locator('#typing summary').click()
    expect(page.locator('#typing tbody tr')).to_have_count(50)
    page.select_option('#language', 'en')
    page.fill('#spelling', 'tomato')
    page.click('#sayWord')
    expect(page.locator('#variants button')).to_have_count(2)
    page.fill('#ipa', 'spɑt')
    page.click('#sayIpa')
    expect(page.locator('#rules tbody tr')).to_have_count(6)
    # A score gives way to the posture that was held before it.
    hold('Rounded lips')
    posed = page.evaluate('JSON.stringify(p)')
    page.click('#useScore')
    page.locator('#time').fill('0')
    expect(page.locator('#useScore')).to_be_hidden()
    run_word('pie')
    page.click('#unscore')
    expect(page.locator('#timeline')).to_be_hidden()
    expect(page.locator('#unscore')).to_be_hidden()
    expect(page.locator('#useScore')).to_be_visible()
    assert page.evaluate('JSON.stringify(p)') == posed
    page.click('#blank')
    # Every sound in the list can be added, and shows in the score.
    missing = page.evaluate('''() => {
        const $ = id => document.getElementById(id), bad = [];
        for (const {value} of [...$('gWhat').options].filter(o => /^[cfao]:/.test(o.value))) {
            $('gWhat').value = value; $('gAdd').click();
            if (![...document.querySelectorAll('.gesture')].some(g => g.textContent.trim() === value.slice(2))) bad.push(value);
            if (!$('undo').disabled) $('undo').click();
        }
        return bad;
    }''')
    assert missing == [], missing
    page.click('#blank')
    expect(page.locator('#rulesPanel')).to_be_hidden()
    expect(page.locator('.gesture')).to_have_count(0)
    expect(page.locator('#lanes .lane')).to_have_count(8)
    page.locator('#time').fill('200')
    page.select_option('#gWhat', 'c:p')
    page.click('#gAdd')
    expect(page.locator('#gOn')).to_have_value('200')
    expect(page.locator('.gesture')).to_have_count(2)
    assert closed() > 0
    assert {r['voicing_possible'] for r in trace()} == {'0', '1'}
    # Drag parts of the tract. A held posture follows the pointer in slider steps.
    def drag(part, dx, dy):
        page.locator('#tract').scroll_into_view_if_needed()
        box = page.locator(f'#handles [data-part={part}]').bounding_box()
        x, y = box['x']+box['width']/2, box['y']+box['height']/2
        page.mouse.move(x, y)
        page.mouse.down()
        page.mouse.move(x+dx, y+dy, steps=5)
        page.mouse.up()
    hold('Neutral')
    expect(page.locator('#handles circle')).to_have_count(5)
    expect(page.locator('#body')).to_have_value('0')
    drag('body', 0, -25)
    assert int(page.locator('#body').input_value()) > 3
    drag('jaw', 0, 25)
    assert int(page.locator('#jaw').input_value()) > 0
    drag('lips', 0, -15)
    assert int(page.locator('#lip').input_value()) > 0
    # The posture becomes a gesture that can be dragged, changed and undone.
    page.click('#useScore')
    expect(page.locator('#gestureName')).to_have_text('Posture · posture')
    expect(page.locator('#gTarget')).to_be_hidden()
    page.select_option('#gVowel', 'i')
    expect(page.locator('#gestureName')).to_have_text('Posture · /i/')
    drag('body', 0, 20)
    expect(page.locator('#gestureName')).to_have_text('Posture · posture')
    page.click('#undo')
    expect(page.locator('#gestureName')).to_have_text('Posture · /i/')
    page.locator('#time').fill('450')
    page.select_option('#gWhat', 'v:a')
    page.click('#gAdd')
    expect(page.locator('.gesture')).to_have_count(2)
    # A fricative is one block, with its own glottal gesture if voiceless. It moves and goes as a whole.
    page.locator('#time').fill('350')
    page.select_option('#gWhat', 'f:s')
    page.click('#gAdd')
    expect(page.locator('#gestureName')).to_have_text('Fricative · s')
    expect(page.locator('#gTarget')).to_be_hidden()
    expect(page.locator('.gesture')).to_have_count(4)
    rows = trace()
    hiss = [float(r['tongue_tip_gap_mm']) for r in rows[450:530]] + [float(r['lips_gap_mm']) for r in rows[450:530]]
    assert 0 < min(hiss) < 3 and rows[500]['voicing_possible'] == '0'
    fricative = json.loads(download('#save').read_text())
    load_run(fricative)
    expect(page.locator('.gesture')).to_have_count(4)
    page.locator('.gesture[title^="Fricative"]').press('Delete')
    expect(page.locator('.gesture')).to_have_count(3)
    # An affricate closes, then hisses. Its parts keep their proportions when moved, resized, copied and reopened.
    page.locator('#time').fill('350')
    page.select_option('#gWhat', 'a:t͡ʃ')
    page.click('#gAdd')
    expect(page.locator('#gestureName')).to_have_text('Affricate · t͡ʃ')
    expect(page.locator('#gLong')).to_have_value('231')
    parts = lambda: {g['id'].split('_')[-1]: (g['on'], g['off']) for g in json.loads(download('#save').read_text())['source']['gestures'] if g['id'].startswith('fri')}
    assert parts()['close'] == (350, 461) and parts()['slit'] == (461, 581), parts()
    rows = trace()
    assert min(float(r['tongue_tip_gap_mm']) for r in rows[400:450]) <= 0 < min(float(r['tongue_tip_gap_mm']) for r in rows[490:560])
    page.locator('.gesture.picked').press('ArrowRight')
    assert parts()['close'] == (355, 466) and parts()['slit'] == (466, 586), parts()
    page.locator('#gLong').fill('462')
    page.locator('#gLong').press('Enter')
    assert parts()['close'][1] == parts()['slit'][0] == parts()['close'][0]+222, parts()
    page.click('#undo')
    page.click('#undo')
    count = page.locator('.gesture').count()
    page.click('#gCopy')
    expect(page.locator('.gesture')).to_have_count(count+1)
    page.click('#undo')
    affricate = json.loads(download('#save').read_text())
    load_run(affricate)
    expect(page.locator('.gesture[title^="Affricate · t͡ʃ"]')).to_have_count(1)
    page.locator('.gesture[title^="Affricate"]').press('Delete')
    # With no posture active, a drag adds a gesture. The jaw needs a posture.
    page.click('#blank')
    page.locator('#time').fill('300')
    expect(page.locator('#handles [data-part=jaw]')).to_be_hidden()
    drag('tip', 0, -12)
    expect(page.locator('#gestureName')).to_contain_text('Tongue tip')
    assert float(page.locator('#gTarget').input_value()) > 2
    page.click('#undo')
    expect(page.locator('.gesture')).to_have_count(0)
    # Runs from other experiments can be watched but not edited here.
    load_run({'model': 'GL-03/1', 'parameters': {'lag': 0, 'cost': 3, 'duration': 250}})
    expect(page.locator('#locked')).to_contain_text('another experiment')
    expect(page.locator('#gAdd')).to_be_disabled()
    expect(page.locator('#dragRow')).to_be_hidden()
    for width in [320, 390, 800]:
        page.set_viewport_size({'width': width, 'height': 844})
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'), width
    page.goto((ROOT / 'gl04/index.html').as_uri() + '?word=spy')
    expect(page.locator('#wordTitle')).to_have_text('spy')
    expect(page.locator('#tracks polyline')).to_have_count(4)
    expect(page.locator('#area')).to_be_visible()
    expect(page.locator('#parts')).to_be_hidden()
    assert not errors, errors
    browser.close()
print('PASS browser controls, presets, export semantics and saved runs')
