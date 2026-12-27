// The original eight talents directly change the player's stats. Each new
// perk has one named switch and is consulted by the relevant combat event.
const perkGroups=[
 ['弹道强化','#84dbff',[
  ['double','双重射击','25% 概率额外齐射一次，不消耗弹药'],
  ['chain','弹射子弹','命中后弹向另一名敌人，造成 60% 伤害'],
  ['bounce','墙壁反弹','撞墙反弹一次，保留 80% 伤害'],
  ['side','多重弹道','左右各多一枚子弹，分别造成 25% 伤害'],
  ['guide','追踪弹头','飞行中自动转向附近目标'],
  ['giant','巨型弹头','弹径 +80%，伤害 +15%，弹速 −10%',()=>{p.power*=1.15;p.velocity*=.9}]
 ]],
 ['元素附魔','#f398fa',[
  ['fire','火焰弹','25% 概率点燃 3 秒，每秒造成 20% 武器伤害'],
  ['frost','寒冰弹','20% 概率减速 50%，持续 2 秒。首领减速减半'],
  ['lightning','闪电弹','15% 概率连锁至附近 3 个敌人，各造成 50% 伤害'],
  ['poison','毒液弹','命中施毒 3 秒，每秒 5% 武器伤害，最多 5 层'],
  ['blast','爆炸弹','15% 概率爆炸，范围内额外造成 80% 伤害'],
  ['push','冲击弹','命中时小幅击退普通怪物']
 ]],
 ['弹药与装填','#70efbc',[
  ['extended','扩容弹匣','弹容量 +50%，至少增加 1 发',()=>{const s=p.weapon,w=guns[s.id];s.n+=capacity(w)-w.mag}],
  ['conserve','节约弹药','25% 概率不消耗弹药'],
  ['tactical','战术装填','换弹后的前 3 次射击伤害 +40%'],
  ['last','最后一击','最后一发必暴击。原生单发武器改为暴击率 +35 个百分点'],
  ['refill','击杀补给','击杀恢复弹匣容量的 10%，至少 1 发'],
  ['heat','超速预热','连续射击每秒射速 +8%，上限 40%。停火 2 秒重置']
 ]],
 ['特殊伤害','#ffbd70',[
  ['opener','满血压制','对满血敌人的伤害 +60%'],
  ['execute','斩杀','对生命低于 30% 的敌人伤害 +50%'],
  ['boss','巨人杀手','对首领伤害 +30%'],
  ['near','近距离作战','距离越近伤害越高，最高 +40%'],
  ['far','远程狙击','子弹飞行越远伤害越高，最高 +50%'],
  ['combo','连续命中','连续命中同一目标每次伤害 +5%，上限 40%，换目标重置']
 ]]
];
const talentLabels=talents.map(()=>'武器强化');
for(const [group,color,entries] of perkGroups){
 for(const [key,name,desc,apply] of entries){
  talentLabels.push(group);
  talents.push([name,desc,color,()=>{p.perks[key]=true;apply?.()}])
 }
}
function talentGroup(i){return talentLabels[i]}
function learnTalent(i){
 if(!talents[i]||p.talents.includes(i))return;
 talents[i][3]();p.talents.push(i)
}
function capacity(w){
 return w.mag+(p?.perks.extended?Math.ceil(w.mag/2):0)
}
function ensureAmmo(){
 const s=p.weapon;
 if(active(3)){s.load=0;s.n=capacity(guns[s.id])}
 else if(!s.n&&s.load<=0)reload()
}
function rewardKill(){
 if(!p.perks.refill)return;
 const s=p.weapon,cap=capacity(guns[s.id]);
 s.n=Math.min(cap,s.n+Math.max(1,round(cap*.1)));
 if(s.load>0)s.load=0
}
function shoot(){
 const s=p.weapon,w=guns[s.id],t=p.perks,rage=active(3);
 if(s.cd>0||s.load>0||p.roll>0||active(2)||s.n<1)return;
 const gap=session-p.lastShot;
 p.heat=t.heat&&gap<2?Math.min(5,p.heat+gap):0;
 p.lastShot=session;
 s.cd=w.delay/p.rate/(rage?2:1)/(1+.08*Math.floor(p.heat));
 const last=t.last&&w.mag>1&&s.n===1;
 const critChance=Math.min(1,p.crit+(w.crit||0)+(t.last&&w.mag===1?.35:0));
 const base=powerOf(s)*(rage?1.5:1)*(s.bonus>0?1.4:1);
 if(s.bonus>0)s.bonus--;
 if(!rage&&!(t.conserve&&Math.random()<.25)){s.n--;if(!s.n)reload()}
 const fire=(offset,scale)=>{
  const a=p.a+offset,crit=last||Math.random()<critChance;
  const speed=w.spd*p.velocity;
  shots.push({x:p.x+cos(a)*6,y:p.y+sin(a)*6,dx:cos(a)*speed,dy:sin(a)*speed,
   life:flight(w),r:t.giant?3.6:2,c:inks[s.q],pierce:(w.pierce||0)+p.pierce,
   dmg:base*scale*(crit?p.critAmp:1),base:base*scale,crit,chill:w.chill,id:s.id,
   direct:true,hits:[],travel:0,ricochet:t.bounce,target:lock})
 };
 const n=w.count||1,twice=t.double&&Math.random()<.25;
 for(let i=0;i<n;i++){
  let offset=(i-(n-1)/2)*(w.spread||0);
  if(n%2===0&&Math.abs(offset)<w.spread)offset*=i<n/2?0:.44;
  fire(offset,1);
  if(twice)fire(offset+.028,1)
 }
 if(t.side)for(const dir of [-1,1])fire(dir*(.23+(n-1)*(w.spread||0)/2),.25);
 burst(p.x+cos(p.a)*16,p.y+sin(p.a)*16,inks[s.q],4,34);
 shake=Math.max(shake,w.family===1||w.family===5?1.9:.65);playShot(w.family)
}
function closestTarget(from,skip,range){
 let best;
 for(const m of mobs){
  if(m.hp<=0||skip.includes(m))continue;
  const d=dist(from,m);
  if(d<range&&clearLine(from,m)){best=m;range=d}
 }
 return best
}
function steer(b,dt){
 if(!b.target||b.target.hp<=0||b.hits.includes(b.target))b.target=closestTarget(b,b.hits,360);
 if(!b.target)return;
 const a=Math.atan2(b.dy,b.dx),delta=angle(b,b.target)-a;
 const heading=a+clamp(Math.atan2(sin(delta),cos(delta)),-5*dt,5*dt);
 const speed=Math.hypot(b.dx,b.dy);
 b.dx=cos(heading)*speed;b.dy=sin(heading)*speed
}
function impactPower(m,b){
 const t=p.perks;
 let power=b.dmg;
 if(t.opener&&m.hp===m.max)power*=1.6;
 if(t.execute&&m.hp<m.max*.3)power*=1.5;
 if(t.boss&&m.boss)power*=1.3;
 if(t.near)power*=1+.4*clamp((180-dist(m,p))/155,0,1);
 if(t.far)power*=1+.5*Math.min(1,b.travel/320);
 if(t.combo){
  p.streak=p.streakTarget===m?Math.min(8,p.streak+1):0;
  p.streakTarget=m;power*=1+p.streak*.05
 }
 return Math.max(1,round(power))
}
let traces=[];
function trace(from,to,color,radius=0){
 traces.push({x:from.x,y:from.y,x2:to.x,y2:to.y,color,radius,until:session+.2})
}
// Only primary player projectiles call weaponHit. Derived damage, fragments,
// companions and chain shots use damage directly and cannot spawn new chains.
function extraDamage(m,value,c){
 damage(m,{dmg:Math.max(1,round(value)),id:-1,c})
}
function weaponHit(m,b){
 const t=p.perks,dmg=impactPower(m,b);
 damage(m,{...b,dmg});
 if(t.chain){
  const next=closestTarget(m,b.hits,250);
  if(next){
   const a=angle(m,next);
   shots.push({x:m.x,y:m.y,dx:cos(a)*370,dy:sin(a)*370,r:b.r,c:'#78f3ff',
    life:1,pierce:0,id:-1,dmg:Math.max(1,round(dmg*.6)),hits:[...b.hits]})
  }
 }
 if(t.lightning&&Math.random()<.15){
  const seen=[m];let from=m;
  for(let i=0;i<3;i++){
   const next=closestTarget(from,seen,140);if(!next)break;
   trace(from,next,'#83edff');extraDamage(next,dmg*.5,'#83edff');
   seen.push(next);from=next
  }
 }
 if(t.blast&&Math.random()<.15){
  trace(m,m,'#ffac56',62);burst(m.x,m.y,'#ff8533',14,105);
  for(const o of [...mobs])if(dist(o,m)<=62)extraDamage(o,dmg*.8,'#ffac56')
 }
 if(m.hp<=0)return;
 if(t.fire&&Math.random()<.25){
  m.burning??={next:session+1};
  Object.assign(m.burning,{until:session+3,power:b.base*.2})
 }
 if(t.poison){
  m.poison??={next:session+1,layers:0};
  Object.assign(m.poison,{until:session+3,power:b.base*.05,layers:Math.min(5,m.poison.layers+1)})
 }
 if(t.frost&&Math.random()<.2)m.frostUntil=session+2;
 if(t.push&&!m.boss){
  const scale=5/Math.hypot(b.dx,b.dy);
  move(m,b.dx*scale,b.dy*scale)
 }
}
function tickElement(m,key,color){
 const effect=m[key];
 if(!effect)return;
 if(session>=effect.next&&effect.next<=effect.until+.0001){
  extraDamage(m,effect.power*(effect.layers||1),color);
  effect.next++
 }
 if(session>=effect.until)m[key]=null
}
