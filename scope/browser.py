"""Offline viewer smoke test with a real browser, including the shadow DOM."""
import json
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
    page.get_by_role('link',name='Vocal Tract').last.click()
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
            expect(page.locator('footer #labTheme')).to_have_count(1)
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),lab
        # The viewer draws just after it opens. Until then the slider shows its default, 50.
        expect(page.locator('#stamp')).not_to_be_empty()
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
        # The 3D view is offered only where the tract has a width.
        expect(page.locator('#mode option[value=solid]')).to_have_count(1 if lab in ['gl04','gl05','gl06'] else 0)
        if lab in ['gl04','gl05','gl06']:
            solid=page.locator('#solid')
            picture=lambda: solid.evaluate('c => c.toDataURL()')
            page.select_option('#mode','solid')
            expect(solid).to_be_visible()
            expect(page.locator('#scene')).to_be_hidden()
            views={}
            for name in ['Side','Front','Top','Angled']:
                button=page.locator('#angles').get_by_role('button',name=name,exact=True)
                button.click()
                expect(button).to_have_attribute('aria-pressed','true')
                views[name]=picture()
            assert len(set(views.values()))==4,lab
            solid.scroll_into_view_if_needed()
            box=solid.bounding_box()
            page.mouse.move(box['x']+100,box['y']+100)
            page.mouse.down()
            page.mouse.move(box['x']+160,box['y']+120)
            page.mouse.up()
            dragged=picture()
            assert dragged!=views['Angled'],lab
            expect(page.locator('#angles [aria-pressed=true]')).to_have_count(0)
            solid.press('ArrowLeft')
            assert picture()!=dragged,lab
            read=page.locator('#cutRead')
            expect(read).to_contain_text('Hard palate')
            page.locator('#cut').fill('40')
            expect(read).to_contain_text('Pharynx')
            before_theme=picture()
            picker.select_option('dark')
            assert picture()!=before_theme,lab
            picker.select_option('default')
            for width in [390,1200]:
                page.set_viewport_size({'width':width,'height':850})
                assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),lab
            page.select_option('#mode','anatomy')
            expect(page.locator('#scene')).to_be_visible()
            expect(solid).to_be_hidden()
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
    # Each simulation page compares itself with speakers, on phones too.
    page.set_viewport_size({'width':390,'height':850})
    for lab,rows in {'gl02':6,'gl03':6,'gl04':5,'gl05':5}.items():
        page.goto((root/lab/'index.html').as_uri())
        expect(page.locator('#evidence tbody tr')).to_have_count(rows)
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),lab
    for lab in ['gl02','gl03','gl04','gl05','gl06','gl07','gl08','gl09','gl10','scope']:
        page.goto((root/lab/'index.html').as_uri())
        if lab=='gl06':
            page.click('#views button[data-show=details]')
        note=page.locator('#evidence')
        expect(note.locator('summary')).to_have_text('How far can you trust this?')
        expect(note.locator('p').first).to_be_hidden()
        note.locator('summary').click()
        expect(note.locator('p').first).to_be_visible()
        # It is the last panel, and every source it names is in its reference list.
        assert page.evaluate("[...document.querySelectorAll('details')].at(-1).id")=='evidence',lab
        assert page.evaluate("(()=>{const n=document.querySelector('#evidence'),r=[...n.querySelectorAll('li a')].map(a=>a.href);return r.length>0&&[...n.querySelectorAll('a[href*=\"doi.org\"]')].every(a=>r.includes(a.href))})()"),lab
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),lab
    page.goto((root/'gl02'/'index.html').as_uri())
    expect(page.locator('#reach rect')).to_have_count(9)
    page.goto((root/'gl03'/'index.html').as_uri())
    expect(page.locator('#pushTable tbody tr').nth(1)).to_contain_text('Released')
    expect(page.locator('#pushTable tbody tr').nth(1).locator('td').nth(2)).to_have_text('0')
    page.goto((root/'gl07'/'index.html').as_uri())
    expect(page.locator('#dotsTip circle')).to_have_count(8)
    page.locator('#dotsLip .pick').nth(5).click()
    expect(page.locator('#speaker')).to_have_value('18')
    expect(page.locator('#native')).to_contain_text('French only')
    page.select_option('#account','hold')
    expect(page.locator('#result')).to_contain_text('still frame')
    page.select_option('#account','setting')
    page.locator('#pause').fill('150')
    expect(page.locator('#result')).to_contain_text('never gets a chance')
    page.select_option('#sounds','Rounded vowel → spread vowel')
    expect(page.locator('#olip0')).to_have_text('6 mm')
    with page.expect_download() as saved:
        page.click('#save')
    kept=json.loads(Path(saved.value.path()).read_text())
    assert kept['schema']=='dance.setting/2' and kept['p']['pause']==150
    page.click('#reset')
    expect(page.locator('#pause')).to_have_value('600')
    page.set_input_files('#file',{'name':'run.json','mimeType':'application/json','buffer':json.dumps(kept).encode()})
    expect(page.locator('#pause')).to_have_value('150')
    page.set_input_files('#file',{'name':'old.json','mimeType':'application/json','buffer':json.dumps({'schema':'dance.setting/1'}).encode()})
    expect(page.locator('#status')).to_contain_text('earlier version')
    expect(page.locator('#predicted tbody tr')).to_have_count(5)
    expect(page.locator('#predicted tbody tr').nth(3)).to_contain_text('Undecided')
    expect(page.locator('#twelve tbody tr')).to_have_count(12)
    expect(page.locator('#rounded tbody tr')).to_have_count(3)
    expect(page.locator('#verdict')).to_contain_text('further forward in French')
    # With French schwa rounded, the tie moved from 100% to 80% of the English lip movement.
    page.select_option('#carry','own')
    expect(page.locator('#verdict')).to_contain_text('further forward in French')
    page.locator('#french').fill('80')
    expect(page.locator('#verdict')).to_contain_text('about even')
    page.locator('#french').fill('60')
    expect(page.locator('#verdict')).to_contain_text('further forward in English')
    page.locator('#pause').fill('900')
    page.locator('#lean').fill('30')
    expect(page.locator('#result')).to_contain_text('plus a lean')
    page.select_option('#measure','tip')
    expect(page.locator('#pulls rect')).to_have_count(10)
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
    assert not errors,errors
    page.goto((root/'scope'/'index.html').as_uri())
    page.set_input_files('#file',{'name':'test.csv','mimeType':'text/csv','buffer':b'time_ms,TT_x,TT_y\n0,0,0\n5,3,4\n10,6,8'})
    expect(page.locator('#status')).to_contain_text('3 samples')
    page.select_option('#metric','speed')
    expect(page.locator('#motionRead')).to_have_text('1000.00 mm/s')
    assert not errors,errors
    page.get_by_role('button',name='DANCE menu').click()
    page.get_by_role('link',name='Home',exact=True).click()
    expect(page.locator('h1')).to_have_text('DANCE')
    browser.close()
print('PASS viewer controls, layout and recording import')
