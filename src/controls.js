// A quick tap must survive until the next simulation step, even on slow phones.
const fireButton=$('#fire'),autoButton=$('#autoFire');
let firePointer=null,fireTap=false,autoFire=true;
try{autoFire=localStorage.getItem('emberAutoFire')!=='off'}catch{}
function updateAuto(){
 autoButton.textContent='自动开火 · '+(autoFire?'开':'关');
 autoButton.setAttribute('aria-pressed',String(autoFire))
}
function toggleAuto(){
 if(mode!=='play'||finish||mixer.open)return;
 autoFire=!autoFire;updateAuto();
 try{localStorage.setItem('emberAutoFire',autoFire?'on':'off')}catch{}
}
updateAuto();
autoButton.onclick=toggleAuto;
fireButton.onpointerdown=e=>{
 if(e.button!==0||firePointer!==null||mode!=='play'||finish||mixer.open)return;
 fireButton.setPointerCapture(e.pointerId);
 firePointer=e.pointerId;fireTap=true
};
fireButton.onpointerup=fireButton.onpointercancel=fireButton.onlostpointercapture=e=>{
 if(firePointer!==e.pointerId)return;
 firePointer=null;
 if(e.type==='pointercancel')fireTap=false
};
fireButton.onclick=e=>{if(!e.detail&&mode==='play')fireTap=true};
$('#statsButton').onclick=showSheet;
function showSheet(){
 if(mode!=='play'||!p||finish||mixer.open)return;
 const s=p.weapon,w=guns[s.id],skill=skills[p.skill],color=inks[s.q];
 const count=w.count||1,cap=capacity(w);
 const crit=Math.min(1,p.crit+(w.crit||0)+(p.perks.last&&w.mag===1?.35:0));
 const rate=p.rate*(active(3)?2:1)*(1+.08*Math.floor(session-p.lastShot<2?p.heat:0));
 const cooldown=Math.max(0,readyAt()-session);
 const state=p.activeUntil>session?'生效中 '+(p.activeUntil-session).toFixed(1)+' 秒':cooldown?'冷却 '+cooldown.toFixed(1)+' 秒':'就绪';
 const fields=[
  ['生命',p.hp+' / '+p.max],['护盾',p.shield+' / '+p.cap],['移速',round(p.speed*(active(2)?1.5:cleared?1.33:p.timeField>session?.5:slow>0?.68:1))],
  ['弹匣',active(3)?'无限':s.n+' / '+cap],['单发伤害',round(powerOf(s)*(active(3)?1.5:1)*(s.bonus>0?1.4:1))+(count>1?' × '+count:'')],['射速',(rate/w.delay).toFixed(1)+' 发/秒'],
  ['暴击率',round(crit*100)+'%'],['穿透',(w.pierce||0)+p.pierce+(w.family===3&&s.n<=Math.ceil(cap/4)?1:0)],['弹道漂移','±'+deviationDegrees[w.family]+'°'],
  ['暴击倍率',p.critAmp+'×'],['装填时间',reloadTime(w).toFixed(2)+' 秒'],['弹速',round(w.spd*p.velocity)]
 ];
 const [a,b]=familyTraits[w.family],[c,d]=modelTraits[w.variant];
 const companion=ally?team[ally.id].name+' Lv.'+ally.level+'　生命 '+ally.hp+'/'+ally.max:'未招募';
 const perks=p.talents.map(i=>'<li style="color:'+inks[tierOf[i]]+'">'+talents[i][0]+'<span>'+talents[i][1]+'</span></li>').join('');
 show('sheet','<section class="sheet"><header><h1>角色状态</h1><span>'+areas[chapter]+' · '+here.title+'　击杀 '+kills+'</span></header>'+
  '<div class="gear" style="--ink:'+color+'"><canvas id="held" width="88" height="44"></canvas><div><b>'+grades[s.q]+' · '+w.name+'</b>'+
  '<div><em>'+a+'</em>'+b+'</div><div><em>'+c+'</em>'+d+'</div></div></div>'+
  '<div class="metrics">'+fields.map(([title,value])=>'<div>'+title+'<b>'+value+'</b></div>').join('')+'</div>'+
  '<div class="activeSkill" style="color:'+skill.tone+'">'+skillIcon(p.skill)+'<b>'+skill.name+'</b>　'+state+' · '+skill.cd+' 秒冷却</div>'+
  '<div>'+skill.desc+'</div><div class="party">佣兵　'+companion+'　·　自动开火'+(autoFire?'开启':'关闭')+'</div>'+
  '<div class="learned">天赋 '+p.talents.length+' / '+talents.length+'</div><ul>'+(perks||'尚未获得天赋')+'</ul>'+
  btn('sheetClose','继续游戏')+'</section>');
 g=$('#held').getContext('2d');gun(s.id,29,25,-.16,1.85,color);g=ctx;
 $('#sheetClose').onclick=()=>show('play')
}
