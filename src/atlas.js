function toggleAtlas(){
 if(lab)return;
 if(mode==='atlas'){show('play');return}
 if(mode!=='play'||finish)return;
 let content='<h1>'+areas[chapter]+' · 地图</h1><div class="atlas">';
 for(const o of discovered()){
 const boss=o.id===bossRoom;
 const color=boss?'#ff8370':o===here?'#ffcf67':o.done?'#7dedcc':'#91a7c3';
 const state=boss?'第 12 室 · 首领':o===here?'所在位置':o.done?'已探索':'战斗中';
 const items=o.done?o.items.filter(v=>!v.used).map(v=>({forge:'附魔台',drop:'武器掉落',weapon:'武器箱',chest:v.q?grades[v.q]+'精英箱':'宝箱',talent:'天赋',hire:ally?'升级':'佣兵'})[v.kind]).join(''):'';
 const exits=o.doors.filter(d=>!rooms[d.to].seen&&d.to!==bossRoom).length;
 const detail=boss&&!o.seen?(progress()<11?'封印 · 还差 '+(11-progress())+' 室':'已开启'):o.done?[items,exits?exits+' 个雾口':''].filter(Boolean).join(' · ')||'已搜完':'战斗中';
 const edges=o.doors.filter(d=>visibleRoom(rooms[d.to])&&d.to>o.id).map(d=>'<i class="'+(d.x===1?'east':d.x===-1?'west':d.y===1?'south':'north')+'"></i>').join('');
 content+='<div class="tile '+(o===here?'current':'')+'" style="grid-column:'+(o.col+1)+';grid-row:'+(o.row+1)+';--ink:'+color+'">'+edges+'<small>'+state+(o.hearts.length?' <em style="color:#ff718e">♥</em>':'')+'</small><b>'+(boss?lords[chapter]:o.title)+'</b><span>'+detail+'</span></div>'
 }
 show('atlas',content+'</div><p>已清空 '+progress()+' / 12　·　'+(here.id===bossRoom?'首领战进行中':progress()===11?'沿金色箭头前往首领房':'清空 11 间普通房后解锁首领房')+'</p>'+btn('exitAtlas','返回冒险'));
 $('#exitAtlas').onclick=toggleAtlas
}
$('#mapToggle').onclick=toggleAtlas;

function warnBoss(door){
 const tips=['','留意火球扇形弹幕，绕掩体躲避。','冰浪会折返，留出第二次闪避的空间。',
  '蛇皇沿沙线突进，向侧面翻滚。','孢子会分裂，找到花环的缺口。','停滞的弹幕会突然加速，避开它的轨迹。'];
 const entrance={x:p.x,y:p.y};
 p.x=360+door.x*307;p.y=215+door.y*123;p.roll=0;
 roomCamera();findNear();
 show('bossGate','<h1>首领房 · '+lords[chapter]+'</h1><canvas id="bossPortrait" width="84" height="48"></canvas>'+
  '<p>第 12 室 · '+titlesFor()[12]+'　｜　进入后封门<br>'+profileText(bossProfiles[chapter])+'　'+relation({boss:true,profile:bossProfiles[chapter]},p.weapon.element)+'<br>'+tips[chapter]+'</p>'+
  '<div class="row controls">'+btn('prepare','先去整备',false)+btn('challenge','挑战首领')+'</div>');
 g=$('#bossPortrait').getContext('2d');
 glow(42,24,23,regionColors[chapter]+'66');
 sprite(['king','leviathan','cobra','bloom','chronos'][chapter-1],42,43,false,false,2);
 g=ctx;
 $('#prepare').onclick=()=>show('play');
 $('#challenge').onclick=()=>{
  Object.assign(p,entrance);enter(bossRoom);show('play')
 }
}
