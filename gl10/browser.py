"""Use Prosody Studio as a person would: examples, focus, boundaries, typing, sound and the beat."""
import wave
from pathlib import Path

from playwright.sync_api import sync_playwright, expect

PAGE = (Path(__file__).resolve().parent / 'index.html').as_uri()

with sync_playwright() as pw:
    browser = pw.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    page = browser.new_page(viewport={'width': 1200, 'height': 900})
    page.set_default_timeout(20000)
    expect.set_options(timeout=20000)
    errors = []
    page.on('pageerror', lambda exc: errors.append(str(exc)))
    page.goto(PAGE)
    ready = lambda: page.wait_for_function("!document.querySelector('#status').textContent && document.querySelector('#table tbody tr')")
    ready()
    # Every example plays, with and without focus. The first French one lasts more than 3 seconds.
    longest = 0
    for lang in ['ko', 'fr', 'en', 'es', 'el', 'de', 'ja', 'zh']:
        page.select_option('#language', lang)
        ready()
        for example in range(3):
            page.select_option('#example', str(example))
            ready()
            for focus in [False, True]:
                if focus:
                    page.locator('#words .word').first.click()
                    ready()
                    expect(page.locator('#words .word').first).to_have_attribute('aria-pressed', 'true')
                    expect(page.locator('#compare')).to_have_text('▶ Without focus')
                for button in ['#hear', '#compare']:
                    page.click(button)
                    page.wait_for_timeout(700)
                    expect(page.locator('#soundStatus')).to_have_text('')
                    expect(page.locator(button)).to_have_text('■ Stop')
                    page.click(button)
            with page.expect_download() as event:
                page.click('#wav')
            with wave.open(str(event.value.path())) as sound:
                longest = max(longest, sound.getnframes() / sound.getframerate())
    assert 3 < longest <= 6, longest
    # Words and prosody are separate choices. A mix is compared with the words' own prosody.
    page.select_option('#language', 'en')
    ready()
    page.select_option('#prosody', 'es')
    ready()
    expect(page.locator('#about')).to_contain_text('A demonstration')
    page.select_option('#example', '1')
    ready()
    expect(page.locator('#prosody')).to_have_value('es')
    page.click('#compare')
    page.wait_for_timeout(700)
    expect(page.locator('#compare')).to_have_text('■ Stop')
    page.click('#compare')
    expect(page.locator('#compare')).to_have_text('▶ English prosody')
    page.select_option('#prosody', 'even')
    ready()
    lengths = page.evaluate("[...document.querySelectorAll('#table tbody tr')].map(r => +r.cells[1].textContent)")
    assert max(lengths) - min(lengths) <= 2, lengths
    page.select_option('#prosody', 'es')
    ready()
    page.fill('#sentence', 'My brother wants a new guitar')
    page.click('#typed button')
    page.wait_for_function("document.querySelectorAll('#words .word').length === 6")
    ready()
    # Korean words have no stress, so they go back to Korean prosody.
    page.select_option('#language', 'ko')
    ready()
    expect(page.locator('#prosody')).to_have_value('ko')
    assert page.locator('#prosody option[value=en]').evaluate('e => e.disabled')
    # Japanese and Chinese words keep their own pitch. Typed sentences use the dictionaries.
    for lang, text, words in [('ja', '姉が 水 を 飲む？', ['姉が', '水を', '飲む']), ('zh', '我想买水果。', ['我', '想', '买', '水果'])]:
        page.select_option('#language', lang)
        ready()
        assert page.locator('#prosody option[value=fr]').evaluate('e => e.disabled')
        assert not page.locator('#prosody option[value=even]').evaluate('e => e.disabled')
        expect(page.locator('#spelling')).to_be_visible()
        page.fill('#sentence', text)
        page.click('#typed button')
        page.wait_for_function('n => document.querySelectorAll("#words .word").length === n', arg=len(words))
        ready()
        assert page.locator('#words .word').all_inner_texts() == words
        page.locator('#words .word').first.click()
        ready()
        expect(page.locator('#said')).to_contain_text('semitones')
    page.select_option('#language', 'fr')
    ready()
    expect(page.locator('#spelling')).to_be_hidden()
    # A boundary mark goes round its three kinds.
    page.select_option('#example', '0')
    ready()
    mark = page.locator('#words .mark').last
    seen = {mark.inner_text()}
    for _ in range(2):
        mark.click()
        ready()
        seen.add(mark.inner_text())
    assert seen == {'·', '|', '‖'}, seen
    # A typed sentence, and one that cannot be read.
    page.fill('#sentence', 'Le chat arrive demain ?')
    page.click('#typed button')
    page.wait_for_function("document.querySelectorAll('#words .word').length === 4")
    ready()
    expect(page.locator('#kind')).to_have_value('1')
    page.fill('#sentence', 'xqzt')
    page.click('#typed button')
    expect(page.locator('#status')).not_to_have_text('')
    page.wait_for_function("!/Working|Loading/.test(document.querySelector('#status').textContent)")
    expect(page.locator('#status')).not_to_have_text('')
    # ToBI labels: every language has both rows, and each label explains itself and names its source. They follow the prosody.
    for lang, system in [('ko', 'K-ToBI'), ('fr', 'F_ToBI'), ('en', 'MAE_ToBI'), ('es', 'Sp_ToBI'), ('el', 'GRToBI'), ('de', 'GToBI'), ('ja', 'J_ToBI'), ('zh', 'Pan-Mandarin ToBI')]:
        page.select_option('#language', lang)
        ready()
        expect(page.locator('#tobiSystem')).to_contain_text(system)
        expect(page.locator('#tobi .break')).to_have_count(page.locator('#words .word').count())
        labels = page.locator('#tobi button')
        for i in range(labels.count()):
            labels.nth(i).click()
            expect(labels.nth(i)).to_have_attribute('aria-pressed', 'true')
            said = page.locator('#tobiWhy').inner_text().replace('\u2011', '-')
            assert said.startswith(labels.nth(i).inner_text().replace('\u2011', '-')), said
            assert page.locator('#tobiWhy a').count(), said
        boxes = page.evaluate("[...document.querySelectorAll('#tobi button')].map(b => { const r = b.getBoundingClientRect(); return [r.left, r.right, r.top, r.bottom] })")
        for i, a in enumerate(boxes):
            for b in boxes[:i]:
                assert a[1] <= b[0] or b[1] <= a[0] or a[3] <= b[2] or b[3] <= a[2], (lang, a, b)
    page.select_option('#language', 'en')
    ready()
    page.select_option('#prosody', 'es')
    ready()
    expect(page.locator('#tobiSystem')).to_contain_text('Sp_ToBI')
    expect(page.locator('#tobiSystem')).to_contain_text('not the English words')
    page.select_option('#prosody', 'en')
    ready()
    expect(page.locator('#tobi .tone').last).to_have_text('L\u2011L%')
    page.select_option('#kind', '1')
    ready()
    expect(page.locator('#tobi .tone').last).to_have_text('H\u2011H%')
    page.select_option('#kind', '')
    ready()
    expect(page.locator('#guides li')).to_have_count(8)
    # German: typed, from its dictionary, and a question.
    page.select_option('#language', 'de')
    ready()
    page.fill('#sentence', 'Der Lehrer wohnt in Berlin?')
    page.click('#typed button')
    page.wait_for_function("document.querySelectorAll('#words .word').length === 5")
    ready()
    assert [t.replace('\u2011', '-') for t in page.locator('#tobi .tone').all_inner_texts()][-2:] == ['L*', 'H-^H%']
    page.locator('#words .word').nth(1).click()
    ready()
    expect(page.locator('#said')).to_contain_text('stays high and nearly flat')
    page.fill('#sentence', 'Manuela')
    page.click('#typed button')
    expect(page.locator('#status')).to_contain_text('not in the German dictionary')
    # Greek: typed in Latin letters, and a question that asks about its verb.
    page.select_option('#language', 'el')
    ready()
    page.fill('#sentence', 'Páme sinemá?')
    page.click('#typed button')
    page.wait_for_function("document.querySelectorAll('#words .word').length === 2")
    ready()
    expect(page.locator('#said')).to_contain_text('put the verb in focus')
    page.locator('#words .word').first.click()
    ready()
    assert [t.replace('\u2011', '-') for t in page.locator('#tobi .tone').all_inner_texts()] == ['L*', 'H-L%']
    expect(page.locator('#said')).to_contain_text('rises and falls at the end')
    page.select_option('#kind', '')
    ready()
    expect(page.locator('#said')).to_contain_text('about as long as before')
    # The beat.
    page.click('#strictSyllable')
    expect(page.locator('#reading')).to_contain_text('Every syllable is equal')
    page.click('#strictStress')
    expect(page.locator('#reading')).to_contain_text('Every stress group is equal')
    page.click('#click')
    expect(page.locator('#click')).to_have_text('■ Stop')
    page.click('#click')
    expect(page.locator('.mora')).to_have_count(3)
    for width in [320, 390, 800]:
        page.set_viewport_size({'width': width, 'height': 844})
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'), width
    # The menus hold long names, and still fit on the narrowest screen in every language.
    page.set_viewport_size({'width': 320, 'height': 800})
    for lang in ['ko', 'fr', 'en', 'es', 'el', 'de', 'ja', 'zh']:
        page.select_option('#language', lang)
        ready()
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'), lang
    assert not errors, errors
    browser.close()
print('PASS Prosody Studio: examples, focus, boundaries, typing, sound and the beat')
