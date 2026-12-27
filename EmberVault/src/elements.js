// A weapon carries one rune. Talents can add other elements to the same hit.
const elements={
 火:{name:'烈焰',color:'#ff835a',desc:'20% 点燃 3 秒，每秒 20% 武器伤害',icon:'M8 0L11 6L13 4L15 10L12 15H4L1 10L5 4L6 8Z'},
 雷:{name:'雷霆',color:'#ffda57',desc:'每次射击 15% 连锁 3 个目标，各受 35% 伤害',icon:'M7 0H15L9 6H14L3 16L6 10H1Z'},
 水:{name:'潮汐',color:'#65a9ff',desc:'潮湿 3 秒，移动与攻击速度降低 20%',icon:'M8 0L14 9V12L11 15H5L2 12V9Z'},
 冰:{name:'寒霜',color:'#8df4fc',desc:'命中减速 40%，累积 5 层冻结 1.2 秒',icon:'M7 0H9V5L13 1L15 3L11 7H16V9H11L15 13L13 15L9 11V16H7V11L3 15L1 13L5 9H0V7H5L1 3L3 1L7 5Z'},
 毒:{name:'剧毒',color:'#db95ff',desc:'中毒 3 秒，每层每秒 5% 武器伤害，最多 5 层',icon:'M4 0H12V3H10V6L15 12V15H1V12L6 6V3H4ZM6 9L4 12H12L10 9Z'}
};
const runes=Object.keys(elements);
function runeIcon(k){
 return '<svg aria-hidden="true" viewBox="0 0 16 16" style="color:'+elements[k].color+'"><path fill-rule="evenodd" d="'+elements[k].icon+'"/></svg>'
}
const bossProfiles=[null,...['水火毒','雷水冰','冰火雷','火毒水','毒雷冰'].map(profile)];
function profile(str){return {weak:str[0],resist:str.slice(1)}}
function profileText(o){return '弱点 '+o.weak+'　抗性 '+[...o.resist].join('·')}
function multiplier(m,key){
 const a=m.profile;
 if(!key||!a)return 1;
 if(key===a.weak)return m.boss?1.2:1.3;
 return a.resist.includes(key)?(m.strong?.7:.75):1
}
function relation(m,key){
 const ratio=multiplier(m,key);
 return !key?'未附魔':key+' · '+(ratio>1?'克制 +'+round((ratio-1)*100)+'%':ratio<1?'抵抗 −'+round((1-ratio)*100)+'%':'正常')
}
function forge(){
 const s=p.weapon;
 const free=chapter===1&&room===0&&p.freeForge;
 const cost=free?'首次免费':'消耗 1 颗对应晶石';
 const target={profile:bossProfiles[chapter],boss:true};
 show('forge','<h1>武器附魔台</h1><p>'+grades[s.q]+weaponName(s)+'　·　'+cost+
  '<br>'+lords[chapter]+'　'+profileText(target.profile)+'</p><div class="runeList">'+runes.map(k=>{
   const a=elements[k],amount=p.crystals[k]||0;
   return '<button data-rune="'+k+'" style="--tone:'+a.color+'" '+(s.element===k||(!amount&&!free)?'disabled':'')+'>'+
    runeIcon(k)+'<b>'+a.name+' · '+k+'</b><small>'+(k===s.element?'已附魔':'晶石 × '+amount)+'</small><span>'+a.desc+'</span></button>'
  }).join('')+'</div><p>水＋雷 感电　水＋冰 冻结　火＋毒 毒爆　冰＋火 融化</p>'+btn('cancel','返回冒险',false));
 $('#cancel').onclick=()=>show('play');
 for(const button of document.querySelectorAll('[data-rune]'))button.onclick=()=>{
  const key=button.dataset.rune;
  show('forgeConfirm','<h1>'+(s.element?'确认覆盖原附魔？':'确认附魔？')+'</h1><p>'+weaponName(s)+' → '+elements[key].name+'·'+guns[s.id].name+
   '<br>'+cost+'　·　对首领 '+relation(target,key)+'</p><div class="row controls">'+btn('reselect','重新选择',false)+btn('applyRune','确认附魔')+'</div>');
  $('#reselect').onclick=forge;
  $('#applyRune').onclick=()=>{
   if(mode!=='forgeConfirm'||p.weapon!==s||free&&!p.freeForge||!free&&!p.crystals[key])return;
   if(free)p.freeForge=false;else p.crystals[key]--;
   s.element=key;show('play');sfx('win');burst(p.x,p.y,elements[key].color,24);
   float(p.x,p.y-22,weaponName(s),elements[key].color)
  }
 }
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
function awardCrystal(key,n){
 p.crystals[key]=(p.crystals[key]||0)+n;
 float(p.x,p.y-24,key+'晶石 +'+n,elements[key].color)
}
function eliteLoot(m){
 const strong=m.strong;
 const q=()=>weightedIndex(strong?[0,15,35,35,15]:[0,35,35,22,8]);
 awardCrystal(m.profile.resist[0],strong?2:1);
 if(Math.random()<(strong?.5:.3))here.hearts.push({x:m.x,y:m.y});
 // Keep rewards away from fixtures and from each other.
 function drop(o){
  const spots=[];
  for(let x=54;x<=670;x+=48)for(let y=99;y<350;y+=44){
   if(!blocks.some(b=>overlaps(x,y,18,b))&&here.items.every(v=>dist(v,{x,y})>55))spots.push({x,y})
  }
  const spot=spots.sort((a,b)=>dist(a,m)-dist(b,m))[0]||m;
  here.items.push({...o,x:spot.x,y:spot.y})
 }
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
 const e=b.element,t=p.perks;
 const duration=k=>multiplier(m,k)<1?.5:1;
 const chance=(k,n)=>Math.random()<n*(multiplier(m,k)>1?1.5:1);
 if(e==='水')m.wetUntil=session+3*duration('水');
 const wet=m.wetUntil>session;
 // Share both random rolls across all pellets, side shots and penetrations.
 if(!b.volley.rolled){
  b.volley.rolled=true;
  if((t.lightning||e==='雷')&&chance('雷',.15)){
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
 if(t.poison||e==='毒'){
  m.poison??={next:session+1,layers:0};
  Object.assign(m.poison,{until:session+3*duration('毒'),power:b.base*.05,layers:Math.min(5,m.poison.layers+1)})
 }
 const cold=t.frost&&chance('冰',.2);
 if(e==='冰'||cold){
  m.frostUntil=session+2*duration('冰');m.frostPower=cold?.5:.4;
  if(m.iceExpires<session)m.ice=0;
  m.iceExpires=m.frostUntil;
  if(e==='冰'||wet||e==='火'||m.burning){
   m.ice=(m.ice||0)+(wet?3:1);
   if(m.ice>=5&&react(m,'冻结',3,'#8fdaff')){
    m.ice=0;m.freezeUntil=session+1.2*duration('冰')*(m.boss?.5:1)
   }
  }
 }
 if((t.fire||e==='火')&&chance('火',t.fire?.25:.2)){
  m.burning??={next:session+1};
  Object.assign(m.burning,{until:session+3*duration('火'),power:b.base*.2})
 }
 if(m.burning&&m.poison&&react(m,'毒爆',2,'#ff87d9')){
  const power=b.base*.3*m.poison.layers;m.poison=null;
  trace(m,m,'#fa87cf',68);
  for(const o of [...mobs])if(dist(o,m)<=68)extraDamage(o,power,'#fa87cf')
 }
 if(m.freezeUntil>session&&(m.burning||e==='火')&&react(m,'融化',2,'#ffae65')){
  m.freezeUntil=0;extraDamage(m,b.base*1.5,'#ffae65')
 }
}
function drawStatus(m){
 if(m.wetUntil>session)ellipse(m.x,m.y+m.r,12,3,'#669effa3');
 if(m.freezeUntil>session){box(m.x-10,m.y-9,21,19,'#9af5ffa8');box(m.x-9,m.y-9,19,2,'#defcff')}
 if(m.iceExpires>session)for(let j=0;j<m.ice;j++)box(m.x-7+j*4,m.y+m.r+5,3,2,'#a3eeff')
}
