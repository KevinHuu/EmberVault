// One equipped skill. Cooldowns and effects advance with simulation time only.
const skills=[
 {name:'熔火爆裂',cd:7,desc:'引爆最近目标，对周围敌人造成 160 伤害。',icon:'M8 0L12 6V4L15 8V12L11 16H5L1 12V8L5 4V9L8 6ZM8 9L5 13L8 15L11 12Z',
  cast(){const center=nearest()[0]||p;blast(center,112,160)}},
 {name:'余烬护盾',cd:12,desc:'补满护盾，获得 3 秒无敌并清除敌弹。',icon:'M1 2L8 0L15 2V9L13 13L8 16L3 13L1 9ZM8 3V13L12 9V4Z',
  cast(){p.shield=p.cap;p.inv=Math.max(p.inv,3);cleanse();ring(p,90)}},
 {name:'极寒封锁',cd:11,desc:'冻结全场 3 秒，首领冻结 1.5 秒。',icon:'M7 0H9V5L13 1L15 3L11 7H16V9H11L15 13L13 15L9 11V16H7V11L3 15L1 13L5 9H0V7H5L1 3L3 1L7 5Z',
  cast(){for(const m of mobs){m.frozen=m.boss?1.5:3;ring(m,22)}ring(p,150)}},
 {name:'冰晶齐射',cd:6,desc:'发射 8 枚穿透冰晶，每枚造成 45 伤害。',icon:'M1 2L6 7L5 13L0 8ZM8 0L11 6L8 14L5 6ZM15 2L16 8L11 13L10 7Z',
  cast(){
   const targets=nearest().slice(0,4);
   for(let i=0;i<8;i++){
    const m=targets.length?targets[i%targets.length]:null;
    const a=m?angle(p,m)+(i>=4?.035:0):i*TAU/8;
    shots.push({x:p.x,y:p.y,dx:cos(a)*415,dy:sin(a)*415,r:3,life:2,c:skillColor(),pierce:5,dmg:45,chill:true,id:-1,hits:[]})
   }
  }},
 {name:'日冕天罚',cd:9,desc:'召下光柱打击最近 5 个目标，各造成 130 伤害。',icon:'M8 0H15L10 6H15L4 16L6 10H1Z',
  cast(){for(const m of nearest().slice(0,5))blast(m,0,130,true)}},
 {name:'灼日狂热',cd:13,desc:'6 秒内射速翻倍，弹匣无需换弹。',icon:'M0 2L6 2L12 8L6 14H0L6 8ZM9 2H12L16 6V10L12 14H9L15 8Z',
  cast(){p.frenzy=session+6;p.weapon.load=0;p.weapon.n=guns[p.weapon.id].mag;ring(p,64)}},
 {name:'回春花露',cd:18,desc:'恢复 3 点生命，为佣兵恢复 5 点，解除冰缓。',icon:'M6 1H10V6H15V10H10V15H6V10H1V6H6Z',
  cast(){p.hp=Math.min(p.max,p.hp+3);slow=0;ring(p,48);if(ally){ally.hp=Math.min(ally.max,ally.hp+5);ring(ally,36)}}},
 {name:'荆棘缠绕',cd:10,desc:'全场敌人减速 5 秒，每秒受到 24 伤害。',icon:'M7 16V10H3L0 7V4L5 5L7 8V3L10 0V7L13 4H16V8L12 11H9V16Z',
  cast(){for(const m of mobs){m.thorns=5;m.tick=1;ring(m,18)}}},
 {name:'时钟停摆',cd:14,desc:'清除敌弹，暂停所有敌人行动 4 秒。',icon:'M4 0H12L16 4V12L12 16H4L0 12V4ZM5 2L2 5V11L5 14H11L14 11V5L11 2ZM7 4H9V8H12V10H7Z',
  cast(){cleanse();for(const m of mobs)m.frozen=4;ring(p,224)}},
 {name:'虚空坍缩',cd:12,desc:'把附近小怪吸向目标，范围内造成 240 伤害。',icon:'M0 0H6L4 2L7 5L5 7L2 4L0 6ZM16 0V6L14 4L11 7L9 5L12 2L10 0ZM0 16V10L2 12L5 9L7 11L4 14L6 16ZM16 16H10L12 14L9 11L11 9L14 12L16 10Z',
  cast(){
   const center=nearest()[0]||p;
   for(const m of mobs)if(m!==center&&!m.boss&&dist(center,m)<166&&clearLine(m,center,m.r)){
    const a=angle(m,center),d=Math.max(0,dist(m,center)-20);
    move(m,cos(a)*d,sin(a)*d)
   }
   blast(center,166,240)
  }}
];
const ability=$('#ability');
let skillRings=[];
function nearest(){return mobs.filter(m=>m.hp>0).sort((a,b)=>dist(p,a)-dist(p,b))}
function skillColor(id=p.skill){return regionColors[1+Math.floor(id/2)]}
function skillIcon(id){
 return '<svg viewBox="0 0 16 16" aria-hidden="true" fill="currentColor"><path fill-rule="evenodd" d="'+skills[id].icon+'"/></svg>'
}
function chooseSkill(){
 const current=2*(chapter-1);
 const available=[current,current+1];
 for(let i=0;i<skills.length;i++){
  if(i!==current&&i!==current+1&&isOpen(1+Math.floor(i/2)))available.push(i)
 }
 show('skills','<h1>'+areas[chapter]+' · 选择技能</h1><p>装备一个主动技能　·　点击右下角按钮或按 Q 释放</p>'+
 '<div class="skillList">'+available.map(id=>{
  const s=skills[id];
  return '<button class="skillChoice" style="--tone:'+skillColor(id)+'" data-skill="'+id+'">'+skillIcon(id)+
   '<b>'+s.name+'</b><small>'+(id===current||id===current+1?'本图 · ':'')+s.cd+' 秒</small><span>'+s.desc+'</span></button>'
 }).join('')+'</div>');
 for(const button of document.querySelectorAll('.skillChoice')){
  button.onclick=()=>{
   const id=Number(button.dataset.skill);
   p.skill=id;
   ability.style.setProperty('--tone',skillColor());
   ability.innerHTML=skillIcon(id)+'<span></span>';
   ability.title=skills[id].name+' [Q] · '+skills[id].desc;
   ability.setAttribute('aria-label',ability.title);
   show('play');updateSkillButton();sfx('load')
  }
 }
}
function startMap(){
 p.readyAt=0;p.frenzy=0;
 makeMap();enter(0);chooseSkill();draw()
}
function ring(o,r,beam=false){
 skillRings.push({x:o.x,y:o.y,r,beam,start:session,c:skillColor()});
 burst(o.x,o.y,skillColor(),12,58)
}
function skillDamage(m,value){damage(m,{id:-1,dmg:value,c:skillColor()})}
function blast(center,r,value,beam=false){
 ring(center,r||19,beam);
 for(const m of [...mobs])if(m===center||(r&&dist(m,center)<=r))skillDamage(m,value)
}
function cleanse(){
 shots=shots.filter(b=>!b.bad)
}
function castSkill(){
 if(mode!=='play'||finish||mixer.open||session<p.readyAt||inHall())return;
 const s=skills[p.skill];
 if(!s)return;
 p.readyAt=session+s.cd;
 s.cast();mobs=mobs.filter(m=>m.hp>0);
 float(p.x,p.y-22,s.name,skillColor());
 shake=Math.max(shake,1.6);sfx('win');updateSkillButton()
}
ability.onclick=castSkill;
function updateSkillButton(){
 const s=skills[p.skill];
 if(!s)return;
 const remaining=Math.max(0,p.readyAt-session);
 const txt=remaining>0?Math.ceil(remaining)+'s':s.name;
 const label=ability.lastElementChild;
 if(label.textContent!==txt)label.textContent=txt;
 ability.disabled=remaining>0||!!finish||inHall();
 ability.style.setProperty('--cd',(remaining/s.cd*360).toFixed(1)+'deg')
}
function drawSkills(){
 skillRings=skillRings.filter(o=>session-o.start<.54);
 for(const o of skillRings){
  const f=(session-o.start)/.54,r=o.r*(.18+.82*f);
  g.save();g.globalAlpha=1-f;
  glow(o.x,o.y,r,o.c+'70');
  if(o.beam)box(o.x-5,0,10,o.y,o.c);
  g.strokeStyle=o.c;g.lineWidth=2;g.beginPath();g.arc(o.x,o.y,r,0,TAU);g.stroke();
  g.restore()
 }
 if(p.frenzy>session)glow(p.x,p.y,24,'#ffbf48aa');
 for(const m of mobs){
  if(m.frozen>0)glow(m.x,m.y,22,'#77dfffce');
  if(m.thorns>0)ellipse(m.x,m.y+4,m.r+3,4,'#88ff4488')
 }
}
