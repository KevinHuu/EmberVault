"""Smoke tests for the single-file game. Requires Python Playwright and Chromium."""
from pathlib import Path
from shutil import which

from playwright.sync_api import sync_playwright


def check_game(page):
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    # Serve the built artifact in memory so the suite needs no server or network.
    html = Path(__file__).resolve().parents[1] / "EmberVault.html"
    page.route("http://localhost/game", lambda route: route.fulfill(path=html))
    page.goto("http://localhost/game")
    page.set_default_timeout(7000)
    js = page.evaluate
    click = page.click
    key = page.keyboard.press
    wait = page.wait_for_function

    # Check every reading entry and independently solve sampled math questions.
    for term in (0, 1):
        reading = js("""term => {
          const next=questionDeck('语文',term);
          return Array.from({length:30},next)
        }""", term)
        assert len({q['prompt'] for q in reading}) == 30
        math = js("""term => {
          const next=questionDeck('数学',term);
          return Array.from({length:1000},next)
        }""", term)
        for q in reading + math:
            assert len(set(q['options'])) == 3 and q['answer'] in q['options'] and q['hint']
        for q in math:
            prompt = q['prompt']
            parts = prompt.split()
            if '○' in prompt:
                a, b = int(parts[0]), int(parts[2].split('，')[0])
                answer = '＝' if a == b else '＜' if a < b else '＞'
            elif '挨着' in prompt:
                answer = int(parts[0]) + (1 if '后面' in prompt else -1)
            elif '个十' in prompt:
                answer = int(parts[0]) * 10 + int(parts[2])
            elif '，' in prompt:
                a, b, c, _ = prompt.split('，')
                answer = int(c) + int(b) - int(a)
            else:
                a, b = int(parts[0]), int(parts[2])
                answer = a + b if parts[1] == '+' else a - b
            assert str(answer) == q['answer'], q

    # Observe the actual randomized choice order without replacing any questions.
    js("""() => {
      const original=questionDeck;
      questionDeck=(...args)=>{
        const next=original(...args);
        return ()=>window.currentQuestion=next()
      }
    }""")

    def answer(title, miss=False):
        wait("study.blocked")
        assert title in page.inner_text('#quizTitle')
        q = js('window.currentQuestion')
        i = q['options'].index(q['answer'])
        if miss:
            age = js('age')
            key('Escape')
            key('m')
            key('p')
            for wrong in [(i+1) % 3, (i+2) % 3]:
                key(str(wrong+1))
                assert q['hint'] in page.inner_text('#feedback')
            assert js('study.blocked && mode==="play"') and js('age') == age
        key(str(i+1))
        assert js('document.querySelectorAll("#answers .right").length') == 1
        click('#claim')
        return q['subject']

    click('#learn')
    click('#area1')
    wait("near?.camp")
    key('e')
    first = answer('营地宝箱', True)
    click('#cancel')
    wait("near?.camp")
    key('e')
    wait("mode==='loot'")
    assert js('!study.blocked && JSON.parse(localStorage.emberStudyV1).all.total===1')
    click('.card')
    print('PASS question banks, mixed mode entry, hints, pause and chest reopening')

    # Skip the combat grind while exercising actual encounter and reward functions.
    js("""() => {
      rooms[1].done=true;enter(2);p.weapon=ammo(0);
      mobs=[];wave=totalWaves;step(.005)
    }""")
    assert js('p.weapon.q===0')
    assert answer('武器锻造') != first
    assert js('p.weapon.q===1')
    js("() => {here.items=[{kind:'weapon',x:p.x,y:p.y}];findNear();interact()}")
    answer('宝箱封印')
    assert js('here.items[0].used && here.items[1].kind==="drop"')
    js("""() => {
      for(const room of rooms.slice(1,12))room.done=true;
      enter(12);p.inv=100;
      window.boss=mobs.find(m=>m.boss);
      damage(boss,{dmg:99999})
    }""")
    answer('首领护盾 · Ⅰ')
    assert js('boss.stun>0 && boss.hp>0')
    js("() => {boss.stun=0;damage(boss,{dmg:99999})}")
    answer('首领护盾 · Ⅱ')
    assert js('boss.stun>0 && boss.rank===2 && boss.hp>0')
    print('PASS weapon upgrade, weapon chest and both boss shields')

    def fall():
        js("() => {p.inv=0;p.shield=0;p.hp=1;hurt();finish=.001;step(.01)}")

    fall()
    answer('余烬重燃')
    assert js('p.hp===3 && p.shield===p.cap && p.inv>0')
    fall()
    wait("mode==='end'")
    assert js('!study.blocked')
    click('#home')
    page.reload()
    click('#family')
    stats = js('JSON.parse(localStorage.emberStudyV1)')
    assert stats['all'] == {'total': 6, 'right': 5, '数学': 3, '语文': 3}
    assert stats['coins'] == 30 and len(stats['missed']) == 1
    assert stats['missed'][0]['prompt'] in page.text_content('#misses')
    for choice in ['数学', '下册', '轻松', '10 题', '10 分钟']:
        page.get_by_role('button', name=choice, exact=True).click()
    click('#familyDone')
    page.reload()
    click('#learn')
    assert '数学 · 下册' in page.inner_text('h1')
    click('#area1')
    js("() => {stage=5;clearRoom()}")
    assert js('!study.blocked && p.weapon.q===1')
    js("session=600")
    wait("mode==='end'")
    assert '休息' in page.inner_text('h1')
    print('PASS one revival, persisted report, reduced frequency and time limit')

    click('#home')
    click('#start')
    click('#area1')
    assert js('!study.enabled && !here.items.length')
    js("() => {stage=2;clearRoom();session=601;step(.01)}")
    assert js('!study.blocked && mode==="play" && p.weapon.q===1')
    assert js('JSON.parse(localStorage.emberStudyV1).all.total') == 6
    assert not errors, errors
    print('PASS free mode remains independent')


