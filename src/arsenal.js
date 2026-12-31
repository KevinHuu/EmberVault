const categories=['手枪','霰弹枪','自动步枪','机关枪','冲锋枪','狙击枪','弓','弩','激光','电磁脉冲'];
const finishColors=['#cf7934','#ff8054','#8ceeb2','#e9a7ff','#ace3ff','#63d9ff','#ffda59','#ff789c'];
const modelSpecs=[
 '白:小手枪 蓝:赤铜左轮 绿:青雀双发 紫:紫电手炮 蓝:远星手枪 绿:冰锥手枪 紫:金沙快枪 金:血月马格南',
 '白:熔炉霰弹枪 绿:狂沙双管 蓝:蜂群散射 紫:碎星短铳 绿:长风猎枪 蓝:霜花喷筒 紫:金鬃火铳 金:赤潮重炮',
 '白:自动步枪 蓝:铁卫步枪 绿:双子步枪 蓝:紫杉突击 绿:猎隼步枪 紫:雪豹突击 紫:烈阳步枪 金:红莲步枪',
 '白:机关枪 蓝:重锤机炮 绿:双轴转轮 紫:蜂巢机枪 绿:哨塔机枪 蓝:冻土机枪 金:黄金弹链 紫:赤龙机炮',
 '白:冲锋枪 绿:蝮蛇短枪 绿:燕尾双发 蓝:脉冲短枪 蓝:海燕冲锋 紫:寒潮短枪 紫:迅雷冲锋 金:蔷薇短枪',
 '白:狙击枪 蓝:碎岩重狙 绿:双星狙击 紫:幽灵狙击 蓝:天穹长狙 绿:极地狙击 紫:流金连狙 金:血隼重狙',
 '白:风羽弓 绿:落岩重弓 绿:青枝连弓 蓝:幽林长弓 紫:穿云直弓 蓝:霜铃弓 紫:流日短弓 金:绯红大弓',
 '白:裂石弩 紫:攻城重弩 绿:并翼弩 蓝:暗影弩 紫:追星弩 蓝:霜纹弩 金:锦羽连弩 绿:荆棘弩',
 '蓝:灼线切割器 蓝:三棱分光镜 紫:折光长枪 金:日冕光炮',
 '蓝:静默脉冲 紫:星井发生器 蓝:断路雷管 金:极光震荡器'
].map(row=>row.split(' ').map(entry=>{
 const [color,name]=entry.split(':');
 const q=grades.indexOf(color+'色');
 if(q<0||!name)throw Error('无效的武器配置 '+entry);
 return {name,q}
}));
// Each row is damage per projectile, milliseconds per shot, capacity and projectile count.
const models=[
 [[34,285,6],[12,211,14,2],[25,236,10],[22,195,16],[20,197,14],[15,128,24],[42,340,7]],
 [[24,486,2,5],[11,492,8,9],[18,440,5,5],[25,521,6,4],[15,586,7,7],[13,386,10,6],[27,794,5,6]],
 [[23,188,21],[9,151,30,2],[17,159,25],[18,155,32],[15,152,28],[11,93,44],[26,204,24]],
 [[16,139,48],[6,107,72,2],[10,99,90],[11,95,60],[9,88,72],[7,63,120],[19,154,40]],
 [[12,92,26],[5,83,28,2],[9,78,32],[10,81,38],[8,73,42],[6,50,58],[15,105,24]],
 [[143,1110,3],[56,870,5,2],[92,904,5],[122,983,6],[94,887,6],[60,489,10],[169,1280,3]],
 [[107,929,1],[38,576,1,2],[22,745,1,5],[80,712,1],[32,690,1,3],[45,392,1],[53,980,1,3]],
 [[96,838,4],[31,556,6,2],[56,542,6],[61,525,7],[54,507,7],[30,242,12],[86,692,5]]
];
for(let v=0;v<8;v++)for(let f=0;f<8;f++){
 const base=guns[f],spec=modelSpecs[f][v],family=f,variant=v;
 if(!v){Object.assign(base,spec,{family,variant});continue}
 const [d,ms,mag,count=1]=models[f][v-1],delay=ms/1000;
 guns.push({...base,...spec,family,variant,mag,delay,dmg:d,count,spread:count===1?0:f===1?(v===4?.057:.105):count===2?.16:.13,
 len:base.len+[0,2,-1,0,3,1,-2,3][v],reload:f===6?delay:base.reload*[1,1.2,1,.9,1.1,1,.66,1.23][v],
 life:v===4?2:base.life,spd:round(base.spd*[1,.94,1,1.08,1.36,1,1.05,.94][v]),pierce:(base.pierce||0)+(v===4?2:v===1?1:0)})
}
// Maximum angular deviation in degrees, in the same order as categories.
// Sample each projectile independently, on top of its fixed spread pattern.
const deviationDegrees=[3.4,4.8,2.9,5.6,5.2,1.65,2.4,2.1].map(n=>Number((n*1.3).toFixed(3))).concat(1.1,3.6);
function shotAngle(w,aim){
 const limit=deviationDegrees[w.family]*PI/180;
 return aim+rand(-limit,limit)
}
// Damage before the model’s fixed quality multiplier per pellet, after family scaling.
const tunedDamage={绯红大弓:50,幽林长弓:21,赤潮重炮:23,碎星短铳:16,金鬃火铳:11,
 蜂群散射:10,风羽弓:32,霜铃弓:36,霜花喷筒:14,长风猎枪:24};
