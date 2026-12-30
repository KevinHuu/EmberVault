// The range uses the real shooting, enemy and skill paths, with no campaign exits.
let lab=null;
const rangeTargets=[
 ['dummy','单体木桩'],['group','六个木桩'],['mob','普通怪群'],
 ...elites.map(e=>['e'+e.id,'精英 · '+e.name]),
 ...lords.slice(1).map((name,i)=>['b'+(i+1),'首领 · '+name])
];
const reactionKits=[
 ['感电','水','闪电弹'],['冻结','水','寒冰弹'],['毒爆','毒','火焰弹'],['融化','冰','火焰弹']
];
function startPractice(){
 discardRun();
 applyPractice({gun:0,grade:0,element:'',skill:0,talents:[],target:'dummy',safe:true,fast:false,strong:false,still:false});
 practiceMenu()
}
function applyPractice(config){
 // Reapplying the same configuration must not accumulate hero modifiers.
 discardRun();createHero();
 lab={...config,total:0,first:null,last:0,deaths:0,hit:'',reactionUntil:0,respawn:0};
 const key=lab.target[0],id=Number(lab.target.slice(1));
 chapter=key==='e'?elites[id].chapter:key==='b'?id:1;
 const floor=buildRoom(0,0,0);
 floor.seen=true;floor.title='试炼场';floor.stage=key==='b'?12:lab.strong&&key==='e'?11:4;
 floor.pack=[];rooms=[floor];
 p.x=280;p.weapon={...ammo(lab.gun,lab.grade),element:lab.element,runeLevel:runeLevel(lab)};
 for(const i of lab.talents)learnTalent(i);
 enter(0);cleared=false;started=true;
 // Match the last wave of rooms 4 and 11 when testing elites.
 wave=totalWaves=key==='e'?(lab.strong?3:2):1;
 p.inv=0;equip(lab.skill);rangeSpawn();draw()
}
function rangeSpawn(){
 shots=[];hazards=[];mobs=[];lab.respawn=0;lock=null;p.streakTarget=null;
 p.x=280;p.y=215;roomCamera();
 const id=Number(lab.target.slice(1));
 if(lab.target.startsWith('e')){
  const target=spawnElite(id,445,215,lab.strong);
  if(lab.rage){target.hp=target.max/2;enrageElite(target)}
 }
 else if(lab.target.startsWith('b'))spawn('K',445,215);
 else if(lab.target==='mob'){
  for(const [i,c] of [...'sbkmfw'].entries())spawn(c,435+(i%2)*58,145+Math.floor(i/2)*69)
 }else{
  for(let j=0;j<(lab.target==='group'?6:1);j++){
   spawn('s',420+j%2*62,lab.target==='group'?149+Math.floor(j/2)*66:215);
   const m=mobs.at(-1);m.dummy=true;m.hp=m.max=1000000;m.r=11
  }
 }
 const m=mobs[0];
 lab.hit=m.profile?relation(m,p.weapon.element):'';
 lab.profile=m.profile;
 lab.name=rangeTargets.find(([key])=>key===lab.target)[1]
}
function practiceStep(){
 if(stage===12&&!mobs.some(m=>m.boss))mobs=[];
 if(mobs.length)return;
 if(!lab.respawn)lab.respawn=session+1.5;
 if(session>=lab.respawn)rangeSpawn()
}
function drawDummy(m){
 const x=m.x,y=m.y;
 box(x-9,y+8,18,4,'#58394b');box(x-3,y-1,6,11,'#bc794e');
 for(const [r,c] of [[12,'#140f27'],[10,'#dc5d3e'],[7,'#ffe7ac'],[4,'#e8513d'],[1,'#442841']])
  ellipse(x,y-3,r,r,m.hit>0?'#fff2ba':c)
}
function rangeDps(){
 return round(lab.total/Math.max(1,lab.last-lab.first))
}
function drawPracticeHUD(){
 label('总伤害 '+lab.total,334,9,8,'#ffd787');
 label('秒伤 '+rangeDps()+'　击杀 '+kills,334,20,7,'#90f6ed');
 if(innerWidth<=innerHeight){
  const panel=$('#rangeStats');
  const summary=(lab.strong&&lab.target.startsWith('e')?'强化':'')+lab.name+'　'+(lab.profile?profileText(lab.profile):'无属性抗性')+
   '\n秒伤 '+rangeDps()+'　总伤害 '+lab.total+'　击杀 '+kills+'　'+(lab.reactionUntil>session?lab.reaction:lab.hit);
  if(panel.textContent!==summary)panel.textContent=summary
 }
 const info=lab.respawn?'目标即将重生':lab.reactionUntil>session?lab.reaction:lab.hit;
 if(info){
  box(187,50,106,13,'#0b1731dd');label(info,240,56,8,'#ffe291')
 }
}
function optionList(pairs,current){
 return pairs.map(([id,name])=>'<option value="'+id+'" '+(id===current?'selected':'')+'>'+name+'</option>').join('')
}
function practiceMenu(){
 const config={...lab,talents:[...lab.talents]};
 const tabs=['装备','天赋','目标'];
 show('lab','<section class="range"><div class="rangeHead"><h1>测试模式</h1><small>秒伤 '+rangeDps()+'　总伤害 '+lab.total+'　击杀 '+kills+'　复活 '+lab.deaths+'</small></div>'+
  '<div class="rangeTabs">'+tabs.map((t,i)=>'<button data-tab="'+i+'">'+t+'</button>').join('')+'</div>'+
  '<div id="rangeBody"></div><div class="rangeFoot">'+btn('labExit','返回大厅',false)+btn('labBack','继续测试',false)+btn('labApply','应用配置')+'</div></section>');
 function bind(id,fn){$('#'+id).onchange=e=>fn(e.target.value)}
 const pane=$('#rangeBody');
 function tab(index){
  for(const b of document.querySelectorAll('[data-tab]'))b.setAttribute('aria-pressed',Number(b.dataset.tab)===index);
  pane.scrollTop=0;
  if(index===0){
   pane.innerHTML='<div class="kit"><canvas id="gunPreview" width="82" height="38"></canvas><div><b id="gunTitle"></b><small id="gunStats"></small></div></div>'+
    '<div class="rangeGrid"><label>武器类别<select id="labFamily">'+optionList(categories.map((s,i)=>[i,s]),config.gun%8)+'</select></label>'+
    '<label>武器型号<select id="labGun"></select></label>'+
    '<label>武器品质<select id="labGrade">'+optionList(grades.map((s,i)=>[i,s]),config.grade)+'</select></label>'+
    '<label>附魔<select id="labRune">'+optionList([['','无附魔'],...runes.map(k=>[k,k+' · '+elements[k].name])],config.element)+'</select></label>'+
    '<label>附魔等级<select id="labRuneLevel">'+optionList([[1,'1 级'],[2,'2 级'],[3,'3 级 · 满级']],config.runeLevel||1)+'</select></label>'+
    '<label>主动技能<select id="labSkill">'+optionList(skills.map((s,i)=>[i,s.name+'　'+s.cd+' 秒']),config.skill)+'</select></label></div>'+
    '<div id="loadHelp"></div><div class="kitShortcuts">反应搭配'+reactionKits.map(([name],i)=>
     '<button data-kit="'+i+'">'+name+'</button>').join('')+'</div>';
   for(const button of pane.querySelectorAll('[data-kit]'))button.onclick=()=>{
    const [,key,talent]=reactionKits[button.dataset.kit];
    config.element=key;$('#labRune').value=key;
    const id=talents.findIndex(t=>t[0]===talent);
    if(!config.talents.includes(id))config.talents.push(id);
    render();$('#loadHelp').textContent='已选 '+elements[key].name+'附魔 ＋ '+talent+'　·　其他天赋保留'
   };
   function render(){
    const w=guns[config.gun],c=inks[config.grade],r=elements[config.element];
    $('#labGun').innerHTML=optionList(modelNames[w.family].map((v,i)=>[8*i+w.family,v]),config.gun);
    $('#gunTitle').textContent=grades[config.grade]+' · '+(r?r.name+'·':'')+w.name;
    $('#gunTitle').style.color=c;
    const stats=['基础伤害 '+round(w.dmg*(1+config.grade*.24))+' × '+(w.count||1),'弹匣 '+w.mag,
     '间隔 '+w.delay+' 秒','偏移 ±'+deviationDegrees[w.family]+'°'];
    $('#gunStats').innerHTML=stats.map(value=>'<span>'+value+'</span>').join('　');
    $('#labRuneLevel').disabled=!r;
    const details=r?Array.from({length:runeLevel(config)},(_,i)=>runeDetail(config.element,i+1)).join('。')+'。':'';
    $('#loadHelp').textContent=details+skills[config.skill].desc;
    g=$('#gunPreview').getContext('2d');g.clearRect(0,0,82,38);gun(config.gun,29,20,-.16,1.8,c);g=ctx
   }
   bind('labFamily',v=>{config.gun=+v;render()});
   for(const [id,key] of [['labGun','gun'],['labGrade','grade'],['labSkill','skill'],['labRune','element'],['labRuneLevel','runeLevel']])
    bind(id,v=>{config[key]=key==='element'?v:+v;render()});
   render()
  }else if(index===1){
   pane.innerHTML='<div class="perkTools"><span id="talentCount"></span><button id="clearPerks">清空天赋</button></div><div class="testPerks">'+
    talents.map(([name,desc],i)=>'<button data-perk="'+i+'" style="--tone:'+inks[tierOf[i]]+'"><b>'+name+'</b><small>'+desc+'</small></button>').join('')+'</div>';
   const buttons=document.querySelectorAll('[data-perk]');
   function render(){
    $('#talentCount').textContent='自由搭配　已选 '+config.talents.length+' / 32';
    for(const b of buttons)b.setAttribute('aria-pressed',config.talents.includes(+b.dataset.perk))
   }
   for(const b of buttons)b.onclick=()=>{
    const i=+b.dataset.perk,at=config.talents.indexOf(i);
    if(at<0)config.talents.push(i);else config.talents.splice(at,1);
    render()
   };
   $('#clearPerks').onclick=()=>{config.talents=[];render()};render()
  }else{
   pane.innerHTML='<label>测试对象<select id="labTarget">'+optionList(rangeTargets,config.target)+'</select></label>'+
    '<div id="matchup"></div><div class="rangeGrid">'+[['strong','强化精英'],['rage','半血狂怒'],['still','目标静止'],['safe','玩家无敌'],['fast','快速冷却']].map(([k,name])=>
      '<label class="toggle"><input type="checkbox" id="test-'+k+'" '+(config[k]?'checked':'')+'>'+name+'</label>').join('')+
     '</div><p>击杀后目标自动重生。关闭无敌后，阵亡会原地复活。<br>快速冷却在技能效果结束后即可再次释放。</p>';
   function render(){
    const k=config.target[0],id=+config.target.slice(1);
    const e=k==='e'?elites[id]:null;
    const a=e?profile(e.affinities.slice(0,config.strong?3:2)):k==='b'?bossProfiles[id]:null;
    $('#test-strong').disabled=!e;
    $('#test-rage').disabled=!e;
    $('#matchup').textContent=a?profileText(a)+'　'+relation({profile:a,boss:k==='b',strong:!!e&&config.strong},config.element)+(e?'　·　'+e.hint:''):'无弱点或抗性　·　选精英或首领测试属性克制'
   }
   bind('labTarget',v=>{config.target=v;render()});
   for(const key of ['strong','rage','still','safe','fast'])$('#test-'+key).onchange=e=>{config[key]=e.target.checked;render()};
   render()
  }
 }
 for(const b of document.querySelectorAll('[data-tab]'))b.onclick=()=>tab(+b.dataset.tab);
 tab(0);
 $('#labExit').onclick=()=>show('menu');
 $('#labBack').onclick=()=>show('play');
 $('#labApply').onclick=()=>applyPractice(config)
}
