"""Offline viewer smoke test with a real browser, including the shadow DOM."""
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser=pw.chromium.launch()
    page=browser.new_page()
    errors=[]
    page.on('pageerror',lambda error: errors.append(str(error)))
    for lab in ['gl02','gl03','gl04','gl05','gl06','gl07','scope']:
        page.goto((root/lab/'index.html').as_uri())
        expect(page.locator('#scene')).to_be_visible()
        for width in [390,1200]:
            page.set_viewport_size({'width':width,'height':850})
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),lab
        page.click('#theme')
        expect(page.locator('#theme')).to_have_text('Light lab')
        before=page.input_value('#scrub')
        page.click('#next')
        assert int(page.input_value('#scrub'))==int(before)+1
        if lab!='gl07':
            page.select_option('#metric','speed')
            expect(page.locator('#motionRead')).to_contain_text('mm/s')
        if lab not in ['gl07','scope']:
            page.select_option('#mode','audio')
            expect(page.locator('#heat')).to_be_visible()
        assert not errors,(lab,errors)
    page.set_input_files('#file',{'name':'test.csv','mimeType':'text/csv','buffer':b'time_ms,TT_x,TT_y\n0,0,0\n5,3,4\n10,6,8'})
    expect(page.locator('#status')).to_contain_text('3 samples')
    page.select_option('#metric','speed')
    expect(page.locator('#motionRead')).to_have_text('1000.00 mm/s')
    assert not errors,errors
    browser.close()
print('PASS viewer controls, layout and recording import')
