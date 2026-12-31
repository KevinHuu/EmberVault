"""Exercise the built offline game with Python Playwright and Chromium."""
from pathlib import Path
from shutil import which

from playwright.sync_api import sync_playwright

GAME = Path(__file__).resolve().parents[1] / "EmberVault.html"

# Advance combat with the normal simulation and shorten each wave by removing
# surviving enemies. Test the sealed doorway through actual movement.
CLEAR_FLOOR = """() => {
 const check=(ok,msg)=>{if(!ok)throw Error(msg)};
 const boss=rooms[12], parent=boss.doors[0].to;
 check(boss.doors.length===1 && visibleRoom(boss),'boss location');
 check(rooms.reduce((n,o)=>n+o.doors.length,0)>=30,'missing loops');
 check(new Set(rooms.map(o=>o.col+4*o.row)).size===13,'overlapping rooms');
 for(const o of rooms.slice(1)){
  check(o.doors.some(d=>d.to===o.id-1),'broken complete walk');
  for(const {x,y,to} of o.doors){
   check(Math.abs(x)+Math.abs(y)===1&&rooms[to].doors.some(d=>d.to===o.id&&d.x===-x&&d.y===-y),'bad corridor')
  }
 }
 for(const o of rooms){
  let id=o.id;
  for(let i=0;i<12&&id!==12;i++){
   const d=rooms[id].doors.find(d=>d.to===rooms[id].bossExit);
   check(d,'missing route');id=d.to
  }
  check(id===12,'route loop')
 }
 enter(12);check(room===0,'early boss entry');
 window.tryDoor=()=>{
  const d=here.doors.find(d=>d.to===12);
  p.x=360+d.x*339;p.y=d.y===1?368:d.y===-1?65:215;
  walkMap(d.x*140,d.y*140)
 };
 const encountered=new Set();
 for(let i=1;i<12;i++){
  const door=here.doors.find(d=>d.to===here.guide);
  check(door&&door.to===i,'guide backtracked');
  p.x=360+door.x*339;p.y=door.y===1?368:door.y===-1?65:215;
  walkMap(door.x*140,door.y*140);
  check(room===i,'wrong destination');
  toggleAtlas();check(!document.querySelector('[data-warp]'),'combat warp');toggleAtlas();
  check(stage===i&&mobs.length>0&&!mobs.some(m=>m.boss),'regular room');
  p.inv=100;p.weapon.cd=100;
  for(let pass=0;pass<totalWaves&&!cleared;pass++){
   for(let k=0;k<(i===7?480:4);k++)step(1/120);
   check(mobs.every(m=>Number.isFinite(m.x+m.y+m.hp+m.cd)),'enemy state');
   draw();
   mobs=[];step(.005);
   if(waveTimer>0){
    const trap=here.traps[0],clock=trap.clock;
    step(.01);draw();
    check(trap.clock!==clock,'traps between waves');
    while(waveTimer>0)step(1/120);
    check(mobs.length>0,'wave spawn');
    const elite=mobs.find(m=>m.elite);
    if([4,8,11].includes(i)&&wave===totalWaves){
      check(elite&&elite.strong===(i===11)&&elite.elite.chapter===chapter,'elite tier');
      encountered.add(elite.elite.id)
    }else check(!elite,'unexpected elite')
   }
  }
  check(p.weapon.q===1&&progress()===i,'weapon or progress');
  if(i===parent&&i<11){
   tryDoor();check(mode==='play'&&!inHall()&&room===parent,'sealed corridor')
  }
 }
 check(encountered.size===3,'distinct elites');
 toggleAtlas();document.querySelector('[data-warp="0"]').click();
 check(mode==='play'&&room===0&&progress()===11&&here.guide===here.bossExit,'camp warp');
 toggleAtlas();document.querySelector('[data-warp="11"]').click();
 check(room===parent&&here.guide===12,'boss shortcut');
 tryDoor();check(mode==='bossGate'&&!boss.seen,'boss prompt')
}"""

