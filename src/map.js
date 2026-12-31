const grades=['白色','绿色','蓝色','紫色','金色'],inks=['#f1f6ff','#70ef93','#62bcff','#dc90ff','#ffd059'];
const guns=[
 {name:'小手枪',len:13,delay:.184,dmg:18,mag:12,reload:.8,spd:325,desc:'轻快点射，换弹迅速'},
 {name:'熔炉霰弹枪',len:17,delay:.52,dmg:14,mag:6,reload:1.14,spd:275,count:6,spread:.109,life:.72,desc:'近距离六发散射'},
 {name:'自动步枪',len:19,delay:.13,dmg:13,mag:26,reload:1.15,spd:392,desc:'中远距离稳定连射'},
 {name:'机关枪',len:20,delay:.079,dmg:8,mag:80,reload:1.8,spd:349,desc:'大弹鼓，持续火力压制'},
 {name:'冲锋枪',len:12,delay:.063,dmg:7,mag:32,reload:.8,spd:330,life:.72,desc:'近距离高速扫射'},
 {name:'狙击枪',len:23,delay:.74,dmg:80,mag:5,reload:1.35,spd:530,pierce:8,desc:'重弹贯穿整排敌人'},
 {name:'风羽弓',len:14,delay:.61,dmg:28,mag:1,reload:.61,spd:294,count:3,spread:.145,desc:'弓 · 一次射出三支箭'},
 {name:'裂石弩',len:17,delay:.45,dmg:41,mag:6,reload:1.35,spd:407,pierce:2,desc:'弩 · 弩箭穿透两个目标'}];
