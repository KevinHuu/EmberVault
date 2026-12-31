function label(str,x,y,size=8,col='#fff3ce',align='center'){
 hud.save();hud.textAlign=align;hud.textBaseline='middle';hud.font='bold '+size*2+'px "Microsoft YaHei",sans-serif';hud.fillStyle='#060b18';hud.fillText(str,x*2,y*2+2);hud.fillStyle=col;hud.fillText(str,x*2,y*2);hud.restore()
}
function heart(x,y,on){
 let c=on?'#ff4646':'#3b405b';
 box(x+1,y,3,1,c);box(x+6,y,3,1,c);box(x,y+1,10,4,c);
 for(let j=1;j<=4;j++)box(x+j,y+4+j,10-j*2,1,on?'#ce2840':'#282e46');
 box(x+1,y+1,2,2,on?'#ffce9c':'#525b75')
}
function shield(x,y,on){
 box(x,y,9,5,on?'#6ce5ff':'#414d66');box(x+1,y+5,7,2,on?'#58aaff':'#3a485e');box(x+3,y+7,3,1,on?'#4196f5':'#34405e');box(x+1,y+1,7,4,on?'#2f7ee2':'#293647');box(x+1,y+1,2,3,on?'#cef8ff':'#394668')
}
function drawHero(){
 let {x,y,a,roll,moving}=p;x=round(x);y=round(y);let f=cos(a)<0?-1:1,run=moving?sin(age*22):0;
 ellipse(x,y+8,11,3,'#050b1988');
 if(active(2))g.globalAlpha=.36;
 else if(p.inv>0&&started&&roll<=0&&Math.floor(age*13)%2)g.globalAlpha=.58;
 g.save();g.translate(x,y);if(roll>0)g.rotate(f*TAU*(1-roll/skills[0].duration));
 for(let i=0;i<14;i++){let h=round(sin(age*8-i/3)*1.6);box(-f*(5+i),h,2,4,'#9b202d');box(-f*(5+i),h,2,2,'#ff4134')}
 for(let s of [-1,1]){box(s*4-3,4+run*s*2,6,6,'#0b1022');box(s*4-2,5+run*s*2,4,3,'#79433a')}
 sprite('hero',0,6-Math.abs(run)*2-(sin(age*4)>0?1:0),f<0);
 let s=p.weapon,w=guns[s.id],ink=inks[s.q],kick=s.cd>w.delay/p.rate-.065?2:0;
 if(roll<=0){gun(s.id,cos(a)*(6-kick)+f*8*Math.max(0,-sin(a)),sin(a)*(6-kick)+2,a,1,ink,w.family===6?p.draw:w.family===7?clamp(s.cd/w.delay,0,1):0);if(kick){let mx=cos(a)*(5+w.len)+f*8*Math.max(0,-sin(a)),my=sin(a)*(5+w.len)+2;glow(mx,my,12,ink+'c0');box(mx-2,my-2,5,5,'#fffdc8')}}
 g.restore();g.globalAlpha=1;
 if(p.draw>0){box(x-10,y+13,20,3,'#080e21');box(x-9,y+14,18*p.draw,1,'#84ffac')}
 if(s.load>0){box(x-9,y+13,18,3,'#050d1d');box(x-8,y+14,16*(1-s.load/(w.reload*p.reload)),1,'#ffc153')}
}
function drawMob(m){
 drawStatus(m);
 if(m.elite){drawElite(m);return}
 if(m.dummy){drawDummy(m);return}
 if(m.illusion){sprite(m.type,m.x,m.y+10,false,false,1.5);box(m.x-9,m.y-5,4,4,'#ff65bf');return}
 let {x,y,type:t}=m,boss=m.boss,fly=t==='manta'||t==='orb'||t==='blink'||t==='sun'||t==='pollen'||t==='moth'||t==='gear'||t==='bat'||t==='skull'||t==='wisp'||boss;
 let hop=fly?sin(age*6+m.t)*2-3:Math.abs(sin(m.t*5))*2;
 ellipse(x,y+m.r,1.23*m.r,3,'#06081788');
 if(t==='gear'||t==='pendulum'){
  g.save();g.translate(x,y+hop);g.rotate(t==='gear'?m.t*3:sin(m.t*3)*.63);
  sprite(t,0,m.r,false,m.hit>0);g.restore()
 }
 if(t==='marksman')gun(5,x,y+1,m.tell>0?m.a:angle(m,p),.83,'#ff5648');
 if(t==='knight'){box(x+10,y-12,3,18,'#1c1830');box(x+11,y-12,2,11,'#ffc99b');box(x+8,y,7,2,'#c8833c')}
 if(t!=='gear'&&t!=='pendulum')sprite(t,x,y+m.r+hop,x>p.x,m.hit>0,boss?2:1);
 if(m.burning)glow(x,y,19,'#ff613677');
 if(m.frostUntil>session)glow(x,y,20,'#50ddffbb');
 if(m.poison)for(let j=0;j<m.poison.layers;j++)box(x-6+j*3,y+m.r+2,2,2,'#a2ff4d');
 if(m.tell>0){glow(x,y,19,'#ff33229f');box(x-1,y-m.r-17,3,6,'#ffcc4e');box(x-1,y-m.r-10,3,2,'#ffeb95')}
 if(!boss&&m.hp<m.max){box(x-8,y-m.r-11,16,3,'#0b0d21');box(x-7,y-m.r-10,14*m.hp/m.max,1,'#ff4f65')}
}
function draw(){
 hud.clearRect(0,0,960,540);g=ctx;g.save();
 if(shake>0)g.translate(ri(-round(shake),round(shake)),ri(-round(shake),round(shake)));
 g.translate(-camX,-camY);terrain();drawFields();drawSkills();
 for(const m of mobs)if(m.pursuit)drawPursuit(m);
 glow(p.x,p.y,48,'#ffb34a1c');
 for(let b of blocks)glow(b.x+12,b.y+14,14,T[7]+'33');
 for(let i=0;i<26;i++){let x=18+(i*73)%682+sin(i+age)*6,y=370-((i*29+age*12)%304);g.globalAlpha=.35+.29*sin(age*2+i);box(x,y,1,2,T[7])}
 g.globalAlpha=1;
 if(waveTimer>0){
 for(let o of portals){
 const portalColor=o.c==='!'?'#ffda50':'#ff835f';
 glow(o.x,o.y,25,portalColor+'99');
 for(let i=0;i<12;i++){let a=i*TAU/12+age*3,r=9+waveTimer*4;box(o.x+r*cos(a),o.y+r*sin(a),2,2,portalColor)}
 box(o.x-1,o.y-6,3,7,'#ffd78e');box(o.x-1,o.y+3,3,2,'#ffd78e')
 }
 if(portals.some(o=>o.c==='!'))drawEliteWarning();
 box(191+camX,34+camY,98,14,'#090e22f0');label('第 '+wave+' 波敌人来袭',240,41,8,'#ffb26d');
 }
 for(let m of mobs)if(m.tell>0&&(m.type==='knight'||m.type==='hound'||m.type==='jackal'||m.type==='lancer'))for(let i=10;i<112;i+=5)box(m.x+i*cos(m.a),m.y+i*sin(m.a),3,3,'#ff764e');
 for(let o of [...mobs,p].sort((a,b)=>a.y-b.y)){if(o===p){if(p.hp>0)drawHero()}else drawMob(o)}
 if(aimAngle!==null){
  g.save();g.translate(p.x,p.y);g.rotate(aimAngle);
  for(let j=24;j<100;j+=8)box(j,-.5,4,1,'#ffcf7ccc');
  box(98,-3,1,7,'#ffe7b2');g.restore()
 }
 if(lock&&lock.hp>0&&!cleared){
 const r=lock.r+5,x=round(lock.x),y=round(lock.y)-2;
 for(let f of [-1,1])for(let h of [-1,1]){
 const u=x+r*f,v=y+r*h;
 box(u-(f>0?4:0),v,5,1,'#84fff6');box(u,v-(h>0?4:0),1,5,'#84fff6')
 }
 }
 if(aimHint&&!cleared&&started&&!finish){
 box(182+camX,236+camY,116,13,'#060d22da');label(aimHint,240,242.5,7,'#ffda86')
 }
 for(let b of shots){
 let {x,y,r,c}=b;glow(x,y,r*3.5,c+'88');
 if(b.direct&&b.r>3)ellipse(x,y,b.r,b.r,b.c);
 if(b.mod?.pulse){
  ellipse(x,y,5,5,'#5efaff70');box(x-3,y-1,7,2,b.c);box(x-1,y-3,2,7,'#fff')
 }else if([6,7].includes(guns[b.id]?.family)){
 g.save();g.translate(round(x),round(y));g.rotate(Math.atan2(b.dy,b.dx));box(-9,-1,10,2,'#86522f');box(-9,0,10,1,c);box(-1,-2,3,4,c);box(2,-1,2,2,'#fffbea');g.restore()
 }else if(b.bad&&chapter>1){
  g.save();g.translate(round(x),round(y));
  if(chapter===2){
   g.rotate(Math.atan2(b.dy,b.dx));box(-5,-1,11,3,c);box(-2,-2,5,5,c);box(0,-1,4,2,'#ffffff')
  }else if(chapter===3){
   g.rotate(PI/4);box(-4,-4,8,8,'#982744');box(-3,-3,6,6,c);box(-1,-1,2,2,'#fff')
  }else if(chapter===4){
   ellipse(0,0,r+1,r+1,'#6e1558');ellipse(0,0,r,r,c);box(-2,-2,2,2,'#fff')
  }else{
   g.rotate(age*4);box(-4,-4,8,8,c);box(-3,-3,6,6,'#321451');box(-1,-1,3,3,b.resume>0?'#ff3821':'#fff')
  }
  g.restore()
 }else if(b.bad){box(x-r-1,y-r+1,r*2+3,2*r-1,'#921944');box(x-r+1,y-r-1,2*r-1,2*r+3,c);box(x-r,y-r+1,2*r+1,2*r-1,c);box(x-1,y-1,3,3,'#ffeda0')}
 else{for(let i=1;i<5;i++)box(x-b.dx*.007*i-1,y-b.dy*.007*i-1,2,2,c+'90');box(x-r,y-r,2*r,2*r,c);box(x-1,y-1,2,2,'#ffffff')}
 }
 for(let o of fx)box(o.x,o.y,o.size,o.size,o.c);g.restore();
 // Point to enemies outside the camera without disclosing any unexplored rooms.
 for(const m of [...mobs,...portals]){
 const x=m.x-camX,y=m.y-camY;
 if(x>=2&&x<=478&&y>=30&&y<=269)continue;
 const ex=clamp(x,8,472),ey=clamp(y,37,262);
 g.save();g.translate(round(ex),round(ey));g.rotate(Math.atan2(y-ey,x-ex));
 box(-6,-6,12,12,'#0b1126aa');
 for(let i=-4;i<=4;i++)box(-3,i,8-Math.abs(i)*1.5,1,m===lock?'#69fff0':'#ff795c');
 g.restore()
 }
 for(let o of texts)if(o.y-camY>33)label(o.str,o.x-camX,o.y-camY,7,o.c);
 if(red>0)box(0,0,480,270,'rgba(255,42,55,'+red+')');
 box(0,0,480,28,'#081023');box(0,27,480,1,'#63718b');
 for(let i=0;i<p.max;i++)heart(9+i*12,4,p.hp>i);
 for(let i=0;i<p.cap;i++)shield(9+i*12,16,p.shield>i);
 let s=p.weapon,w=guns[s.id];
 gun(s.id,118,14,-.22,w.family===6?.92:1.12,inks[s.q]);

 label(w.name,150,9,8,inks[s.q],'left');
 const ammoText=active(3)?'∞ 无限':s.load>0?(w.family===6?'搭箭中':w.family===7?'上弦中':'装填中'):p.draw?'蓄力 '+round(p.draw*100)+'%':w.family===7&&s.cd>0?'上弦中':s.n+' / '+capacity(w);
 label(ammoText,150,20,7,inks[s.q],'left');
 box(201,6,1,16,'#30405a');label(here.title,240,9,8);label(lab?(lab.safe?'无敌测试':'实战测试'):!room?'整备区':stage+'  /  12',240,20,7,'#89e6ed');
 box(277,6,1,16,'#30405a');if(!lab){mini();
 label(cleared?(stage===12?'首领':'通道'):'第'+wave+'/'+totalWaves+'波',336,9,7,'#94b0ca','left');label(cleared?(stage===12?'已击败':'开放'):(mobs.length+portals.length)+' 只',336,20,8,cleared?'#76efc2':'#ffc960','left');
 label('地图',381,9,7,'#94b0ca','left');label(roman[chapter],389,20,9,regionColors[chapter]);
 }else drawPracticeHUD();
 if(mode==='play')updateSkillButton();
 const action=$('#advance');action.hidden=mode!=='play'||!near||!!finish;
 if(!action.hidden){let str=itemTitle(near)+(touch?'':'　[E]');if(action.textContent!==str)action.textContent=str}
 if(innerWidth<=innerHeight){$('#mobileHint').style.visibility=started?'hidden':'visible';
 let txt=here.title+'　'+(cleared?(stage===12?'首领已击败':'通道开放'):'剩余 '+(mobs.length+portals.length))+'\n'+grades[s.q]+weaponName(s)+'　'+ammoText;
 const attacker=mobs.find(m=>m.pursuit);
 if(attacker)txt+='\n'+pursuitTitle(attacker);
 if($('#status').textContent!==txt)$('#status').textContent=txt
 }
 let boss=mobs.find(m=>m.boss);
 if(boss){box(154,32,172,12,'#090f23');box(156,34,168*boss.hp/boss.max,8,'#bd3045');label(lords[chapter]+' '+roman[boss.rank+1]+'　'+profileText(boss.profile),240,38,7)}
 if(!lab&&!room&&!near&&!inHall()&&innerWidth>innerHeight){
 box(116,231,248,17,'#070e20e5');
 const hint=touch?'沿绿色箭头进入迷雾　·　按住开火试枪':'WASD 移动　J 开火　G 自动　C 角色';
 label(progress()===11?'首领房已开启　·　沿金色箭头前进':hint,240,239,8,'#ffe6b2')
 }
}
let best=0;
try{best=Number(localStorage.emberBest)||0}catch{}
function sfx(k){
 if(!effectsBus||!sfxVolume()||document.hidden)return;
 const freq={click:530,roll:335,go:210,kill:136,ouch:165,enemy:185,win:480,load:810};
 let v=freq[k],t=ac.currentTime,d=k==='win'?.45:k==='ouch'?.25:k==='go'?.24:k==='roll'?.16:.095;
 let o=ac.createOscillator(),a=ac.createGain();o.type=k==='ouch'?'sawtooth':k==='click'||k==='win'?'sine':'triangle';
 o.frequency.setValueAtTime(v,t);o.frequency.exponentialRampToValueAtTime(k==='win'||k==='go'?v*2.4:v*.18,t+d);
 a.gain.setValueAtTime(.085,t);a.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(a).connect(effectsBus);o.start(t);o.stop(t+d)
}

