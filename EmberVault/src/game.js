function overlaps(x,y,r,b){return x+r>b.x&&x-r<b.x+b.w&&y+r>b.y&&y-r<b.y+b.h}
function move(o,dx,dy){
 let r=o.r;o.x=clamp(o.x+dx,14+r,706-r);
 for(let b of blocks)if(overlaps(o.x,o.y,r,b))o.x=dx>0?b.x-r:b.x+b.w+r;
 o.y=clamp(o.y+dy,58+r,375-r);
 for(let b of blocks)if(overlaps(o.x,o.y,r,b))o.y=dy>0?b.y-r:b.y+b.h+r
}
function clearLine(a,b,r=1){
 for(let w of blocks){
 let dx=b.x-a.x||1e-7,dy=b.y-a.y||1e-7,x=(w.x-r-a.x)/dx,X=(w.x+w.w+r-a.x)/dx,y=(w.y-r-a.y)/dy,Y=(w.y+w.h+r-a.y)/dy;
 if(Math.max(Math.min(x,X),Math.min(y,Y),0)<Math.min(Math.max(x,X),Math.max(y,Y),1))return false
 }return true
}
function route(o){
 if(clearLine(o,p,o.r-.2))return angle(o,p);
 let best=Infinity,dest=p;
 for(let n of nav){if(!clearLine(o,n,o.r-.2))continue;
 let cost=dist(o,n)+dist(n,p)+(clearLine(n,p,o.r-.2)?0:100);
 if(cost<best&&dist(o,n)>1){dest=n;best=cost}}
 return angle(o,dest)
}
function burst(x,y,c,n=8,v=65){
 for(let i=0;i<n;i++){let a=rand(0,TAU),s=rand(v*.2,v);fx.push({x,y,dx:cos(a)*s,dy:sin(a)*s,c,life:rand(.11,.42),size:ri(1,3)})}
}
function float(x,y,str,c){texts.push({x,y,str,c,life:.7})}
function reload(){const s=p.weapon,w=guns[s.id];if(s.load<=0&&s.n<w.mag){s.load=w.reload*p.reload/(w.family===6?p.rate:1);sfx('click')}}
function vector(){
 let x=left.x+Number(!!(keys.KeyD||keys.ArrowRight))-Number(!!(keys.KeyA||keys.ArrowLeft)),y=left.y+Number(!!(keys.KeyS||keys.ArrowDown))-Number(!!(keys.KeyW||keys.ArrowUp)),n=Math.max(1,Math.hypot(x,y));return [x/n,y/n]
}
function dodge(){
 if(mode!=='play'||p.wait>0||finish)return;
 let [x,y]=vector();let a=x||y?Math.atan2(y,x):p.a;
 p.dx=cos(a);p.dy=sin(a);p.roll=.21;p.inv=Math.max(.36,p.inv);p.wait=p.dodge;started=true;sfx('roll')
}
let lock=null,aimHint='';
function flight(w){return w.life??1.9}
function acquire(){
 const w=guns[p.weapon.id],old=lock,velocity=w.spd*p.velocity;
 let best=Infinity,visible=false;
 lock=null;aimHint='';
 for(const m of mobs){
 if(m.hp<=0||!clearLine(p,m))continue;
 visible=true;
 const dx=m.x-p.x,dy=m.y-p.y,d=Math.hypot(dx,dy);
 const vx=m.tell>0?0:m.vx||0,vy=m.tell>0?0:m.vy||0;
 // Estimate travel time from the bullet spawn point to the moving target.
 let t=Math.max(0,(d-6)/velocity),point;
 for(let i=0;i<4;i++){
 const lead=m.rush>0?Math.min(m.rush,t):t;
 point={x:clamp(m.x+vx*lead,14+m.r,706-m.r),y:clamp(m.y+vy*lead,58+m.r,375-m.r)};
 t=Math.max(0,(dist(p,point)-6)/velocity)
 }
 if(!clearLine(m,point,m.r-.1)||!clearLine(p,point))point=m;
 if(dist(p,point)>6+velocity*flight(w)+m.r)continue;
 // Keep the current lock when two targets are almost equally close.
 const rank=d-(old===m?9:0);
 if(rank<best){best=rank;lock=m;p.a=angle(p,point)}
 }
 if(!lock&&mobs.length)aimHint=visible?'超出射程，靠近目标':'掩体阻挡，移动寻找射角';
}
function shoot(){
 let s=p.weapon,w=guns[s.id];if(s.cd>0||s.load>0||p.roll>0)return;
 const frenzy=p.frenzy>session;
 s.cd=w.delay/p.rate/(frenzy?2:1);
 if(!frenzy){s.n--;if(s.n===0)reload()}
 let n=w.count||1;
 for(let i=0;i<n;i++){
 let offset=(i-(n-1)/2)*(w.spread||0);
 if(n%2===0&&Math.abs(offset)<w.spread)offset*=i<n/2?0:.44;
 let a=p.a+offset,crit=Math.random()<p.crit+(w.crit||0);
 shots.push({x:p.x+cos(a)*6,y:p.y+sin(a)*6,dx:cos(a)*w.spd*p.velocity,dy:sin(a)*w.spd*p.velocity,life:flight(w),r:2,c:inks[s.q],pierce:(w.pierce||0)+p.pierce,dmg:round(powerOf(s)*(crit?p.critAmp:1)),crit,chill:w.chill,id:s.id,hits:[]})
 }
 burst(p.x+cos(p.a)*16,p.y+sin(p.a)*16,inks[s.q],4,34);shake=Math.max(shake,w.family===1||w.family===5?1.9:.65);playShot(w.family)
}
function hurt(){
 if(p.inv>0||cleared||finish)return;
 if(p.shield>0)p.shield--;else p.hp--;
 p.inv=stage===12?.72:.87;p.regen=stage===12?5:3.9;shake=3;red=.24;burst(p.x,p.y,'#ff694c');sfx('ouch');
 if(p.hp<=0){finish=.7;burst(p.x,p.y,'#ffbf46',35,125)}
}
function damage(m,b){
 if(m.hp<=0)return;m.hp-=b.dmg;m.hit=.045;if(b.chill&&!m.boss)m.chill=.85;
 burst(m.x,m.y,b.c,4);float(m.x+ri(-5,5),m.y-13,(b.crit?'✦':'')+b.dmg,b.crit?'#ffd251':'#fff4cf');
 if(m.hp<=0){kills++;if(!m.boss&&Math.random()<.008)here.hearts.push({x:m.x,y:m.y});
 if(p.drain!=null&&++p.drain%8===0&&p.hp<p.max){p.hp++;float(p.x,p.y-18,'生命 +1','#94ffd0')}
 if(p.shards&&b.id!==-1)for(let i=0;i<6;i++)shots.push({x:m.x,y:m.y,dx:cos(i*PI/3)*160,dy:sin(i*PI/3)*160,life:.55,c:'#e291ff',r:2,id:-1,dmg:18,hits:[],pierce:0});
 if(m.type==='golem')for(let i of [-1,1])spawn('t',m.x+3*i,m.y);
 score+=(m.boss)?1500:m.max*3;burst(m.x,m.y,m.type==='slime'?'#41ffb2':'#ff9a46',18,90);sfx('kill')}
}
function hostile(m,a,s,r=3){s*=1.1+.024*(chapter-1)+.01*stage;shots.push({x:m.x,y:m.y,dx:cos(a)*s,dy:sin(a)*s,life:6,c:chapter===1?'#ff3658':trapInk[chapter],bad:true,r})}
function woundAlly(){
 if(!ally||ally.inv>0||cleared)return;
 ally.hp--;ally.inv=1.55;burst(ally.x,ally.y,'#ff764f',5);
 if(ally.hp<=0){float(clamp(ally.x,45,675),ally.y-14,team[ally.id].name+'阵亡','#ff877a');ally=null}
}
function hazard(x,y,r,wait,life){
 hazards.push({x,y,r,wait,life})
}
let glacier=3.6;
function danger(dt){
 if(chapter===2&&stage>=4&&!cleared&&mobs.length&&(glacier-=dt)<=0){
 glacier=stage>=7?3.75:4.8;
 const axis=ri(0,1);
 const cx=clamp(p.x,50,670),cy=clamp(p.y,91,340);
 for(let k=-1;k<=1;k++)hazard(cx+(axis?0:40*k),cy+(axis?40*k:0),19,1.05+.06*Math.abs(k),.88)
 }
 slow-=dt;
 for(let h of hazards){
 h.wait-=dt;
 if(h.wait>0)continue;
 if(h.life>0){
 if(dist(h,p)<h.r&&p.roll<=0)hurt();
 if(ally&&dist(h,ally)<h.r)woundAlly();
 h.life-=dt
 }
 }
 hazards=hazards.filter(h=>h.life>0)
}
function enemy(m,dt){
 if(m.boss)hell(m,dt);
 if(chapter>=3)return realmEnemy(m,dt);
 if(chapter===2)return polarEnemy(m,dt);
 let boss=m.type==='king',mage=m.type==='skull',knight=m.type==='knight',d=dist(m,p),a=angle(m,p),rage=m.hp<m.max/2;
 m.hit-=dt;m.t+=dt;m.cd-=dt*(1+stage*.017);
 if(m.type==='venom'&&m.cd<=0){
 hazard(p.x,p.y,24,.98,2.1);m.cd=3.52
 }
 if(m.type==='frost'&&m.cd<=0&&clearLine(m,p)){
 for(let j=-1;j<=1;j++){hostile(m,a+j*.32,97,3);let b=shots.at(-1);b.ice=true;b.c='#47cfff'}
 m.cd=2.35
 }
 if(m.type==='summoner'&&m.cd<=0){
 if(mobs.length<11&&m.phase<3){
 for(let i of [-1,1])spawn('t',m.x+2*i,m.y);
 m.phase++;burst(m.x,m.y,'#deb0ff',15)
 }else hostile(m,a,112);
 m.cd=3.9
 }
 if(m.type==='marksman'&&m.cd<=0&&clearLine(m,p)){
 m.tell=.82;m.a=a;m.cd=2.55
 }
 if(m.type==='healer'&&m.cd<=0){
 const hurt=mobs.filter(o=>o!==m&&o.hp<o.max&&dist(m,o)<125);
 for(let o of hurt){o.hp=Math.min(o.max,o.hp+16);burst(o.x,o.y,'#87ff95');float(o.x,o.y-14,'+','#9afa93')}
 if(!hurt.length)hostile(m,a,98);
 m.cd=2.3
 }
 if(m.type==='wisp'&&m.cd<=0){
 for(let i=0;i<8;i++)hostile(m,a+i*PI/4,70,2);m.cd=2.4
 }
 if(m.type==='imp'&&m.cd<=0&&clearLine(m,p)){
 hostile(m,a,145,4);m.cd=1.15
 }
 if(m.type==='spider'&&m.cd<=0&&d<95&&clearLine(m,p)){
 m.a=a;m.rush=.25;m.cd=1.7
 }
 if(m.rush>0){move(m,cos(m.a)*dt*207,sin(m.a)*dt*207);m.rush-=dt;burst(m.x,m.y,'#ff713b',1,13)}
 else if(m.tell>0){
 m.tell-=dt;
 if(m.tell<=0){
 if(knight)m.rush=.59;
 if(m.type==='marksman')hostile(m,m.a,286,4);
 if(mage){for(let i=-1;i<=1;i++)hostile(m,m.a+i*.24,83+stage*4)}
 if(boss){
 let n=rage?19:14;
 if(m.phase%2===0){for(let i=0;i<n;i++)hostile(m,m.a+i*TAU/n,rage?81:68)}
 else{for(let i=-3;i<=3;i++)hostile(m,m.a+i*.18,110,4)}
 if(rage&&m.phase%3===1)hazard(p.x,p.y,27,1,1.3);
 if(m.phase%4===2&&mobs.length<5){spawn('b',40,83);spawn('b',680,83)}
 if(rage&&m.phase%2){for(let j=0;j<9;j++)hostile(m,m.a+(j+.5)*TAU/9,67,2)}
 m.phase++;shake=2
 }
 sfx('enemy')
 }
 }else if((mage||boss||(knight&&d<132))&&m.cd<=0&&clearLine(m,p)){
 m.a=a;m.tell=knight?.55:boss?.48:.38;m.cd=boss?(rage?.99:1.28):rand(1.94,2.6)
 }else{
 let dir=route(m);
 if((mage||boss||['wisp','imp','healer','marksman','venom','summoner','frost'].includes(m.type))&&clearLine(m,p)&&d<136)dir=a+(d<78?PI:PI*.5*m.side);
 if(m.type==='bat'||m.type==='spider')dir+=sin(m.t*5)*.36;
 let v=m.speed*dt*(m.type==='slime'?1+.45*sin(m.t*8):1);
 move(m,cos(dir)*v,sin(dir)*v)
 }
 for(let o of mobs)if(o!==m&&dist(m,o)<m.r+o.r+2){let dir=angle(o,m);move(m,cos(dir)*dt*26,sin(dir)*dt*26)}
 if(dist(m,p)<m.r+p.r)hurt();
 if(ally&&dist(m,ally)<m.r+ally.r)woundAlly()
}
function bullet(b,dt){
 if(b.bad&&updateSpecial(b,dt))return;
 if(b.turn>0&&(b.turn-=dt)<=0){b.dx*=-1.14;b.dy*=-1.14;b.life=1.3;burst(b.x,b.y,b.c,5,30)}
 b.x+=b.dx*dt;b.y+=b.dy*dt;b.life-=dt;
 let inside=b.x>=14&&b.x<=706&&b.y>=58&&b.y<=375;
 if(!inside&&b.ricochet){
  if(b.x<14||b.x>706)b.dx*=-1;
  if(b.y<58||b.y>375)b.dy*=-1;
  b.x=clamp(b.x,14,706);b.y=clamp(b.y,58,375);inside=true;b.ricochet=false
 }
 if(!inside&&cleared)inside=here.doors.some(d=>d.x?Math.abs(b.y-215)<25&&(b.x-360)*d.x>0&&Math.abs(b.x-360)<486:Math.abs(b.x-360)<26&&(b.y-215)*d.y>0&&Math.abs(b.y-215)<288);
 let stop=!inside||blocks.some(w=>overlaps(b.x,b.y,1,w));
 if(!stop&&b.bad&&dist(b,p)<p.r+b.r-1&&p.roll<=0){
 if(b.ice&&p.inv<=0){slow=1.35;float(p.x,p.y-16,'冰缓','#9ffaff')}
 hurt();stop=true
 }
 if(!stop&&b.bad&&ally&&ally.inv<=0&&dist(b,ally)<ally.r+b.r){woundAlly();stop=true}
 if(!stop&&!b.bad)for(let m of mobs){
 if(m.hp<=0||b.hits.includes(m)||dist(m,b)>b.r+m.r)continue;
 b.hits.push(m);damage(m,b);
 if(b.pierce--<=0){stop=true;break}
 }
 if(stop){
 
 burst(b.x,b.y,b.c,3,40);b.life=0
 }
}
function step(dt){
 age+=dt;session+=dt;shake=Math.max(0,shake-dt*12);red-=dt;
 fx=fx.filter(o=>{o.x+=o.dx*dt;o.y+=o.dy*dt;o.dy+=dt*70;return (o.life-=dt)>0});
 texts=texts.filter(o=>{o.y-=dt*21;return(o.life-=dt)>0});
 if(finish){finish-=dt;if(finish<=0)endGame(p.hp>0);return}
 let [x,y]=vector();
 if(x||y)started=true;
 danger(dt);floorEffects(dt);
 if(finish)return;
 if(!cleared)time+=dt;
 p.wait-=dt;p.roll-=dt;p.inv-=dt;p.regen-=dt;
 if(p.shield<p.cap&&p.regen<=0){p.shield++;p.regen=stage===12?1.7:1.4;burst(p.x,p.y,'#75c8ff',6,32)}
 {const s=p.weapon;s.cd-=dt;if(s.load>0&&(s.load-=dt)<=0){s.n=guns[s.id].mag;sfx('load')}}
 if(p.roll>0){walkMap(p.dx*dt*281,p.dy*dt*281);burst(p.x,p.y,'#72d9fe',1,23)}
 else {let speed=p.speed*(cleared?1.33:slow>0?.68:1);walkMap(x*speed*dt,y*speed*dt)}
 if(mode!=='play')return;
 p.moving=!!(x||y);findNear();follow(dt);
 if(waveTimer>0){
 waveTimer-=dt;
 if(waveTimer<=0){for(let {c,x,y} of portals){spawn(c,x,y);burst(x,y,T[7],9)}portals=[];sfx('go')}
 
 }
 for(let m of mobs){
 const x=m.x,y=m.y;
 if(m.hp<=0)continue;
 if(m.thorns>0){
  m.thorns-=dt;m.tick-=dt;
  if(m.tick<=0){m.tick+=1;skillDamage(m,24);if(m.hp<=0)continue}
 }
 if(m.frozen>0){m.frozen-=dt;m.hit-=dt;m.vx=m.vy=0;continue}
 const factor=m.thorns>0?.4:m.chill>0?.65:1;
 if(m.chill>0)m.chill-=dt;
 enemy(m,dt*factor);
 if(dt>0){
 const k=m.vx===undefined||m.rush>0?1:1-Math.exp(-dt*36);
 m.vx=(m.vx||0)*(1-k)+k*(m.x-x)/dt;
 m.vy=(m.vy||0)*(1-k)+k*(m.y-y)/dt
 }
 }
 if(finish)return;
 if(mobs.length){
 acquire();
 if(lock)shoot()
 }else{
 lock=null;aimHint='';
 if(x||y)p.a=Math.atan2(y,x);
 if(cleared&&keys.KeyJ)shoot()
 }
 for(let b of shots)bullet(b,dt);
 shots=shots.filter(b=>b.life>0);mobs=mobs.filter(m=>m.hp>0);
 if(lock&&lock.hp<=0)lock=null;
 if(!mobs.length)aimHint='';
 if(cleared||waveTimer>0||finish)return;
 if(stage===12&&!mobs.some(m=>m.boss)){for(let m of mobs)burst(m.x,m.y,'#ff9955');mobs=[];lock=null}
 if(!mobs.length){if(wave<totalWaves)nextWave();else clearRoom()}
}

