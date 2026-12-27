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
 const depth=[0];
 for(const o of rooms.slice(1)){
  const back=o.doors.filter(d=>d.to<o.id);
  check(back.length===1,'disconnected room');
  depth.push(depth[back[0].to]+1)
 }
 check(depth[12]===Math.max(...depth),'boss depth');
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
 for(let i=1;i<12;i++){
  enter(i);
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
    check(mobs.length>0,'wave spawn')
   }
  }
  check(p.weapon.q===1&&progress()===i,'weapon or progress');
  if(i===parent&&i<11){
   tryDoor();check(mode==='play'&&!inHall()&&room===parent,'sealed corridor')
  }
 }
 enter(parent);tryDoor();check(mode==='bossGate'&&!boss.seen,'boss prompt')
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
 if(completedMaps!==chapter||progress()!==12)throw Error('map unlock')
}"""

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which("chromium"))
    page = browser.new_page(viewport={"width": 1024, "height": 600}, has_touch=True)
    page.set_default_timeout(7000)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.route("http://localhost/game", lambda route: route.fulfill(path=GAME))
    page.goto("http://localhost/game")
    js = page.evaluate
    page.click("#start")
    page.click("#area1")
    titles = set()
    for area in range(1, 6):
        page.wait_for_function(f"playing?.name==={area} && playing.source.loop")
        titles.add(js("themeInfo[chapter].name"))
        assert page.locator(".skillChoice").count() == area * 2
        assert js("Number($('.skillChoice').dataset.skill)") == (area - 1) * 2
        page.click(".skillChoice")
        if area == 1:
            js("p.weapon=ammo(2,1)")
        assert js("[p.weapon.id,p.weapon.q]") == [2, 1]
        js("shoot()")
        assert js("shotBuffers[2].duration>0")
        page.keyboard.press("m")
        assert "封印" in page.inner_text("#overlay")
        page.click("#exitAtlas")
        page.keyboard.press("q")
        assert js("p.readyAt>session && ability.disabled")
        js(CLEAR_FLOOR)
        assert "第 12 室" in page.inner_text("#overlay")
        page.click("#prepare")
        assert js("mode==='play' && !inHall() && !rooms[12].seen")
        js("tryDoor()")
        page.click("#challenge")
        js(BEAT_BOSS)
        print("Passed", area, js("themeInfo[chapter].name"))
        if area < 5:
            page.click("#cross")
    assert len(titles) == 5 and js("mode==='end'")
    page.reload()
    assert js("completedMaps===5")
    page.click("#start")
    page.click("#area1")
    assert page.locator(".skillChoice").count() == 10
    js("show('menu')")
    page.set_viewport_size({"width": 390, "height": 844})
    page.tap("#start")
    page.tap("#area5")
    page.tap('[data-skill="1"]')
    position = page.locator("#ability").bounding_box()
    assert position["x"] > 260 and position["y"] > 550
    js("p.shield=0")
    page.tap("#ability")
    assert js("p.shield===p.cap && p.inv>1 && ability.disabled")
    js("""() => {
      enter(1);
      for(let id=0;id<skills.length;id++){
        mobs=[];shots=[];p.skill=id;p.readyAt=0;p.hp=2;
        spawn('K',370,215);spawn('a',420,215);
        hostile(mobs[0],0,75);const boss=mobs[0];
        castSkill();const remaining=shots.length;
        castSkill();
        if(remaining!==shots.length||p.readyAt!==session+skills[id].cd)throw Error('cooldown');
        if(![boss.hp===boss.max-160,!remaining,boss.frozen===1.5,remaining===9,
             boss.hp===boss.max-130,p.frenzy===session+6,p.hp===5,boss.thorns===5,
             !remaining&&boss.frozen===4,boss.hp===boss.max-240][id])throw Error(skills[id].name);
        draw()
      }
    }""")
    assert not errors, errors
    print("Passed skill effects, cooldowns, touch controls and saved unlocks")
    browser.close()
