// Name, weakness followed by two resistances, combat hint, speed and pixel mask.
const elites=[
 ['黑铁重卫','雷冰毒','诱导盾冲，绕到背后',32,'..a..|..aGG|..Gaa|.GGkk|.Gkss|..GGa|aaGaa|aGakk|GaaGG|aGaaa|GGakk|.akGG|.Gaa.'],
 ['熔岩屠夫','水火雷','避开落点和环形火浪',35,'..y....|.yo..o.|yoo.oss|.oy.syy|..b.rss|..bossr|..byooo|..bbror|..b.roo|....rss|....okb|....oo.'],
 ['亡灵祭司','火毒冰','优先打断骷髅召唤',24,'...u..|..uCu.|...b.u|...buv|...bvk|...bCm|...bkw|..ubuv|...bvu|..ubpv|.vubvv|.vvbpp|.vbpvu'],
 ['极寒帝王蟹','火冰水','纵向闪开冰钳突击',42,'Q.J.....|QIJ.....|.JI.....|.HH..Q.Q|..H.JIII|..JJIHHH|.I.HsQHH|QJJHHHJJ|..JIHIII|.QH.HJHJ|.J.QH.J.'],
 ['冰晶母体','雷冰毒','瞄准旋转冰盾的缺口',19,'.....Q|..Q.IQ|..QIIJ|.QIJJH|.IJHHP|QJHPPC|.IJHHP|.QIJJH|..QIIJ|....IQ|.....Q'],
 ['深海掠食者','雷水冰','观察裂纹，离开突袭线',38,'>.....QH........|....QHH..Q.....|Q...JHHJIIIQ...|HJHHJJHHHHHHHQ.|.HHHHHHHHsHHHHH|HJ..JIIIIIQQQQQ|Q....IJ.JQQ.Q..|.....H...H.....'],
 ['黄金毒蝎','冰毒火','绕开持续 4 秒的毒池',37,'>..yggyo........|.yg..go..oy..oy|.gg......yy..yy|..go.ggg..g..g.|...gyoyogggggg.|....gggggssgg..|..og.o.o.g.g...|..y..y.y.y.y...'],
 ['太阳神像','水火雷','跟随旋转光束移动',16,'y..y..y|.g.y.yg|..g.ygo|..yyggg|.yggrrr|ggorCyw|.yggrrr|..yyggg|..g.ygo|.g.y.yg|y..y..y'],
 ['双头沙蛇','毒火水','躲过扇形弹后防备冲刺',39,'..y.....|.gyyg...|.gssy...|.oogg...|..ro....|.gor....|.oggo...|..oggg..|...ogggo|.gggggog|ogogoggg|.ooooooo'],
 ['腐化菇王','火毒水','击杀后远离爆炸区域',22,'....ssr|..ssyyss|.syyssss|sssyssyy|rsssssss|.rrrrrrr|...wwwww|...wswsk|...dbbbb|..mmbbww|.mllwbbw'],
 ['食人魔花','冰水毒','横移避开捕捉藤蔓',21,'...f..f|..fsffy|..sfffs|..fkkkk|..kwkwk|..kkkkk|..rkwkw|..ffrss|m...rlm|.mm..lm|..mmmmL|...llll'],
 ['幻毒蝶后','冰毒雷','青色翅尖是真身',43,'C......|mCm...P|.muu.Pu|.muuv.k|..uvvCy|...uupu|..vvupv|.uPuv.u|.vuv..v|..v...p|..p....'],
 ['时间典狱长','毒冰火','迅速离开减速场',27,'..yyygy|..ggggg|.gG.soy|.agG.oy|.GggG.o|.a.gGu.|..agG.y|.GggG.o|.a.G.oy|.a.Goyy|..ggggg|..yyygy'],
 ['齿轮毁灭者','雷火毒','冲撞后反弹三次',40,'....yy..|.y..gg.y|.gggaaag|..gaGGGa|ygaGggyG|ggaGgyyg|.gaGgyyg|.gaGgyyg|ggaGggyG|ygaGGGGa|..ggaaag|.yg.gg.g|....yy..'],
 ['虚空观测者','水雷冰','锁定后横移避开三道光束',24,'p.....u|.u...uP|..vvuuu|puuuvvv|.vvpwww|..pkwsr|...kwsr|.vvpwww|puuuvvv|..vvuuu|.u...uP|p.....u']
].map(([name,affinities,hint,speed,art],id)=>{
 const type='elite'+id;
 mask(type,art);
 return {name,affinities,hint,speed,type,id,chapter:1+Math.floor(id/3)}
});
let eliteDeck=[];
function spawnElite(id,x,y,strong=false){
 const elite=elites[id],mult=strong?18:10;
 const base=round(49*roomHealth());
 const max=round(base*mult*challenge()[1]);
 const m={x,y,elite,type:elite.type,profile:profile(elite.affinities.slice(0,strong?3:2)),strong,
   max,hp:max,killScore:base*3*(strong?10:5),r:strong?14:12,
   speed:elite.speed*(strong?1.25:1.15),cd:strong?.55:.75,t:0,phase:0,rank:0,tell:0,
   a:angle({x,y},p),facing:angle({x,y},p),hit:0,rush:0,side:pick([-1,1])};
 m.nextSkill=0;
 mobs.push(m);return m
}
function eliteSound(){
 if(!effectsBus||!sfxVolume())return;
 const o=ac.createOscillator(),gain=ac.createGain(),now=ac.currentTime;
 o.type='sawtooth';o.frequency.setValueAtTime(156,now);o.frequency.exponentialRampToValueAtTime(38,now+.65);
 gain.gain.setValueAtTime(.055,now);gain.gain.exponentialRampToValueAtTime(.0001,now+.7);
 o.connect(gain).connect(effectsBus);o.start(now);o.stop(now+.7)
}
function eliteColor(m){return m.enraged?'#ff344f':m.strong?'#ff645b':'#ffd567'}
function armorFactor(m,b){
 if(!m.elite||m.stun>0||m.freezeUntil>session)return 1;
 const id=m.elite.id;
 if(id===0&&b.dx*cos(m.facing)+b.dy*sin(m.facing)<0)return .2;
 if(id===4&&cos(3*(Math.atan2(-b.dy,-b.dx)-m.t*1.6))>.38){
  burst(m.x,m.y,'#85faff',6);return 0
 }
 return 1
}
function markHazard(x,y,r,delay,life,kind){
 hazard(x,y,r,delay,life);hazards.at(-1).kind=kind
}
function eliteReward(m){
 if(m.elite.id===9)markHazard(m.x,m.y,62,.9,.26,'death');
 if(!lab){score+=m.strong?1000:500;eliteLoot(m)}
}
function aimElite(m){
 const id=m.elite.id;
 m.a=m.facing=angle(m,p);m.lift=0;
 m.aimX=p.x;m.aimY=p.y;
 if(id===3)m.a=p.x<m.x?PI:0;
 if(id===1||id===5)m.origin={x:m.x,y:m.y};
 if(id===5){
  const [vx,vy]=vector();
  m.aimX=clamp(p.x+vx*60,32,688);m.aimY=clamp(p.y+vy*60,75,357);
  m.a=angle(m,{x:m.aimX,y:m.aimY});m.buried=true
 }
 m.tell=id===14||id===5?1.15:.85;
 // Increase attack frequency without shortening the tell or chaining beams.
 m.cd=(id===2?6:3.6)*(m.strong?.75:5/6);
 if(id===7)m.cd=Math.max(m.cd,m.tell+2.25+.4);
 if(id===1||id===5)markHazard(m.aimX,m.aimY,29,m.tell,.27,'landing')
}
function relocate(m,x,y){
 x=clamp(x,14+m.r,706-m.r);y=clamp(y,58+m.r,375-m.r);
 if(!blocks.some(b=>overlaps(x,y,m.r,b))){m.x=x;m.y=y}
}
function releaseElite(m){
 const id=m.elite.id,a=m.a,x=m.aimX,y=m.aimY;
 m.phase++;sfx('enemy');
 switch(id){
  case 0:m.rush=.88;break;
  case 1:
   relocate(m,x,y);fan(m,a,18,TAU/18,103);shake=3;break;
  case 2:
   for(const sign of [-1,1])if(mobs.filter(o=>o.summoner===m&&o.hp>0).length<4){
    spawn('m',m.x,m.y);const skull=mobs.at(-1);skull.summoner=m;
    relocate(skull,m.x+sign*42,m.y)
   }
   break;
  case 3:m.rush=.66;break;
  case 4:fan(m,a,7,TAU/7,93,'back');break;
  case 5:
   m.buried=false;relocate(m,x,y);fan(m,a,5,.36,115);m.stun=.7;break;
  case 6:
   for(const j of [-1,0,1])markHazard(x+j*54*sin(a),y-j*54*cos(a),26,.65,4,'pool');
   fan(m,a,3,.29,95);break;
  case 7:m.beam=2.25;m.a+=.32;break;
  case 8:
   fan(m,a,7,.23,106);m.rush=.64;break;
  case 9:fan(m,a,10,TAU/10,72,'split');break;
  case 10:
   hostile(m,a,165,5);Object.assign(shots.at(-1),{pull:m,c:'#94fb50'});break;
  case 11:{
   mobs=mobs.filter(o=>o.parent!==m);
   const start=rand(0,TAU);
   for(let j=0;j<3;j++){
    const copy=j?{...m,elite:null,profile:null,parent:m,illusion:true,hp:1,max:1}:m;
    relocate(copy,x+130*cos(start+j*TAU/3),y+100*sin(start+j*TAU/3));
    if(j)mobs.push(copy)
   }
   fan(m,angle(m,p),4,.26,120);break
  }
  case 12:markHazard(x,y,74,.65,3.8,'slow');fan(m,a,3,.35,90,'time');break;
  case 13:m.rush=9;m.bounces=3;break;
  case 14:m.beam=.36;break
 }
 m.pendingPursuit=true
 m.pursuitDelay=(id===6||id===12) ? .65 : 0;
}
function beamAngles(m){return m.elite.id===14?[m.a-.22,m.a,m.a+.22]:[m.a,m.a+PI]}
function eliteAI(m,dt){
 const id=m.elite.id,a=angle(m,p),d=dist(m,p);
 m.t+=dt;m.cd-=dt;m.hit-=dt;
 if(m.stun>0){
  if(m.pursuit)cancelPursuit(m);
  m.stun-=dt;return
 }
 if(m.beam>0){
  if(id===7)m.a+=dt*(m.strong?1.65:1.55);
  for(const theta of beamAngles(m)){
   if(cos(a-theta)>0&&Math.abs(sin(a-theta))*d<9)hurt()
  }
  m.beam-=dt
 }else if(m.rush>0){
  const stride=dt*(m.strong?282:270);
  const x=m.x,y=m.y,dx=cos(m.a)*stride,dy=sin(m.a)*stride;
  move(m,dx,dy);m.rush-=dt;
  const bx=Math.abs(m.x-x-dx)>.001,by=Math.abs(m.y-y-dy)>.001;
  if((bx||by)&&id===13&&m.bounces>0){
   m.bounces--;m.a=Math.atan2(by?-dy:dy,bx?-dx:dx)
  }else if(bx||by||m.rush<=0){
   m.rush=0;m.stun=id===0?1.5:.65;
   if(id===3)fan(m,m.a,7,.4,94)
  }
 }else if(m.tell>0){
  m.tell-=dt;
  if(id===1&&m.tell<.42){
   const f=clamp(1-m.tell/.42,0,1);
   relocate(m,m.origin.x+(m.aimX-m.origin.x)*f,m.origin.y+(m.aimY-m.origin.y)*f);
   m.lift=sin(f*PI)*40
  }
  if(m.tell<=0)releaseElite(m)
 }else if(m.pendingPursuit){
  // Wait for rushes, beams and their built-in recovery before locking on.
  m.pursuitDelay-=dt;
  if(m.pursuitDelay<=0){
   m.pendingPursuit=false;
   startPursuit(m,m.enraged&&m.strong?2:1)
  }
 }else if(m.pursuit){
  advancePursuit(m,dt)
 }else if(m.cd<=0){
  aimElite(m)
 }else{
  const ranged=[2,4,6,7,9,10,11,12,14].includes(id);
  let dir=route(m);
  if(clearLine(m,p)&&d<162&&ranged)dir=a+(d<98?PI:PI/2*m.side);
  if(id===3&&Math.abs(m.y-p.y)>13)dir=Math.sign(p.y-m.y)*PI/2;
  if(id===0)m.facing=a;
  if(id!==7)move(m,cos(dir)*dt*m.speed,sin(dir)*dt*m.speed)
 }
 if(!m.buried&&!(m.lift>3&&m.tell>0)&&dist(m,p)<m.r+p.r)hurt();
 if(ally&&dist(m,ally)<m.r+ally.r)woundAlly()
}
// Oversized silhouettes stay behind the body so attack tells remain visible.
function regalia(id,t){
 const beat=round(2*sin(t*5)),gold='#ffd474',ice='#b0fcff',rose='#ff7085';
 for(const s of [-1,1]){
  g.save();g.scale(s,1);
  switch(id){
   case 0: // plated pauldrons
    box(5,-6,8,7,'#1b233a');box(6,-6,6,4,'#68799a');box(7,-7,5,2,gold);break;
   case 1: // single cleaver
    if(s===1){g.rotate(-.32+beat*.06);box(11,-13,2,22,'#9e5941');box(10,-14,9,10,'#a53b26');box(17,-15,3,12,'#ffac37');box(19,-14,1,9,'#ffefac')}break;
   case 2:
    for(let k=0;k<3;k++)box(10+beat+k,-7+k*6,3,4,k===1?'#fae9f9':'#d7a9ff');break;
   case 3:box(9,3,6,2,ice);box(14,4,2,4+beat,'#40bed8');break;
   case 4:for(let i=0;i<3;i++){g.rotate(PI/3+t*.11);box(7,-1,6,2,ice)}break;
   case 5:box(5+beat,-6,6,2,'#2d739e');box(8+beat,-8,3,2,ice);break;
   case 6:for(let i=0;i<3;i++)box(6+i*3,6+i+beat,3,2,'#ffc445');break;
   case 7:for(let i=0;i<8;i++){g.rotate(PI/8);box(12,-1,3+(i%2?beat:4),2,gold)}break;
   case 8:box(7,-8,5,2,'#2ff2c1');box(11,-10,1,3,gold);break;
   case 9:ellipse(12,6,5,3,'#c33c84');box(11,7,3,5,'#ffe0ab');box(12,4,2,1,'#ffbc62');break;
   case 10:for(let i=0;i<11;i++)box(4+i,6+sin(i*.58+t*4)*3,3,2,'#8ad556');break;
   case 11:ellipse(10+beat,-3,5,8,'#934e9d');ellipse(11+beat,-4,3,5,'#ffa2d6');break;
   case 12:for(let i=0;i<5;i++)box(9+i,-6+i*4+beat,3,3,i%2?'#9b78c3':gold);break;
   case 13:for(let i=0;i<5;i++){g.rotate(PI/5);box(9,-2,5,4,'#aa7051');box(13,-2,2,4,gold)}break;
   case 14:for(let i=0;i<13;i++)box(8+i*.5,7-i*1.5+beat,3,3,i===12?rose:'#824ade');break
  }
  g.restore()
 }
}
function drawElite(m){
 const {x,y,r,elite,t}=m,id=elite.id,c=eliteColor(m);
 if(m.enraged){
  glow(x,y,38,'#ff10308c');
  for(let i=0;i<12;i++){
   const a=t*2+i*TAU/12,d=r+5+sin(t*7);
   box(x+d*cos(a)-1,y+d*sin(a)-1,2,3,'#ff344f')
  }
 }
 glow(x,y,r*2,c+'50');
 if(m.beam>0||m.tell>0){
  const laser=id===14||id===7;
  if(laser||[0,3,5,8,10,13].includes(id)){
   g.save();g.strokeStyle=m.beam>0?'#ff4255':'#ffae65';
   g.lineWidth=m.beam>0?5:1;if(!(m.beam>0))g.setLineDash([5,4]);
   for(const a of laser?beamAngles(m):[m.a]){
    g.beginPath();g.moveTo(x,y);g.lineTo(x+780*cos(a),y+780*sin(a));g.stroke()
   }
   g.restore()
  }
  if(id===1||id===5){
   ellipse(m.aimX,m.aimY,13,6,'#ff562f88');
   if(id===5)for(let j=0;j<18;j++){
    const f=j/18;
    box(x+(m.aimX-x)*f,y+(m.aimY-y)*f+sin(j*4)*3,5,2,'#85dffa')
   }
  }
 }
 if(!m.buried){
  g.save();g.translate(x,y+sin(t*4)*2-(m.tell>0?m.lift||0:0));
  if(id===13)g.rotate(t*(m.rush>0?9:2));
  regalia(id,t);
  sprite(m.type,0,10,x>p.x,m.hit>0,m.strong?1.8:1.5);
  if(id===0&&!(m.stun>0)){
   g.rotate(m.facing);box(11,-12,5,24,'#96a6c4');box(12,-9,2,18,'#435068')
  }
  if(id===4)for(let j=0;j<3;j++){
   const a=t*1.6+TAU*j/3;
   box(18*cos(a)-3,18*sin(a)-3,6,6,'#befcff')
  }
  g.restore()
 }else ellipse(x,y,16,6,'#51bfff');
 if(m.tell>0)box(x-1,y-21,3,7,'#ff7941');
 const lx=clamp(x-camX,42,438),ly=clamp(y-camY-40,39,235);
 if(Math.abs(lx+camX-x)<50&&Math.abs(ly+camY-y)<75){
  box(lx+camX-38,ly+camY-6,76,24,'#060c1ee0');
  label((m.strong?'◆ ':'◇ ')+(m.enraged?'怒 · ':'')+elite.name,lx,ly,7,c);
  box(lx+camX-33,ly+camY+5,66,3,'#632338');box(lx+camX-33,ly+camY+5,66*m.hp/m.max,3,c);
  label(profileText(m.profile),lx,ly+13,6.6,'#d1f2ff')
 }
}
function drawEliteWarning(){
 const e=elites[here.eliteId],strong=stage===11;
 const target={profile:profile(e.affinities.slice(0,strong?3:2)),strong};
 box(camX+135,camY+71,210,64,'#060e20f2');
 box(camX+135,camY+71,210,2,eliteColor(target));
 label((strong?'强化精英 · ':'精英 · ')+e.name+'　'+Math.ceil(waveTimer)+' 秒',240,85,10,eliteColor(target));
 label(profileText(target.profile)+'　·　'+'蓝至金色宝箱',240,104,8);
 label(e.hint,240,120,8,'#85eef3')
}
