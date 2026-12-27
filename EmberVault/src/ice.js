let chapter=1,startChapter=1,carried=false;
const areas=['','余烬地牢','霜镜星港','蚀日神庭','萤潮菌海','虚空钟塔'];
const polarNames=['北极星码头','冷却阵列','零度船坞','静海冰穹','浮冰前哨','星轨平台','蓝晶峡湾','极光瞭台','冻星枢纽','极光引擎','倒影长桥','冰封观测站','极夜之眼'];
const polarWaves=[[],['HHMRBC'],['CCRHMB','HHDMC'],['PMHDR','CCMHRH'],['HPMDBL','BMDHCR'],['RLCMBH','PDHDCM'],['HMPBLC','MRPCDH','HBHMC'],['PRLDMH','BMHRCD','PLCHMR'],['K']];
const iceStats={
 H:['hound',32,48,7],M:['manta',29,44,7],R:['orb',43,29,7],C:['crab',61,30,8],
 D:['drill',55,28,8],P:['prism',47,23,8],B:['blink',37,36,7],L:['hive',82,20,9],K:['leviathan',2920,40,16]
};
const icyPalette=['#112744','#183b59','#1d4868','#22577a','#518bb1','#92e9ff','#45789b','#89fffa','#225e78'];
Object.assign(colors,{I:'#81e8ff',W:'#f6ffff',N:'#194290',B:'#367ed0',A:'#4cc5f8',P:'#ff82d3',V:'#9267de',S:'#c7baff'});
Object.assign(sprites,{
hound:[
'..I..........W....',
'..WI........WI....',
'..WAI..IIIIWBA....',
'...IWWWWWWWWAA....',
'..INBAWWWWAANNI...',
'..BNkkBWWBkkNNI...',
'..NNFfkAAkfFNNI..I',
'...NBWNNNNWBNI..IA',
'....NAWkkWANBAAIA.',
'...INBNWWNBNBBBA..',
'..IABNNkkNNNNBA...',
'..IWNNN..NNAAB....',
'..AWI.....AWI.....'],
manta:[
'W.................W',
'WI.......P.......IW',
'.WI.....PWP.....IW.',
'.IAWI..PVVVP..IWAI.',
'..IABPPVSSSVPPBAI..',
'..IABVSkffkSVVBAI..',
'...IAVkPWWPkVAAI...',
'....IBVkkkkVBBI....',
'......BBVSVBB......',
'........VSV........',
'.........P.........'],
orb:[
'.....III.....',
'...IIIIIWI...',
'..WBNNNNNIW..',
'.WBNVPPPVNBW.',
'IBNVPSWWPVNBI',
'IBNPSkkkSPNBI',
'IBNPWkkkWPNBI',
'IBNPSkkkSPNBI',
'IBNVPSWWPVNBI',
'.IANVPPPVNAI.',
'..WANNNNNAW..',
'...IIAAAII...',
'.....III.....'],
crab:[
'W..I.........I..W',
'WI.I..IIIII..I.IW',
'IAIA.IWWWWWI.AIAI',
'.BNBIWABNBAWIBNB.',
'.IBNNANNNNNANNBI.',
'..BNNkffkffkNNB..',
'.AIANkFFkFFkNAIA.',
'IB.NNBNNNNNBNN.BI',
'W.ABNAAgggAANBA.W',
'.ABINNggFggNNIBA.',
'.W.IAANgggNAAI.W.',
'...WB.......BW...'],
drill:[
'......WI......',
'.....WIIW.....',
'....WIIIAW....',
'...WABBBBIW...',
'...BBBggBBB...',
'..ggggyygggg..',
'.gBBWBBggBBBg.',
'IBANNNNNNNNABI',
'IBNkfFkkFfkNBI',
'.gABNNNNNNBAg.',
'..ggggyygggg..',
'..NNgBNNBgNN..',
'.BBNNB..BNNBB.',
'.gggg....gggg.'],
prism:[
'.......W.......',
'......WSW......',
'.....WSSSW.....',
'....WSPVPSS....',
'.I.WSPVVVPSW.I.',
'ISVSPNkkkNPSVSI',
'.ISVNkfffkNVSI.',
'..IVNfWWWfNVI..',
'.ISVNkfffkNVSI.',
'ISVSPNkkkNPSVSI',
'.I.SSPVVVPSS.I.',
'....SSPVPSW....',
'.....SSSSW.....',
'......SSW......',
'.......S.......'],
blink:[
'...P.......P...',
'..PSP.....PSP..',
'..PVSWWWWWSPP..',
'..SVVVVVVVVVS..',
'.SVSSSSSSSSSVS.',
'.SVNkkkkkkkNVS.',
'.SVNkIIkIIkNVS.',
'..SVNkWkWkNVS..',
'...VSSVVVSSV...',
'..PNNVSSSVNNP..',
'.PPVNNNVNNNVPP.',
'.P.VNNPSPNNV.P.',
'...VVP...PVV...'],
hive:[
'..I...........I..',
'..WI...III...IW..',
'..AWI.WWWWW.IWA..',
'...ABWIIIIIWBA...',
'..IBNggyyyygNBI..',
'..BNgkyWWWykgNB..',
'.IBNkfWWFWWfkNBI.',
'.WBNgkyWWWykgNBW.',
'..ANggyyyyyggNA..',
'.BAANNNgggNNNAAB.',
'IBBANNWgggWNNABBI',
'IW.BANNgggNNAB.WI',
'.I..BNNNNNNNB..I.',
'....II.....II....'],
leviathan:[
'.........II......W..........',
'.........WWI....WI..........',
'.W.......WAWI..WAI.........I',
'.WI.....IWBAWAWWAI....I...IW',
'..WI..IIWWWIIIIIWWII..WI.IWA',
'..IWWWAAIIIIIIIIIAAWWI.AWWA.',
'.IWWIAABBBBBBBBBBBBAWWIIAAN.',
'.WAABBBNNNggggNNNNBBBAWWBN..',
'WABBBNNNggyFFyggNNNNBBBAAN..',
'IANNNkkkkggyyggkkkkkNNNAAN..',
'IANNkffFkNggggNkFffkNNABBBI.',
'.IBBBNNNNBBBBBBNNNNBBBBAAAWI',
'..IAAWWWWWWWWWWWWWWIAANBB..W',
'..WIIWNNWNNWNNWNNWNWAAI..I..',
'.IWAABIWWWWWWWWWWWWBAI...W..',
'WIAABNIBBBBggBBBBIAAAWI.....',
'IABNN..IIAByyBAII..NNAWI....',
'INN......IIggII......NABI...',
'N..........II..........NN...']
});
function iceLayout(id){
 return id===0?[[102,108],[498,108],[102,259],[498,259]]:pick([
 [[92,118],[282,110],[508,118],[132,252],[318,260],[468,252]],
 [[120,117],[210,141],[390,229],[480,253],[162,246],[438,124]],
 [[110,99],[490,99],[110,269],[490,269],[212,184],[388,184]],
 [[120,114],[480,256],[216,250],[384,120],[460,140],[140,230]]])
}
function shard(x,y,h,v=0){
 const pal=v?['#453b9e','#8267da','#b58ef4','#ffceff']:['#1766aa','#29aeed','#83faff','#efffff'];
 const width=Math.ceil(h*.27);
 for(let i=0;i<h;i++){
 let w=Math.max(1,Math.ceil(Math.min(i*.6,(h-i)*.25+width*.6,width)));
 const yy=y-h+i,xx=x+round((h-i)*.13);
 box(xx-w-1,yy,2*w+2,1,'#092b5c');box(xx-w,yy,2*w,1,pal[0]);
 box(xx-w,yy,w,1,i<h*.44?pal[2]:pal[1]);box(xx,yy,w*.55,1,i<h*.45?pal[1]:pal[0]);
 box(xx-w,yy,1,1,pal[3]);if(i<h*.6)box(xx,yy,1,1,pal[2])
 }
}
function polarBackdrop(){
 T=icyPalette;g=ground.getContext('2d');
 box(0,0,600,330,'#0a1939');
 // Aurora reflected in the dark water around the platform.
 for(let x=0;x<600;x+=2){
 let h=12+sin(x*.034)*6+sin(x*.11)*3;
 for(let i=0;i<h;i++)box(x,31+i,2,1,i<h-2?'#124765':'#1d827f')
 }
 for(let j=0;j<145;j++)box(ri(0,599),ri(26,53),ri(1,2),1,pick(['#4f8ab6','#a8e4ff','#99ffe4']));
 box(12,55,576,263,'#173656');
 for(let j=-1;j<10;j++)for(let i=-1;i<19;i++){
 let x=i*33+(j%2)*16,y=57+j*28;
 if(y<55)continue;
 const fill=pick(['#21496c','#20466c','#214c70','#234e73','#21496c']);
 for(let k=0;k<28;k++){
 let e=Math.max(0,5-Math.min(k,27-k));
 box(x+e,y+k,33-2*e,1,k===0?'#37628b':k===27?'#142f50':fill)
 }
 if(Math.random()<.33){
 for(let k=0;k<4;k++)box(x+6+k*3,y+19-k*2,8,1,'#2b557b');
 }
 if(Math.random()<.26){box(x+7,y+6,2,2,'#779abe');box(x+10,y+6,6,1,'#345978')}
 }
 for(let i=0;i<2300;i++)box(ri(15,584),ri(59,312),ri(1,3),1,pick(['#29577e','#254e70','#1d4365']));
 for(let i=0;i<500;i++){
 let a=i*TAU/500;for(let r of [67,61,44,42]){
 box(300+r*cos(a),185+r*.78*sin(a),2,1,i%62<3?'#74c9da':'#37678a')
 }}
 for(let i=0;i<8;i++){
 g.save();g.translate(300,185);g.rotate(i*PI/4);
 box(12,-1,34,2,'#38779a');box(31,-2,7,4,'#5088aa');
 for(let d=0;d<10;d++){box(31-d,d,2,1,'#508aad');box(31-d,-d,2,1,'#508aad')}
 g.restore()
 }
 for(let x=0;x<600;x+=25){
 for(let y of [46,315]){
 box(x,y,25,13,'#0b213b');box(x+1,y+1,23,10,'#366c92');box(x+1,y+2,23,3,'#67a4c0');
 box(x+2,y,21,2,'#bbe5ee');box(x+3,y+7,18,2,'#183a60');
 if(x%75===0)box(x+5,y+7,14,1,'#7effff')
 }
 if(Math.abs(x-300)>36){box(x,46,ri(14,25),2,'#f3ffff');for(let j=0;j<4;j++)box(x+ri(0,22),47,ri(1,3),ri(1,6),'#99cfee')}
 }
 for(let x of [0,586])for(let y=44;y<319;y+=18){
 box(x,y,14,17,'#1a395e');box(x+2,y,10,16,'#386789');box(x+3,y,3,15,'#608aad');box(x+4,y,9,3,'#b8e4f4')
 }
 for(let x of [38,113,213,387,487,562]){
 box(x-9,44,18,15,'#123358');box(x-8,43,16,5,'#4489ae');
 shard(x-6,44,12);shard(x+5,45,15);shard(x,46,22,1)
 }
 for(let i=0;i<94;i++){
 const x=ri(16,582),y=pick([ri(58,65),ri(305,313)]);
 box(x,y,ri(1,8),ri(1,3),'#5889ad');box(x,y,ri(1,5),1,'#9bc4d9')
 }
 for(const b of blocks){
 let x=b.x+12,y=b.y+13;
 ellipse(x,y+5,19,7,'#091f3ca8');box(x-13,y-6,26,13,'#0b2138');box(x-11,y,22,5,'#4184ac');
 box(x-10,y+2,20,2,'#70f2ff');box(x-13,y-8,26,8,'#659cb9');
 shard(x-8,y-3,15);shard(x+7,y-4,18,1);shard(x,y-2,28);
 box(x-12,y-2,24,2,'#defcff');glow(x,y-12,23,'#38efff42')
 }
 g=ctx
}
function polarLight(){
 for(let i=0;i<66;i++){
 const x=(i*173+session*(3+i%5))%595,y=39+(i*39+session*(9+i%7))%278;
 box(x,y,i%4?1:2,1,i%4?'#b9e6ff70':'#ddffffbd')
 }
 for(const x of [38,113,213,387,487,562])glow(x,42,25,'#85abff60');
 if(!room)for(let x of [158,442]){
 ellipse(x,174,21,8,'#0b1f3e');ellipse(x,172,19,5,'#67aed2');
 ellipse(x,170,16,4,'#22507b');shard(x,166+sin(age*2)*3,44,1);glow(x,145,42,'#8a94ffa8');
 for(let i=0;i<6;i++)box(x+cos(i+age)*22,148+sin(i+age)*7,2,2,'#affaff')
 }
}

