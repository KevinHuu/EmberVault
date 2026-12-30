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
let aimAngle=null,pressAt=0;
const thumb=fireButton.firstElementChild;
function aimStick(e){
 if(e.pointerId!==firePointer)return;
 const r=fireButton.getBoundingClientRect();
 const x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2,d=Math.hypot(x,y);
 const scale=Math.min(1,r.width*.29/Math.max(1,d));
 aimAngle=d>r.width*.105?Math.atan2(y,x):null;
 thumb.style.transform='translate('+x*scale+'px,'+y*scale+'px)'
}
function resetTrigger(){
 firePointer=null;aimAngle=null;fireTap=false;thumb.style.transform='';
 if(p){p.draw=0;p.manualDraw=false}
}
fireButton.onpointerdown=e=>{
 if(e.button!==0||firePointer!==null||mode!=='play'||finish||mixer.open)return;
 firePointer=e.pointerId;pressAt=session;fireButton.setPointerCapture(e.pointerId);aimStick(e)
};
fireButton.onpointermove=aimStick;
fireButton.onpointerup=fireButton.onpointercancel=fireButton.onlostpointercapture=e=>{
 if(firePointer!==e.pointerId)return;
 if(e.type!=='pointerup'){resetTrigger();return}
 firePointer=null;thumb.style.transform='';
 // Keep the final direction until a fast flick is consumed by the simulation.
 fireTap=session-pressAt<.085
};
function updateTrigger(dt){
 const s=p.weapon,w=guns[s.id],down=firePointer!==null;
 const held=keys.KeyJ||down;
 const wants=held||fireTap||autoFire&&lock;
 if(w.family===6){
  if(active(2)||p.roll>0)p.draw=0;
  else if(s.cd<=0&&s.load<=0&&s.n){
   if(held)p.manualDraw=true;
   if(wants)p.draw=Math.min(1,(p.draw||0)+dt*p.rate*(active(3)?2:1)/w.drawTime);
   if(p.draw>=1||p.draw&&!held&&(!wants||fireTap||p.manualDraw)){
    shoot(p.draw);p.draw=0;p.manualDraw=false
   }
  }
 }else if(wants&&(!down||aimAngle!==null||session-pressAt>=.07||keys.KeyJ))shoot();
 if(!down)aimAngle=null;
 fireTap=false
}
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
  ['弹匣',active(3)?'无限':s.n+' / '+cap],['单发伤害',round(powerOf(s)*(active(3)?1.5:1)*(s.bonus>0?1.4:1))+(count>1?' × '+count:'')],['射速',(rate/shotPeriod(w)).toFixed(1)+' 发/秒'],
  ['暴击率',round(crit*100)+'%'],['穿透',(w.pierce||0)+p.pierce],['弹道漂移','±'+deviationDegrees[w.family]+'°'],
  ['暴击倍率',p.critAmp+'×'],['装填时间',reloadTime(w).toFixed(2)+' 秒'],['弹速',w.family===8?'瞬发':round(w.spd*p.velocity)]
 ];
 const companion=ally?team[ally.id].name+' Lv.'+ally.level+'　生命 '+ally.hp+'/'+ally.max:'未招募';
 const perks=p.talents.map(i=>'<li style="color:'+inks[tierOf[i]]+'">'+talents[i][0]+'<span>'+talents[i][1]+'</span></li>').join('');
 show('sheet','<section class="sheet"><header><h1>角色状态</h1><span>'+areas[chapter]+' · '+here.title+'　击杀 '+kills+'</span></header>'+
  '<div class="gear" style="--ink:'+color+'"><canvas id="held" width="88" height="44"></canvas><div><b>'+grades[s.q]+' · '+w.name+'</b>'+
  '<div><em>'+w.trait+'</em>'+w.detail+'</div><div>'+categories[w.family]+' · '+challenge()[0]+'难度</div></div></div>'+
  '<div class="metrics">'+fields.map(([title,value])=>'<div>'+title+'<b>'+value+'</b></div>').join('')+'</div>'+
  '<div class="activeSkill" style="color:'+skill.tone+'">'+skillIcon(p.skill)+'<b>'+skill.name+'</b>　'+state+' · '+skill.cd+' 秒冷却</div>'+
  '<div>'+skill.desc+'</div><div class="party">佣兵　'+companion+'　·　自动开火'+(autoFire?'开启':'关闭')+'</div>'+
  '<div class="learned">天赋 '+p.talents.length+' / '+talents.length+'</div><ul>'+(perks||'尚未获得天赋')+'</ul>'+
  btn('sheetClose','继续游戏')+'</section>');
 g=$('#held').getContext('2d');gun(s.id,29,25,-.16,1.85,color);g=ctx;
 $('#sheetClose').onclick=()=>show('play')
}