function resetInput(){
 resetTrigger();
 lock=null;aimHint='';
 keys={};left.active=false;left.x=left.y=0;left.pointer=null;
 for(let i of document.querySelectorAll('.stick i'))i.style.transform=''
}
function show(state,content=''){
 if(state==='menu'&&p)discardRun();
 mode=state;mixMusic();resetInput();let home=state==='menu'||state==='guide'||state==='loadout';
 for(let sel of ['#cover','#menu','#record','#sparks'])$(sel).hidden=!home;
 $('#best').textContent=best;$('#world').hidden=home;$('#mapToggle').hidden=state!=='play'||!!lab;$('#labEdit').hidden=$('#rangeStats').hidden=state!=='play'||!lab;$('#status').hidden=home;$('#aim').hidden=home;
 $('#overlay').hidden=!content;$('#overlay').innerHTML=content?'<div class="panel">'+content+'</div>':'';
 $('#tools').classList.toggle('play',!home);$('#pause').hidden=!['play','pause','atlas','loot'].includes(state);$('#full').hidden=false;
 $('#combatBar').hidden=$('#fire').hidden=ability.hidden=state!=='play';$('#advance').hidden=true;
 $('.pad').classList.toggle('shown',state==='play');document.body.classList.toggle('touch',touch);$('#mobileHint').hidden=home||!touch||!!lab;
 if(document.activeElement)document.activeElement.blur()
}
function btn(id,txt,gold=true){return '<button class="pixel '+(gold?'gold':'')+'" id="'+id+'">'+txt+'</button>'}
function guide(){
 show('guide','<h1>操作指南</h1><p>首关默认翻滚，每关解锁一个技能。按空格或点击右下角释放。<br>跟绿箭头可少走回头路。清场后打开地图，点已探索的房间可直达。</p><div class="guide">'+
 (touch?'<kbd>方向摇杆</kbd>移动，右摇杆定向射击，弓可蓄力<kbd>右下角</kbd>释放装备的技能<kbd>靠近互动</kbd>使用宝箱、祭坛或招募点<kbd>小地图</kbd>点按查看已探索区域':'<kbd>WASD / 方向键</kbd>移动，C 看板，G 自动开火<kbd>空格 / K</kbd>释放技能<kbd>J / R</kbd>按住开火 / 装填<kbd>E</kbd>与附近设施互动<kbd>M / P / F</kbd>地图 / 暂停 / 全屏')+
 '</div><p>每图 0～2 个武器箱。清空 11 室后沿金色箭头挑战首领。<br>第 4、8、11 室有精英。首领必掉金色宝箱。<br>祭坛随机三选一，换枪保留天赋，每个武器型号只有一种品质。<br>阵亡、退出或刷新后，从第一关重新开始。<br>击杀有 0.8% 概率掉落红心，靠近回复 1 点生命。</p>'+btn('back','返回大厅'));
 $('#back').onclick=()=>show('menu')
}
function pause(){
 if(lab){if(mode==='play')practiceMenu();else if(mode==='lab'&&p)show('play');return}
 if(mode==='pause'||mode==='atlas'){show('play');return}
 if(mode==='loot'){show('play');return}
 if(mode!=='play'||finish)return;
 show('pause','<h1>冒险暂停</h1><p>'+skills[p.skill].name+' · '+skills[p.skill].desc+'</p><p>'+areas[chapter]+'　·　'+here.title+'　·　已清空 '+rooms.slice(1).filter(r=>r.done).length+' / 12　·　得分 '+score+'</p><p>'+'<span style="color:'+inks[p.weapon.q]+'">'+grades[p.weapon.q]+weaponName(p.weapon)+'　伤害 '+powerOf(p.weapon)+'</span>'+'</p><p>佣兵　'+(ally?team[ally.id].name+' Lv.'+ally.level+'　生命 '+ally.hp+' / '+ally.max:'未招募')+'<br>天赋　'+(p.talents.map(i=>talents[i][0]).join(' · ')||'未选择')+'</p>'+btn('resume','继续冒险')+btn('restart','重新开始',false)+btn('home','结束本局',false));
 $('#resume').onclick=pause;
 $('#restart').onclick=()=>{
  show('restart','<h1>重新开始？</h1><p>将失去本局的地图进度、技能、天赋、武器和佣兵。</p>'+btn('again','从第一关开始')+btn('resume','继续冒险',false));
  $('#again').onclick=()=>{save();begin()};$('#resume').onclick=()=>show('play')
 };
 $('#home').onclick=()=>{save();show('menu')}
}
function save(){if(lab)return;best=Math.max(best,score);try{localStorage.emberBest=best}catch{}}
function endGame(win){
 if(win&&chapter<5){
 save();show('crossing','<h1>' +areas[chapter]+'已清空</h1><p>已解锁　'+areas[chapter+1]+' · '+skills[chapter].name+'<br>保留武器、天赋和佣兵，恢复生命与护盾。<br>返回大厅将结束本局，清空本局进度。</p>'+btn('cross','前往'+areas[chapter+1])+btn('home','返回大厅',false));
 $('#cross').onclick=crossRealm;$('#home').onclick=()=>show('menu');return
 }
 save();show('end','<h1>'+(win?'虚空钟塔已征服':'火光熄灭')+'</h1><p>'+areas[chapter]+' · 第 '+stage+' / 12 室　·　击败 '+kills+' 只怪物<br>得分 '+score+'　·　最高 '+best+'<br>战斗用时 '+Math.floor(time/60)+' 分 '+Math.floor(time%60)+' 秒</p>'+btn('retry','再来一局')+btn('home','返回大厅',false));
 discardRun();
 $('#retry').onclick=()=>begin();$('#home').onclick=()=>show('menu')
}
$('#practice').onclick=startPractice;$('#labEdit').onclick=()=>practiceMenu();
$('#start').onclick=()=>loadout();$('#manual').onclick=guide;$('#pause').onclick=pause;$('#advance').onclick=interact;
const fullButton=$('#full'),expandIcon=fullButton.innerHTML;
const isFull=()=>!!(document.fullscreenElement||document.webkitFullscreenElement);
let messageTimer;
function syncFull(){
 const active=isFull();
 fullButton.innerHTML=active?'<svg viewBox="0 0 16 16"><path d="M5 1h2v6H1V5h4zm4 0h2v4h4v2H9zM1 9h6v6H5v-4H1zm8 0h6v2h-4v4H9z"/></svg>':expandIcon;
 const title=active?'退出全屏':'全屏';
 fullButton.setAttribute('aria-label',title);fullButton.title=title+' (F)';
 fullButton.setAttribute('aria-pressed',String(active));
 $('#notice').hidden=true;
}
async function toggleFull(){
 const root=document.documentElement;
 try{
 if(isFull())await (document.exitFullscreen||document.webkitExitFullscreen).call(document);
 else{
 await (root.requestFullscreen||root.webkitRequestFullscreen).call(root);
 if(touch&&isFull()&&screen.orientation?.lock)try{await screen.orientation.lock('landscape')}catch{}
 }
 syncFull()
 }catch{
 const note=$('#notice');note.textContent=touch?'浏览器未允许全屏，请横屏游玩':'浏览器未允许全屏，可试用 F11';
 note.hidden=false;clearTimeout(messageTimer);messageTimer=setTimeout(()=>note.hidden=true,3400)
 }
}
fullButton.onclick=toggleFull;
for(const event of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(event,syncFull);
syncFull();
window.addEventListener('pointerdown',e=>{
 if(e.pointerType==='touch'&&!touch){touch=true;document.body.classList.add('touch')}
 unlock();if(e.target.closest('button')&&!e.target.closest('#sound'))sfx('click')
},true);
window.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey)return;
 if(mixer.open){unlock();return}
 if(mode==='lab'){
  if(e.code==='Escape'||(e.code==='KeyT'&&e.target.tagName!=='SELECT'))$('#labBack').click();
  return
 }
 if(mode==='skillConfirm'&&e.code==='Escape'){$('#reselect').click();return}
 if(mode==='sheet'){
  if(['Escape','KeyC','KeyP'].includes(e.code)&&!e.repeat)show('play');
  return
 }
 if(lab&&mode==='play'&&e.code==='KeyT'){practiceMenu();return}
 if(['Space','ArrowDown','ArrowUp','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();
 if(e.repeat)return;unlock();keys[e.code]=true;
 if(mode==='bossGate'&&e.code==='Escape'){$('#prepare').click();return}
 if(mode==='skills'&&/^Digit[0-9]$/.test(e.code)){
  document.querySelectorAll('.skillChoice')[(Number(e.code.at(-1))+9)%10]?.click();return
 }
 if(e.code==='KeyM'){toggleAtlas();return}
 if(e.code==='KeyF'){e.preventDefault();toggleFull();return}
 if(e.code==='Escape'&&isFull())return;
 
 if(e.code==='Escape'||e.code==='KeyP'){if(mode==='guide'||mode==='loadout')show('menu');else pause();return}
 if(e.code==='Enter'&&document.activeElement.tagName!=='BUTTON'){
 if(mode==='crossing')crossRealm();else if(mode==='atlas')toggleAtlas();else if(mode==='menu')loadout();else if(mode==='end')begin();else if(mode==='pause')pause();else if(mode==='guide'||mode==='loadout')show('menu');else if(cleared&&mode==='play')interact();return}
 if(mode==='loadout'&&document.querySelector('.catalog'))return;
 if(mode==='loot'||mode==='loadout'){if(/^Digit[1-8]$/.test(e.code))choose(+e.key-1);return}
 if(mode!=='play')return;
 if(e.code==='KeyC')showSheet();
 if(e.code==='KeyG')toggleAuto();
 if(e.code==='KeyJ')fireTap=true;
 if(e.code==='KeyE')interact();
 if(e.code==='Space'||e.code==='KeyK')castSkill();
 if(e.code==='KeyR')reload()
});
window.addEventListener('keyup',e=>{keys[e.code]=false;});
window.addEventListener('blur',()=>{resetInput();if(mode==='play')pause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(mode==='play')pause()}});

