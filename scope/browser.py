"""Offline viewer smoke test with a real browser, including the shadow DOM."""
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser=pw.chromium.launch()
    page=browser.new_page()
    page.add_init_script("""{
        window.starts=[];
        const start=AudioBufferSourceNode.prototype.start;
        AudioBufferSourceNode.prototype.start=function(...args){
            const result=start.apply(this,args);
            window.starts.push([this.playbackRate.value,this.buffer.getChannelData(0).some(v=>Math.abs(v)>0.00001)]);
            return result;
        };
    }""")
    errors=[]
    page.on('pageerror',lambda error: errors.append(str(error)))
    picker=page.locator('#labTheme select')
    page.goto((root/'index.html').as_uri())
    picker.select_option('warm')
    page.get_by_role('link',name='Open the vocal tract').click()
    assert 'start=neutral' in page.url
    expect(picker).to_have_value('warm')
    page.reload()
    expect(picker).to_have_value('warm')
    for lab in ['gl02','gl03','gl04','gl05','gl06','gl07','scope']:
        page.goto((root/lab/'index.html').as_uri())
        # The score editor keeps the viewer closed and has its own playback controls.
        editor=lab=='gl06'
        if editor:
            page.click('#expand')
        if lab=='gl04': # The viewer is a closed panel here.
            page.locator('#motion summary').click()
        expect(page.locator('#scene')).to_be_visible()
        expect(picker).to_have_count(1)
        expect(page.locator('#motion #theme')).to_have_count(0)
        for width in [390,1200]:
            page.set_viewport_size({'width':width,'height':850})
            trigger=page.locator('.lab-switch summary')
            trigger.click()
            expect(page.locator('.lab-switch nav a')).to_have_count(7)
            expect(page.locator('.lab-switch a[aria-current]')).to_have_attribute('href',f'../{lab}/index.html')
            box=page.locator('.lab-switch nav').bounding_box()
            assert box and box['x']>=0 and box['x']+box['width']<=width,lab
            expect(page.locator('.lab-ipa')).to_have_attribute('href','../gl08/index.html')
            expect(page.locator('footer #labTheme')).to_have_count(1)
            page.keyboard.press('Escape')
            expect(trigger).to_be_focused()
            expect(page.locator('.lab-switch nav')).to_be_hidden()
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),lab
        before=page.input_value('#scrub')
        print('Checking',lab,'at sample',before,flush=True)
        for theme,background,surface in [
            ('dark','rgb(9, 27, 30)','rgb(16, 37, 41)'),
            ('warm','rgb(255, 253, 247)','rgb(255, 254, 250)'),
            ('aqua','rgb(133, 206, 209)','rgb(251, 255, 255)'),
            ('earth','rgb(224, 157, 123)','rgb(255, 250, 244)'),
            ('sage','rgb(183, 195, 162)','rgb(253, 252, 245)'),
            ('contrast','rgb(255, 255, 255)','rgb(255, 255, 255)'),
            ('contrast-dark','rgb(0, 0, 0)','rgb(0, 0, 0)'),
            ('default','rgb(226, 230, 233)','rgb(255, 255, 255)')]:
            picker.select_option(theme)
            expect(page.locator('html')).to_have_attribute('data-theme',theme)
            expect(page.locator('body')).to_have_css('background-color',background)
            expect(page.locator('#motion details')).to_have_css('background-color',surface)
            if lab=='gl02' and theme=='dark':
                assert page.locator('#plot').evaluate('''canvas => {
                    const ctx = canvas.getContext('2d');
                    const pixels = ctx.getImageData(0,0,canvas.width,canvas.height).data;
                    return pixels.some((v,i) => i%4===0 && v===105 &&
                        pixels[i+1]===230 && pixels[i+2]===204 && pixels[i+3]===255);
                }''')
            # The high-contrast rules reach the page and the viewer, which has its own shadow root.
            strong=theme.startswith('contrast')
            assert page.locator('#motion details').evaluate('e => e.classList.contains("contrast")')==strong,(lab,theme)
            if lab!='gl07':
                width=page.locator('#motionTrace polyline').last
                if width.count():
                    expect(width).to_have_css('stroke-width','4px' if strong else '2.6px')
            assert not errors,(lab,theme,errors)
            expect(page.locator('#scrub')).to_have_value(before)
        page.get_by_role('button', name='Next sample',exact=True).click()
        assert not errors,(lab,errors)
        expect(page.locator('#scrub')).to_have_value(str(int(before)+1))
        if lab!='gl07':
            page.select_option('#metric','speed')
            expect(page.locator('#motionRead')).to_contain_text('mm/s')
        if lab not in ['gl07','scope']:
            page.select_option('#mode','audio')
            expect(page.locator('#heat')).to_be_visible()
            expect(page.locator('#motionTrace')).to_be_hidden()
            rates,sound,go=('#speed','#sound','#play') if editor else ('#rate','#withSound','#go')
            expect(page.locator(rates)).to_have_value('1')
            expect(page.locator(sound)).to_be_checked()
            for rate in ['1','.5','.25']:
                page.select_option(rates,rate)
                page.click(go)
                assert page.evaluate('window.starts.at(-1)')==[float(rate),True],(lab,rate)
                page.locator(sound).uncheck()
                page.click(go)
                assert page.evaluate('window.starts.at(-1)[0]')==float(rate)
                page.locator(sound).check()
            assert page.evaluate('window.starts.length')==3
        else:
            expect(page.locator('#audioToggle')).to_be_hidden()
        assert not errors,(lab,errors)
    page.set_input_files('#file',{'name':'test.csv','mimeType':'text/csv','buffer':b'time_ms,TT_x,TT_y\n0,0,0\n5,3,4\n10,6,8'})
    expect(page.locator('#status')).to_contain_text('3 samples')
    page.select_option('#metric','speed')
    expect(page.locator('#motionRead')).to_have_text('1000.00 mm/s')
    assert not errors,errors
    page.get_by_role('link',name='DANCE home').click()
    expect(page.locator('h1')).to_have_text('DANCE')
    browser.close()
print('PASS viewer controls, layout and recording import')
