// Elemental talents still interact with enemy weaknesses and resistances.
const bossProfiles=[null,...['水火毒','雷水冰','冰火雷','火毒水','毒雷冰'].map(profile)];
function profile(str){return {weak:str[0],resist:str.slice(1)}}
function profileText(o){return '弱点 '+o.weak+'　抗性 '+[...o.resist].join('·')}
function multiplier(m,key){
 const a=m.profile;
 if(!key||!a)return 1;
 if(key===a.weak)return m.boss?1.2:1.3;
 return a.resist.includes(key)?(m.strong?.7:.75):1
}
const tierOf=[
 2,2,1,3,1,3,1,4, 4,3,1,3,2,2, 1,1,4,1,4,0,
 0,2,1,3,2,3, 0,2,2,0,0,3
];
const altarWeights=[[45,30,15,8,2],[0,50,30,15,5],[0,25,40,25,10],[0,10,30,40,20],[0,0,20,45,35]];
function weightedIndex(weights){
 let n=Math.random()*weights.reduce((a,b)=>a+b,0);
 for(let i=0;i<weights.length;i++)if((n-=weights[i])<0)return i;
 return -1
}
function altarPool(q){
 const available=talents.map((_,i)=>i).filter(i=>!p.talents.includes(i));
 const result=[];
 while(result.length<3&&available.length){
  const weights=altarWeights[q].map((weight,tier)=>available.some(i=>tierOf[i]===tier)?weight:0);
  const tier=weightedIndex(weights);
  const id=pick(available.filter(i=>tier<0?tierOf[i]>0:tierOf[i]===tier));
  if(id===undefined)break;
  result.push(id);available.splice(available.indexOf(id),1)
 }
 return result
}
function rewardSpot(origin){
 const spots=[];
 for(let x=54;x<=670;x+=48)for(let y=99;y<350;y+=44){
  if(!blocks.some(b=>overlaps(x,y,18,b))&&here.items.every(v=>dist(v,{x,y})>55)&&
    (origin!==p||dist(p,{x,y})>42))spots.push({x,y})
 }
 return spots.sort((a,b)=>dist(a,origin)-dist(b,origin))[0]||origin
}
function eliteLoot(m){
 const strong=m.strong;
 const q=()=>weightedIndex(strong?[0,15,35,35,15]:[0,35,35,22,8]);

 if(Math.random()<(strong?.5:.3))here.hearts.push({x:m.x,y:m.y});
 // Keep rewards away from fixtures and from each other.
 function drop(o){
  const spot=rewardSpot(m);
  here.items.push({...o,x:spot.x,y:spot.y})
 }
 const grade=2+weightedIndex(strong?[15,45,40]:[55,35,10]);
 drop({kind:'chest',q:grade});
 float(m.x,m.y-30,grades[grade]+'精英宝箱',inks[grade]);
 if(Math.random()<(strong?.4:.25))drop({kind:'drop',weapon:ammo(ri(0,guns.length-1),q())});
 if(Math.random()<(strong?.25:.15))drop({kind:'talent',q:q()})
}
function react(m,name,cd,color){
 m.reactions??={};
 if(m.reactions[name]>session)return false;
 m.reactions[name]=session+cd;
 float(m.x,m.y-30,name,color);burst(m.x,m.y,color,12);
 if(lab){lab.reaction=name;lab.reactionUntil=session+1.5}
 return true
}
function applyElements(m,b,dmg){
 const t=p.perks;
 const duration=k=>multiplier(m,k)<1?.5:1;
 const chance=(k,n)=>Math.random()<n*(multiplier(m,k)>1?1.5:1);
 if(b.soak)m.wetUntil=session+3*duration('水');
 const wet=m.wetUntil>session;
 // Share both random rolls across all pellets, side shots and penetrations.
 if(!b.volley.rolled){
  b.volley.rolled=true;
  if(t.lightning&&chance('雷',.15)){
   const count=wet&&react(m,'感电',1.5,'#a0eaff')?5:3;
   const seen=[m];let from=m;
   for(let i=0;i<count;i++){
    const next=closestTarget(from,seen,140);if(!next)break;
    trace(from,next,'#83edff');extraDamage(next,dmg*.35,'#83edff');
    seen.push(next);from=next
   }
  }
  if(t.blast&&Math.random()<.15){
   trace(m,m,'#ffac56',62);burst(m.x,m.y,'#ff8533',14,105);
   for(const o of [...mobs])if(dist(o,m)<=62)extraDamage(o,dmg*.6,'#ffac56')
  }
 }
 if(m.hp<=0)return;
 if(t.poison){
  m.poison??={next:session+1,layers:0};
  Object.assign(m.poison,{until:session+3*duration('毒'),power:b.base*.05,layers:Math.min(5,m.poison.layers+1)})
 }
 if(b.chill||t.frost&&chance('冰',.2)){
  m.frostUntil=session+2*duration('冰');m.frostPower=b.chill?.35:.5;
  if(m.iceExpires<session)m.ice=0;
  m.iceExpires=m.frostUntil;
  m.ice=(m.ice||0)+(wet?3:1);
  if(m.ice>=5&&react(m,'冻结',3,'#8fdaff')){
   m.ice=0;m.freezeUntil=session+1.2*duration('冰')*(m.boss?.5:1)
  }
 }
 if(t.fire&&chance('火',.25)){
  m.burning??={next:session+1};
  Object.assign(m.burning,{until:session+3*duration('火'),power:b.base*.2})
 }
 if(m.burning&&m.poison&&react(m,'毒爆',2,'#ff87d9')){
  const power=b.base*.3*m.poison.layers;m.poison=null;
  trace(m,m,'#fa87cf',68);
  for(const o of [...mobs])if(dist(o,m)<=68)extraDamage(o,power,'#fa87cf')
 }
 if(m.freezeUntil>session&&m.burning&&react(m,'融化',2,'#ffae65')){
  m.freezeUntil=0;extraDamage(m,b.base*1.5,'#ffae65')
 }
}
function drawStatus(m){
 if(m.wetUntil>session)ellipse(m.x,m.y+m.r,12,3,'#669effa3');
 if(m.freezeUntil>session){box(m.x-10,m.y-9,21,19,'#9af5ffa8');box(m.x-9,m.y-9,19,2,'#defcff')}
 if(m.iceExpires>session)for(let j=0;j<m.ice;j++)box(m.x-7+j*4,m.y+m.r+5,3,2,'#a3eeff')
}
