() => {
 const check=(ok,msg)=>{if(!ok)throw Error(msg)};
 const learn=name=>learnTalent(talents.findIndex(t=>t[0]===name));
 const random=Math.random;
 const init=()=>{
  Math.random=random;begin();enter(1);
  blocks=[];mobs=[];here.traps=[];p.inv=0;
  Math.random=()=>.99
 };
 const target=(x=415,y=215)=>{
  spawn(chapter===1?'s':'a',x,y);const m=mobs.at(-1);m.max=m.hp=1000;return m
 };
 const fire=()=>{
  shots=[];p.a=0;p.weapon.cd=0;shoot();return shots[0]
 };
 const hit=m=>{
  const b=fire();b.hits.push(m);weaponHit(m,b);return b
 };
 try{
  init();
  check(skills.length===5&&talents.length===32,'pool sizes');
  check(skills.map(s=>s.cd).join(',')==='1.5,10,15,30,45','cooldowns');
  for(const id of [0,1,2,3,4]){
   chapter=id+1;equip(id);p.roll=0;p.inv=0;p.activeUntil=0;
   castSkill();const end=readyAt();castSkill();
   check(end===readyAt()&&active(id),'cast');
   if(id===0){hurt();check(p.roll===.3&&p.shield===2,'roll')}
   if(id===1){
    session+=.2;hurt();check(p.perfect&&p.activeUntil===session+2,'perfect guard');
    session=end;castSkill();session+=.5;hurt();
    check(!p.perfect&&p.shield===2,'normal guard')
   }
   if(id===2){
    const m=target();m.cd=-1;
    enemy(m,.1);check(!fire()&&!m.tell,'stealth');
    hurt();check(p.shield===1,'stealth remains vulnerable')
   }
   if(id===3){
    const n=p.weapon.n,b=fire();
    check(b.dmg===27&&p.weapon.cd===guns[0].delay/2&&p.weapon.n===n,'rage')
   }
   if(id===4){hurt();check(p.shield===1&&fire(),'invincible')}
   draw();session=end
  }
  castSkill();const cd=readyAt();enter(2);check(cd===readyAt(),'room cooldown');
  init();
  // Compare mirrored rolls on the real fire path, including every pellet.
  const originalSniper=[91,163,64,105,139,107,68,193];
  for(const [i,w] of guns.entries()){
   if(w.family===5)check(w.dmg===round(round(originalSniper[w.variant]*.7)*.8)&&w.pierce<=5,'sniper '+w.name);
   const angles=roll=>{
    Math.random=()=>roll;p.weapon=ammo(i);fire();
    check(shots.every(b=>Math.abs(Math.hypot(b.dx,b.dy)-w.spd)<1e-6),'speed '+w.name);
    return shots.map(b=>Math.atan2(b.dy,b.dx)+(b.dx<0&&b.dy<0?TAU:0))
   };
   const left=angles(.25),center=angles(.5),right=angles(.75);
   const limit=deviationDegrees[w.family]*PI/180;
   check(left.length===(w.count||1)&&left.every((v,j)=>v<center[j]&&right[j]>center[j]&&
    Math.abs(right[j]-v-limit)<1e-6),'random spread '+w.name);
  }
  // Neighboring pellets must roll independently, even in the same volley.
  p.weapon=ammo(1);Math.random=()=>.5;fire();
  const offsets=shots.map(b=>Math.atan2(b.dy,b.dx));
  let roll=0;Math.random=()=>[.25,.5,.75,.5][roll++%4];fire();
  check(shots.every((b,i)=>(Math.atan2(b.dy,b.dx)-offsets[i])*(i%2?1:-1)>0),'pellet rolls');
  p.weapon=ammo(0);
  learn('双重射击');learn('多重弹道');learn('巨型弹头');
  Math.random=()=>.1;
  const bullet1=fire();
  check(shots.length===4&&p.weapon.n===11&&bullet1.r===3.6&&p.velocity===.9,'ballistics');
  check(shots[3].dmg===bullet1.dmg*.15,'side shots');
  learn('墙壁反弹');learn('追踪弹头');learn('弹射子弹');
  const b=fire(),value=b.dmg;
  b.x=705;bullet(b,.01);
  check(b.dx<0&&!b.ricochet&&b.dmg===value*.8,'wall bounce');
  const m=target(),next=target(430,260);
  const round1=fire();round1.target=next;steer(round1,.05);
  check(round1.dy>0,'homing');
  hit(m);check(shots.at(-1).id===-1&&!shots.at(-1).direct,'chain bounded');
  init();
  for(const i of [15,16,17,18,19])learnTalent(i);
  const a=target(),other=target(455);Math.random=()=>.1;
  hit(a);
  check(a.poison.layers===1&&a.frostUntil===session+2&&a.x>415,'elements');
  check(traces.length===2&&other.hp<1000,'lightning and explosion');
  for(let i=0;i<6;i++)hit(a);
  check(a.poison.layers===5,'poison cap');
  const hp=a.hp;session+=1;tickElement(a,'poison','#fff');tickElement(a,'burning','#fff');
  check(a.hp<hp,'element ticks');
  a.boss=true;const x=a.x;hit(a);check(a.x===x,'boss knockback immunity');
  init();learn('扩容弹匣');learn('扩容弹匣');
  check(p.weapon.n===18&&capacity(guns[6])===2&&p.talents.length===1,'capacity');
  learn('战术装填');learn('最后一击');learn('超速预热');learn('击杀补给');
  p.weapon.n=1;check(fire().crit&&p.weapon.load>0,'last cartridge');
  p.weapon.load=.001;target();p.weapon.cd=1;step(.01);
  check(p.weapon.n===18&&p.weapon.bonus===3,'reload');
  check(fire().dmg===18*1.4&&p.weapon.bonus===2,'tactical shot');
  p.weapon.n=3;rewardKill();check(p.weapon.n===5,'refill');
  for(let i=0;i<6;i++){session+=1;p.weapon.n=8;fire()}
  check(p.weapon.cd===guns[0].delay/1.4,'heat');session+=2;fire();
  check(p.heat===0,'heat reset');
  p.weapon=ammo(6);p.weapon.n=1;check(!fire().crit,'single shot crit cap');
  learn('节约弹药');Math.random=()=>.1;p.weapon=ammo(0);fire();
  check(p.weapon.n===18,'conserve');
  init();
  const one=target(380),two=target(500);
  const shot={dmg:100,travel:320};
  learn('满血压制');check(impactPower(one,shot)===160,'opener');
  one.hp=200;learn('斩杀');check(impactPower(one,shot)===150,'execution');
  one.hp=500;one.boss=true;learn('巨人杀手');check(impactPower(one,shot)===120,'boss');
  one.boss=false;learn('近距离作战');check(impactPower(one,shot)===140,'close');
  one.x=600;learn('远程狙击');check(impactPower(one,shot)===150,'range');
  learn('连续命中');for(let i=0;i<12;i++)impactPower(one,shot);
  check(impactPower(one,shot)===188,'combo cap');impactPower(two,shot);
  check(impactPower(one,shot)===150,'combo reset');
  Math.random=random;
  enter(0);here.items.push({kind:'talent',x:p.x,y:p.y});findNear();interact();
  check(choices.length===3&&choices.every(c=>!p.talents.includes(c.tal)),'altar offers');
  const chosen=choices[0].tal;choose(0);check(p.talents.includes(chosen),'altar pickup')
 }finally{Math.random=random}
}
