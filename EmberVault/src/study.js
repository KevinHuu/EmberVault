const study=(()=>{
 const quiz=$('#quiz'),parents=$('#parents');
 const fields={
  subject:['科目','混合','数学','语文'],
  term:['一年级','上册','下册'],
  pace:['每图题量','标准','轻松'],
  goal:['每日目标',5,10,15,20],
  minutes:['每局限时',0,10,20,30]
 };
 const prefs={},key='emberStudyV1';
 let enabled=false,saved=true,run,deck,revived,chests;
 function date(){
  const now=new Date();
  return [now.getFullYear(),now.getMonth()+1,now.getDate()].join('-')
 }
 const empty=()=>({数学:0,语文:0,right:0,total:0});
 let data={day:date(),today:empty(),all:empty(),missed:[],coins:0};
 try{
  const raw=JSON.parse(localStorage.getItem(key));
  const valid=stats=>Object.keys(empty()).every(k=>Number.isSafeInteger(stats?.[k])&&stats[k]>=0);
  if(valid(raw?.today)&&valid(raw?.all)&&Array.isArray(raw.missed)&&Number.isSafeInteger(raw.coins)){
   data=raw;
   data.missed=data.missed.filter(item=>typeof item?.prompt==='string').slice(0,10)
  }
 }catch{saved=false}
 for(const [id,[,first,...others]] of Object.entries(fields)){
  const value=data.prefs?.[id];
  prefs[id]=others.includes(value)?value:first
 }
 function rollDay(){
  const day=date();
  if(data.day!==day){data.day=day;data.today=empty()}
 }
 function persist(){
  try{localStorage.setItem(key,JSON.stringify({...data,prefs}));saved=true}
  catch{saved=false}
 }
 function report(){
  rollDay();
  const {today,all}=data;
  const accuracy=r=>r.total?Math.round(100*r.right/r.total)+'%':'—';
  $('#results').textContent='今日 '+today.total+' / '+prefs.goal+' 题　首次答对 '+today.right+' 题　正确率 '+accuracy(today);
  $('#summary').textContent='累计 '+all.total+' 题　数学 '+all.数学+' 题 · 语文 '+all.语文+' 题　正确率 '+accuracy(all);
  $('#misses').replaceChildren();
  for(const item of data.missed){
   const li=document.createElement('li');
   li.textContent=item.subject+'　'+item.prompt+'　你选了 '+item.choice+'　正确答案 '+item.answer;
   $('#misses').append(li)
  }

  $('#storage').textContent=saved?'学习记录仅保存在当前浏览器。':'浏览器未能保存，新的记录只在本页有效。'
 }
 function settings(){
  const form=$('#preferences');
  form.replaceChildren();
  for(const [id,[title,...options]] of Object.entries(fields)){
   const group=document.createElement('div');
   group.setAttribute('role','group');group.setAttribute('aria-label',title);
   group.innerHTML='<b>'+title+'</b>';
   for(const value of options){
    const button=document.createElement('button');
    button.textContent=id==='goal'?value+' 题':id==='minutes'?(value?value+' 分钟':'不限'):value;
    button.setAttribute('aria-pressed',String(prefs[id]===value));
    button.onclick=()=>{
     prefs[id]=value;persist();report();
     for(const b of group.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b===button));
     $('#paceInfo').textContent=paceInfo()
    };
    group.append(button)
   }
   form.append(group)
  }
  $('#paceInfo').textContent=paceInfo();
  report();parents.showModal();parents.scrollTop=0
 }
 const light=()=>prefs.pace==='轻松';
 const paceInfo=()=>light()?'每图最多 5 题，保留营地宝箱、两次强化、最终护盾和复活。':'每图最多 10 题，答题开启宝箱、强化武器、破盾或复活。';
 $('#family').onclick=settings;
 $('#familyDone').onclick=()=>parents.close();
 $('#learn').onclick=()=>{enabled=true;loadout(1)};
 function start(){
  if(!enabled)return;
  run={total:0,right:0,streak:0,coins:0};
  deck=questionDeck(prefs.subject,Number(prefs.term==='下册'));
  rollDay()
 }
 function mapStart(){
  if(!enabled)return;
  revived=false;chests=0;
  rooms[0].items.push({kind:'chest',camp:true,x:390,y:215})
 }
 function record(q,choice){
  rollDay();
  const correct=choice===q.answer;
  for(const stats of [data.today,data.all]){
   stats.total++;stats[q.subject]++;
   if(correct)stats.right++
  }
  run.total++;run.streak=correct?run.streak+1:0;
  if(correct)run.right++;
  else{
   data.missed.unshift({subject:q.subject,prompt:q.prompt,answer:q.answer,choice});
   data.missed.length=Math.min(10,data.missed.length)
  }
  persist()
 }
 function reward(){
  run.coins+=5;data.coins+=5;persist();
  let text='金币 +5';
  if(run.streak&&run.streak%3===0&&p.hp>0&&p.hp<p.max){p.hp++;text+=' · 生命 +1'}
  if(run.streak&&run.streak%5===0){
   p.boostUntil=session+20;text+=' · 20 秒攻击强化'
  }
  if(run.streak>0&&run.streak%10===0){
   here.items.push({kind:'chest',unlocked:true,x:320,y:215});text+=' · 额外宝箱'
  }
  return text
 }
 // Ten per row. Added counters are green, removed counters are crossed out.
 function showCounters({a,b,minus}){
  const dots=document.createElement('div');
  dots.className='counters';
  dots.setAttribute('aria-hidden','true');
  for(let i=0;i<(minus?a:a+b);i++){
   const dot=document.createElement('i');
   if(minus&&i>=a-b)dot.className='removed';
   else if(i>=a)dot.className='added';
   dots.append(dot)
  }
  $('#feedback').append(dots)
 }
 function ask(title,action,done,allowEnd=false){
  const q=deck();
  let attempts=0,solved=false;
  resetInput();
  $('#quizTitle').textContent=title;
  $('#subject').textContent=q.subject+' · 一年级'+prefs.term;
  $('#prompt').textContent=q.prompt;
  const note=$('#feedback'),next=$('#claim'),answers=$('#answers');
  note.textContent='答对即可'+action+'，慢慢想，不限时。';
  note.className='';
  answers.replaceChildren();
  next.hidden=true;
  $('#giveUp').hidden=!allowEnd;
  $('#giveUp').onclick=()=>{quiz.close();resetInput();endGame(false)};
  function resolve(choice,button){
   if(solved||button.disabled)return;
   attempts++;
   if(attempts===1)record(q,choice);
   if(choice!==q.answer){
    button.disabled=true;button.classList.add('wrong');
    note.className='hint';
    note.textContent=attempts===1?'再试试！'+q.hint:'选「'+q.answer+'」就对啦！'+q.hint;
    if(q.counters)showCounters(q.counters);
    return
   }
   solved=true;
   for(const b of answers.children)b.disabled=true;
   button.classList.add('right');
   note.className='success';
   note.textContent=(attempts===1?'答对啦！':'学会啦！')+reward();
   if(data.today.total===prefs.goal)note.textContent+=' · 达成今日目标';
   if(!saved)note.textContent+=' · 本次记录未保存';
   sfx('win');
   $('#giveUp').hidden=true;
   next.hidden=false;next.textContent=action;
   next.onclick=()=>{
    if(!quiz.open)return;
    quiz.close();resetInput();done()
   };
   next.focus({preventScroll:true})
  }
  q.options.forEach((choice,i)=>{
   const button=document.createElement('button');
   const badge=document.createElement('small');
   badge.textContent=i+1;
   button.append(badge,choice);
   button.onclick=()=>resolve(choice,button);
   answers.append(button)
  });
  quiz.showModal();quiz.scrollTop=0
 }
 quiz.oncancel=e=>e.preventDefault();
 function modalKey(e){
  if(!quiz.open&&!parents.open)return false;
  if(quiz.open&&!e.repeat&&/^Digit[1-3]$/.test(e.code)){
   e.preventDefault();$('#answers').children[Number(e.code.at(-1))-1].click()
  }
  return true
 }
 function chest(o){
  if(!enabled||o.unlocked||(!o.camp&&(light()||chests>=2)))return false;
  if(!o.camp)chests++;
  ask(o.camp?'营地宝箱':'宝箱封印',o.kind==='weapon'?'打开武器箱':'挑选奖励',()=>{
   o.unlocked=true;interact()
  });
  return true
 }
 function upgrade(apply){
  if(!enabled||(light()&&stage!==2&&stage!==8)){apply();return}
  ask('武器锻造','强化武器',apply)
 }
 function shield(m){
  if(!enabled||(light()&&m.rank===1))return;
  ask('首领护盾 · '+roman[m.rank],'破盾并眩晕首领 5 秒',()=>{
   m.stun=5;m.tell=m.rush=0;m.cd=1;p.inv=Math.max(p.inv,1);
   float(p.x,p.y-18,'破盾成功！','#77ffe4')
  })
 }
 function revive(){
  if(!enabled||revived)return false;
  revived=true;
  ask('余烬重燃','原地复活',()=>{
   p.hp=3;p.shield=p.cap;p.inv=3;finish=0;
   shots=shots.filter(b=>!b.bad);burst(p.x,p.y,'#ffe076',18)
  },true);
  return true
 }
 function expired(){
  if(!enabled||!prefs.minutes||session<prefs.minutes*60)return false;
  save();show('end','<h1>休息一下吧</h1><p>本局已玩 '+prefs.minutes+' 分钟。看看远处，让眼睛放松一下。</p>'+summary()+btn('home','返回大厅'));
  $('#home').onclick=()=>show('menu');
  return true
 }
 function summary(){
  if(!enabled)return '';
  rollDay();
  return '<p class="studySummary">本局 '+run.total+' 题 · 首次答对 '+run.right+' 题 · 金币 +'+run.coins+
   '<br>今日 '+data.today.total+' / '+prefs.goal+' 题 · 累计金币 '+data.coins+(saved?'':' · 本次记录未保存')+'</p>'
 }
 return {
  get enabled(){return enabled},
  get blocked(){return enabled&&quiz.open},
  get label(){return enabled?'学习冒险 · '+prefs.subject+' · '+prefs.term:'选择起点'},
  reset(){enabled=false},start,mapStart,modalKey,chest,upgrade,shield,revive,expired,summary
 }
})();
