const hellSets=[
 '021','132','453','034','145',
 '250','041','152','234','053',
 '124','341','015','240','352'
];
const pursuitNames=['猎杀扇射','缺口星环','落雷连锁','双翼夹击','螺旋弹幕','十字封锁'];
const pursuitLife=3.6;

function enrageElite(m){
 if(m.enraged)return;
 m.enraged=true;m.speed*=1.15;m.nextSkill=2;
 burst(m.x,m.y,'#ff294b',22,90);
 float(m.x,m.y-23,'地狱狂怒','#ff5367')
}

// Snapshot both origins and targets. Warnings and attacks share these exact coordinates.
function pursuitWaves(m,id){
 const x=p.x,y=p.y,a=angle(m,p),waves=[];
 function wave(at){
  const hits=[];
  waves.push({at,hits});
  return hits
 }
 function volley(at,n,start,gap,speed){
  const hits=wave(at);
  for(let j=0;j<n;j++)hits.push({x:m.x,y:m.y,a:start+j*gap,speed})
 }
 switch(id){
  case 0:
   volley(0,5,a-.48,.24,111);
   volley(.32,5,a-.36,.24,111);
   break;
  case 1:
   // 15 occupied positions on an 18-slot ring, with one wide exit.
   volley(0,15,a+2.5*TAU/18,TAU/18,94);
   break;
  case 2:
   wave(0).push({x,y,r:24});
   wave(.38).push({x:x-58,y,r:22},{x:x+58,y,r:22});
   break;
  case 3:{
   const hits=wave(0),cy=clamp(y,158,252);
   for(const side of [-1,1])for(let j=-2;j<=2;j++){
    hits.push({x:clamp(x+side*118,16,704),y:cy+48*j+(side<0?0:24),a:side<0?0:PI,speed:100})
   }
   break
  }
  case 4:
   for(let j=0;j<4;j++)volley(.16*j,4,a+j*PI/9,PI/2,88);
   break;
  case 5:{
   const row=wave(0),column=wave(.48);
   for(let j=-3;j<=3;j++){
    row.push({x:x+j*36,y,r:20});
    column.push({x,y:y+j*36,r:20})
   }
   break
  }
 }
 // Clip each guide once at lock-on, using the same wall radius as bullet().
 for(const {hits} of waves)for(const hit of hits){
  if(hit.r)continue;
  const dx=cos(hit.a),dy=sin(hit.a);
  const range=hit.speed*hostileScale()*pursuitLife;
  let length=0;
  while(length<range){
   const px=hit.x+dx*length,py=hit.y+dy*length;
   if(px<14||px>706||py<58||py>375||blocks.some(b=>overlaps(px,py,1,b)))break;
   length+=4
  }
  hit.length=length
 }
 return waves
}

function startPursuit(m,count){
 const id=Number(hellSets[m.elite.id][m.nextSkill]);
 m.nextSkill=(m.nextSkill+1)%(m.enraged?3:2);
 const warning=m.enraged?.72:.9;
 m.pursuit={id,count,warning,time:-warning,waves:pursuitWaves(m,id)}
}
function cancelPursuit(m){
 m.pendingPursuit=false;m.pursuit=null;
 m.cd=Math.max(.55,m.cd)
}
function advancePursuit(m,dt){
 const attack=m.pursuit;
 attack.time+=dt;
 while(attack.waves.length&&attack.time+1e-8>=attack.waves[0].at){
  sfx('enemy');
  for(const hit of attack.waves.shift().hits){
   if(hit.r){
    markHazard(hit.x,hit.y,hit.r,0,.16,'pursuit');
    burst(hit.x,hit.y,'#ff6343',6,56)
   }else{
    hostile(hit,hit.a,hit.speed);
    const b=shots.at(-1);
    b.c='#ff465f';b.life=pursuitLife
   }
  }
 }
 if(attack.waves.length)return;
 // Each link must give the player its own full warning and a fresh dodge direction.
 if(attack.count>1)startPursuit(m,attack.count-1);
 else cancelPursuit(m)
}
function pursuitTitle(m){
 return (m.enraged?'地狱狂怒':'追击')+' · '+pursuitNames[m.pursuit.id]
}
function drawPursuit(m){
 const {time,warning,waves}=m.pursuit;
 g.save();
 g.beginPath();g.rect(14,58,692,317);g.clip();
 for(const wave of waves){
  const imminent=wave.at-time<.22;
  g.strokeStyle=imminent?'#fff094':'#ff7258';
  g.lineWidth=imminent?1.5:1;
  g.setLineDash(imminent?[]:[5,5]);
  g.globalAlpha=wave===waves[0]?.92:.46;
  for(const {x,y,a,r,length} of wave.hits){
   g.beginPath();
   if(r){
    g.arc(x,y,r,0,TAU);g.fillStyle='#ff33444d';g.fill()
   }else{
    g.moveTo(x,y);g.lineTo(x+length*cos(a),y+length*sin(a))
   }
   g.stroke()
  }
 }
 g.restore();
 const color=m.enraged?'#ff5266':'#ffb763';
 box(camX+192,camY+32,96,15,'#190d1cf2');
 box(camX+192,camY+45,96*clamp(1+time/warning,0,1),2,color);
 label(pursuitTitle(m),240,38,8,color)
}
