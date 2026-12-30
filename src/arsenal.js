const categories=['手枪','霰弹枪','自动步枪','机关枪','冲锋枪','狙击枪','弓','弩'];
const finishColors=['#cf7934','#ff8054','#8ceeb2','#e9a7ff','#ace3ff','#63d9ff','#ffda59','#ff789c'];
const modelNames=[
 '小手枪 赤铜左轮 青雀双发 紫电手炮 远星手枪 冰锥手枪 金沙快枪 血月马格南',
 '熔炉霰弹枪 狂沙双管 蜂群散射 碎星短铳 长风猎枪 霜花喷筒 金鬃火铳 赤潮重炮',
 '自动步枪 铁卫步枪 双子步枪 紫杉突击 猎隼步枪 雪豹突击 烈阳步枪 红莲步枪',
 '机关枪 重锤机炮 双轴转轮 蜂巢机枪 哨塔机枪 冻土机枪 黄金弹链 赤龙机炮',
 '冲锋枪 蝮蛇短枪 燕尾双发 脉冲短枪 海燕冲锋 寒潮短枪 迅雷冲锋 蔷薇短枪',
 '狙击枪 碎岩重狙 双星狙击 幽灵狙击 天穹长狙 极地狙击 流金连狙 血隼重狙',
 '风羽弓 落岩重弓 青枝连弓 幽林长弓 穿云直弓 霜铃弓 流日短弓 绯红大弓',
 '裂石弩 攻城重弩 并翼弩 暗影弩 追星弩 霜纹弩 锦羽连弩 荆棘弩'
].map(v=>v.split(' '));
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
 const base=guns[f],name=modelNames[f][v],family=f,variant=v;
 if(!v){Object.assign(base,{family,variant});continue}
 const [d,ms,mag,count=1]=models[f][v-1],delay=ms/1000;
 guns.push({...base,family,variant,name,mag,delay,dmg:d,count,spread:count===1?0:f===1?(v===4?.057:.105):count===2?.16:.13,
 len:base.len+[0,2,-1,0,3,1,-2,3][v],reload:f===6?delay:base.reload*[1,1.2,1,.9,1.1,1,.66,1.23][v],
 life:v===4?2:base.life,spd:round(base.spd*[1,.94,1,1.08,1.36,1,1.05,.94][v]),pierce:(base.pierce||0)+(v===4?2:v===1?1:0),chill:v===5,crit:v===3?.18:v===7?.1:0})
}
// Maximum angular deviation in degrees, in the same order as categories.
// Sample each projectile independently, on top of its fixed spread pattern.
const deviationDegrees=[3.4,4.8,2.9,5.6,5.2,1.65,2.4,2.1];
function shotAngle(w,aim){
 const limit=deviationDegrees[w.family]*PI/180;
 return aim+rand(-limit,limit)
}
// Final white-grade damage per pellet, after family scaling.
const tunedDamage={绯红大弓:50,幽林长弓:21,赤潮重炮:23,碎星短铳:16,金鬃火铳:11,
 蜂群散射:10,风羽弓:32,霜铃弓:36,霜花喷筒:14,长风猎枪:24};
for(const w of guns){
 if(w!==guns[0])w.dmg=tunedDamage[w.name]??round(w.dmg*(w.family===6&&w.count>2?1.34:1.14));
 if(w.family===3)w.dmg=round(w.dmg*.8);
 if(w.family===5){w.dmg=round(round(w.dmg*.7)*.8);w.pierce-=5}
}
// Every model pairs one family effect with a fixed mechanism.
const familyTraits=[
 ['收割','目标生命低于 30% 时增伤 20%'],
 ['贴身','飞行 85 像素内增伤 18%'],
 ['先手','对满血目标增伤 15%'],
 ['压制','弹匣末段 25% 子弹穿透 +1'],
 ['游击','移动射击增伤 12%'],
 ['远瞄','飞行超过 200 像素增伤 10%'],
 ['破阵','对精英和首领增伤 12%'],
 ['贯穿','穿透后续目标增伤 20%']
];
const modelTraits=[
 ['快装','装填时间 −10%'],['重芯','额外穿透 1 个目标'],
 ['水压','齐射使目标潮湿 3 秒，减速 20%'],['准星','暴击率 +18%'],
 ['长管','弹速 +36%，额外穿透 2 个目标'],['霜芯','减速 35%，叠 5 层冻结'],
 ['轻匣','装填时间 −34%'],['重击','暴击率 +10%']
];
for(const w of guns){
 if(!w.variant)w.reload*=.9;
 if(w.variant===6&&w.family===6)w.reload*=.66;
 const [a,b]=familyTraits[w.family],[c,d]=modelTraits[w.variant];
 w.trait=a+' · '+c;
 w.desc=w.trait+'｜'+b+'，'+d
}
function rollGrade(){
 const x=Math.random();return x<.5?0:x<.77?1:x<.91?2:x<.98?3:4
}
const roman=['','Ⅰ','Ⅱ','Ⅲ','Ⅳ','Ⅴ'],lords=['','烬冠之王','极夜巨鲸','蚀日蛇皇','千蕊母巢','终焉时主'];
const regionColors=['','#ffc264','#7aeeff','#ffe188','#83ffbf','#e7a4ff'];
function loadout(){
 choices=areas.slice(1);
 show('loadout','<h1>冒险路线</h1><p>从余烬地牢出发，每关解锁一个技能。<br>阵亡、退出或刷新后，下一局从第一关开始。</p><div class="routes">'+choices.map(regionCard).join('')+'</div><div class="row controls">'+btn('cancel','返回大厅',false)+btn('book','武器图鉴')+'</div>');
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
 const list=guns.filter(w=>w.family===f);
 show('loadout','<h1>武器图鉴</h1><div class="catalog">'+categories.map((s,i)=>'<button class="'+(i===f?'chosen':'')+'">'+s+'</button>').join('')+'</div><div class="models">'+list.map(w=>'<div><canvas width="56" height="34"></canvas><b>'+w.name+'</b><span>伤害 '+w.dmg+(w.count>1?'×'+w.count:'')+'　弹量 '+w.mag+'　间隔 '+w.delay+' 秒</span><small>'+w.desc+'</small></div>').join('')+'</div><p class="odds">武器箱品质　'+grades.map((v,i)=>'<span style="color:'+inks[i]+'">'+v[0]+' '+[50,27,14,7,2][i]+'%</span>').join('　')+'</p>'+btn('cancel','返回路线',false));
 document.querySelectorAll('.catalog button').forEach((el,i)=>el.onclick=()=>catalog(i));
 document.querySelectorAll('.models canvas').forEach((el,i)=>{g=el.getContext('2d');gun(i*8+f,14,19,-.18,1.48,finishColors[i]);g=ctx});
 $('#cancel').onclick=()=>loadout()
}
