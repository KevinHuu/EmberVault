const $=s=>document.querySelector(s),world=$('#world'),ctx=world.getContext('2d'),hud=$('#aim').getContext('2d'),spark=$('#sparks').getContext('2d');
const PI=Math.PI, TAU=2*PI, cos=Math.cos,sin=Math.sin,rand=(a,b)=>a+Math.random()*(b-a),ri=(a,b)=>Math.floor(rand(a,b+1)),pick=a=>a[ri(0,a.length-1)],clamp=(v,l,h)=>Math.min(h,Math.max(l,v)),round=Math.round;
let g=ctx;
function box(x,y,w,h,c){g.fillStyle=c;g.fillRect(round(x),round(y),round(w),round(h))}
function glow(x,y,r,c){let a=g.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,c);a.addColorStop(1,c.slice(0,7)+'00');box(x-r,y-r,r*2,r*2,a)}
function ellipse(x,y,w,h,c){g.fillStyle=c;g.beginPath();g.ellipse(round(x),round(y),w,h,0,0,TAU);g.fill()}
function logo(){
 g=$('#title').getContext('2d');let pts=new Set(),ox=3;
 function b(x,y,w,h){for(let j=y;j<y+h;j++) for(let i=x;i<x+w;i++)pts.add((j+2)*126+i+ox)}
 function step(x,y,w,h,n,dx,dy){for(let i=0;i<n;i++)b(x+dx*i,y+dy*i,w,h)}
 step(10,0,6,4,6,-2,1);step(11,0,5,4,6,2,1);b(5,10,16,3);b(11,10,4,16);b(1,15,24,3);b(7,23,6,3);step(5,19,4,3,3,-2,2);step(17,19,4,3,3,2,2);
 ox+=31;b(4,1,3,15);b(0,6,3,7);b(8,4,2,6);step(4,15,3,3,5,-1,2);step(5,15,3,3,3,1,2);b(11,1,15,3);b(11,3,4,11);b(22,3,4,7);b(14,8,12,3);step(11,13,4,5,4,-1,3);step(20,11,4,3,4,1,2);step(15,15,3,3,3,1,1);step(13,21,5,3,4,2,1);
 ox+=31;b(0,8,8,4);b(3,2,4,19);step(0,20,4,4,3,3,-1);b(10,5,4,19);b(16,0,4,20);step(9,11,4,3,6,3,-1);b(23,5,3,11);b(21,14,5,3);b(12,22,14,4);b(23,19,4,5);
 ox+=31;b(10,0,6,3);b(0,3,26,3);b(0,5,4,5);b(22,5,4,5);step(6,8,4,4,3,-2,2);b(5,11,18,3);b(11,7,4,19);b(0,17,26,4);
 for(let [dx,dy,r,c] of [[0,2,2,'#060919'],[0,3,1,'#762334'],[0,2,0,'#ce4621'],[0,1,0,'#f67b29'],[0,0,0,'']])for(const a of pts){let x=a%126,y=a/126|0;box(x+dx-r,y+dy-r,1+r*2,1+r*2,c||(!pts.has(a-126)?'#fffbd9':y<11?'#fff1bc':y<17?'#ffda7b':y<23?'#ffb542':'#ff9526'))}
 g=ctx
}
logo();
let embers=Array.from({length:82},()=>[rand(0,640),rand(0,360),rand(7,26),Math.random()]);
function menuDraw(t){
 g=spark;g.clearRect(0,0,640,360);
 for(let [x,y,s,f] of embers){let h=360-(y+t*s)%360,k=x+sin(t*f*2+y)*10+cos(h/27)*5;g.globalAlpha=Math.max(0,(.65+.35*sin(t*4+x))*h/350);glow(k,h,7,'#ff5001a0');box(k,h,1+f,1+f,'#ffad49');if(f>.85)box(k,h+2,1,2,'#f9451c')}
 g.globalAlpha=1;g=ctx
}
const sprites={hero:[
'........rrrrrrr....',
'....rrrroooooorr...',
'..rroooooyyyyoor...',
'.rrrooyyyooooooor..',
'.rrroyyrooooooooor.',
'rroooyrkkkkkkkkkor.',
'rrrroykkkkkkkkkkkor',
'.rrroykkckkkkckkkor',
'..rroykkCkkkkCkkkor',
'..rrrokkCkkkkCkkkor',
'...rrrokkkkkkkkkrr.',
'....ssrrrrrrrrrss..',
'...rsssssssssssr...',
'....rbggbbbggbr....',
'....rbdbbbbbbbr....',
'....rbbbbgggbbr....',
'....rddbbgbgbdr....',
'...rrdbbbgggbbr....']};
const colors={k:'#080d1e',r:'#a72331',s:'#ff3631',o:'#f7681b',y:'#ffe079',c:'#47edec',C:'#cdffff',b:'#62404b',d:'#343149',g:'#d28a37',a:'#919bb7',w:'#ffefd0',p:'#422057',u:'#ae54da',v:'#703899',f:'#ff3248',F:'#ffdf8a',l:'#1a9990',m:'#5ceaaf',L:'#245969'};
// Local pixel displacement gives wings, tails and clockwork different rhythms.
// Use a small number of cached poses, including the white hit frame.
const poses=new Map();
function poseOffset(name,x,y,w,h,f){
 const edge=Math.abs(2*x-w+1)/w;
 switch(name){
  case 'bat':case 'moth':case 'manta':case 'elite11':return [0,round(edge*edge*f*4)];
  case 'slime':case 'pod':return [0,round((1-y/h)*2*f)];
  case 'hound':case 'jackal':case 'imp':case 'lancer':case 'knight':
   return [y>=h-3?round(f*(x<w/2?1:-1)):0,0];
  case 'wisp':case 'bell':case 'pollen':case 'skull':case 'blink':
   return [y>h*.6?round(f*(y/h-.6)*5):0,0];
  case 'spider':case 'mantis':case 'crab':case 'elite3':case 'scarab':
   return [edge>.54?round(f*Math.sign(x-w/2)):0,edge>.7?round(1.6*f):0];
  case 'asp':case 'cobra':case 'vine':case 'elite8':case 'elite10':return [round(f*(1-y/h)*2),0];
  case 'leviathan':case 'elite5':case 'elite6':return [0,x<w*.32?round(2*f*(1-3*x/w)):0];
  case 'bloom':case 'healer':case 'king':case 'chronos':return [0,edge>.6?round(edge*f*2):0];
  default:return [0,0]
 }
}
const animatedBodies=new Set(('bat moth manta elite11 slime pod hound jackal imp lancer knight wisp bell pollen skull blink spider mantis crab elite3 scarab asp cobra vine elite8 elite10 leviathan elite5 elite6 bloom healer king chronos').split(' '));
function sprite(name,x,y,flip=false,flash=false,scale=1){
 const rows=sprites[name],w=rows[0].length,h=rows.length;
 const pose=animatedBodies.has(name)?round(2*sin(age*(name==='bat'||name==='moth'?19:9))):0;
 const key=name+':'+pose+(flash?'!':'');
 let art=poses.get(key);
 if(!art){
  art=document.createElement('canvas');art.width=w+10;art.height=h+10;
  const c=art.getContext('2d');
  for(let pass=0;pass<2;pass++)rows.forEach((row,j)=>{
   for(let i=0;i<row.length;i++)if(colors[row[i]]){
    const [u,v]=poseOffset(name,i,j,w,h,pose/2);
    c.fillStyle=pass?(flash?'#fff8d5':colors[row[i]]):'#090d1f';
    c.fillRect(i+u+4+pass,j+v+4+pass,pass?1:3,pass?1:3)
   }
  });
  poses.set(key,art)
 }
 g.save();g.translate(round(x),round(y));g.scale(flip?-scale:scale,scale);g.imageSmoothingEnabled=false;
 g.drawImage(art,-(w>>1)-5,-h-5);g.restore()
}
const ground=document.createElement('canvas');ground.width=600;ground.height=330;
const themes=[
 ['#1a2439','#293750','#2d3d56','#34475f','#4e6075','#61798b','#096066','#32dec4','#124547'],
 ['#241c37','#3b3051','#413454','#4b405e','#63537a','#826c98','#592d70','#df85ff','#3b2552'],
 ['#291e31','#402f40','#493546','#513e4c','#694f5d','#85626a','#a03331','#ff913c','#592837']];
