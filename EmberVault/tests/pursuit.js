() => {
 const check=(v,msg)=>{if(!v)throw Error(msg)};
 const sets=['021','132','453','034','145','250','041','152','234','053','124','341','015','240','352'];
 function trial(id,strong=false,rage=false){
  applyPractice({target:'e'+id,gun:0,grade:0,element:'',skill:0,talents:[],safe:true,strong,rage});
  p.weapon.cd=100;
  return mobs[0]
 }
 function waitFor(test,msg){
  for(let i=0;i<1800;i++){
   step(1/120);
   if(test())return
  }
  throw Error(msg)
 }
 for(const [id,set] of sets.entries())for(const strong of [false,true]){
  const m=trial(id,strong),speed=m.speed;
  for(let i=0;i<3;i++){
   if(i===2){
    damage(m,{id:-1,dmg:m.hp/2,c:'#fff'});
    damage(m,{id:-1,dmg:1,c:'#fff'});
    check(m.enraged&&m.speed===speed*1.15,'one rage '+id)
   }
   waitFor(()=>m.pursuit,'missing pursuit '+id);
   check(m.phase===i+1&&m.tell<=0&&!(m.rush>0||m.beam>0||m.stun>0),'signature overlap '+id);
   const attack=m.pursuit;
   check(attack.id===+set[i]&&attack.time===(i===2?-.72:-.9),'sequence '+id);
   draw();
   if(innerWidth<=innerHeight)check($('#status').textContent.includes(pursuitNames[attack.id]),'mobile warning');
   waitFor(()=>m.pursuit!==attack,'stuck '+id);
   if(strong&&i===2){
    check(m.pursuit?.id===+set[0]&&m.pursuit.time===-.72,'double '+id);
    waitFor(()=>!m.pursuit,'end double '+id)
   }else check(!m.pursuit,'single '+id)
  }
 }
 // Isolate the release clock from projectile motion and collisions.
 const intervals=[[0,.32],[0],[0,.38],[0],[0,.16,.32,.48],[0,.48]];
 const counts=[[5,5],[15],[1,2],[10],[4,4,4,4],[7,7]];
 for(let id=0;id<6;id++){
  const m=trial(sets.findIndex(s=>s.slice(0,2).includes(String(id))));
  m.nextSkill=sets[m.elite.id].indexOf(String(id));
  startPursuit(m,1);
  const x=p.x,y=p.y;
  p.x+=60;p.y+=60;
  let n=0,last=-.9;
  for(const [j,at] of intervals[id].entries()){
   advancePursuit(m,at-last-.001);
   check(shots.length+hazards.length===n,'early wave '+id);
   advancePursuit(m,.001);
   n+=counts[id][j];last=at;
   check(shots.length+hazards.length===n,'count '+id)
  }
  check(!m.pursuit,'extra wave '+id);
  if(id===0)check(shots[0].dy!==shots[5].dy,'offset fans');
  if(id===1){
   const angles=shots.map(b=>Math.atan2(b.dy,b.dx)).sort((a,b)=>a-b);
   angles.push(angles[0]+TAU);
   check(angles.slice(1).filter((a,i)=>a-angles[i]>1).length===1,'ring exit')
  }
  if(id===2)check(hazards[0].x===x&&hazards[0].y===y&&hazards[1].x<x&&hazards[2].x>x,'locked lightning');
  if(id===3)check(shots.filter(b=>b.dx>0).length===5&&new Set(shots.map(b=>b.y)).size===10,'wings');
  if(id===4)check(new Set(shots.map(b=>Math.atan2(b.dy,b.dx))).size===16,'rotation');
  if(id===5)check(hazards.slice(0,7).every(h=>h.y===y)&&hazards.slice(7).every(h=>h.x===x),'cross')
 }
 for(const freeze of [false,true]){
  const m=trial(5,true,true);
  check(m.hp===m.max/2&&m.enraged,'rage preset');
  startPursuit(m,2);advancePursuit(m,.72);
  check(shots.length===5,'first fan');
  if(freeze)m.freezeUntil=session+1;else m.stun=1;
  step(.01);step(.01);
  check(!m.pursuit&&!m.pendingPursuit,'interrupt');
  rangeSpawn();check(mobs[0].enraged&&mobs[0].hp===mobs[0].max/2,'rage respawn')
 }
 show('menu')
}
