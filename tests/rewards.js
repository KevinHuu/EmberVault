() => {
 const check=(condition,name)=>{if(!condition)throw Error(name)};
 const random=Math.random;
 try{
  begin();
  check(new Set(guns.map(w=>w.name)).size===72,'unique model names');
  for(const [name,q] of [['小手枪',0],['赤铜左轮',2],['紫电手炮',3]]){
   const id=guns.findIndex(w=>w.name===name);
   check(id>=0&&guns[id].q===q&&ammo(id).q===q,'fixed grade '+name)
  }
  check(gradeIds.flat().length===guns.length&&new Set(gradeIds.flat()).size===guns.length,'one pool per model');
  for(const [q,ids] of gradeIds.entries()){
   check(ids.length>0,'empty grade');
   for(const [i,id] of ids.entries()){
    Math.random=()=>(i+.5)/ids.length;
    const s=dropWeapon(q);
    check(s.id===id&&s.q===q&&guns[id].q===q,'fixed drop '+id);
    check(powerOf(s)===round(guns[id].dmg*(1+q*.24)),'damage '+id);
    if(q<2)continue;
    p.weapon=s;
    const chest={kind:'chest',q};
    const loot=treasureChoices(chest);
    check(loot.length===3&&new Set(loot.map(c=>guns[c.gun].family)).size===3,'three families '+id);
    check(loot.every(c=>c.gun!==id&&guns[c.gun].q===q&&c.name===grades[q]+guns[c.gun].name),'matching chest '+id)
   }
  }
  p.weapon=ammo(0);Math.random=random;
  check(!here.items.some(o=>o.kind==='forge')&&!('crystals' in p),'no forge');
  for(const strong of [false,true])for(const e of elites){
   here.items=[];here.hearts=[];
   const m=spawnElite(e.id,500,215,strong);
   Math.random=()=>.99;
   damage(m,{id:-1,c:'#fff',dmg:m.hp});damage(m,{id:-1,c:'#fff',dmg:1});
   Math.random=random;
   const box=here.items[0];
   check(here.items.length===1&&box.q===4,'guaranteed chest '+e.id);
   check(!blocks.some(b=>overlaps(box.x,box.y,18,b)),'reachable');
   mobs=[];near=box;interact();
   const pool=choices.map(c=>c.gun).join();
   check(new Set(choices.map(c=>guns[c.gun].family)).size===3,'distinct choices');
   $('#cancel').click();near=box;interact();
   check(!box.used&&pool===choices.map(c=>c.gun).join(),'stable chest');
   const old=p.weapon,quality=old.q;
   choose(e.id%3);near=box;interact();
   check(mode==='play'&&box.used&&p.weapon.q===box.q,'claim once');
   const id=p.weapon.id;
   shots=[];fireTap=true;step(.01);
   check(p.weapon.turn===1,'test fire after swap');
   near=here.items.find(o=>o.kind==='drop'&&o.weapon===old);
   interact();choose(0);
   check(p.weapon===old&&old.q===quality,'unchanged old gun')
  }
  near={kind:'chest',x:340,y:215};interact();choose(0);
  check(p.weapon.q===0&&p.cap===3,'supplies do not upgrade weapon');
  const oldDrift=[3.4,4.8,2.9,5.6,5.2,1.65,2.4,2.1];
  check(oldDrift.every((d,i)=>Math.abs(deviationDegrees[i]-d*1.3)<1e-8),'spread');
  for(const [id,w] of guns.entries()){
   if(w.family===3)check(w.dmg===round([9,18,7,11,13,10,8,22][w.variant]*.8),'machine gun '+id);
   check(w.trait&&w.desc.includes(w.trait),'trait '+id)
  }
  let previous=0,bossHp=0;
  for(chapter=1;chapter<=5;chapter++){
   stage=1;wave=1;mobs=[];
   const pack=encounter();
   check(pack.length===(chapter===1?1:2)&&pack[0].length===7+chapter,'opening wave');
   for(const c of pack.join(''))spawn(c,300,200);
   const sum=mobs.reduce((n,m)=>n+m.hp,0);
   check(sum>previous,'increasing opening pressure '+chapter);previous=sum;
   stage=12;spawn('K',400,210);
   check(mobs.at(-1).hp>bossHp,'boss scaling');bossHp=mobs.at(-1).hp
  }
  begin();enter(1);blocks=[];mobs=[];here.traps=[];
  spawn('s',p.x+80,p.y);
  autoFire=false;step(.01);
  check(lock&&shots.length===0,'aim without firing');
  keys.KeyJ=true;step(.01);check(shots.some(b=>b.direct),'manual');
  showSheet();check(mode==='sheet'&&!keys.KeyJ&&firePointer===null,'input reset');
  $('#sheetClose').click();p.weapon.cd=0;shots=[];toggleAuto();step(.01);
  check(shots.some(b=>b.direct),'auto on');show('menu')
 }finally{Math.random=random}
}
