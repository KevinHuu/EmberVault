() => {
 const check=(v,msg)=>{if(!v)throw Error(msg)};
 const random=Math.random;
 const trial=(target,overrides={})=>applyPractice({target,gun:0,grade:0,element:'',skill:0,
  talents:[],safe:true,fast:false,strong:false,still:false,...overrides});
 try{
  check(runes.join('')==='火雷水冰毒','rune list');
  check(Object.keys(tunedDamage).length===10,'balance');
  for(const w of guns)if(tunedDamage[w.name])check(w.dmg===tunedDamage[w.name],w.name);
  for(const e of elites){
   trial('e'+e.id,{strong:true});
   const m=mobs[0];
   const hpBase=(room,phase)=>round(49*(1.24+.081*(room-1)+.083*(phase-1)+.048*(chapter-1)));
   check(m.max===hpBase(11,3)*18&&m.speed===e.speed*1.25,'reinforced balance '+e.name);
   check(m.cd===.55,'reinforced opener');
   check(m.profile.resist.length===2&&new Set(e.affinities).size===3,'resists');
   check(multiplier(m,m.profile.weak)===1.3&&multiplier(m,m.profile.resist[1])===.7,'strong');
   check(multiplier(m,'')===1,'neutral');
   p.weapon.cd=50;
   for(let j=0;j<720;j++){step(1/120);if(j%120===0)draw()}
   check(m.phase>0&&mobs.every(o=>Number.isFinite(o.x+o.y+o.hp)),'AI '+e.name);
   trial('e'+e.id);
   const normal=mobs[0];
   check(normal.profile.resist.length===1&&multiplier(normal,normal.profile.resist)===.75,'elite');
   check(normal.max===hpBase(4,2)*10&&normal.speed===e.speed*1.15,'elite balance '+e.name);
   check(normal.cd===.75,'elite opener');
   aimElite(normal);
   check(normal.cd<(e.id===2?6:3.6)&&normal.tell===(e.id===14||e.id===5?1.15:.85),'elite timing');
   check(normal.max<m.max&&normal.r<m.r,'reinforced stats');
   if(e.id===9){
    damage(normal,{id:-1,dmg:normal.max,c:'#fff'});
    check(hazards.some(h=>h.kind==='death'),'delayed blast')
   }
  }
  for(let i=1;i<=5;i++){
   trial('b'+i);
   const m=mobs[0];
   check(multiplier(m,m.profile.weak)===1.2&&multiplier(m,m.profile.resist[0])===.75,'boss');
   damage(m,{id:-1,dmg:m.hp,c:'#fff'});step(.01);
   check(!finish&&score===0&&!Object.keys(p.crystals).length,'boss sandbox');
   for(let t=0;t<210;t++)step(1/120);
   check(mobs.some(o=>o.boss),'respawn')
  }
  trial('group',{element:'水',talents:[16],gun:17});
  Math.random=()=>.01;
  const hit=(m=mobs[0])=>{p.weapon.cd=0;shots=[];shoot();for(const b of [...shots])weaponHit(m,b)};
  hit();
  check(traces.length===5&&lab.reaction==='感电','single chain on volley');
  Math.random=random;
  trial('group',{element:'水',talents:[15,18],gun:17});
  Math.random=()=>.01;hit();
  check(traces.length===1&&mobs[0].freezeUntil>session,'freeze & one blast');
  Math.random=random;
  trial('dummy',{element:'冰',talents:[14]});
  Math.random=()=>.01;
  for(let j=0;j<5;j++)hit();
  check(lab.reaction==='融化'&&!mobs[0].freezeUntil,'melt');
  Math.random=random;
  trial('dummy',{element:'毒',talents:[14,17]});
  Math.random=()=>.01;hit();check(lab.reaction==='毒爆'&&!mobs[0].poison,'toxic blast');
  hit();check(mobs[0].poison.layers===1&&traces.length===1,'reaction cooldown');
  Math.random=random;
  begin();
  const item=here.items.find(o=>o.kind==='forge');check(item,'camp forge');
  forge();document.querySelector('[data-rune="水"]').click();$('#applyRune').click();
  check(!p.freeForge&&p.weapon.element==='水','starter enchant');
  p.crystals['火']=1;forge();document.querySelector('[data-rune="火"]').click();
  $('#reselect').click();check(p.crystals['火']===1&&p.weapon.element==='水','cancel');
  document.querySelector('[data-rune="火"]').click();$('#applyRune').click();
  check(!p.crystals['火']&&p.weapon.element==='火','overwrite');
  const gun=p.weapon;near={kind:'drop',weapon:ammo(3),x:p.x,y:p.y};
  const drop=near;interact();choose(0);
  check(!p.weapon.element&&drop.weapon===gun&&gun.element==='火','weapon binding');
  for(let i=0;i<5;i++)for(let j=0;j<200;j++){
   const pool=altarPool(i);
   check(pool.length===3&&new Set(pool).size===3&&pool.every(k=>altarWeights[i][tierOf[k]]>0),'altar pool')
  }
  for(const strong of [false,true]){
   here.items=[];here.hearts=[];p.crystals={};
   const m=spawnElite(1,500,215,strong);
   Math.random=()=>.001;
   damage(m,{id:-1,c:'#fff',dmg:m.hp});
   check(here.items.length===3&&here.items.some(o=>o.kind==='chest'&&o.q===(strong?4:3))&&here.items.every(o=>(o.weapon?.q??o.q)>=1),'loot');
   check(here.hearts.length===1&&p.crystals['火']===(strong?2:1),'crystal');
   Math.random=random
  }
  show('menu')
 }finally{Math.random=random}
}