function iceShot(m,a,v,r=3,kind=''){
 hostile(m,a,v,r);
 const b=shots.at(-1);
 b.c=kind==='cold'?'#57eafa':kind==='return'?'#ff77dc':'#ff657b';
 b.ice=kind==='cold';b.turn=kind==='return'?.84:0
}
function iceStrike(m){
 const a=m.a;
 switch(m.type){
 case 'hound':m.rush=.39;break;
 case 'manta':
 for(let j of [-1,1])iceShot(m,a+j*.15,115,3,'return');break;
 case 'crab':
 for(let i=-2;i<=2;i++)iceShot(m,a+i*.25,109,3,i===0?'cold':'');break;
 case 'orb':
 for(let j=0;j<8;j++)iceShot(m,a+j*TAU/8,78,3,j%2?'':'cold');break;
 case 'prism':
 for(let j of [-1,0,1])iceShot(m,a+j*.085,217,3);break;
 case 'blink':{
 for(let i=0;i<16;i++){
 let t=rand(0,TAU),x=p.x+cos(t)*118,y=p.y+sin(t)*118;
 if(x<30||x>687||y<78||y>357||blocks.some(b=>overlaps(x,y,12,b)))continue;
 burst(m.x,m.y,'#e4a7ff');m.x=x;m.y=y;burst(x,y,'#dfaeff');break
 }
 iceShot(m,angle(m,p),100,3,'cold');break
 }
 case 'hive':
 if(m.phase<2&&mobs.length<9){spawn('H',m.x,m.y);m.phase++}
 else for(let i of [-1,1])iceShot(m,a+i*.12,120);break;
 case 'leviathan':{
 const rage=m.hp<m.max*.54,phase=m.phase++%4;
 if(phase===0||phase===2){
 const n=rage?22:16;
 for(let j=0;j<n;j++)iceShot(m,a+TAU*j/n,phase===0?76:95,3,j%4?'':'cold');
 if(rage)hazard(p.x,p.y,29,.95,1.4)
 }else if(phase===1){
 for(let j=-4;j<=4;j++)iceShot(m,a+j*.195,117,3,'return')
 }else{
 for(let i=-2;i<=2;i++)hazard(clamp(p.x+48*i*cos(a),25,695),clamp(p.y+48*i*sin(a),67,365),22,.8+.08*Math.abs(i),1.5);
 for(let i=-2;i<=2;i++)iceShot(m,a+i*.32,105,4,'cold');
 if(mobs.length<3)spawn(rage?'B':'M',m.x,m.y)
 }
 shake=2;break
 }
 }
}
function polarEnemy(m,dt){
 const d=dist(m,p),a=angle(m,p),type=m.type;
 m.hit-=dt;m.t+=dt;m.cd-=dt*(1+stage*.015);
 if(m.rush>0){
 move(m,cos(m.a)*232*dt,sin(m.a)*232*dt);m.rush-=dt;
 burst(m.x,m.y,'#8df6ff',1,22)
 }else if(m.tell>0){
 m.tell-=dt;
 if(m.tell<=0){iceStrike(m);sfx('enemy')}
 }else if(m.cd<=0&&type==='drill'){
 for(let i=-1;i<=1;i++)hazard(p.x+42*i*sin(a),p.y-42*i*cos(a),18,.97+.11*Math.abs(i),1.4);
 m.cd=3.6
 }else if(m.cd<=0&&(clearLine(m,p)||type==='blink'||type==='hive')&&(type!=='hound'||d<135)){
 m.tell=type==='prism'?.78:type==='hound'?.35:.42;m.a=a;
 m.cd=({hound:2.15,manta:2.15,crab:2.45,orb:2.55,hive:3.6,prism:2.5,blink:3.25,leviathan:m.hp<m.max*.54?.94:1.25})[type]
 }else{
 let dir=route(m);
 if(type!=='hound'&&d<142&&clearLine(m,p))dir=a+(d<70?PI:PI*.5*m.side);
 if(type==='manta')dir+=sin(m.t*5)*.6;
 const speed=m.speed*dt*(type==='crab'?1+.65*sin(m.t*6):1);
 move(m,cos(dir)*speed,sin(dir)*speed)
 }
 for(let o of mobs)if(o!==m&&dist(m,o)<m.r+o.r+2){let dir=angle(o,m);move(m,cos(dir)*dt*31,sin(dir)*dt*31)}
 if(dist(m,p)<m.r+p.r)hurt();
 if(ally&&dist(m,ally)<m.r+ally.r)woundAlly()
}
function crossRealm(){
 if(mode!=='crossing'||!isOpen(chapter+1))return;
 chapter++;carried=true;
 Object.assign(p,{x:360,y:215,hp:p.max,shield:p.cap,inv:1,regen:0,a:.16});
 p.weapon=ammo(p.weapon.id,p.weapon.q);
 if(ally)ally.hp=ally.max;
 makeMap();enter(0);show('play')
}
