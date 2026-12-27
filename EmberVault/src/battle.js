function encounter(){
 if(chapter>2)defineRealm();
 if(!stage)return [];
 if(stage===12)return [chapter===1?'Kbb':chapter===2?'KHM':'Kab'];
 const base=chapter===1?waves:polarWaves;
 const i=Math.min(7,stage),packs=chapter>2?['aabbacbd','abcdabce','abfcabde','adbcafbe']:base[i];
 const count=stage===1?1:stage>=7||(stage>=6&&chapter>1)?3:2;
 const size=8+Math.floor(stage/5)+(chapter>=4?1:0);
 return Array.from({length:count},(_,k)=>{
 let s=chapter>2?packs[Math.min(3,Math.floor(stage/3)+k)]:packs[k%packs.length];
 const extras=chapter===1?'bsws':chapter===2?'HMHM':'abaab';
 while(s.length<size)s+=pick(extras);
 return shuffle(s).join('')
 })
}
function placeTraps(){
 const pool=[];
 for(let x=99;x<680;x+=73)for(let y=103;y<355;y+=55){
 let t={x:x+ri(-9,9),y:y+ri(-6,6),offset:rand(0,2.3),active:false};
 if(dist(p,t)>125&&dist(t,{x:360,y:215})>57&&!blocks.some(b=>overlaps(t.x,t.y,29,b)))pool.push(t)
 }
 here.traps=shuffle(pool).slice(0,stage===12?9:3+Math.floor(stage/3)+(chapter>=4?1:0))
}
function floorEffects(dt){
 if(p.hp<=0)return;
 if(p.hp<p.max)here.hearts=here.hearts.filter(h=>{
 if(p.hp>=p.max||dist(p,h)>19)return true;
 p.hp++;burst(h.x,h.y,'#ff6788',12);float(h.x,h.y-15,'生命 +1','#ff9299');sfx('load');return false
 });
 // Traps keep cycling during the portal countdown between waves.
 if(cleared)return;
 for(let t of here.traps){
 const period=stage===12?3.9:5.2;
 t.clock=(age+t.offset)%period;
 const duration=[0,.65,1,.7,1.4,.9][chapter];
 t.active=t.clock>period-duration;
 t.warning=!t.active&&t.clock>period-duration-1.1;
 if(t.active&&p.roll<=0&&Math.abs(p.x-t.x)<15&&Math.abs(p.y-t.y)<15){
 if(chapter===2)slow=Math.max(.45,slow);
 if(chapter===5&&p.inv<=0)p.wait=Math.max(p.wait,.85);
 hurt()
 }
 }
}
const trapInk=['','#ff7535','#7bfbff','#ffdc46','#b2ff65','#ed83ff'];
function drawFloorEffects(){
 if(!cleared)for(const t of here.traps){
 const {x,y,active,warning}=t,c=active?trapInk[chapter]:warning?(sin(age*13)>0?'#ff4747':'#ffe599'):'#90859e';
 box(x-15,y-15,30,30,'#0b1025bf');box(x-14,y-14,28,28,c);box(x-13,y-13,26,26,'#1b1a32');
 if(active)glow(x,y,28,c+'aa');
 for(let s of [-1,1])for(let b of [-1,1])box(x+11*s-1,y+11*b-1,3,3,c);
 if(chapter<=2){
 for(let u=-1;u<2;u++)for(let v=-1;v<2;v++){
 let a=x+7*u,b=y+v*7+2;
 box(a-2,b-2,5,3,'#060b1c');
 for(let i=0;i<(active?9:2);i++)box(a-2+Math.floor(i/3),b-i,5-2*Math.floor(i/3),1,i>5?'#ffffff':c)
 }
 }else{
 for(let i=0;i<8;i++){let a=i*PI/4+age*(active?3:.45);box(x+cos(a)*9-1,y+sin(a)*9-1,3,3,c)}
 if(chapter===3)ellipse(x,y,5,5,c);
 if(chapter===4){ellipse(x,y-1,6,4,c);box(x-1,y,3,6,c)}
 if(chapter===5){box(x-1,y-6,2,8,c);box(x,y,6,2,c)}
 }
 if(warning){box(x-4,y-11,9,19,'#3f1015');box(x-1,y-9,3,10,c);box(x-1,y+3,3,3,c)}
 }
 for(let h of here.hearts){
 const y=h.y+sin(age*4)*2;glow(h.x,y,17,'#ff4e7788');ellipse(h.x,y,8,7,'#28162c');heart(h.x-5,y-4,true)
 }
}
function fan(m,a,n,gap,v,special=''){
 for(let i=0;i<n;i++){
 hostile(m,a+(i-(n-1)*.5)*gap,v,3);
 const b=shots.at(-1);
 if(special==='back'){b.turn=.88;b.c='#ff7aea'}
 if(special==='split'){b.split=.58;b.c='#ffac55'}
 if(special==='arc'){b.arc=i%2?1.25:-1.25;b.c='#ff8b89'}
 if(special==='time'){b.stall=.45;b.c='#ce93ff'}
 }
}
const bossThresholds=[.67,.32];
function hell(m,dt){
 const tier=m.hp<=m.max*bossThresholds[1]?2:m.hp<=m.max*bossThresholds[0]?1:0;
 if(tier>m.rank){
 m.rank=tier;shake=3;burst(m.x,m.y,regionColors[chapter],22);
 float(p.x,p.y-23,tier===1?'首领狂暴':'终极阶段','#ff876e');
 const add=chapter===1?'bw':chapter===2?'HM':'ab';
 for(let j=0;j<2;j++){
 const x=j?640:80,y=p.y<215?333:95;
 if(mobs.length<6)spawn(add[j],x,y)
 }
 m.pulse=1.6;study.shield(m)
 }
 if((m.pulse-=dt)>0)return;
 m.pulse=5.4-.65*tier;
 const a=angle(m,p)+PI/2;
 for(let j=-tier;j<=tier;j++)hazard(p.x+cos(a)*j*45,p.y+sin(a)*j*45,21,1+.08*Math.abs(j),.78);
 if(tier===2)fan(m,m.t,12,TAU/12,64)
}
function realmStrike(m){
 const a=m.a,t=m.type,n=m.phase++,tier=m.rank;
 switch(t){
 case 'jackal':case 'mantis':case 'lancer':
 m.rush=t==='jackal'?.4:.48;
 if(t==='mantis')hazard(m.x,m.y,18,.68,1.35);
 if(t==='lancer'&&n%2===1)fan(m,a,2,.55,118,'back');
 break;
 case 'scarab':fan(m,a,3,.28,98);break;
 case 'sentry':fan(m,a,1,0,255);break;
 case 'asp':fan(m,a,4,.23,91,'arc');break;
 case 'priest':for(let i=-1;i<=1;i++)hazard(p.x+42*i,p.y,17,.98+.16*i,1);break;
 case 'sun':fan(m,a,7,TAU/7,85);break;
 case 'pod':fan(m,a,1,0,89,n%2?'split':'');break;
 case 'moth':fan(m,a,2,.53,86,'arc');break;
 case 'vine':hazard(p.x,p.y,23,.99,2.45);break;
 case 'pollen':
 for(const o of mobs)if(o!==m&&!o.boss&&dist(m,o)<105&&o.hp<o.max){o.hp=Math.min(o.max,o.hp+15);burst(o.x,o.y,'#84ffa1',5)}
 fan(m,a,2,.35,96);break;
 case 'bell':fan(m,a,4,TAU/4,73,'split');break;
 case 'gear':fan(m,a,3,TAU/3,95,n%2?'back':'');break;
 case 'pendulum':fan(m,a,3,.12,188,'time');break;
 case 'rook':fan(m,a,4,.25,103,'time');break;
 case 'hour':for(let j=-1;j<=1;j++)hazard(p.x,p.y+j*43,20,1.05+.2*j,1.3);break;
 case 'warden':fan(m,a,3,.37,123,'back');break;
 case 'cobra':
 if(n%3===0)fan(m,a,9+2*tier,.165,121);
 else if(n%3===1)fan(m,a,14+4*tier,TAU/(14+4*tier),81,'arc');
 else{for(let i=-3;i<=3;i++)hazard(p.x+44*i*cos(a),p.y+44*i*sin(a),23,.94+.11*Math.abs(i),1.4);m.rush=.54}
 break;
 case 'bloom':
 if(n%3===0)fan(m,a,6+tier,TAU/(6+tier),81,'split');
 else if(n%3===1){for(let i=0;i<7;i++){let u=i*PI/4+a;hazard(p.x+64*cos(u),p.y+64*sin(u),21,1.1,1.55)}fan(m,a,3,.3,99)}
 else{fan(m,a,10+2*tier,TAU/(10+2*tier),100,'arc');if(mobs.length<4)spawn('b',m.x,m.y)}
 break;
 case 'chronos':
 if(n%4===0)fan(m,a,12+3*tier,TAU/(12+3*tier),102,'time');
 if(n%4===1)fan(m,a,7+2*tier,.22,136,'back');
 if(n%4===2)for(let i=-3;i<=3;i++){hazard(p.x+44*i,p.y,21,.93+.09*Math.abs(i),.78);if(i)hazard(p.x,p.y+44*i,21,1.18+.09*Math.abs(i),.75)}
 if(n%4===3){fan(m,a,8,PI/4,77,'split');m.rush=.46}
 break
 }
}
function realmEnemy(m,dt){
 let a=angle(m,p),d=dist(m,p),t=m.type;
 const charge=['jackal','mantis','lancer'].includes(t),sniper=['sentry','pendulum'].includes(t),caster=['priest','vine','hour'].includes(t);
 m.hit-=dt;m.t+=dt;m.cd-=dt*(1+stage*.012);
 if(m.rush>0){
 move(m,cos(m.a)*224*dt,sin(m.a)*224*dt);m.rush-=dt;burst(m.x,m.y,T[7],1,16)
 }else if(m.tell>0){
 m.tell-=dt;if(m.tell<=0){realmStrike(m);sfx('enemy')}
 }else if(m.cd<=0&&(caster||clearLine(m,p))&&(!charge||d<145)){
 m.a=a;m.tell=sniper?.82:charge?.39:.46;
 m.cd=m.boss?1.55-.21*m.rank:caster?4.2:charge?2.08:rand(2.55,3.65)
 }else{
 let dir=route(m);
 if(!charge&&d<145&&clearLine(m,p))dir=a+(d<78?PI:PI*.5*m.side);
 if(t==='moth'||t==='asp')dir+=sin(m.t*5)*.5;
 move(m,cos(dir)*m.speed*dt,sin(dir)*m.speed*dt)
 }
 for(let o of mobs)if(o!==m&&dist(m,o)<m.r+o.r+2){let q=angle(o,m);move(m,cos(q)*dt*33,sin(q)*dt*33)}
 if(dist(m,p)<m.r+p.r)hurt();
 if(ally&&dist(m,ally)<m.r+ally.r)woundAlly()
}
function updateSpecial(b,dt){
 if(b.arc){const a=b.arc*dt,x=b.dx;b.dx=x*cos(a)-b.dy*sin(a);b.dy=x*sin(a)+b.dy*cos(a)}
 if(b.stall>0&&(b.stall-=dt)<=0){b.dx*=.08;b.dy*=.08;b.resume=.48}
 if(b.resume>0&&(b.resume-=dt)<=0){b.dx*=16;b.dy*=16}
 if(b.split>0&&(b.split-=dt)<=0){
 const a=Math.atan2(b.dy,b.dx);fan(b,a,3,.65,89);b.life=0;burst(b.x,b.y,b.c,5);return true
 }
}
