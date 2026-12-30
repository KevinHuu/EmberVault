() => {
 const check=(condition,name)=>{if(!condition)throw Error(name)};
 const random=Math.random;
 const openRune=k=>{forge();document.querySelector('[data-rune="'+k+'"]').click()};
 try{
  begin();
  openRune('火');$('#applyRune').click();
  check(runeLevel(p.weapon)===1&&!p.freeForge,'free rune');
  openRune('火');check(mode==='forge','missing crystals');
  p.crystals['火']=3;
  openRune('火');$('#applyRune').click();
  check(runeLevel(p.weapon)===2&&p.crystals['火']===2,'second level');
  openRune('火');$('#reselect').click();
  check(p.crystals['火']===2&&runeLevel(p.weapon)===2,'cancel upgrade');
  openRune('火');$('#applyRune').click();
  check(runeLevel(p.weapon)===3&&p.crystals['火']===0,'third level');
  p.crystals['火']=10;
  openRune('火');check(mode==='forge'&&p.crystals['火']===10,'level cap');
  show('play');
  for(const strong of [false,true])for(const e of elites){
   here.items=[];here.hearts=[];p.crystals={};
   const m=spawnElite(e.id,500,215,strong);
   Math.random=()=>.99;
   damage(m,{id:-1,c:'#fff',dmg:m.hp});damage(m,{id:-1,c:'#fff',dmg:1});
   Math.random=random;
   const box=here.items[0];
   check(here.items.length===1&&box.kind==='chest'&&box.q===(strong?4:3),'guaranteed chest '+e.id);
   check(!blocks.some(b=>overlaps(box.x,box.y,18,b)),'reachable');
   mobs=[];near=box;interact();
   const pool=choices.map(c=>c.gun).join();
   check(choices.length===3&&guns[choices[1].gun].family!==guns[choices[2].gun].family,'distinct choices');
   $('#cancel').click();near=box;interact();
   check(!box.used&&pool===choices.map(c=>c.gun).join(),'stable chest');
   const before=p.crystals['火']||0,old=p.weapon,slot=e.id%3;
   choose(slot);near=box;interact();
   check(mode==='play'&&box.used&&p.crystals['火']===before+1,'claim once');
   check(p.weapon.q>=box.q,'quality');
   if(slot){
    near=here.items.find(o=>o.kind==='drop'&&o.weapon===old);
    interact();choose(0)
   }
   check(p.weapon===old&&runeLevel(p.weapon)===3,'bound to weapon')
  }
  p.crystals['水']=1;openRune('水');$('#applyRune').click();
  check(p.weapon.element==='水'&&runeLevel(p.weapon)===1&&!p.crystals['水'],'reset on overwrite');
  for(const element of runes)for(const level of [1,2,3]){
   applyPractice({target:'dummy',element,runeLevel:level,gun:0,grade:0,talents:[],skill:0,safe:true});
   shoot();
   check(shots[0].runeLevel===level,'shot snapshot');
   Math.random=()=>.01;
   const m=mobs[0],hp=m.hp;
   const hit=()=>applyElements(m,{element,runeLevel:level,base:100,volley:{}},100);
   hit();
   if(element==='冰')for(let i=1;i<4;i++)hit();
   if(element==='毒')for(let i=1;i<5;i++)hit();
   if(element==='毒')check(Math.abs(m.poison.power-(level===1?5:8))<.01,'poison scaling');
   if(element==='冰')check((m.freezeUntil>session)===(level>1),'freeze threshold');
   if(element==='水'){
    check(m.wetPower===(level===1?.2:.3),'wet scaling');
    check(impactPower(m,{element,runeLevel:level,dmg:100})===(level===3?120:100),'wave')
   }
   const bonus={火:60,雷:70,冰:100,毒:80,水:0}[element];
   check(hp-m.hp===(level===3?bonus:0),'mastery '+element+level);
   if(level===3&&(element==='火'||element==='毒')){
    hit();check(hp-m.hp===bonus,'proc cooldown')
   }
   Math.random=random
  }
  show('menu')
 }finally{Math.random=random}
}