const names=['余烬营地','苔石回廊','荒废前厅','蛛网深井','紫晶墓室','暮色祭坛','灼热熔炉','烈焰长廊','熔岩天井','风化矿坑','赤铜水道','古堡内庭','灰烬王座'];
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),angle=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x);
let mode='menu',p,room=0,score=0,kills=0,time=0,age=0,shake=0,red=0,cleared=false,finish=0,started=false;
let wave=0,totalWaves=1,waveTimer=0,portals=[],mobs=[],shots=[],fx=[],texts=[],blocks=[],nav=[],choices=[];
let keys={},left={x:0,y:0},touch=matchMedia('(pointer:coarse)').matches;
let rooms=[],here,camX=0,camY=0,ally=null,near=null,menuItem=null,session=0;
const dxRoom=816,dyRoom=440;
function weaponName(s){return guns[s.id].name}
// Carry difficulty forward even when stage and wave reset at a chapter boundary.
const chapterPower=[0,1,1.85,2.55,3.35,4.35];
function roomHealth(){
 return chapterPower[chapter]*(1.24+.081*(stage-1)+.083*(wave-1))
}
function roomCamera(){
 camX=clamp(round(p.x-240),0,240);
 camY=clamp(round(p.y-155),0,120)
}
let stage=0,hazards=[],slow=0;
const waves=[[],['ssbsbm'],['sbbwm','kwbms'],['wwfsk','wsmbkw'],['ggawbd','bfkmgr'],['sggmrk','hmbdku'],['iafkmw','hgdkmi'],['rwwkhib','kghrmi','fbdawgu'],['K']];
const bossRoom=12;
function visibleRoom(o){return o.seen||o.id===bossRoom}
function discovered(){return rooms.filter(visibleRoom)}
function bossLocked(d){return d.to===bossRoom&&progress()<11}
function toBoss(d){return progress()===11&&here.bossExit===d.to}
function progress(){return rooms.filter(o=>o.id&&o.done).length}
function ammo(id){return {id,get q(){return guns[this.id].q},n:capacity(guns[id]),cd:0,load:0}}
function powerOf(s){return round(modelDamage(guns[s.id])*p.power)}
function shuffle(a){a=[...a];for(let j=a.length-1;j>0;j--){let k=ri(0,j);[a[k],a[j]]=[a[j],a[k]]}return a}
// Each hexadecimal digit is a tile in the 4×4 atlas. Consecutive tiles form
// a complete walk. Adjacent interior rooms also open onto one another.
const trails=[
 ['c840156237bfe','c84512376abfe'],
 ['c84012659abfe','c89defba65123'],
 ['c8401237ba956','c89ab73210456'],
 ['c840159ab7623','c89dea6540123'],
 ['c8401237659ab','c89ab76540123']
];
const routeNames=['','折线回廊','双轨船坞','环日神道','交织根网','内旋星轨'];
function connectRooms(){
 const sym=ri(0,7);
 rooms=Array.from(pick(trails[chapter-1]),(tile,id)=>{
  const n=parseInt(tile,16);
  let col=n%4,row=n>>2;
  if(sym&1)col=3-col;
  if(sym&2)row=3-row;
  return sym&4?buildRoom(row,col,id):buildRoom(col,row,id)
 });
 for(const a of rooms)for(const b of rooms){
  if(b.id<=a.id||((!a.id||b.id===bossRoom)&&b.id!==a.id+1))continue;
  const x=b.col-a.col,y=b.row-a.row;
  if(Math.abs(x)+Math.abs(y)!==1)continue;
  a.doors.push({to:b.id,x,y});b.doors.push({to:a.id,x:-x,y:-y})
 }
 // Reverse breadth-first search also works when corridors form cycles.
 const queue=[rooms[bossRoom]];
 queue[0].bossExit=null;
 for(const o of queue)for(const d of o.doors){
  const next=rooms[d.to];
  if(next.bossExit!==undefined)continue;
  next.bossExit=o.id;queue.push(next)
 }
}
// Replan only on entry. Search (position, explored rooms) to minimize the
// total number of doors to the boss, even after taking a shortcut.
function nextDoor(){
 if(lab||here.id===bossRoom)return;
 const all=(1<<bossRoom)-1;
 const visited=rooms.reduce((mask,o)=>o.seen?mask|1<<o.id:mask,0);
 if(visited===all)return here.bossExit;
 const queue=[{id:here.id,mask:visited}],seen=new Set([visited*16+here.id]);
 for(const {id,mask,first} of queue){
  if(mask===all&&id===bossRoom-1)return first;
  for(const {to} of rooms[id].doors){
   if(!to||to===bossRoom)continue;
   const next=mask|1<<to,key=next*16+to;
   if(seen.has(key))continue;
   seen.add(key);queue.push({id:to,mask:next,first:first??to})
  }
 }
}
function makeMap(){
 connectRooms();
 const n=pick([2,3,4,4,4,4]);
 const rewards=n===2?['chest','talent']:n===3?['hire','talent','hire']:['hire',...shuffle(['chest','talent']),'hire'];
 const slots=n===2?[ri(1,4),ri(5,10)]:n===3?[ri(1,3),ri(4,7),ri(8,11)]:[ri(1,2),ri(3,5),ri(6,8),ri(9,11)];
 rewardsByStage=new Map(slots.map((v,i)=>[v,rewards[i]]));
 const candidates=shuffle([1,2,3,4,5,6,7,8,9,10,11].filter(i=>!rewardsByStage.has(i)));
 weaponStages=new Set(candidates.slice(0,ri(0,2)));
 deck=shuffle(titlesFor().slice(1,12))
}
let rewardsByStage,deck,weaponStages;
function begin(){
 discardRun();
 createHero();startMap()
}
function createHero(){
 p={x:360,y:215,r:7,speed:111,hp:6,max:6,shield:2,cap:2,regen:0,inv:0,roll:0,skill:0,cooldowns:[],activeUntil:0,a:.16,weapon:ammo(0),power:1,velocity:1,critAmp:1.8,rate:1,crit:.06,talents:[],perks:{},heat:0,lastShot:-Infinity,pierce:0,reload:1};
}
function buildRoom(col,row,id){
 room=id;
 const layout=chapter>=3?realmLayout(id):chapter===2?iceLayout(id):id===0?[[102,108],[498,108],[102,259],[498,259]]:pick([
 [[120,114],[480,114],[170,246],[430,246],[220,132],[380,132]],
 [[108,130],[492,130],[201,236],[399,236],[115,266],[485,266]],
 [[150,118],[450,118],[156,254],[444,254],[249,115],[351,255]],
 [[117,107],[483,107],[113,263],[487,263],[218,161],[382,209]]]);
 blocks=layout.map(([x,y])=>({x:x-12+ri(-5,5),y:y-10+ri(-4,4),w:24,h:20}));
 if(chapter>=3)realmBackdrop();else if(chapter===2)polarBackdrop();else backdrop();
 const floor=expandFloor();
 blocks=blocks.map(b=>({x:round(14+(b.x-14)*692/572),y:round(58+(b.y-58)*317/257),w:29,h:25}));
 let items=[];
 const doors=[];
 return {id,col,row,x:col*dxRoom,y:row*dyRoom,floor,theme:T,traps:[],hearts:[],items,doors,blocks,done:!id,seen:false}
}
function enter(id){
 if(id===bossRoom&&progress()<11)return;
 here=rooms[id];here.fields=[];room=id;T=here.theme;blocks=here.blocks;cleared=here.done;
 if(!here.seen){
 here.seen=true;here.stage=id===bossRoom?12:id?progress()+1:0;const titles=titlesFor();here.title=id?(here.stage===12?titles[12]:deck.pop()):titles[0];
 const kind=weaponStages.has(here.stage)?'weapon':rewardsByStage.get(here.stage);if(kind)here.items.push({kind,x:360,y:215})
 }
 here.guide=nextDoor();
 traces=[];p.streakTarget=null;stage=here.stage;hazards=[];slow=0;glacier=3.6;
 age=shake=red=finish=0;started=!!id;near=null;roomCamera();
 Object.assign(p,{inv:Math.max(1,p.inv),roll:0,moving:false});
 if(ally)Object.assign(ally,{x:p.x+(p.x>660?-20:20),y:p.y,cd:.45});
 lock=null;aimHint='';wave=1;here.pack??=encounter();totalWaves=here.pack.length;waveTimer=0;portals=[];mobs=[];shots=[];fx=[];texts=[];
 nav=[];for(let b of blocks)for(let x of [b.x-11,b.x+b.w+11])for(let y of [b.y-11,b.y+b.h+11])nav.push({x,y});
 if(!cleared){placeTraps();deploy(false)}
 mixMusic();sfx('go')
}
function deploy(wait){
 let slots=[];
 for(let y of [85,135,185,235,285,345])for(let x of [46,119,180,245,310,376,435,495,550,608,678]){
 if(dist(p,{x,y})>(wait?105:140)&& (stage!==12||dist({x,y},{x:360,y:215})>65)&&!blocks.some(b=>overlaps(x,y,14,b)))slots.push([x,y])
 }
 slots=shuffle(slots);
 for(let c of here.pack[wave-1]){
 let [x,y]=c==='K'?[360,215]:slots.pop();
 if(wait)portals.push({c,x,y});else spawn(c,x,y)
 }
}
function nextWave(){
 wave++;shots=[];portals=[];deploy(true);
 const warning=portals.some(o=>o.c==='!');
 waveTimer=warning?2:1.25;sfx('enemy');if(warning)eliteSound()
}
function spawn(c,x,y){
 if(c==='!')return spawnElite(here.eliteId,x,y,stage===11);
 const [type,hp,speed,r]=chapter>=3?realmRosters[chapter-3][c]:chapter===2?iceStats[c]:({s:['slime',32,30,7],b:['bat',23,49,7],m:['skull',50,30,8],k:['knight',85,35,8],K:['king',2630,40,16],a:['venom',55,26,8],f:['frost',48,31,8],d:['marksman',52,25,8],u:['summoner',71,23,8],
 w:['spider',30,55,7],g:['golem',108,20,9],r:['wisp',42,34,7],i:['imp',49,38,8],h:['healer',55,27,8],t:['mite',16,58,5]})[c];
 const boss=c==='K';
 const max=round(challenge()[1]*hp*(boss?1+(chapter-1)*.28:roomHealth()));
 mobs.push({type,x,y,r,max,hp:max,boss,profile:boss?bossProfiles[chapter]:null,rank:0,pulse:4,speed:(speed+stage*1.14)*(1.11+.065*(chapter-1)+.011*stage),cd:rand(.62,1.32),a:0,tell:0,rush:0,hit:0,t:rand(0,6),phase:0,side:pick([-1,1])})
}
function inHall(){return p.x<21||p.x>699||p.y<65||p.y>368}
function walkMap(dx,dy){
 if(!cleared||stage===12){move(p,dx,dy);roomCamera();return}
 const open=(x,y)=>here.doors.some(d=>d.x===x&&d.y===y&&!bossLocked(d));
 if(!inHall()){
 const x=p.x+dx,y=p.y+dy;
 if(Math.abs(y-215)<=19&&((x>699&&open(1,0))||(x<21&&open(-1,0)))){p.x=x;p.y=y}
 else if(Math.abs(x-360)<=20&&((y<65&&open(0,-1))||(y>368&&open(0,1)))){p.x=x;p.y=y}
 else move(p,dx,dy)
 }else if(p.x<21||p.x>699){p.x+=dx;p.y=clamp(p.y+dy,196,234)}
 else{p.x=clamp(p.x+dx,340,380);p.y+=dy}
 const tx=p.x>699?1:p.x<21?-1:0,ty=p.y>368?1:p.y<65?-1:0;
 roomCamera();
 // Interpolate from this doorway to the opposite edge of the adjacent room.
 const fx=tx?(tx>0?p.x-699:21-p.x)/138:0,fy=ty?(ty>0?p.y-368:65-p.y)/137:0;
 camX+=tx*round((dxRoom-240)*fx);
 camY+=ty*round((dyRoom-120)*fy);
 if(fx>=1||fy>=1){
 const d=here.doors.find(d=>d.x===tx&&d.y===ty);
 p.x=clamp(p.x-dxRoom*tx,21,699);p.y=clamp(p.y-dyRoom*ty,65,368);
 if(d.to===bossRoom&&!rooms[d.to].seen)warnBoss(d);
 else enter(d.to)
 }
}
function findNear(){
 near=null;
 if(stage===12&&cleared&&!lab){
  near=here.items.find(o=>o.boss&&!o.used)||here.items.find(o=>o.kind==='drop'&&dist(o,p)<38)||{kind:'leave'};
  return
 }
 if(cleared&&!inHall())for(let o of here.items){
 if(o.used||dist(p,o)>38)continue;
 if(!near||dist(p,o)<dist(p,near))near=o
 }
}
function clearRoom(){
 here.done=cleared=true;shots=shots.filter(b=>!b.bad);hazards=[];slow=0;score+=stage*125;sfx('win');save();
 if(stage===12){
  score+=p.hp*100;
  const chest=here.items.find(o=>o.boss);
  burst(chest.x,chest.y,'#ffd259',50,140);
  float(p.x,p.y-23,'首领已击败 · 开启金色宝箱','#ffd259');
  findNear();save();return
 }
 if([3,6,9,11].includes(stage))p.hp=Math.min(p.max,p.hp+(stage===11?2:1));
 p.shield=p.cap;p.regen=0;
 for(let o of here.items)burst(o.x,o.y,'#ffcf64',16);
 float(clamp(p.x,54,666),p.y-20,stage===11?'首领房已开启 · 跟随金色箭头':'地牢已清空 · 通道开启','#ffe187')
}