def check_touch(page):
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.add_init_script("""
      Object.defineProperty(window,'localStorage',{get(){throw new Error('storage blocked')}})
    """)
    html = Path(__file__).resolve().parents[1] / "EmberVault.html"
    page.route("http://localhost/game", lambda route: route.fulfill(path=html))
    page.goto("http://localhost/game")
    page.set_default_timeout(7000)
    page.tap('#family')
    assert '未能保存' in page.inner_text('#storage')
    for label in ['数学', '下册']:
        page.get_by_role('button', name=label, exact=True).tap()
    page.tap('#familyDone')
    page.evaluate("""() => {
      const original=questionDeck;
      questionDeck=(...args)=>{
        const next=original(...args);
        return ()=>{
          do {window.example=next()} while(!example.counters);
          return example
        }
      }
    }""")
    page.tap('#learn')
    page.tap('#area1')
    page.tap('#advance')
    question = page.evaluate('window.example')
    a, b, minus = (question['counters'][k] for k in ['a','b','minus'])
    i = question['options'].index(question['answer'])
    options = page.locator('#answers button')
    options.nth((i+1) % 3).tap()
    assert page.locator('.counters i').count() == (a if minus else a+b)
    assert page.locator('.removed' if minus else '.added').count() == b
    assert page.evaluate('document.getElementById("quiz").scrollWidth <= document.getElementById("quiz").clientWidth')
    options.nth(i).tap()
    page.tap('#claim')
    page.tap('.card')
    assert page.evaluate('mode==="play" && !study.blocked')
    assert not errors, errors
    print('PASS touch input, visual math hint and blocked storage')


if __name__ == '__main__':
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=which('chromium'))
        try:
            check_game(browser.new_page())
            check_touch(browser.new_page(viewport={'width': 375, 'height': 720}, has_touch=True))
        finally:
            browser.close()