for(const w of guns){
 if(w!==guns[0])w.dmg=tunedDamage[w.name]??round(w.dmg*(w.family===6&&w.count>2?1.34:1.14));
 if(w.family===3)w.dmg=round(w.dmg*.8);
 if(w.family===5){w.dmg=round(round(w.dmg*.7)*.8);w.pierce-=5}
}
for(const w of guns){
 if(!w.variant)w.reload*=.9;
 if(w.family===6||w.family===7)w.dmg=round(w.dmg*.7);
 if(w.family===6){
  w.drawTime=w.delay*.65;w.reload=w.delay*.35;w.delay=w.reload;
  w.spd=round(w.spd*1.12)
 }
 if(w.family===7){w.spd=round(w.spd*1.35);w.pierce=Math.max(2,w.pierce)}
}
// Keep original model IDs stable. New families need not contain eight entries.
for(const [index,row] of [
 [11,.092,42,1],[13,.31,15,3],[49,.52,8,1],[89,.91,4,1],
 [42,.52,9,1],[62,.82,5,1],[56,.69,6,1],[33,.43,11,1]
].entries()){
 const [dmg,delay,mag,count]=row,family=index<4?8:9,variant=index%4;
 guns.push({family,variant,...modelSpecs[family][variant],dmg,delay,mag,count,
  spd:family===8?10000:266,reload:1.3,life:family===8?.045:1.1,
  len:19,spread:.19,pierce:family===8?32:0})
}
const gunIds=categories.map((_,f)=>guns.flatMap((w,i)=>w.family===f?[i]:[]));
// Quality belongs to a model. Random rewards select from eligible models only.
const gradePools=grades.map((_,q)=>gunIds.map(ids=>ids.filter(id=>guns[id].q===q)).filter(ids=>ids.length));
const gradeIds=gradePools.map(pool=>pool.flat());
function dropWeapon(q){return ammo(pick(gradeIds[q]))}
function modelDamage(w){return w.dmg*(1+w.q*.24)}
const challenges=[
 ['休闲',.7,.85],['标准',1,1],['困难',1.25,1.08],['噩梦',1.55,1.16],['地狱',2,1.25]
];
let difficulty=1;
function challenge(){return challenges[lab?1:difficulty]}
function rollGrade(){
 const x=Math.random();return x<.5?0:x<.77?1:x<.91?2:x<.98?3:4
}
const roman=['','Ⅰ','Ⅱ','Ⅲ','Ⅳ','Ⅴ'],lords=['','烬冠之王','极夜巨鲸','蚀日蛇皇','千蕊母巢','终焉时主'];
const regionColors=['','#ffc264','#7aeeff','#ffe188','#83ffbf','#e7a4ff'];
function loadout(){
 choices=areas.slice(1);
 show('loadout','<h1>冒险路线</h1><div class="levels">'+challenges.map(([name],i)=>'<button data-level="'+i+'">'+name+'</button>').join('')+
  '</div><p id="challengeInfo"></p><div class="routes">'+choices.map(regionCard).join('')+'</div><div class="row controls">'+btn('cancel','返回大厅',false)+btn('book','武器图鉴')+'</div>');
 const buttons=document.querySelectorAll('[data-level]');
 function selectLevel(i){
  difficulty=i;
  for(const b of buttons)b.setAttribute('aria-pressed',Number(b.dataset.level)===i);
  const [,hp,tempo]=challenges[i];
  $('#challengeInfo').textContent='敌人生命 '+round(hp*100)+'%　·　行动速度 '+round(tempo*100)+'%　·　点第一关出发'
 }
 buttons.forEach((b,i)=>b.onclick=()=>selectLevel(i));
 selectLevel(difficulty);
 document.querySelectorAll('.region').forEach((el,i)=>{
 const n=i+1,c=regionColors[n];if(n===1)el.onclick=()=>begin();
 g=el.querySelector('canvas').getContext('2d');box(0,0,108,90,['#341728','#0e2d50','#493325','#093337','#22173d'][i]);
 glow(54,46,58,c+'67');
 for(let k=0;k<57;k++)box((k*17)%108,(k*k*13)%88,1,1,c+'99');
 for(let k=0;k<160;k++){
 let a=k*TAU/160,r=32+(k%10===0?4:0);box(54+cos(a)*r,44+sin(a)*r,1,1,c+'bd')
 }
 for(let k=0;k<9;k++){let h=round(6+13*Math.pow((4-k)/4,2));box(12*k,90-h,12,h,'#070f21');box(12*k,90-h,11,2,c+'66')}
 sprite(['king','leviathan','cobra','bloom','chronos'][i],54,68,false,false,2.35);
 if(n!==1)drawPadlock();
 g=ctx
 });
 $('#cancel').onclick=()=>show('menu');$('#book').onclick=()=>catalog(0)
}
function catalog(f){
 const ids=[...gunIds[f]].sort((a,b)=>guns[a].q-guns[b].q),list=ids.map(id=>guns[id]);
 show('loadout','<h1>武器图鉴</h1><div class="catalog">'+categories.map((s,i)=>'<button class="'+(i===f?'chosen':'')+'">'+s+'</button>').join('')+'</div><div class="models">'+list.map(w=>'<div style="--quality:'+inks[w.q]+'"><canvas width="56" height="34"></canvas><b>'+grades[w.q]+' · '+w.name+'</b><span>伤害 '+round(modelDamage(w))+(w.count>1?'×'+w.count:'')+'　弹量 '+w.mag+'　间隔 '+shotPeriod(w)+' 秒</span><small>'+w.desc+'</small></div>').join('')+'</div><p class="odds">普通武器箱掉率　'+grades.map((v,i)=>'<span style="color:'+inks[i]+'">'+v[0]+' '+[50,27,14,7,2][i]+'%</span>').join('　')+'</p>'+btn('cancel','返回路线',false));
 document.querySelectorAll('.catalog button').forEach((el,i)=>el.onclick=()=>catalog(i));
 document.querySelectorAll('.models canvas').forEach((el,i)=>{g=el.getContext('2d');gun(ids[i],20,17,0,1.38,inks[list[i].q]);g=ctx});
 $('#cancel').onclick=()=>loadout()
}
