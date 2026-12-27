// Progress exists only between the beginning and the end of one run.
try{localStorage.removeItem('emberClearedChapters')}catch{}
function discardRun(){
 lab=null;eliteDeck=[];
 p=ally=here=near=menuItem=lock=null;
 rooms=[];mobs=[];shots=[];hazards=[];portals=[];choices=[];fx=[];texts=[];traces=[];
 chapter=1;carried=false;cleared=false;
 stage=room=kills=score=time=session=finish=0
}
function drawPadlock(){
 box(0,0,108,90,'#060c1cc4');
 glow(54,44,34,'#637a9d55');
 box(42,28,24,22,'#050c1a');box(45,25,18,25,'#050c1a');
 box(45,30,18,17,'#a1b5cd');box(48,27,12,4,'#d4e6ff');
 box(49,32,10,12,'#0f182a');box(37,40,34,25,'#060c18');box(40,43,28,19,'#637a99');
 box(40,43,28,3,'#c3d4ec');box(40,59,28,3,'#364763');
 box(50,48,8,6,'#0b1327');box(52,52,4,6,'#0b1327')
}
function regionCard(name,i){
 const n=i+1,locked=n!==1;
 const title=locked?'本局第 '+n+' 关':lords[n];
 const hint=locked?'解锁 · '+skills[i].name:'开始 · 翻滚';
 return '<button class="region" id="area'+n+'" '+(locked?'disabled':'')+' style="--hue:'+(locked?'#94a8c2':regionColors[n])+'"><canvas width="108" height="90"></canvas><b>'+roman[n]+' '+name+'</b><span>'+title+'</span><small>'+hint+'</small></button>'
}