const team=[
 {name:'游骑兵',desc:'自动步枪支援，每秒三发',c:'#62f1df',gun:2,delay:.33,dmg:9},
 {name:'鹰眼猎手',desc:'狙击弹贯穿整列敌人',c:'#ffd45c',gun:5,delay:1.4,dmg:49},
 {name:'战地医师',desc:'每 16 秒回复 1 点生命',c:'#9cfc81',gun:0,delay:.78,dmg:10}];
function follow(dt){
 if(!ally)return;
 let o=ally,t=team[o.id],d=dist(o,p);
 if(d>87||inHall()){o.x=p.x;o.y=p.y}
 else if(d<17){let a=d<1?0:angle(p,o);move(o,cos(a)*dt*80,sin(a)*dt*80)}
 else if(d>24){let a=route(o);move(o,cos(a)*140*dt,sin(a)*140*dt)}
 if(cleared||!mobs.length)return;
 o.inv-=dt;o.cd-=dt;o.heal-=dt;
 if(o.id===2&&o.heal<=0&&p.hp<p.max){p.hp++;o.heal=Math.max(7,16-(o.level-1)*3);float(p.x,p.y-18,'生命 +1','#8cffa3')}
 const m=mobs.filter(m=>clearLine(o,m)).sort((a,b)=>dist(o,a)-dist(o,b))[0];
 if(!m)return;o.a=angle(o,m);
 if(o.cd<=0){
 const a=shotAngle(guns[t.gun],o.a);
 o.cd=t.delay/(1+.16*(o.level-1));
 shots.push({x:o.x,y:o.y,dx:cos(a)*396,dy:sin(a)*396,life:1.4,r:2,c:t.c,dmg:round(t.dmg*(1+(o.level-1)*.35)),id:t.gun,pierce:o.id===1?8:0,hits:[]});burst(o.x,o.y,t.c,3,25);playShot(guns[t.gun].family,.4)}
}
const talents=[
 ['炽热核心','武器伤害提高 20%','#ff9254',()=>p.power*=1.2],
 ['疾风扳机','射速提高 22%','#56ffbe',()=>p.rate*=1.22],
 ['鹰眼校准','暴击率提高 20 个百分点','#d7a5ff',()=>p.crit+=.20],
 ['破甲弹头','额外穿透 2 个敌人，伤害提高 8%','#ffe080',()=>{p.pierce+=2;p.power*=1.08}],
 ['快装机构','装填时间缩短 40%，射速提高 10%','#73ffab',()=>{p.reload*=.6;p.rate*=1.1}],
 ['裂变弹芯','击杀敌人时向四周发射六枚碎片','#ff89ff',()=>p.shards=true],
 ['星轨加速','弹速提高 35%，伤害提高 12%','#6bdfff',()=>{p.velocity*=1.35;p.power*=1.12}],
 ['致命一击','暴击伤害提升至 2.5 倍，暴击率增加 10 个百分点','#ffc278',()=>{p.critAmp=2.5;p.crit+=.1}]
];
function treasureChoices(o){
 // A chest keeps its original three distinct families across reopenings.
 o.pool??=shuffle(gradePools[o.q].map(ids=>ids.filter(id=>id!==p.weapon.id))
  .filter(ids=>ids.length)).slice(0,3).map(pick);
 return o.pool.map(id=>{
  const weapon=ammo(id),w=guns[id];
  return {name:grades[w.q]+w.name,c:inks[w.q],gun:id,desc:w.desc,
   info:categories[w.family]+' · 伤害 '+powerOf(weapon)+(w.count>1?'×'+w.count:'')+' · 弹量 '+capacity(w),
   apply(){
    o.used=true;burst(o.x,o.y,inks[o.q],22);
    // Leave the exit action available if the boss fell at the player's feet.
    const spot=o.boss&&dist(o,p)<40?rewardSpot(p):o;
    here.items.push({kind:'drop',x:spot.x,y:spot.y,weapon:p.weapon});
    equipWeapon(weapon)
   }}
 })
}
function equipWeapon(next){
 p.draw=0;p.manualDraw=false;p.weapon=next;p.streakTarget=null;p.lastShot=-Infinity;lock=null;ensureAmmo()
}
function itemTitle(o){
 if(o.kind==='leave')return chapter===5?'结算本局':'前往'+areas[chapter+1];
 if(o.boss)return '开启金色首领宝箱';
 if(o.kind==='chest'&&o.q)return '开启'+grades[o.q]+'精英宝箱';
 return o.kind==='drop'?'拾取 '+grades[o.weapon.q]+weaponName(o.weapon):o.kind==='weapon'?'开启武器箱':o.kind==='hire'?(ally?'升级佣兵':'招募佣兵'):o.kind==='talent'?grades[o.q||0]+'天赋祭坛':'开启宝箱'
}
function interact(){
 if(!near||near.used||mode!=='play'||finish)return;
 const o=menuItem=near;let kind=o.kind;
 let title=itemTitle(o),sub='';
 if(kind==='leave')return endGame(true);
 if(kind==='weapon'){
 const weapon=dropWeapon(rollGrade());
 o.used=true;
 here.items.push({kind:'drop',weapon,x:o.x,y:o.y+22});
 sfx('win');burst(o.x,o.y,inks[weapon.q],22);
 float(o.x,o.y-26,'武器掉落',inks[weapon.q]);
 findNear();return
 }else if(kind==='drop'){
 const next=o.weapon,cur=p.weapon,w=guns[next.id];
 title='拾取武器';
 sub='当前为'+grades[cur.q]+weaponName(cur)+'，伤害 '+powerOf(cur)+(guns[cur.id].count>1?'×'+guns[cur.id].count:'')+'<br>拾取后旧武器留在地上，天赋保留';
 choices=[{name:grades[next.q]+weaponName(next),desc:w.desc,c:inks[next.q],gun:next.id,
 info:categories[w.family]+'　伤害 '+powerOf(next)+(w.count>1?'×'+w.count:'')+'　弹量 '+next.n+'/'+capacity(w),
 apply(){o.weapon=cur;equipWeapon(next)}}]
 }else if(kind==='chest'&&o.q){
 title=grades[o.q]+(o.boss?'首领宝箱':'精英宝箱');
 sub='三选一 · 当前装备　'+grades[p.weapon.q]+weaponName(p.weapon)+'<br>换装后旧武器留在地上';
 choices=treasureChoices(o)
 }else if(kind==='chest'){
 sub='选择一件补给';
 choices=[{name:'护盾电池',desc:'护盾上限 +1，补满护盾',c:'#84dfff',tal:2,info:'护盾上限 '+p.cap+' → '+(p.cap+1),apply(){p.shield=++p.cap;o.used=true}},
 {name:'急救包',desc:'恢复 4 点生命，补满护盾',c:'#ff8482',tal:0,info:'生命 '+p.hp+' / '+p.max,apply(){p.hp=Math.min(p.max,p.hp+4);p.shield=p.cap;o.used=true}},
 {name:'加速装置',desc:'射速提高 15%，装填加快 20%',c:'#8aecfe',tal:1,info:'本局强化',apply(){p.rate*=1.15;p.reload*=.8;o.used=true}}]
 }else if(kind==='hire'){
 if(ally){
 let t=team[ally.id];sub='现役佣兵只能升级，阵亡后可在新的招募点重新招募';
 choices=[{name:t.name,c:t.c,unit:ally.id,desc:'生命上限 +3，回满生命，提升伤害和攻速',info:'等级 '+ally.level+' → '+(ally.level+1),apply(){ally.level++;ally.max+=3;ally.hp=ally.max;o.used=true}}]
 }else{
 sub='只能携带一名佣兵，阵亡前无法更换';
 choices=team.map((t,i)=>({name:t.name,c:t.c,desc:t.desc,info:'招募　生命 '+[9,7,8][i],unit:i,apply(){
 if(ally)return;
 let hp=[9,7,8][i];ally={id:i,level:1,hp,max:hp,inv:0,x:p.x,y:p.y,r:6,cd:.3,heal:16,a:0};
 o.used=true
 }}))
 }
 }else{
 sub='选择一项天赋，本局更换武器后依然生效';
 if(!o.pool||o.pool.some(i=>p.talents.includes(i)))o.pool=altarPool(o.q||0);
 choices=o.pool.map(i=>({name:talents[i][0],desc:talents[i][1],c:inks[tierOf[i]],info:grades[tierOf[i]]+' · '+talentGroup(i),tal:i,apply(){learnTalent(i);o.used=true}}))
 }
 cards(title,sub)
}
function cards(title,sub){
 show('loot','<h1>'+title+'</h1><p>'+sub+'</p><div class="cards row">'+choices.map((v,i)=>'<button class="card" data-i="'+i+'" style="--quality:'+v.c+'"><canvas width="54" height="30"></canvas><b>'+v.name+'</b><span>'+v.desc+'</span><small>'+v.info+'</small></button>').join('')+'</div><div class="row controls">'+btn('cancel','暂时离开',false)+'</div>');
 $('#cancel').onclick=()=>show('play');
 if(menuItem?.boss){
  $('#cancel').textContent='保留当前武器';
  $('#cancel').onclick=()=>{menuItem.used=true;show('play');findNear()}
 }
 document.querySelectorAll('.card').forEach((el,i)=>{
 let v=choices[i];el.onclick=()=>choose(i);
 g=el.querySelector('canvas').getContext('2d');glow(27,15,15,v.c+'60');
 if(v.gun!=null)gun(v.gun,19,15,0,1.3,v.c);
 else if(v.unit!=null){mercSprite(23,24,v.unit,0);gun(team[v.unit].gun,25,18,-.15,1,v.c)}
 else gem(27,15,v.c,v.tal);
 g=ctx
 })
}
function choose(i){
 if(!choices[i])return;
 if(mode==='loadout'){if(i===0)begin();return}
 if(mode!=='loot')return;
 const item=choices[i];item.apply();sfx('load');show('play');float(p.x,p.y-18,item.name,item.c);burst(p.x,p.y,item.c);findNear()
}


