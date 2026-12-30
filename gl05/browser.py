"""Exercise the local pages with Playwright and system Chromium."""
from pathlib import Path
import json, wave
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser=pw.chromium.launch(headless=True)
    page=browser.new_page(viewport={'width':1200,'height':960})
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    def download(selector):
        # Chromium silently drops downloads after ten in one second.
        page.wait_for_timeout(120)
        with page.expect_download() as dl:
            page.click(selector)
        return dl.value.path()
    def saved():
        return json.loads(download('#save').read_text())
    page.goto(Path(__file__).with_name('index.html').resolve().as_uri())
    expected=saved()
    assert len(page.locator('.block').all())==3
    assert len(download('#phases').read_text().splitlines())==1002
    for i in (1,2,3,0):
        page.select_option('#preset',index=i)
        assert len(saved()['events'])==(3 if i==0 else 2)
    page.click('#animate')
    page.click('#edit')
    # The editor keeps CSV and WAV in an Export menu.
    def export(selector):
        page.click('#exportMenu')
        return download(selector)

    original=saved()
    assert original==expected
    page.click('#play')
    page.wait_for_function("document.getElementById('seek').valueAsNumber > 142")
    assert int(page.input_value('#seek'))>original['events'][0]['start']
    with wave.open(str(export('#wav'))) as w:
        assert w.getframerate()==44100 and w.getnframes()>20000
    assert export('#csv').read_text().startswith('time_ms,active,conflicts,lip_mm')
    for selector,key in [('[data-event="0"]','start'),('[data-event="0"] i','duration')]:
        page.locator(selector).scroll_into_view_if_needed()
        b=page.locator(selector).bounding_box()
        x,y=b['x']+b['width']/2,b['y']+10
        page.mouse.move(x,y);page.mouse.down();page.mouse.move(x+60,y,steps=4);page.mouse.up()

        assert saved()['events'][0][key]>original['events'][0][key]
        page.click('#undo'); assert saved()==original
    page.click('#redo')
    page.click('#copy')
    changed=download('#save')
    assert len(saved()['events'])==4
    page.click('#remove')
    def open_score(source):
        page.set_input_files('#file',source)
        # The asynchronous file handler clears the input in its finally block.
        page.wait_for_function("document.getElementById('file').files.length === 0")
    open_score(changed)
    assert not page.inner_text('#status')
    assert saved()==json.loads(changed.read_text())
    for _ in range(3):
        open_score({'name':'bad.json','mimeType':'application/json','buffer':b'{}'})
        assert 'Expected a DANCE score' in page.inner_text('#status')
        assert saved()==json.loads(changed.read_text())
    engine=Path(__file__).resolve().parents[1]/'engine/examples/overlap.json'
    open_score(engine)
    assert 'score engine' in page.inner_text('#status')
    assert saved()==json.loads(changed.read_text())
    for n in (5,6):
        page.set_viewport_size({'width':375,'height':760})
        page.goto((Path(__file__).resolve().parents[1]/f'gl0{n}'/'index.html').as_uri())
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
    assert not errors, errors
    print('PASS Chromium')
    browser.close()