BEAT_BOSS = """() => {
 const boss=mobs.find(m=>m.boss);
 if(stage!==12||!boss)throw Error('boss missing');
 p.inv=100;p.weapon.cd=100;
 for(const ratio of [1,.55,.23]){
  boss.hp=boss.max*ratio;
  for(let i=0;i<520;i++)step(1/120);
  draw()
 }
 if(boss.rank!==2||!Number.isFinite(boss.x+boss.y))throw Error('boss phases');
 damage(boss,{id:-1,dmg:boss.max,c:'#fff'});step(.01);
 for(let n=0;n<180&&mode==='play';n++)step(1/120);
 if(mode!=='play'||!cleared||progress()!==12||near?.q!==4||!near.boss||
    here.items.filter(o=>o.boss).length!==1)throw Error('boss chest missing');
}"""

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which("chromium") or which("chrome"))
    page = browser.new_page(viewport={"width": 1024, "height": 600}, has_touch=True)
    page.set_default_timeout(30000)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.route("http://localhost/game", lambda route: route.fulfill(path=GAME))
    page.goto("http://localhost/game")
    js = page.evaluate
    js("localStorage.emberClearedChapters='5'")
    page.reload()
    page.click("#start")
    assert page.locator(".region:disabled").count() == 4
    page.keyboard.press("5")
    assert js("mode==='loadout'&&!localStorage.emberClearedChapters")
    for i in (0,2,3,4,1):
        page.click(f'[data-level="{i}"]')
        assert js("difficulty") == i
    page.click("#area1")
    titles = set()
    for area in range(1, 6):
        page.wait_for_function(f"playing?.name==={area} && playing.source.loop")
        titles.add(js("themeInfo[chapter].name"))
        if area == 1:
            assert js("mode==='play' && p.skill===0")
            js("p.weapon=ammo(18);learnTalent(0)")
        else:
            assert page.locator(".skillChoice").count() == area
            assert js("Number($('.skillChoice').dataset.skill)") == area - 1
            equipped = js("p.skill")
            assert page.is_disabled("#reviewSkill")
            page.keyboard.press("1")
            assert js("mode==='skills'") and js("p.skill") == equipped
            page.click("#reviewSkill")
            assert js("mode==='skillConfirm'") and js("p.skill") == equipped
            page.click("#reselect")
            page.click(".skillChoice")
            page.click("#reviewSkill")
            page.click("#equip")
            assert js("p.skill") == area - 1
        assert js("[p.weapon.id,p.weapon.q,p.talents.length]") == [18, 1, 1]
        js("shoot()")
        assert js("shotBuffers[2].duration>0")
        page.keyboard.press("m")
        assert "封印" in page.inner_text("#overlay")
        page.click("#exitAtlas")
        page.keyboard.press("q")
        assert js("!readyAt()")
        page.keyboard.press("Space")
        assert js("readyAt()>session && ability.disabled")
        js(CLEAR_FLOOR)
        assert "第 12 室" in page.inner_text("#overlay")
        page.click("#prepare")
        assert js("mode==='play' && !inHall() && !rooms[12].seen")
        js("tryDoor()")
        page.click("#challenge")
        js(BEAT_BOSS)
        page.click("#advance")
        assert js("mode==='loot' && choices.length===3 && choices.every(c=>c.c===inks[4])")
        if area==5:
            page.click('[data-i="1"]')
            assert js("p.weapon.q===4 && here.items.find(o=>o.boss).used")
            js("p.x=here.items.find(o=>o.boss).x>360?150:565;findNear()")
        else:
            page.click("#cancel")
        page.wait_for_function("near?.kind==='leave'")
        page.click("#advance")
        print("Passed", area)
        if area < 5:
            page.click("#cross")
    fresh = """mode==='play' && chapter===1 && room===0 && progress()===0 &&
        p.skill===0 && !readyAt() && !p.talents.length && !ally && !kills && !score &&
        p.weapon.id===0 && p.weapon.q===0 && p.hp===6 && p.shield===2"""
    assert len(titles) == 5 and js("mode==='end'&&!p&&!rooms.length")
    page.click("#retry")
    assert js(fresh)
    js("""() => {
      chapter=3;learnTalent(1);p.weapon=ammo(7);score=425;kills=9;
      enter(1);p.inv=p.shield=0;p.hp=1;hurt()
    }""")
    page.wait_for_selector("#retry")
    assert js("!p && !rooms.length && !localStorage.emberClearedChapters")
    page.click("#retry")
    assert js(fresh)
    js("chapter=4;learnTalent(14);p.weapon=ammo(3);score=450")
    page.click("#pause")
    page.click("#restart")
    page.click("#again")
    assert js(fresh)
    page.click("#pause")
    page.click("#home")
    assert js("!p&&!rooms.length")
    page.set_viewport_size({"width": 390, "height": 844})
    page.tap("#start")
    page.tap("#area1")
    position = page.locator("#ability").bounding_box()
    assert position["x"] > 260 and position["y"] > 550
    page.tap("#ability")
    assert js("ability.disabled && readyAt()>session")
    js("chapter=4;learnTalent(19)")
    page.reload()
    page.click("#start")
    assert page.locator(".region:disabled").count() == 4
    page.click("#area1")
    assert js(fresh)
    page.tap("#autoFire")
    page.tap("#fire")
    page.wait_for_function("!autoFire && p.weapon.n<12")
    page.tap("#statsButton")
    assert js("mode==='sheet' && document.querySelector('.gear').textContent.includes(guns[0].name)")
    page.tap("#sheetClose")
    page.keyboard.press("g")
    assert js("autoFire && mode==='play'")
    print("Passed restart, death, victory, exit, reload and mobile")
    js((GAME.parent / "tests/combat.js").read_text())
    assert not errors, errors
    print("Passed combat checks")
    js((GAME.parent / "tests/elements.js").read_text())
    print("Passed elite AI, rewards, elemental reactions and conditions")
    js((GAME.parent / "tests/pursuit.js").read_text(encoding="utf-8"))
    print("Passed 15 elite pursuit sets, rage chains, timing and interrupts")
    js((GAME.parent / "tests/rewards.js").read_text(encoding="utf-8"))
    print("Passed chests, traits, controls and difficulty")
    page.tap("#practice")
    page.select_option("#labFamily","1")
    page.select_option("#labGun","17")
    assert not page.locator("#labGrade").count()
    assert js("document.getElementById('fixedQuality').textContent===grades[2]")
    page.select_option("#labSkill","4")
    page.tap('[data-tab="1"]')
    page.tap('[data-perk="16"]')
    page.tap('[data-tab="2"]')
    page.select_option("#labTarget","e1")
    page.tap("#test-strong")
    page.tap("#test-rage")
    page.tap("#labApply")
    assert js("lab.rage && mobs[0].enraged")
    assert js("lab.strong && lab.target==='e1' && p.perks.lightning && p.skill===4 && p.weapon.id===17 && p.weapon.q===2")
    page.wait_for_function("lab.total>0")
    page.tap("#labEdit")
    page.tap("#labExit")
    page.click("#start")
    page.click("#area1")
    assert js(fresh) and js("!lab&&!('element' in p.weapon)")
    assert not errors, errors
    print("Passed touch practice configuration and isolation")
    js((GAME.parent / "tests/armory.js").read_text(encoding="utf-8"))
    assert not errors, errors
    print("Passed 72 weapon firing simulations, damage, silhouettes and route templates")
    browser.close()
