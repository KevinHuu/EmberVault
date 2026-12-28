// One slot. Timers use simulation time, so menus never consume a buff.
const skills=[
 {name:'翻滚',cd:1.5,duration:.3,tone:'#6fe4ff',desc:'向移动方向翻滚 0.3 秒，期间免疫伤害。',
  icon:'M0 3H6L10 8L6 13H0L4 8ZM8 3H12L16 8L12 13H8L12 8Z'},
 {name:'盾反',cd:10,duration:.8,tone:'#ffd26a',desc:'格挡 0.8 秒，前 0.3 秒挡住攻击可获得 2 秒无敌。',
  icon:'M1 2L8 0L15 2V9L13 13L8 16H4L1 10ZM8 3V13L12 9V4Z'},
 {name:'隐身',cd:15,duration:5,tone:'#cca2ff',desc:'脱离锁定 5 秒，移速 +50%，暂停射击。仍需躲避弹幕与陷阱。',
  icon:'M2 16V5L5 1H11L14 5V16L11 13L8 16L5 13ZM5 6V9H7V6ZM9 6V9H11V6Z'},
 {name:'狂暴',cd:30,duration:6,tone:'#ff8565',desc:'6 秒内射速翻倍、伤害 +50%，弹药无限。',
  icon:'M8 0L12 6V4L15 8V12L11 16H5L1 12V8L5 4V9L8 6ZM8 9L5 13L8 15L11 12Z'},
 {name:'无敌',cd:45,duration:5,tone:'#ffe870',desc:'免疫所有伤害 5 秒，可正常移动、射击。',
  icon:'M8 0L11 4L16 8L11 12L8 16L5 12L0 8L5 4ZM8 4L4 8L8 12L12 8Z'}
];
const ability=$('#ability');
ability.onpointerdown=e=>{if(e.button===0)castSkill()};
ability.onclick=e=>{if(e.detail===0)castSkill()};
function readyAt(){return lab?.fast?p.activeUntil:p.cooldowns[p.skill]||0}
function active(id){return p.skill===id&&p.activeUntil>session}
function protectedHero(){return p.inv>0||p.roll>0||active(1)||active(4)}
function skillIcon(id){
 return '<svg viewBox="0 0 16 16" aria-hidden="true" fill="currentColor"><path fill-rule="evenodd" d="'+skills[id].icon+'"/></svg>'
}
function equip(id){
 if(!skills[id]||(!lab&&id>=chapter))return;
 p.skill=id;
 const s=skills[id];
 ability.style.setProperty('--tone',s.tone);
 ability.innerHTML=skillIcon(id)+'<span></span>';
 ability.title=s.name+' [空格] · '+s.desc;
 ability.setAttribute('aria-label',ability.title);
 show('play');updateSkillButton();sfx('load')
}
function startMap(){
 p.activeUntil=0;p.perfect=false;
 eliteDeck=shuffle([0,1,2]).map(i=>3*(chapter-1)+i);
 makeMap();enter(0);
 if(chapter===1){equip(0);return}
 chooseSkill();draw()
}
function chooseSkill(selected=-1){
 const order=[chapter-1,...Array.from({length:chapter-1},(_,i)=>i)];
 show('skills','<h1>'+areas[chapter]+' · 选择技能</h1><p>本关装备一个技能　·　空格或右下角按钮释放</p>'+
  '<div class="skillList">'+order.map(id=>{
   const s=skills[id];
   const hint=id===chapter-1?'新解锁 · ':id===p.skill?'当前装备 · ':'';
   return '<button class="skillChoice" style="--tone:'+s.tone+'" data-skill="'+id+'">'+skillIcon(id)+
    '<b>'+s.name+'</b><small>'+hint+s.cd+' 秒</small><span>'+s.desc+'</span></button>'
  }).join('')+'</div><p id="skillChange"></p>'+btn('reviewSkill','确认装备'));
 const buttons=document.querySelectorAll('.skillChoice');
 const review=$('#reviewSkill');
 function select(id){
  selected=id;
  for(const b of buttons)b.setAttribute('aria-pressed',Number(b.dataset.skill)===selected);
  review.disabled=selected<0;
  $('#skillChange').textContent=selected<0?'请先选择技能':skillChange(id)
 }
 for(const b of buttons)b.onclick=()=>select(Number(b.dataset.skill));
 select(selected);
 review.onclick=()=>{
  if(selected<0)return;
  show('skillConfirm','<h1>确认装备'+skills[selected].name+'？</h1><p>'+skillChange(selected)+'<br>'+skills[selected].desc+
   '<br>选定后本关无法更换。</p><div class="row controls">'+btn('reselect','重新选择',false)+btn('equip','确认装备')+'</div>');
  $('#reselect').onclick=()=>chooseSkill(selected);
  $('#equip').onclick=()=>equip(selected)
 }
}
function skillChange(id){
 return id===p.skill?'继续使用 '+skills[id].name:skills[p.skill].name+'　→　'+skills[id].name
}
function castSkill(){
 if(mode!=='play'||finish||mixer.open||session<readyAt()||inHall())return;
 const id=p.skill,s=skills[id];
 p.cooldowns[id]=session+s.cd;
 p.activeUntil=session+s.duration;
 p.perfect=false;started=true;
 if(id===0){
  const [x,y]=vector(),a=x||y?Math.atan2(y,x):p.a;
  p.dx=cos(a);p.dy=sin(a);p.roll=s.duration
 }else if(id===2){
  lock=null;aimHint='';
  for(const m of mobs){
   if(m.elite)cancelPursuit(m);
   m.tell=0;m.searchAngle=angle(m,p)
  }
 }else if(id===3){
  p.weapon.load=0;p.weapon.n=capacity(guns[p.weapon.id]);p.weapon.cd=0
 }
 burst(p.x,p.y,s.tone,14,70);sfx(id===0?'roll':'win');updateSkillButton()
}
function parry(){
 if(!active(1)||p.perfect||p.activeUntil-session<skills[1].duration-.3)return;
 p.perfect=true;p.activeUntil=session+2;
 burst(p.x,p.y,'#fff4a1',26,109);float(p.x,p.y-20,'完美盾反','#ffdc74');
 shake=2;sfx('load')
}
// Hidden heroes leave enemies searching in their last direction. Existing
// shots, melee contact and traps are still dangerous.
function searchForHero(m,dt){
 m.t+=dt;m.hit-=dt;
 m.searchAngle??=m.t;
 const a=m.rush>0?m.a:m.searchAngle+sin(m.t*2);
 const speed=m.rush>0?210:m.speed*.48;
 m.rush=Math.max(0,m.rush-dt);
 move(m,cos(a)*speed*dt,sin(a)*speed*dt);
 if(dist(m,p)<m.r+p.r)hurt();
 if(ally&&dist(m,ally)<m.r+ally.r)woundAlly()
}
function updateSkillButton(){
 const s=skills[p.skill],left=Math.max(0,readyAt()-session),live=p.activeUntil-session;
 const txt=live>0?live.toFixed(1)+'s':left>0?Math.ceil(left)+'s':s.name;
 const label=ability.lastElementChild;
 if(label.textContent!==txt)label.textContent=txt;
 ability.disabled=left>0||!!finish||inHall();
 ability.classList.toggle('live',live>0);
 const part=live>0?1-live/(p.perfect?2:s.duration):left/s.cd;
 ability.style.setProperty('--cd',(clamp(part,0,1)*360).toFixed(1)+'deg')
}
function drawSkills(){
 for(const t of traces){
  g.save();g.globalAlpha=clamp((t.until-session)*5,0,1);
  g.strokeStyle=t.color;g.lineWidth=2;g.beginPath();
  if(t.radius)g.arc(t.x,t.y,t.radius*(1-.7*g.globalAlpha),0,TAU);
  else{g.moveTo(t.x,t.y);g.lineTo(t.x2,t.y2)}
  g.stroke();g.restore()
 }
 if(!active(p.skill))return;
 const {x,y,skill:id}=p,c=skills[id].tone;
 glow(x,y,25,c+'99');
 if(id===1||id===4){
  g.save();g.strokeStyle=p.perfect?'#fffde4':c;g.lineWidth=2;
  g.beginPath();g.arc(x,y,15+sin(session*10),0,TAU);g.stroke();g.restore();
  if(id===1&&!p.perfect){box(x-5,y-23,10,6,c);box(x-3,y-17,6,2,c);box(x-1,y-15,2,1,c)}
 }else if(id===3){
  for(let j=-2;j<=2;j++)box(x+j*5,y-11+5*sin(18*session+j*3),2,5,'#ffb836')
 }
}
