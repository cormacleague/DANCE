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
    page.wait_for_selector('#read:not(:empty)')
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')


with sync_playwright() as pw:
    browser = pw.chromium.launch()
    page = browser.new_page(viewport={'width': 390, 'height': 844})
    page.set_default_timeout(5000)
    errors = []
    page.on('pageerror', lambda exc: errors.append(str(exc)))
    open_lab('gl02')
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
    assert data['parameters'] == dict(cost=3, lag=-50, duration=100)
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
        assert a[:7] == b[:7] and len(a) == len(b) == 15, (i, a, b)
        for col in range(7, 15):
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
    page.click('a[href="../gl02/index.html"]')
    expect(page.locator('h1')).to_have_text('Boundary timing')
    assert not errors, errors
    browser.close()
print('PASS browser controls, presets, export semantics and saved runs')