const stick=$('#walk');
function drag(e){
 if(left.pointer!==e.pointerId)return;
 const b=stick.getBoundingClientRect(),x=(e.clientX-b.left-b.width/2)/(b.width*.34),y=(e.clientY-b.top-b.height/2)/(b.height*.34),n=Math.max(1,Math.hypot(x,y));
 left.x=x/n;left.y=y/n;
 if(Math.hypot(left.x,left.y)<.12)left.x=left.y=0;
 stick.firstChild.style.transform='translate('+left.x*75+'%,'+left.y*75+'%)';

}
stick.onpointerdown=e=>{
 if(left.active||mode!=='play')return;
 stick.setPointerCapture(e.pointerId);left.pointer=e.pointerId;left.active=true;
 drag(e)
};
stick.onpointermove=drag;
stick.onlostpointercapture=stick.onpointerup=stick.onpointercancel=e=>{
 if(left.pointer!==e.pointerId)return;
 left.active=false;left.pointer=null;left.x=left.y=0;stick.firstChild.style.transform=''
};
let prev=0;
function frame(ms){
 let dt=Math.min(.075,(ms-prev)/1000);prev=ms;
 if(mode==='play'&&!mixer.open){
 while(dt>0&&mode==='play'){let d=Math.min(dt,1/120);step(d);dt-=d}
 if(p)draw()
 }else if(mode==='menu'||mode==='guide'||mode==='loadout')menuDraw(ms/1000);
 requestAnimationFrame(frame)
}
show('menu');requestAnimationFrame(frame);
