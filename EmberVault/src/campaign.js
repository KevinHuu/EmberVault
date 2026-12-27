const progressKey='emberClearedChapters';
function readClears(){
 try{
 const count=Number(localStorage.getItem(progressKey));
 if(Number.isInteger(count)&&count>=0&&count<=5)return count
 }catch{}
 return 0
}
let completedMaps=readClears(),progressSaved=true;
function isOpen(n){
 return Number.isInteger(n)&&n>=1&&n<=5&&n<=completedMaps+1
}
function finishChapter(){
 if(!isOpen(chapter)||stage!==12||progress()!==12||!here.done||p.hp<=0)return;
 completedMaps=Math.max(completedMaps,chapter,readClears());
 try{localStorage.setItem(progressKey,String(completedMaps));progressSaved=true}
 catch{progressSaved=false}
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
 const n=i+1,locked=!isOpen(n),won=n<=completedMaps;
 const title=locked?'尚未解锁':lords[n];
 const hint=locked?'通关「'+areas[i]+'」':won?'已通关 · 再次挑战':['熔岩地刺','极寒冰阵','日冕灼印','毒蕈孢子','时空裂隙'][i];
 return '<button class="region" id="area'+n+'" '+(locked?'disabled':'')+' style="--hue:'+(locked?'#94a8c2':regionColors[n])+'"><canvas width="108" height="90"></canvas><b>'+roman[n]+' '+name+'</b><span>'+title+'</span><small>'+hint+'</small></button>'
}
