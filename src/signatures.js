// One entry per named weapon. Secondary effects never recursively trigger weapon hooks.
function splash(at,r,damage,color,skip=null){
 trace(at,at,color,r);
 for(const o of [...mobs])if(o!==skip&&o.hp>0&&!o.buried&&dist(o,at)<=r)extraDamage(o,damage,color)
}
function knock(m,from,n){
 if(m.boss||m.dummy)return;
 const a=angle(from,m),step=Math.sign(n)*2*(m.elite?.35:1);
 for(let i=0;i<Math.abs(n);i+=2)move(m,cos(a)*step,sin(a)*step)
}
function turnShot(b,a){
 const v=Math.hypot(b.dx,b.dy);b.dx=v*cos(a);b.dy=v*sin(a)
}
function shards(b,n,sweep,power){
 const a=Math.atan2(b.dy,b.dx);
 for(let i=0;i<n;i++){
  const dir=a+sweep*(i-(n-1)/2);
  shots.push({x:b.x,y:b.y,dx:cos(dir)*235,dy:sin(dir)*235,r:2,life:.48,c:b.c,
   hits:[...b.hits],dmg:Math.max(1,round(b.base*power)),id:-1,pierce:0})
 }
}
function erase(at,r,limit){
 let count=0;
 for(const s of shots)if(s.bad&&s.life>0&&dist(at,s)<r&&count<limit){
  s.life=0;count++;burst(s.x,s.y,'#bdfaff',4)
 }
 return count
}
function refund(b,n){
 if(p.weapon!==b.owner)return;
 const s=p.weapon;s.n=Math.min(capacity(guns[s.id]),s.n+n);s.load=0
}
function shock(m,seconds){
 if(m.boss||m.dummy)return;
 m.jammed=session+seconds*(m.elite?.4:1);
 if(m.pursuit)cancelPursuit(m)
}
function link(m,skip,n,dmg,c){
 let from=m;
 for(let i=0;i<n;i++){
  const to=closestTarget(from,skip,130);if(!to)break;
  trace(from,to,c);extraDamage(to,dmg,c);skip.push(to);from=to
 }
}
function once(b,key){
 if(b.volley[key])return false;
 return b.volley[key]=true
}
const signatures={
 小手枪:['后备弹','空仓击杀立即补两发',{hit(m,b){if(m.hp<=0&&!b.owner.n)refund(b,2)}}],
 赤铜左轮:['赌徒转轮','每六枪有一枪装填双倍威力的幸运弹',{init(b,s){
  if(s.turn%6===1)s.lucky=ri(0,5);
  if((s.turn-1)%6===s.lucky){b.dmg*=2;b.r+=1;b.c='#ffce52'}
 }}],
 青雀双发:['交剪','双弹先张开，飞行 60 像素后交叉',{fly(b){if(b.travel>=60&&!b.cross){b.cross=true;turnShot(b,b.heading+(b.slot?-.2:.2))}}}],
 紫电手炮:['引雷针','暴击时把电流传至两个相邻敌人',{hit(m,b,d){if(b.crit)link(m,[m],2,d*.65,'#c87bff')}}],
 远星手枪:['回乡','远行 165 像素后原弹折返，可再命中',{init(b){b.pierce=8},fly(b){if(!b.back&&b.travel>165){b.back=true;b.hits=[];turnShot(b,angle(b,p))}}}],
 冰锥手枪:['冰雕','每一击叠一层霜，第五层冻结',{init(b){b.chill=true;b.c='#91faff'}}],
 金沙快枪:['淘金','命中时将剩余装填时间减半',{hit(m,b){if(b.owner.load>0)b.owner.load*=.5}}],
 血月马格南:['血契','击杀三个敌人回复 1 点生命',{hit(m,b){if(m.hp<=0){const s=b.owner;s.souls=(s.souls||0)+1;if(s.souls%3===0){p.hp=Math.min(p.max,p.hp+1);float(p.x,p.y-16,'血契 +1','#ff8f88')}}}}],
 熔炉霰弹枪:['熔接','同轮第三颗命中同一目标时点燃',{hit(m,b){if(b.volley.count.get(m)===3)m.burning={power:b.base*.45,next:session+1,until:session+3}}}],
 狂沙双管:['左右膛','两管交替向左、右偏扫，右膛震退敌人',{init(b,s){turnShot(b,Math.atan2(b.dy,b.dx)+(s.turn%2?-.14:.14));b.right=!(s.turn%2)},hit(m,b){if(b.right)knock(m,b.origin,7)}}],
 蜂群散射:['水幕','水珠令目标潮湿，便于感电与冻结',{init(b){b.soak=true;b.c='#78cfff'}}],
 碎星短铳:['碎镜','中心弹撞墙时向内溅射五片碎星',{wall(b){if(b.slot===2){b.dx*=-1;b.dy*=-1;shards(b,5,.36,.65)}}}],
 长风猎枪:['收束','弹群在 125 像素处向中心线汇聚',{init(b){const off=(b.slot-1.5)*4;b.x-=sin(b.heading)*off;b.y+=cos(b.heading)*off;turnShot(b,Math.atan2(b.dy,b.dx)-(b.slot-1.5)*.089)}}],
 霜花喷筒:['雪崩','一轮命中三个不同敌人时群体冻结',{hit(m,b){if(b.volley.count.size>=3&&once(b,'snow'))for(const o of b.volley.count.keys())if(!o.boss)o.freezeUntil=session+.7}}],
 金鬃火铳:['火把','扇形两侧的曳光弹照亮并灼伤沿途敌人',{init(b){if(b.slot===0||b.slot===5){b.c='#ffa334';b.pierce=6;b.flare=true}},hit(m,b){if(b.flare)m.burning={next:session+1,until:session+2,power:b.base*.6}}}],
 赤潮重炮:['潮汐冲击','每轮首次命中产生推开敌人的冲击波',{hit(m,b){if(once(b,'wash')){trace(m,m,'#ff8274',78);for(const o of mobs)if(dist(o,m)<78)knock(o,o===m?b.origin:m,38)}}}],
 自动步枪:['三点射','两枪快连，第三枪后停顿校准',{init(b,s){if(once(b,'beat'))s.cd*=s.turn%3?.56:1.7}}],
 铁卫步枪:['护盾联动','有护盾时拦截沿途一颗敌弹',{fly(b){if(!b.guard&&p.shield>0)b.guard=erase(b,9,1)}}],
 双子步枪:['双生印','左右弹击中不同目标时在两者间导电',{hit(m,b,d){const v=b.volley;if(!v.first)v.first=m;else if(v.first!==m&&once(b,'twin')){trace(v.first,m,'#82edff');extraDamage(v.first,d*.65,b.c);extraDamage(m,d*.65,b.c)}}}],
 紫杉突击:['树脂','命中者沿途留下减速黏液，持续 2 秒',{hit(m){m.resin=session+2}}],
 猎隼步枪:['俯冲','弹头穿过首个敌人后转向最近的新猎物',{hit(m,b){if(b.hits.length===1){const t=closestTarget(m,b.hits,230);if(t)turnShot(b,angle(m,t))}}}],
 雪豹突击:['伏击','停火 1 秒后首击使敌人短暂失去行动能力',{init(b,s){b.ambush=s.gap>=1},hit(m,b){if(b.ambush)shock(m,.8)}}],
 烈阳步枪:['日耀','每第七发在飞出 100 像素后化为光环',{init(b,s){b.sun=s.turn%7===0},fly(b){if(b.sun&&b.travel>100){splash(b,76,b.dmg*1.5,'#ffe159');b.life=0}}}],
 红莲步枪:['莲葬','击杀时向四周射出八片花瓣',{hit(m,b){if(m.hp<=0)shards(b,8,TAU/8,.45)}}],
 机关枪:['旋膛','持续开火逐步缩短间隔，停火半秒复位',{init(b,s){if(once(b,'spin')){s.spin=s.gap>.5?0:Math.min(12,(s.spin||0)+1);s.cd*=1-s.spin*.025}}}],
 重锤机炮:['破门锤','正面击中盾牌仍造成完整伤害',{ignoreArmor:true}],
 双轴转轮:['平行轨','两条平行弹道夹住中心线',{init(b){const a=b.heading,n=b.slot?9:-9;b.x-=sin(a)*n;b.y+=cos(a)*n;turnShot(b,Math.atan2(b.dy,b.dx)-(b.slot?.08:-.08))}}],
 蜂巢机枪:['蜂巢','每第九发命中后放出追击三名敌人的蜂群',{init(b,s){b.hive=s.turn%9===0},hit(m,b,d){if(b.hive){const skip=[m];for(let i=0;i<3;i++)link(m,skip,1,d,'#ffd674')}}}],
 哨塔机枪:['架设','站立射击时追加贯穿两人的重弹芯',{init(b){if(!b.moving){b.pierce+=2;b.r+=.8}}}],
 冻土机枪:['冻土','每第十发在落点生成 2 秒减速区',{init(b,s){b.iceField=s.turn%10===0},end(b){if(b.iceField)zone(b,52,2,'#86dfff')}}],
 黄金弹链:['无尽链','连续命中五次返还三发，落空清零',{hit(m,b){const s=b.owner;s.links=(s.links||0)+1;if(s.links%5===0)refund(b,3)},end(b){if(!b.hits.length)b.owner.links=0}}],
 赤龙机炮:['龙息','枪口喷出短距离火焰锥',{init(b){if(!once(b,'breath'))return;for(const m of mobs)if(dist(m,p)<70&&cos(angle(p,m)-b.heading)>.82)extraDamage(m,b.base*.45,'#ff793a');for(let i=-2;i<=2;i++)trace(p,{x:p.x+52*cos(b.heading+i*.14),y:p.y+52*sin(b.heading+i*.14)},'#ff713b')}}],
 冲锋枪:['走射','移动时子弹继承一部分行进速度',{init(b){const [x,y]=vector();b.dx+=x*90;b.dy+=y*90}}],
 蝮蛇短枪:['蛇行','弹道呈蛇形游走并为命中者施毒',{fly(b,dt){turnShot(b,Math.atan2(b.dy,b.dx)+dt*7*cos(b.travel*.075))},hit(m,b){m.poison={layers:1,power:b.base*.18,next:session+1,until:session+3}}}],
 燕尾双发:['燕尾剪','一枚弹头守住背后，另一枚向前',{init(b){if(b.slot===1){b.dx*=-1;b.dy*=-1}}}],
 脉冲短枪:['短路','连续命中同一目标四次，推迟其下一次出招',{hit(m,b){if(chainCount(b.owner,m)%4===0)m.cd+=.28}}],
 海燕冲锋:['掠水','连续翻越一块掩体后弹头重新实体化',{init(b){b.phaseWall=true}}],
 寒潮短枪:['冷凝','命中潮湿敌人立即冻结并消耗潮湿',{hit(m){if(m.wetUntil>session){m.freezeUntil=session+.6;m.wetUntil=0}else m.wetUntil=session+1}}],
 迅雷冲锋:['雷步','翻滚结束后一秒内开火额外射出闪电',{init(b){if(p.roll> -1&&p.skill===0&&p.cooldowns[0])link(p,[],1,b.base*.5,'#ffda57')}}],
 蔷薇短枪:['荆棘护身','弹匣打空时在身边弹开并伤害敌人',{init(b,s){if(!s.n&&once(b,'rose')){splash(p,88,b.base*2,'#ff738c');for(const m of mobs)if(dist(p,m)<88)knock(m,p,30)}}}],
 狙击枪:['屏息','停火 1.5 秒后下一击必定暴击',{init(b,s){if(s.gap>1.5&&!b.crit){b.crit=true;b.dmg*=p.critAmp}}}],
 碎岩重狙:['崩岩','撞墙引发大范围爆破',{wall(b){splash(b,80,b.dmg*.75,'#e5a65d')}}],
 双星狙击:['双星轨','两弹同步左右旋转扫过螺旋路径',{fly(b,dt){turnShot(b,Math.atan2(b.dy,b.dx)+(b.slot?1:-1)*dt*11*sin(b.travel*.04))}}],
 幽灵狙击:['穿影','穿过掩体，每次穿墙损失 20% 伤害',{init(b){b.phaseWall=Infinity}}],
 天穹长狙:['天罚','飞越 240 像素后命中时落下一道纵向光柱',{hit(m,b,d){if(b.travel<240)return;trace({x:m.x,y:58},{x:m.x,y:375},'#fff29e');for(const o of mobs)if(o!==m&&Math.abs(o.x-m.x)<14)extraDamage(o,d*.5,'#fff29e')}}],
 极地狙击:['碎冰','击中冰冻目标引发冰爆，否则降低目标速度',{hit(m,b,d){if(m.frostUntil>session||m.freezeUntil>session){splash(m,72,d*.45,'#73faff');m.frostUntil=0}else slowTarget(m,.55,2)}}],
 流金连狙:['赏金','一发子弹击杀两人时重置主动技能冷却',{hit(m,b){if(m.hp<=0&&b.hits.filter(o=>o.hp<=0).length===2)p.cooldowns[p.skill]=session}}],
 血隼重狙:['猎首','命中生命不足 15% 的非首领时直接处决',{power(m,b){return !m.boss&&!m.dummy&&m.hp<m.max*.15?Math.max(b.dmg,m.hp):b.dmg}}],
 风羽弓:['风翼','拉满后两侧羽箭自动寻找附近目标',{init(b){b.wind=b.draw>=1&&b.slot!==1},fly(b){if(b.wind&&b.travel>42)steer(b,.009)}}],
 落岩重弓:['坠石','满弓命中把敌人推向墙壁，撞墙追加伤害',{hit(m,b,d){if(b.draw<1||m.boss||m.dummy||m.elite)return;const at={x:m.x,y:m.y};knock(m,b.origin,55);if(dist(m,at)<50)extraDamage(m,d*.6,b.c)}}],
 青枝连弓:['生根','两支箭同时命中同一敌人使其定身 1 秒',{hit(m,b){if(b.volley.count.get(m)===2&&!m.boss)m.root=session+1}}],
 幽林长弓:['林间伏线','五箭落点留下会缠住敌人的绊索',{end(b){const v=b.volley;if(v.tip)zone(v.tip,0,2,'#84ffbf',b);v.tip={x:b.x,y:b.y}}}],
 穿云直弓:['穿云','满弓可贯穿整列，命中越多弹速越高',{init(b){if(b.draw===1)b.pierce=50},hit(m,b){if(b.draw===1&&b.hits.length<=4){b.dx*=1.12;b.dy*=1.12}}}],
 霜铃弓:['铃音','命中时向附近所有带霜敌人传导伤害',{hit(m,b,d){if(once(b,'bell'))for(const o of mobs)if(o!==m&&o.frostUntil>session&&dist(o,m)<170){trace(m,o,'#abfaff');extraDamage(o,d*.4,'#abfaff')}slowTarget(m,.3,3)}}],
 流日短弓:['速射','半弓前松弦立即搭箭，免去装填',{init(b,s){if(b.draw<.5&&s.load>0)refund(b,1)}}],
 绯红大弓:['血羽','满弓三箭命中同一目标令其流血 3 秒',{hit(m,b){if(b.draw===1&&b.volley.count.get(m)===3)m.bleed={next:session+1,until:session+3,power:b.base*.6}}}],
 裂石弩:['裂甲','每次穿透后弩矢分裂出一对侧刃',{hit(m,b){shards(b,2,1.1,.24)}}],
 攻城重弩:['破城','钉住首名命中者并在其背后打出直线震波',{hit(m,b,d){if(b.hits.length!==1)return;if(!m.boss)m.root=session+.7;const a=Math.atan2(b.dy,b.dx);trace(m,{x:m.x+94*cos(a),y:m.y+94*sin(a)},'#f7a064');for(const o of mobs)if(o!==m&&dist(o,m)<94&&cos(angle(m,o)-a)>.94)extraDamage(o,d*.5,b.c)}}],
 并翼弩:['双索','两支弩矢击中不同目标时把它们拉向彼此',{hit(m,b){const v=b.volley;if(!v.wings)v.wings=[null,null];v.wings[b.slot]=m;const other=v.wings[1-b.slot];if(other&&other!==m&&once(b,'tether')){trace(m,other,'#ffe99f');knock(m,other,-23);knock(other,m,-23)}}}],
 暗影弩:['影钉','命中留下 2 秒影标，下一箭命中别处会引爆旧标',{hit(m,b,d){const s=b.owner;if(s.shadow!==m&&s.until>session&&mobs.includes(s.shadow))splash(s.shadow,38,d*.5,'#d892ff');s.shadow=m;s.until=session+2}}],
 追星弩:['追星','首次命中后，弩矢持续追逐未命中过的敌人',{fly(b,dt){if(b.hits.length)steer(b,dt*3)}}],
 霜纹弩:['冰轨','飞行路径留下短暂冰线，穿过的敌人减速',{fly(b){if(!b.tail)b.tail=b.origin;if(dist(b,b.tail)>55){zone(b.tail,0,.75,'#8ff4ff',b);b.tail={x:b.x,y:b.y}}}}],
 锦羽连弩:['棘轮','穿透两名敌人会自动完成下一次上弦',{hit(m,b){if(b.hits.length===2)b.owner.cd=0}}],
 荆棘弩:['倒钩','箭矢刺入后，目标移动超过 35 像素时撕裂',{hit(m,b,d){m.hook={x:m.x,y:m.y,dmg:d*.65,until:session+4}}}],
 灼线切割器:['热切割','持续照射同一目标逐步升温，最高增伤 60%',{beam:true,power(m,b){return b.dmg*(1+Math.min(6,chainCount(b.owner,m)-1)*.1)}}],
 三棱分光镜:['棱光','三束光分射，同一目标被多束照中时闪爆',{beam:true,hit(m,b,d){if(b.volley.count.get(m)===2)splash(m,42,d,'#87faff')}}],
 折光长枪:['折镜','光束可在墙面反射两次',{beam:true,mirrors:2}],
 日冕光炮:['余晖','光束终点留下 2 秒灼烧光斑',{beam:true,end(b){zone(b,46,2,'#ff9142',null,b.base*.18)}}],
 静默脉冲:['静默场','脉冲短暂干扰敌人并打断精英追击',{pulse:57,hit(m){shock(m,.55)}}],
 星井发生器:['磁压井','以脉冲落点为中心聚拢敌群',{pulse:90,hit(m,b){knock(m,b,-Math.min(48,dist(m,b)))}}],
 断路雷管:['净空','脉冲消除范围内最多 6 颗敌弹',{pulse:68,end(b){erase(b,68,6)}}],
 极光震荡器:['极性反转','连续脉冲交替标记正负极，异极相遇电弧连锁',{pulse:54,hit(m,b,d){const sign=b.volley.turn%2;for(const o of mobs)if(o.untilPole>session&&o.pole!==sign&&dist(o,m)<155&&o!==m){trace(m,o,'#93eaff');extraDamage(o,d*.6,b.c);o.untilPole=0}m.pole=sign;m.untilPole=session+2}}]
};
for(const w of guns){
 const [trait,detail,mod]=signatures[w.name];
 Object.assign(w,{trait,detail,mod,desc:trait+' · '+detail})
}
function shotPeriod(w){return round((w.delay+(w.drawTime||0))*1000)/1000}
function chainCount(s,m){
 s.chain=s.last===m&&session-s.lastTime<.75?s.chain+1:1;
 s.last=m;s.lastTime=session;
 return s.chain
}
function slowTarget(m,power,time){
 m.frostUntil=session+time;m.frostPower=power
}
// Zones belong to the current room and expire on simulation time.
function zone(a,r,life,c,b=null,power=0){
 (here.fields??=[]).push({x:a.x,y:a.y,r,c,to:b&&{x:b.x,y:b.y},power,until:session+life,next:session})
}
function updateFields(){
 if(!here.fields?.length)return;
 here.fields=here.fields.filter(f=>f.until>session);
 for(const f of here.fields){
  if(f.next>session)continue;
  f.next=session+(f.power?.45:.12);
  for(const m of mobs){
   if(m.hp<=0)continue;
   let point=f;
   if(f.to){
    const x=f.to.x-f.x,y=f.to.y-f.y,t=clamp(((m.x-f.x)*x+(m.y-f.y)*y)/(x*x+y*y||1),0,1);
    point={x:f.x+t*x,y:f.y+t*y}
   }
   if(dist(point,m)>f.r+m.r)continue;
   if(f.power)extraDamage(m,f.power,f.c);
   else if(f.c==='#84ffbf'&&!m.boss)m.root=session+.2;
   else slowTarget(m,.45,.32)
  }
 }
}
function drawFields(){
 for(const f of here.fields||[]){
  if(f.r)ellipse(f.x,f.y,f.r,f.r,f.c+'49');
  else{
   g.strokeStyle=f.c+'ae';g.lineWidth=2;g.beginPath();g.moveTo(f.x,f.y);g.lineTo(f.to.x,f.to.y);g.stroke()
  }
 }
}
// Resolve energy beams on the firing tick. Traverse in small steps so cover
// and targets use the same room bounds and collision radii as projectiles.
function beamShot(b){
 let source={x:b.x,y:b.y},left=b.mod.mirrors||0;
 const wall=(x,y)=>x<14||x>706||y<58||y>375||blocks.some(o=>overlaps(x,y,1,o));
 for(let i=0;i<225;i++){
  const dx=b.dx/Math.hypot(b.dx,b.dy)*2,dy=b.dy/Math.hypot(b.dx,b.dy)*2;
  if(wall(b.x+dx,b.y+dy)){
   if(!left--)break;
   trace(source,b,b.c);source={x:b.x,y:b.y};
   if(wall(b.x+dx,b.y))b.dx*=-1;else b.dy*=-1;
   continue
  }
  b.x+=dx;b.y+=dy;b.travel+=2;
  for(const m of mobs)if(m.hp>0&&!m.buried&&!b.hits.includes(m)&&dist(m,b)<=m.r+b.r){
   b.hits.push(m);weaponHit(m,b)
  }
 }
 trace(source,b,b.c);b.mod.end?.(b);b.life=0
}
function endShot(b){
 if(b.mod.pulse){
  const r=b.mod.pulse;
  trace(b,b,b.c,r);
  for(const m of [...mobs])if(m.hp>0&&!m.buried&&dist(b,m)<=m.r+r&&!b.hits.includes(m)){
   b.hits.push(m);weaponHit(m,b)
  }
 }
 b.mod.end?.(b)
}
