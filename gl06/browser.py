"""Score editor layout and tasks in a real browser. gl05/browser.py covers the handoff and file errors."""
from pathlib import Path
import json
from playwright.sync_api import sync_playwright, expect

HERE=Path(__file__).resolve().parent
ALIGNED="""() => {
    // Lanes, ruler, plot and cursor must share one scale.
    const box=s=>document.querySelector(s).getBoundingClientRect();
    const lane=box('.lane'), plot=box('#trace'), needle=box('#needle'), seek=box('#seek');
    const rate=lane.width/View.span(), t=+document.getElementById('seek').value;
    const thumb=seek.left+7+(seek.width-14)*t/document.getElementById('seek').max;
    const blocks=[...document.querySelectorAll('.block')].map(b => {
        const start=+b.title.split(' · ')[1].split(' ')[0];
        return b.getBoundingClientRect().left-(lane.left+start*rate);
    });
    return [lane.left-plot.left, lane.width-plot.width, needle.left-(lane.left+t*rate), thumb-needle.left, ...blocks]
        .every(d => Math.abs(d)<1);
}"""

with sync_playwright() as pw:
    browser=pw.chromium.launch()
    page=browser.new_page(viewport={'width':1280,'height':720})
    page.add_init_script("""{
        window.starts=[];
        const start=AudioBufferSourceNode.prototype.start;
        AudioBufferSourceNode.prototype.start=function(...args){
            const result=start.apply(this,args);
            window.starts.push([this.playbackRate.value,args[1]]);
            return result;
        };
    }""")
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    url=(HERE/'index.html').as_uri()
    page.goto(url)
    inside=lambda s:page.locator(s).evaluate("e=>{const b=e.getBoundingClientRect();return b.top>=0&&b.bottom<=innerHeight&&b.width>0}")
    def saved():
        page.wait_for_timeout(120)
        with page.expect_download() as dl:
            page.click('#save')
        return json.loads(dl.value.path().read_text())

    # Move one onset by 20 ms. The block, field, trace and Play stay on the first screen.
    original=saved()
    tip=next(i for i,e in enumerate(original['events']) if e['track']=='tip')
    block=f'[data-event="{tip}"]'
    page.locator(block).focus()
    page.keyboard.press('Enter')
    for _ in range(4):
        page.keyboard.press('ArrowRight')
    start=original['events'][tip]['start']+20
    expect(page.locator('#start')).to_have_value(str(start))
    expect(page.locator('#state')).to_have_text('Edited')
    expect(page.locator('#difference')).to_contain_text('Tip 1.41')
    expect(page.locator('path.opened')).to_have_count(1)
    expect(page.locator('.was')).to_have_count(1)
    for part in [block,'#start','#trace','#play','#shape','#stats','.foot:not(#evidence)']:
        assert inside(part),part
    assert page.evaluate(ALIGNED)
    # A wider font must not make the title bar taller, even with every button on show.
    wide=page.add_style_tag(content='body *{letter-spacing:.09em!important}')
    assert page.locator('#restore').is_visible() and page.locator('.title').evaluate('e=>e.offsetHeight')==46
    wide.evaluate('e=>e.remove()')
    edited=saved()
    assert edited['events'][tip]=={**original['events'][tip],'start':start}
    page.uncheck('#compare')
    expect(page.locator('path.opened')).to_have_count(0)
    page.check('#compare')

    # Play from the cursor at each speed, then without sound.
    for rate in ['1','.5','.25']:
        page.evaluate('View.seek(200)')
        page.select_option('#speed',rate)
        page.click('#play')
        assert page.evaluate('window.starts.at(-1)')==[float(rate),.2]
        page.click('#play')
    count=page.evaluate('window.starts.length')
    page.uncheck('#sound')
    expect(page.locator('#soundText')).to_have_text('Sound off')
    page.evaluate('View.seek(200)')
    page.select_option('#speed','1')
    page.click('#play')
    page.wait_for_function("document.getElementById('seek').valueAsNumber===+document.getElementById('seek').max")
    assert page.evaluate('window.starts.length')==count
    expect(page.locator('#play')).to_have_text('▶ Play from 0 ms')
    page.check('#sound')

    page.click('#undo')
    assert page.input_value('#start')==str(start-5)
    page.click('#restore')
    expect(page.locator('#state')).to_have_text('As opened')
    assert saved()==original

    # Scrub in the plot. The position survives a theme change.
    box=page.locator('#trace').bounding_box()
    page.mouse.click(box['x']+box['width']/2,box['y']+40)
    expect(page.locator('#seek')).to_have_value('300')
    for theme in ['aqua','warm','sage','earth','dark','contrast','contrast-dark','default']:
        page.locator('#labTheme select').select_option(theme)
        expect(page.locator('#seek')).to_have_value('300')
        assert page.evaluate(ALIGNED),theme
    page.click('#asGap')
    expect(page.locator('#tube')).to_be_visible()
    page.click('#asShape')

    # The movement viewer opens on request and has no second Play button.
    expect(page.locator('#scene')).to_be_hidden()
    page.click('#expand')
    expect(page.locator('#scene')).to_be_visible()
    expect(page.locator('#go')).to_be_hidden()
    expect(page.locator('#scrub')).to_have_value('300')
    assert inside('#play')

    # A long, crowded score keeps the same scale and marks where data ends.
    crowded={**original,'origin':None,'events':[{'track':t,'start':s,'duration':300,'target':5}
        for t in ('lip','tip','body') for s in (0,100,200,1500)]}
    page.set_input_files('#file',{'name':'crowded.json','mimeType':'application/json','buffer':json.dumps(crowded).encode()})
    expect(page.locator('.block')).to_have_count(12)
    expect(page.locator('#origin')).to_contain_text('crowded.json')
    assert page.evaluate(ALIGNED)
    assert saved()==crowded

    for width,height in [(1440,900),(1024,768),(640,360),(390,844),(320,640)]:
        page.set_viewport_size({'width':width,'height':height})
        page.goto(url)
        for view in ['score','tract','details'] if width<=820 else ['score']:
            if width<=820:
                page.click(f'[data-show={view}]')
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),(width,view)
            assert inside('#play'),(width,view)
        if width<=820:
            page.click('[data-show=score]')
        page.wait_for_function(ALIGNED)
    # Expand keeps Play in view, including in short windows.
    for width,height in [(1280,720),(1440,900),(1024,768),(900,600)]:
        page.set_viewport_size({'width':width,'height':height})
        page.goto(url)
        page.click('#expand')
        expect(page.locator('#scene')).to_be_visible()
        assert inside('#play'),(width,height)
    page.set_viewport_size({'width':390,'height':844})
    page.goto(url)
    page.locator(block).click()
    for part in [block,'#start','#trace','#play']:
        assert inside(part),part
    page.click('[data-step=start][value="1"]')
    expect(page.locator('#start')).to_have_value(str(original['events'][tip]['start']+5))
    page.click('[data-step=target][value="1"]')
    expect(page.locator('#target')).to_have_value('14')
    page.click('[data-step=target][value="1"]')
    expect(page.locator('#target')).to_have_value('14')
    page.click('#fileMenu')
    assert saved()['events'][tip]['target']==14
    expect(page.locator('#files')).to_be_hidden()
    page.click('[data-show=tract]')
    expect(page.locator('#shape')).to_be_visible()
    expect(page.locator('#plot')).to_be_hidden()
    assert not errors,errors
    browser.close()
print('PASS score editor task, alignment, playback, comparison, viewer, files and phone layout')
