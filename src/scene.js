Object.assign(sprites,{
 merc:['.....aaaaaa.....','...aaCCCCCCaa...','..aaccaaaaaaca..','.aaccdddddddda..','.adddddaaaddda..','.ggggggggggggg..','.adkkkkkkkkkkd..','..dkCCkkkkCCkd..','..ddkkkkkkkkdd..','...aaaddddaaa...','..cccllllllccc..','.ccdgddggddgdcc.','.dlldddggdddll..','..adddbbbddda...','...ddggggggdd...','...dddbbbddd....','...bbb..bbb.....','...ddd..ddd.....']
});
// Artwork in a 30 x 20 frame. Each row describes a silhouette and its inlay.
// Draw to a tiny cached canvas for crisp silhouettes at all game scales.
const frames=[
[
'M5 6H19V10H12L10 16H6L8 10H5Z|M7 8H16 M9 12V14',
'M3 8L6 5H12L14 7H24V10H14L12 13H9L6 17H2L5 11Z|M9 7L12 9L9 11L6 9Z M16 8H23',
'M4 4L10 6H21V8L13 10L21 12V14H10L6 17H3L6 11Z|M6 7L11 10L7 13 M14 7H19 M14 13H19',
'M4 6H9L12 3H21L24 6V13H14L10 11L8 17H3L6 10Z|M10 7H16L14 10H21 M21 5V11',
'M3 7H10L14 5H17V7H26V9H16L12 12H10L9 16H5L6 10H3Z|M16 8H24 M8 8L12 8L10 10Z',
'M5 4L11 6L14 2L15 7L24 9L15 12L13 16L11 12L6 18L7 10Z|M9 8L15 9L10 11Z M15 9H21',
'M7 4L13 6H18L21 9L18 11H13L15 16H11L8 11H5Z|M9 7H16L18 9H10Z M8 10L5 14',
'M1 9L7 3H14L16 6H25V12H13L11 15L9 12L5 18H1L5 11Z|M8 6L11 9L8 12 M15 8H23 M19 10H24'
],[
'M1 12L6 7H24L27 5V14L23 12H12L8 16V12Z|M8 9H24 M13 11V13H19V11',
'M0 14L6 8H11L15 5H26V8H16V10H26V13H11L4 17Z|M9 10L12 8 M17 6H25 M17 12H25',
'M3 5H13L17 2H22L26 6V14L22 17H16L13 13H8L5 17H2L6 10Z|M15 7L19 4L23 7L19 10Z M18 13H23',
'M3 6H11L16 3L19 6V14L14 11H11L7 16H2L6 10Z|M6 8H17 M13 5V11 M16 6V12',
'M0 12L8 7H12L15 8H29V10H18L15 13H9L2 16Z|M2 14L9 9H17 M20 9H28',
'M2 7L7 4L11 7H16L22 2L20 8L27 10L20 12L22 17L15 12H10L6 16H3L6 10Z|M7 9H17L21 6 M17 10L21 14',
'M0 8L7 6L12 8L19 5L22 2L25 6L22 9L26 13L14 11H8L5 15Z|M4 8L12 10L19 7 M21 6V10',
'M1 5H8L11 7L14 4H25L29 7V14H19L15 17H9L10 12H4V15H1Z|M12 8H26 M14 11H24 M6 7V10'
],[
'M0 8H8L10 6H20V8H28V10H19L15 12L17 17H13L11 12H9L7 16H4L6 11H0Z|M9 9H18 M13 12L15 15',
'M0 5H6L10 8H26V12H16V16H8L9 12H3V15H0Z|M4 8L10 10H23 M12 12V14',
'M1 9L9 4H14L20 6H27V8H18L14 10L19 12H27V14H13L10 17H6L7 12Z|M5 9L12 7L16 10L12 12Z',
'M3 7H8V3H15V6H21L24 9H27V11H17L13 15H9L8 11H3Z|M10 5H14 M9 8H19L15 11H11Z',
'M0 14L4 7H9L12 5H19L17 8H29V10H16L11 13H8L5 17Z|M5 10L13 7H16 M18 9H28',
'M1 5L9 8L13 4L16 7L20 3L21 8L28 10L20 12L18 16L15 12H10L6 16Z|M6 9L14 10L19 7 M13 10L17 13',
'M0 11L5 6H18L24 9H28V11H20L14 15H11L13 11H8L4 14Z|M6 8H16L19 10H10 M3 11L5 9',
'M0 6L6 8H11L14 2L17 6L21 4L23 8H28V11H18L15 17H11L12 12H7L4 16H1L3 11Z|M8 10H22 M14 10L15 6 M18 8L20 6'
],[
'M0 6H6L8 8H23V6H27V13H17V17H9V12H6L4 15H1Z|M8 10H23 M11 13H15 M19 7V11',
'M1 8H9V3H18L20 6H28V13H21L17 18H8L10 12H1Z|M11 5H16V8H11Z M15 10H26 M13 13V16',
'M2 5L9 7L14 3H26V7H17V9H29V12H17V14H26V17H13L8 13H3Z|M10 9L14 6L16 10L13 14Z M18 10H27',
'M2 7H9L11 2H18L21 6H26V12H19L16 17H8L6 13H2Z|M10 8L13 5L17 7V11L13 14L10 12Z M19 9H24',
'M0 9H6L9 5H19V8H29V10H19L24 18H21L16 12L12 18H9L13 11H4L0 14Z|M8 9H17 M11 6H15',
'M1 12L5 6H9L12 4H23L27 8V13H21L19 16L15 13L11 18L9 13Z|M7 9H24 M14 6L15 11 M18 6L19 11 M22 6L23 11',
'M0 6H9V4H17V7H28V10H16L14 14L9 16L5 13V17H1V11Z|M6 9H24 M7 11L10 14L13 12 M10 6H15',
'M1 3L8 6H12L17 1L20 6L28 4L25 9L29 12L20 13L17 18L11 12H8L4 17L5 11H1Z|M9 8L17 10L23 7 M14 6L17 5L18 8'
],[
'M3 6H17V8H21V11H14L16 17H12L9 11H3Z|M7 8H16 M12 12L14 15',
'M1 8L6 4H15L19 8L23 10L15 11L12 15L13 18L8 17L7 13L10 9Z|M6 7H13L16 9 M11 12L10 15',
'M1 7H6L10 3L14 7H21V11H13L9 17L6 12H1Z|M3 9H18 M9 7V12',
'M4 5H13L15 3L19 6V12L16 15H11L8 18H5L7 11H4Z|M10 7H15V12H10Z M12 9H18',
'M0 4L10 8H16L24 6L21 10L13 12L8 17L9 11H4Z|M6 8L12 10L19 8',
'M2 9L7 4L12 6H20V12H17L15 17H11V12H8L4 15Z|M6 9H18 M13 7V14',
'M2 6L12 3L10 7H22L18 10H13L8 17L9 11H4Z|M4 7L9 5L8 9H17',
'M2 7L8 4L13 7L16 3L19 6L22 9L19 13L14 12L12 16L8 13L4 16L6 10Z|M10 9L16 6L19 9L16 12Z'
],[
'M0 8H8V6H17V8H30V10H19L15 12H9L5 15H1Z|M6 5H17 M11 5V9 M19 9H28',
'M0 5H6L10 8H22V6H29V12H17L14 16H9L10 12H4L1 14Z|M8 10H26 M12 4H18V7H12Z',
'M0 10L6 6H12L17 4H29V7L16 8L12 10L18 11H29V13H15L10 16H6L7 12Z|M6 9L12 7 M15 6H26 M17 12H24',
'M0 15L8 6H11L15 8L22 7H30V10H14L10 13L6 11Z|M5 11L10 8L13 9 M18 9H27 M8 4H14',
'M0 7L9 8L15 3L22 4L17 8H30V10H14L11 15L9 11H2Z|M5 9H16 M11 7L17 5 M24 7V11',
'M1 10L6 5H15L18 8H25L29 5L28 10L24 12H14L11 16L7 11Z|M7 8H15 M10 4H17 M19 10H24',
'M0 6H5L9 9L17 5L19 8H27V11H15L12 17H8V12H2Z|M6 10H23 M10 14L13 11 M10 5H14',
'M0 4L7 8L14 6L18 1L20 7L29 8V11L19 12L14 16L12 11H9L6 16H2L4 11Z|M6 10H18L21 9 M12 7L16 5 M24 6V13'
],[
'M4 1Q16 2 17 10Q16 18 4 19L11 14L13 10L11 6Z|M7 2L2 4M10 4L6 6M7 18L2 16M10 16L6 14',
'M3 1H12L15 6L19 10L15 14L12 19H3L9 15L12 10L9 5Z|M10 3L15 10L10 17M14 8H19',
'M4 1L12 3L16 6L14 10L16 14L12 17L4 19L9 13L11 10L9 7Z|M6 4L14 7L18 4M6 16L14 13L18 16',
'M9 0L8 4L16 2L14 6L19 7L15 10L19 13L14 14L16 18L8 16L9 20L4 16L11 10L4 4Z|M9 5L14 10L9 15',
'M2 0L12 3L17 10L12 17L2 20L10 15L14 10L10 5Z|M5 2L11 4L16 10L11 16L5 18',
'M4 1L10 2L12 6L18 7L14 10L18 13L12 14L10 18L4 19L8 15L9 10L8 5Z|M7 4L11 8L16 5M7 16L11 12L16 15',
'M5 4Q19 0 17 10Q19 20 5 16L11 14L13 10L11 6Z|M9 4Q20 10 9 16',
'M2 1L10 2L17 0L14 4L20 7L17 10L20 13L14 16L17 20L10 18L2 19L10 13L12 10L10 7Z|M6 3L14 6L15 10L14 14L6 17'
],[
'M0 12L6 8H15L9 2L16 4L22 10L16 16L9 18L15 12H10L7 16H3Z|M3 11H20 M12 4L18 8M12 16L18 12',
'M0 6L10 8H15L12 1H18L23 8H27V12H22L18 19H12L15 12H6L2 15Z|M8 10H25M16 3L19 8M16 17L19 12',
'M2 7H13L8 1L17 4L22 1L19 7L24 10L19 13L22 19L17 16L8 19L13 13H3Z|M7 8H21M7 12H21M11 10L6 4M11 10L6 16',
'M2 14L9 8H18L11 1L22 6L19 10L22 14L11 19L16 12L10 11Z|M9 10L18 9M15 5L19 7M15 15L19 13',
'M1 9H12L17 5L15 1L23 5L20 10L23 15L15 19L17 15L12 11H1Z|M7 6H14M10 4V8 M10 10H24',
'M1 6L12 8L10 2L15 5L18 0L20 6L25 5L21 10L25 15L20 14L18 20L15 15L10 18L12 12L4 15Z|M9 10H21M14 5L18 10L14 15',
'M0 11L9 6H16L13 3L21 5V15L13 17L16 13H12L9 18H4L6 12Z|M5 10H18M10 7V14M13 7V12',
'M1 13L4 7L12 9L6 1L15 5L21 2L18 7L25 10L18 13L21 18L15 15L6 19L12 11Z|M5 9L20 10M12 4L17 8M12 16L17 12'
],[
'M0 8H7L10 4H18L21 6H28V8H16V12H28V14H14L10 18H5L8 12H0Z|M10 9H25M10 11H23M14 5V13',
'M1 10L6 6L12 7L19 1L26 5L21 10L26 15L19 19L12 13L6 14Z|M9 10L20 5L17 10L20 15ZM18 10H28',
'M0 14L5 6H14L16 2L21 5L17 9L23 7L27 4L30 9L25 13L22 10L15 14L11 10Z|M5 9H15L18 5M14 10L25 8L27 10',
'M0 5H6L12 7L16 2L24 3L28 10L24 17L16 18L12 13L3 15Z|M15 10L19 5L23 6L25 10L22 14L19 15Z M10 10H29'
],[
'M3 5L11 6L15 2H20L24 6H28V8H23V12H28V14H21L18 17H13L10 13L6 18H3L6 10Z|M10 8H21M10 12H21M14 5V15M18 5V15',
'M0 11L7 7H12Q17 -4 25 4L29 10L25 16Q17 24 12 13H5Z|M15 10A5 5 0 1 1 25 10A5 5 0 1 1 15 10M17 10H23',
'M2 7H10L12 3H19L21 8H28V13H18L14 18H8L9 12H2Z|M6 9H25M14 6V15 M19 8L16 12 M23 5V14',
'M2 4L12 7L18 4L24 1L21 7L29 10L21 13L24 19L18 16L12 13L4 17L7 10Z|M6 7L12 10L16 6L18 14L21 10H26'
]];
const armoryArt=new Map();
function gun(id,x,y,a=0,scale=1,c='#f1f6ff',tension=0){
 const {family:f,variant:v}=guns[id],key=id+':'+c;
 if(!armoryArt.has(key)){
  const tile=document.createElement('canvas');tile.width=34;tile.height=24;
  const h=tile.getContext('2d'),[form,inlay]=frames[f][v].split('|').map(path=>new Path2D(path));
  h.translate(2,2);h.lineJoin='round';h.lineWidth=2.4;h.strokeStyle='#04091a';
  h.stroke(form);
  const shade=h.createLinearGradient(0,3,0,16);
  const tone=['#ffba77','#fb7346','#92d6cb','#c89cf3','#6fd2ff','#c8d1ec','#f7b959','#cc9876','#fc79b5','#53e5ed'][f];
  shade.addColorStop(0,'#fff6cd');shade.addColorStop(.34,tone);shade.addColorStop(.58,'#30405e');shade.addColorStop(1,finishColors[v]);
  h.fillStyle=shade;h.fill(form);
  h.strokeStyle='#0b1326';h.lineWidth=2.6;h.stroke(inlay);
  h.strokeStyle=c;h.lineWidth=1.2;h.stroke(inlay);
  if(f===6||f===7){
   const bow=f===6,tip=bow?[4,3,4,9,2,4,5,2][v]:[9,12,8,11,15,10,13,6][v];
   const top=bow&&v===6?4:f===7&&v===6?3:1;
   h.beginPath();h.moveTo(tip,top);h.lineTo(bow?1:6,10);h.lineTo(tip,20-top);
   h.strokeStyle='#d8efff';h.lineWidth=.85;h.stroke();
   h.fillStyle='#f2dbad';h.fillRect(bow?1:6,10,21,1);h.fillStyle=c;h.fillRect(bow?21:26,9,3,3)
  }
  armoryArt.set(key,tile)
 }
 g.save();g.translate(round(x),round(y));g.rotate(a);g.scale(scale,cos(a)<0?-scale:scale);
 g.imageSmoothingEnabled=false;g.drawImage(armoryArt.get(key),-11,-12);
 if(f===6&&tension){
  g.strokeStyle='#fff5c7';g.lineWidth=1;g.beginPath();g.moveTo(-2,-8);
  g.lineTo(-4-8*tension,0);g.lineTo(-2,8);g.stroke();
  box(-5-tension*8,0,19,1,'#fdde8c');box(13-tension*8,-1,3,3,'#fff')
 }
 if(f===7&&tension)box(9-tension*13,-1,4,3,'#ffd56b');
 g.restore()
}
Object.assign(sprites,{
 hunter:['.............y...','...........yyg...','.........yygg....','......ggggg......','....ggyygggg.....','...ggbbbbbggg....','..ggbkkkkkkbgg...','.ggbkFkkkFkbbgg..','ggbbkykkkykbbggg.','.ggbbbkkkbbbggg..','..rrggyygggrrr...','.rrbbbbgbbbbrrr..','rrbbbbgggbbbbrrr.','rrbbdbgfgbdbbrrr.','rbbbdbgggbdbbbbr.','rbbddbbbbbddbbbr.','rbddd.....dddbbr.','...bbb...bbb.....','...ddd...ddd.....'],
 medic:['....wwwwwww....','..wwwwrswwwww..','.wwwrrrsrrrwww.','.wwwwwrswwwwww.','wwwwwwrswwwwwww','aaaaaaaaaaaaaaa','.abkkkkkkkkkba.','.abkCCkkkCCkba.','.abkkkkkkkkkba.','..awwwwwwwwwa..','..llwwwwwwwll..','.awllmmmmmllwa.','awwwwllgllwwwwa','aadwwwwgwwwwdaa','dddwwwwgwwwwddd','...awwwawwwa...','..laaawwaaall..','...ddd...ddd...','...aaa...aaa...'],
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
 const {x,y,kind:k,used}=o;let c=k==='weapon'?'#69dfff':k==='hire'?'#79fff2':k==='chest'&&o.q?inks[o.q]:k==='talent'?inks[o.q||0]:k==='drop'?inks[o.weapon.q]:'#ffca65';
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
  box(x-11,y-10,22,6,o.q===4?'#aa581c':o.q===3?'#632db2':'#235ea3');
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
 const color=toBoss(d)?'#ffca51':here.guide===d.to?'#85ff95':link?'#62ceef':'#97b4e8';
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
 if(stage!==12&&!inHall())for(let d of here.doors){
 const x=clamp(d.x===1?674:d.x===-1?46:412,camX+34,camX+446),y=clamp(d.y===1?357:d.y===-1?77:178,camY+42,camY+250);
 const txt=bossLocked(d)?'首领房 · 还差'+(11-progress())+'室':toBoss(d)?(d.to===bossRoom?'⚠ 首领房':'前往首领房'):here.guide===d.to?(rooms[d.to].seen?'捷径 · 前行':'推荐路线'):rooms[d.to].seen?'返回 '+rooms[d.to].title:'支路';
 if(!rooms[d.to].seen)for(let i=0;i<15;i++){
 let xx=d.x?360+d.x*(352+6*sin(age+i)):336+i*3,yy=d.y?(d.y<0?56:376)+5*sin(age+i):190+i*3;
 glow(xx,yy,13,'#91adc947')
 }
 const tint=bossLocked(d)?'#ff8676':toBoss(d)?'#ffcf60':here.guide===d.to?'#85ff95':rooms[d.to].seen?'#acc4ea':'#62ceef';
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