let T;
function masonry(x,y,w,h,v){
 box(x,y,w,h,'#101423');box(x+1,y+1,w-2,h-2,T[v]);box(x+2,y+1,w-4,1,T[v+1]);box(x+1,y+h-3,w-2,2,T[Math.max(0,v-1)]);
}
function backdrop(){
 T=themes[Math.floor(room/5)];g=ground.getContext('2d');
 box(0,0,600,330,'#090e1e');
 for(let j=0;j<14;j++)for(let i=-1;i<30;i++){
 let x=i*20+(j%2)*10,y=54+j*19;
 box(x,y,20,19,T[0]);box(x+1,y+1,19,18,T[pick([1,1,2,2,2])]);box(x+2,y+1,ri(5,17),1,T[3]);
 for(let k=0;k<6;k++)box(x+ri(2,17),y+ri(3,16),ri(1,3),1,pick([T[1],T[3]]));
 if(Math.random()<.23){let s=ri(5,15);for(let l=0;l<ri(3,7);l++){box(x+s,y+l*2,2,2,T[0]);s+=pick([-2,1,2])}}
 }
 for(let i=0;i<450;i++){let a=i*TAU/450;for(let r of [43,39,21])box(300+cos(a)*r,185+sin(a)*r*.82,2,1,T[3]);if(i%15===0)box(300+cos(a)*34,185+sin(a)*28,2,2,T[4])}
 for(let d=-15;d<=15;d++){box(300+d,185-(15-Math.abs(d)),2,2,T[3]);box(300+d,185+15-Math.abs(d),2,2,T[3])}
 box(0,54,600,10,'#070d203f');box(0,54,600,5,'#080d2177');
 for(let i=0;i<30;i++)for(let j=0;j<3;j++)masonry(i*22-j%2*11,28+j*9,22,10,ri(1,3));
 for(let x of [0,586])for(let y=35;y<328;y+=17)masonry(x,y,14,17,ri(2,3));
 for(let x=0;x<600;x+=20)masonry(x,315,20,15,ri(2,3));
 for(let x of [29,120,198,260,340,402,480,571]){
 masonry(x-7,28,14,26,3);masonry(x-9,49,18,8,4);masonry(x-10,28,20,7,4);
 }
 for(let x of [84,160,225,375,440,516]){
 box(x-8,29,16,21,T[8]);box(x-6,30,12,20,T[6]);for(let i=0;i<7;i++)box(x-i,50,2*i+1,7-i,T[6]);
 for(let i=-4;i<=4;i++)box(x-Math.abs(i)/2,42+i,Math.abs(i)+1,1,T[7]);
 box(x-10,31,20,2,'#bc8651');
 }
 if(!room){
 for(let x of [277,319])masonry(x,28,6,29,3);
 box(283,29,36,24,'#132943');box(284,31,34,20,'#24445b');
 for(let i=0;i<11;i++)box(289+ri(0,21),ri(33,48),1,1,'#9ad6d1');
 }
 for(let i=0;i<165;i++){let x=ri(14,585),y=pick([ri(58,67),ri(307,314),ri(67,305)]);if(y>67&&y<307)x=pick([ri(15,21),ri(576,585)]);box(x,y,ri(2,6),ri(1,3),T[0]);box(x,y,2,1,T[4]);if(i%4===0){box(x,y-4,2,5,T[8]);box(x-2,y-2,2,3,T[6]);box(x+1,y-5,1,2,T[6])}}
 for(const b of blocks){let {x,y,w,h}=b;box(x-3,y+4,w+6,h+2,'#050b1b70');masonry(x,y-2,w,h+2,2);masonry(x+2,y-9,w-4,h+5,3);masonry(x-1,y-10,w+2,h-3,4);box(x+3,y-7,w-6,h-10,T[3]);for(let s=-4;s<=4;s++){box(x+w/2+s,y+h/2-9+Math.abs(s),2,1,T[5]);box(x+w/2+s,y+h/2-1-Math.abs(s),2,1,T[0])}
 box(x+w/2-1,y+h-7,3,4,T[7]);for(let i=0;i<7;i++)box(x+ri(-1,6),y-ri(2,10),ri(1,4),ri(2,6),pick([T[6],T[8]]))}
 let vign=g.createRadialGradient(300,180,68,300,180,332);vign.addColorStop(0,'#08112b00');vign.addColorStop(.68,'#06091b16');vign.addColorStop(1,'#03051599');box(0,0,600,330,vign);
 g=ctx
}
function flames(t){
 for(let [x,y] of [[54,45],[183,45],[243,45],[357,45],[417,45],[546,45],[9,185],[590,185],[9,92],[590,92],[9,270],[590,270]]){
 if(y===185&&here.doors.some(d=>d.x===(x<240?-1:1)))continue;
 box(x-2,y,5,9,'#191329');box(x-4,y,9,3,'#cb803f');glow(x,y-2,30,'#ff75345a');
 for(let s=-3;s<=3;s++){let h=round(10-2*Math.abs(s)+sin(t*13+x+s)*2);box(x+s,y-h,1,h,'#ff6825');if(Math.abs(s)<3)box(x+s,y-h+3,1,h-3,'#ffd349')}
 box(x-1,y-4,3,4,'#fffcc0');box(x+sin(t*6+x)*3,y-10-(t*12+x)%9,1,2,'#ffbf4d')
 }
}
