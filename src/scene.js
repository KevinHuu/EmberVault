Object.assign(sprites,{
 spider:['..r.........r..','.rs..rrrrr..sr.','rs..rddddd r..sr'.replace(' ',''),'r.rrddrrrddrr.r','.rrdkkssskkdrr.','rrrdkFkFkFkdrrr','r.rddkkkkkddr.r','r..rrwaaawrr..r','..rr..w.w..rr..','.r...........r.'],
 golem:['.....aaaaaa......','...aaddddddaa....','..addddggddddaa..','..dddagyygadddd..','.adddggggggdddd..','.ddkkkkkkkkkkdd..','.adkFFfkkfFFkda..','..adddddddddda...','aaaaagggggggaaaa.','addddddyydddddada','addaddgFFgdddaadd','dddaddgFFgdddaddd','addadddggddddaada','ddd.aaaaaaaaa.ddd','aa..ddd...ddd..aa','...aaaa...aaaa...'],
 mite:['...ggg...','..gdddg..','.gdkkkdg.','gdkyFykdg','.gdkkkdg.','..gdddg..','..a...a..'],
 wisp:['......c......','....ccm...c..','...cCmm..cm..','..cCmmmccml..','.cCmllllmml..','cCmlkkkkklml.','cmllkCkCklllc','lmllkkkkkllml','.llmmmmmmmll.','..llccllccl..','...l..l..l...'],
 imp:['a.............a','wa....rrr....aw','.warrsoosrraw..','..rorooooooro..','..rrsssssssrr..','..rkkkkkkkkkr..','..rkFfkkkfFkr..','...rrkwkwkrr...','..srroooooorrs.','.srrrooyyoorrrs','rro.rrgggrr.orr','so..rrrgrrr..os','....rr...rr....','...dd.....dd...'],
 healer:['......y......','.....gyg.....','...llgggll...','..lmmwYwmml..'.replace('Y','y'),'.lmmmwwmmmml.','.lmkkkkkkkml.','.lmkCkkkCkml.','..llkkkkkll..','...lggwggl...','..lllmwmlll..','.lllwwwwwlll.','.lmmlmwmmlml.','lllmmlwlmmlll','lmmllmmmllmml'],
 merc:['.....aaaaaa.....','...aaCCCCCCaa...','..aaccaaaaaaca..','.aaccdddddddda..','.adddddaaaddda..','.ggggggggggggg..','.adkkkkkkkkkkd..','..dkCCkkkkCCkd..','..ddkkkkkkkkdd..','...aaaddddaaa...','..cccllllllccc..','.ccdgddggddgdcc.','.dlldddggdddll..','..adddbbbddda...','...ddggggggdd...','...dddbbbddd....','...bbb..bbb.....','...ddd..ddd.....']
});
function gun(id,x,y,a=0,scale=1,c='#f1f6ff'){
 const {len:n,family,variant}=guns[id];id=family;
 g.save();g.translate(round(x),round(y));g.rotate(a);g.scale(scale,cos(a)<0?-scale:scale);
 if(id>=6){
 const bow=id===6;
 for(let v of [-1,1])for(let j=0;j<=(bow?11:8);j++){
 let z=(bow?9:12)-Math.floor(j*j/(bow?15:9));
 box(z-1,j*v-1,4,3,'#09101f');box(z,j*v,2,1,j%5===0?c:'#e19046');
 box(-2+Math.floor(j*(bow?.38:.9)),v*j,1,1,'#fff1c2')
 }
 if(!bow){box(-4,-2,19,5,'#0e1222');box(-3,0,17,2,'#ab6039');box(0,2,3,4,'#543442');box(3,0,5,1,c)}
 box(-3,-1,18,1,c);box(-3,-2,3,3,c);box(12,-2,3,3,'#ffffdc');box(15,-1,2,1,'#fff1ac')
 }else{
 box(-4,-3,n+5,7,'#080b18');box(-2,1,5,6,'#090d1e');box(-1,2,3,4,'#9c5635');
 box(0,-2,n,5,'#555672');box(1,-2,n-2,1,'#c5cddd');box(0,1,n,2,'#302d46');
 box(1,-2,2,5,'#c6873f');box(4,-1,n-7,2,c);box(n-3,-3,3,7,'#cf7934');box(n-3,-3,3,2,'#ffdc77');
 if(id===1){box(5,2,n-9,3,'#0e1327');box(5,2,n-10,2,'#b66038');box(n-4,-4,3,9,'#fc8a41')}
 if(id===2||id===5){box(3,-5,id===5?10:6,3,'#0e1327');box(4,-4,id===5?8:4,1,c);box(5,2,4,4,'#44355d');if(id===5){box(13,-2,8,5,'#101728');box(12,-1,11,2,'#babed5')}}
 if(id===3){box(3,-5,8,3,'#0d1325');box(4,-4,6,1,c);box(5,2,7,5,'#151d2b');box(6,3,5,3,'#a86a37');for(let j=12;j<=16;j+=2)box(j,-2,1,5,'#272944')}
 if(id===4){box(-6,-2,4,2,'#bd8e50');box(4,2,3,6,'#121d30');box(4,6,3,1,c)}
 }
 if(variant){
 const accent=finishColors[variant];
 for(let j=0;j<3;j++)if(variant&(1<<j)){
 if(id<6){box(3+j*3,-3,2,6,accent);box(3+j*3,-3,2,1,'#fff4ce')}
 else for(let dir of [-1,1])box(7-j,dir*(j*2+3)-1,3,2,accent)
 }
 if(variant>=4&&id<6){box(-6,-3,6,4,accent);box(-6,-2,4,1,'#111c2c')}
 }
 g.restore()
}
Object.assign(sprites,{
 hunter:['.............y...','...........yyg...','.........yygg....','......ggggg......','....ggyygggg.....','...ggbbbbbggg....','..ggbkkkkkkbgg...','.ggbkFkkkFkbbgg..','ggbbkykkkykbbggg.','.ggbbbkkkbbbggg..','..rrggyygggrrr...','.rrbbbbgbbbbrrr..','rrbbbbgggbbbbrrr.','rrbbdbgfgbdbbrrr.','rbbbdbgggbdbbbbr.','rbbddbbbbbddbbbr.','rbddd.....dddbbr.','...bbb...bbb.....','...ddd...ddd.....'],
 medic:['....wwwwwww....','..wwwwrswwwww..','.wwwrrrsrrrwww.','.wwwwwrswwwwww.','wwwwwwrswwwwwww','aaaaaaaaaaaaaaa','.abkkkkkkkkkba.','.abkCCkkkCCkba.','.abkkkkkkkkkba.','..awwwwwwwwwa..','..llwwwwwwwll..','.awllmmmmmllwa.','awwwwllgllwwwwa','aadwwwwgwwwwdaa','dddwwwwgwwwwddd','...awwwawwwa...','..laaawwaaall..','...ddd...ddd...','...aaa...aaa...'],
 venom:['....mmm....','..mmlmlmm..','.mlmmlmmlm.','lllmmlmmlll','....lll....','...mmgmm...','..mmlklmm..','.mlkkFkkml.','mlkkFFFkklm','lmlkkFkkmlm','llmmlllmmll','.llmmmmmll.','..lllllll..'],
 frost:['c.....c.....c','Cc...cCc...cC','.Cc.cCCCc.cC.','.cCCCCCCCCCc.','..ccccccccc..','.acckkkkkcca.','.cckCCkCCkcc.','..ackkkkkca..','...aacccaa...','..acccwccca..','.acaawwwaaca.','acaaacwcaaaca','caaccacaccaac','c..aa...aa..c'],
 marksman:['.......r.......','.....rrsrr.....','...rrssssrrr...','..rssrrsrrrsr..','.rrkkkffkkkrrr.','.rkkkfFFfkkkrr.','.rrkkkffkkkrrr.','..rrkkkkkkkrr..','..ddrrrsrrrdd..','.rdddgdddgdddr.','rrdddgdddgdddrr','..bbgggggggbb..','..dbbdddddbbd..','...ddd...ddd...'],
 summoner:['a.....u.....a','aw...uFu...wa','.awppuuuppwa.','..wwpppppww..','..pukkkkkup..','..pkFfpfFkp..','..ppkkkkkpp..','..uwwpppwwu..','.upupwwwpupu.','upupupgpupupu','pupupgggpupup','pupuugfguupup','pupppgggpppup','pupupuupupupp','p.ppp...ppp.p']
});
function mercSprite(x,y,id,a){
 sprite(['merc','hunter','medic'][id],x,y,cos(a)<0)
}
function drawDanger(){
 for(let h of hazards){
 const active=h.wait<=0,c=h.kind==='pursuit'?'#ff465f':active?(chapter===1?'#abf758':trapInk[chapter]):'#ffb658';
 ellipse(h.x,h.y,h.r,h.r,h.kind==='pursuit'?'#ff3546aa':active?(chapter===1?'#78f42f54':trapInk[chapter]+'54'):'#ff982627');
 for(let i=0;i<48;i++){
 let a=i*TAU/48+age*.5;
 box(h.x+h.r*cos(a),h.y+h.r*sin(a),2,2,c);
 if(active&&i%5===0)box(h.x+sin(i*7)*h.r*.7,h.y+sin(age*3+i)*h.r*.6,2,2,'#dfffa0')
 }
 if(!active){box(h.x-1,h.y-6,3,7,c);box(h.x-1,h.y+3,3,2,c)}
 }
 for(let m of mobs)if((m.type==='marksman'||m.type==='prism'||m.type==='sentry'||m.type==='pendulum')&&m.tell>0){
 for(let i=10;i<810;i+=4){
 let x=m.x+cos(m.a)*i,y=m.y+sin(m.a)*i;
 if(x<14||x>706||y<58||y>375||blocks.some(b=>overlaps(x,y,1,b)))break;
 box(x,y,2,2,m.tell<.26?'#fff8aa':'#ff333f')
 }
 }
 if(slow>0)glow(p.x,p.y,19,'#64d9ff99')
}
function gem(x,y,c,n=0){
 for(let i=-9;i<=9;i++){let w=10-Math.abs(i);box(x-w,y+i,w*2,1,c);box(x-w,y+i,2,1,'#fffada');if(w>3)box(x-w+3,y+i,w*2-6,1,'#27244a')}
 if(n%3===0){box(x-1,y-4,2,9,c);box(x-4,y-1,8,2,c)}
 if(n%3===1){for(let i=0;i<4;i++)box(x-3+i,y+2-i*2,3,3,c)}
 if(n%3===2){box(x-4,y-2,8,4,c);box(x-1,y-3,2,6,'#fff8c1')}
}
function drawItem(o){
 const {x,y,kind:k,used}=o;let c=k==='weapon'?'#69dfff':k==='hire'?'#79fff2':k==='forge'?'#73eaf9':k==='chest'&&o.q?inks[o.q]:k==='talent'?inks[o.q||0]:k==='drop'?inks[o.weapon.q]:'#ffca65';
 if(used&&(k==='hire'||k==='drop'))return;
 ellipse(x,y+6,15,4,'#080c1b9f');
 if(!used)glow(x,y-4,25,c+'3d');
 if(k==='weapon'){
 box(x-17,y-13,34,21,'#07121d');box(x-15,y-12,30,18,'#274b6a');box(x-14,y-11,28,6,'#487e99');
 for(let v of [-14,10]){
 box(x+v,y-12,4,18,'#142f49');box(x+v,y-12,4,3,c);box(x+v,y+3,4,3,c)
 }
 box(x-15,y-5,30,2,'#06122a');box(x-5,y-7,10,7,used?'#243348':c);
 if(used)box(x-14,y-10,28,6,'#081724');
 else{
 box(x-1,y-6,2,5,'#113450');box(x-3,y-4,6,1,'#113450');
 box(x-4,y-22,9,2,c);box(x+3,y-20,2,3,c);box(x,y-18,4,2,c);box(x,y-14,2,2,c)
 }
 }else if(k==='chest'){
 box(x-13,y-10,26,17,'#110f20');box(x-11,y-11,22,15,'#8a3d22');box(x-11,y-10,22,5,'#ec8635');box(x-11,y-9,22,1,'#ffcd6e');
 for(let i of [-10,7]){box(x+i,y-10,3,15,'#ffb23e');box(x+i,y-8,2,3,'#ffeb87')}
 box(x-12,y-3,24,2,'#421c20');box(x-3,y-4,6,6,'#ffdf6a');box(x-1,y-3,2,3,'#241a23');
 if(o.q&&!used){
  const pulse=round(sin(age*3)*2);
  glow(x,y-7,29,c+'66');
  box(x-11,y-10,22,6,o.q===4?'#aa581c':'#632db2');
  box(x-11,y-10,22,2,c);box(x-3,y-5,6,7,c);box(x-1,y-4,2,3,'#fff4c2');
  for(const side of [-1,1]){
   box(x+side*9-1,y-10,3,16,c);
   box(x+side*15-2,y-12+pulse,5,1,c);box(x+side*15,y-14+pulse,1,5,'#fff');
  }
  gem(x,y-20+pulse,c,2)
 }
 if(used){box(x-11,y-9,22,7,'#321e29');box(x-10,y-4,20,1,'#805235')}
 }else if(k==='hire'){
 mercSprite(x,y+6,ally?.id??0,0);gun(team[ally?.id??0].gun,x+1,y,-.14,.85,c);box(x-1,y-23,3,6,'#ffea75');box(x-1,y-16,3,2,'#ffea75')
 }else if(k==='talent'){
 masonry(x-12,y,24,7,4);masonry(x-8,y-5,16,8,3);
 if(!used){gem(x,y-15+round(sin(age*3)*2),c,1);glow(x,y-15,14,c+'44')}
 }else if(k==='forge'){
  masonry(x-15,y,30,8,3);
  for(let j=0;j<5;j++){
   const a=age+j*TAU/5;box(x-2+15*cos(a),y-14+6*sin(a),4,4,elements[runes[j]].color)
  }
  gem(x,y-12+sin(age*2)*2,c,2);
 }else if(k==='rack'){
 for(let i of [-12,9]){box(x+i-1,y-19,6,26,'#151225');box(x+i,y-18,4,24,'#a46032');box(x+i,y-17,4,2,'#ffbc5a')}
 for(let j=0;j<3;j++)box(x-16,y-16+8*j,32,5,'#67392d');
 gun(5,x-9,y-11,-.1,.95,'#76fff0');gun(4,x-6,y,-.1,.85,'#ffa342')
 }else if(k==='drop'&&!used){box(x-15,y+6,30,1,c);glow(x,y-3,20,c+'55');gun(o.weapon.id,x-7,y+sin(age*4)*2,-.2,1,c)}
 if(!used&&!inHall()){
 const title=k==='rack'?'武器架':itemTitle(o).replace(/^拾取 |^开启/,'');
 const yy=k==='weapon'?y-40:k==='drop'?y+13:y-33;
 box(x-title.length*4-4,yy-5,title.length*8+8,11,'#060e20d9');label(title,x-camX,yy-camY,7,c);
 if(o===near){for(let s of [-1,1]){box(x+s*17,y-3,2,7,c);box(x+s*15,y,2,2,c)}}
 }
}
function road(d){
 let horiz=!!d.x,sign=d.x||d.y,link=!rooms[d.to].seen;
 g.save();g.translate(horiz?360+360*sign:360,horiz?215:sign===1?375:58);g.rotate(horiz?(sign===1?0:PI):sign*PI/2);
 let length=horiz?96:123;
 box(horiz?-14:0,-34,length+(horiz?28:0),68,'#080f1c');
 for(let i=horiz?-14:0;i<length+(horiz?14:0);i+=12){
 let w=Math.min(12,length+(horiz?14:0)-i);box(i,-26,w,52,T[2]);box(i,-26,1,52,T[0]);box(i,-10,w,1,T[1]);box(i,9,w,1,T[1]);
 for(let v of [-1,1]){masonry(i,v*30-4,w,8,3);box(i,v*25,w,1,T[6])}
 }
 const color=toBoss(d)?'#ffca51':link?'#79ffce':'#97b4e8';
 for(let i of [-4,-12,20,32]){
 for(let v=-6;v<=6;v++)box(i-Math.abs(v),v,3,1,color)
 }
 for(let y of [-29,29]){glow(1,y,15,color+'66');box(-5,y-2,9,4,color)}
 g.restore()
}
function gate(d){
 const h=!!d.x,sign=d.x||d.y;
 g.save();g.translate(h?360+352*sign:360,h?215:sign===1?382:45);g.rotate(h?(sign===1?0:PI):sign*PI/2);
 box(-7,-26,15,52,'#090b19');for(let y=-24;y<25;y+=6)box(-6,y,13,3,'#724259');
 for(let y of [-26,23])box(-7,y,15,4,'#bf5b4b');
 glow(0,0,21,'#ff394852');box(-5,-6,10,12,'#ff6947');box(-3,-4,6,8,'#822739');box(-1,-2,2,4,'#ffce8a');g.restore()
}
function terrain(){
 box(camX,camY,480,270,'#060b19');
 g.drawImage(here.floor,0,0);
 for(let d of here.doors){
 if(!cleared||bossLocked(d)){gate(d);continue}
 if(inHall()&&rooms[d.to].seen)g.drawImage(rooms[d.to].floor,d.x*dxRoom,d.y*dyRoom);
 if(!rooms[d.to].seen){
 const u=d.x*dxRoom,v=d.y*dyRoom;
 box(u,v,720,390,'#111c32');
 for(let i=0;i<45;i++)glow(u+((i*137+age*10)%758)-18,v+((i*73)%375),62,'#52658939')
 }
 road(d)
 }
 g.save();g.scale(1.2,1);if(chapter>=3)realmLight();else if(chapter===2)polarLight();else flames(age);
 if(!room&&chapter===1){
 for(let x of [155,445]){
 masonry(x-13,150,26,13,3);
 box(x-6,138,12,14,'#70402a');box(x-8,137,16,5,'#ca8841');
 glow(x,127,37,'#ff814c77');
 for(let k=-5;k<=5;k++){
 const h=round(20-2*Math.abs(k)+3*sin(age*10+k+x));
 box(x+k,137-h,1,h,'#ff6623');if(h>7)box(x+k,144-h,1,h-7,'#ffdf5a')
 }
 }
 }
 g.restore();drawFloorEffects();drawDanger();
 if(cleared){
 if(!inHall())for(let d of here.doors){
 const x=clamp(d.x===1?674:d.x===-1?46:412,camX+34,camX+446),y=clamp(d.y===1?357:d.y===-1?77:178,camY+42,camY+250);
 const txt=bossLocked(d)?'首领房 · 还差'+(11-progress())+'室':toBoss(d)?(d.to===bossRoom?'⚠ 首领房':'前往首领房'):rooms[d.to].seen?'返回 '+rooms[d.to].title:'迷雾通道';
 if(!rooms[d.to].seen)for(let i=0;i<15;i++){
 let xx=d.x?360+d.x*(352+6*sin(age+i)):336+i*3,yy=d.y?(d.y<0?56:376)+5*sin(age+i):190+i*3;
 glow(xx,yy,13,'#91adc947')
 }
 const tint=bossLocked(d)?'#ff8676':toBoss(d)?'#ffcf60':rooms[d.to].seen?'#acc4ea':'#90ffca';
 box(x-34,y-6,68,12,'#05132be6');label(txt,x-camX,y-camY,7,tint);
 let ex=clamp(360+d.x*346,camX+9,camX+471),ey=clamp(215+d.y*156,camY+36,camY+261);
 if(d.x&&ex!==360+d.x*346||d.y&&ey!==215+d.y*156){
 g.save();g.translate(ex,ey);g.rotate(Math.atan2(d.y,d.x));box(-8,-10,16,20,'#061626ad');
 for(let i=-6;i<=6;i++)box(3-Math.abs(i),i,3,1,tint);g.restore()
 }
 }
 for(let o of here.items)drawItem(o)
 }
 if(ally&&!inHall()){
 ellipse(ally.x,ally.y+7,9,3,'#090c1e88');mercSprite(ally.x,ally.y+7,ally.id,ally.a);
 gun(team[ally.id].gun,ally.x,ally.y+2,ally.a,.8,team[ally.id].c);box(ally.x-9,ally.y-18,18,4,'#081628');box(ally.x-8,ally.y-17,16*ally.hp/ally.max,2,ally.inv>.8?'#ff7352':'#71f199');label('Lv.'+ally.level,ally.x-camX,ally.y-22-camY,5.6,team[ally.id].c)
 }
}
function mini(){
 for(const o of discovered()){
 let x=286+o.col*13,y=5+o.row*6;
 for(let d of o.doors)if(d.to>o.id&&visibleRoom(rooms[d.to]))box(Math.min(x,x+d.x*13),Math.min(y,y+d.y*6),d.x?14:1,d.y?7:1,o.done?'#61c6be':'#384862')
 }
 for(const o of discovered()){
 let x=286+o.col*13,y=5+o.row*6;
 box(x-4,y-2,9,5,o===here?'#ffdc69':o.done?'#42bfae':o.stage===12?'#fa6257':'#495875');
 box(x-3,y-1,7,3,o===here?'#f19831':o.done?'#217673':'#243149');
 if(o.id===bossRoom&&o!==here){
  box(x-4,y-2,9,5,progress()===11?'#ffcd55':'#f24d62');
  box(x-2,y-1,1,2,'#200f22');box(x+1,y-1,1,2,'#200f22')
 }
 if(o===here)box(x-1,y-1,3,3,'#fffad4')
 }
}

