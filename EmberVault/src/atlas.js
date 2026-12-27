function toggleAtlas(){
 if(mode==='atlas'){show('play');return}
 if(mode!=='play'||finish)return;
 let content='<h1>'+areas[chapter]+' · 地图</h1><div class="atlas">';
 for(const o of discovered()){
 const color=o===here?'#ffcf67':o.done?'#7dedcc':'#91a7c3';
 const state=o===here?'所在位置':o.done?'已探索':'战斗中';
 const items=o.done?o.items.filter(v=>!v.used).map(v=>({drop:'武器掉落',weapon:'武器箱',chest:'宝箱',talent:'天赋',hire:ally?'升级':'佣兵'})[v.kind]).join(''):'';
 const exits=o.doors.filter(d=>!rooms[d.to].seen).length;
 const detail=o.done?[items,exits?exits+' 个雾口':''].filter(Boolean).join(' · ')||'已搜完':'战斗中';
 const edges=o.doors.filter(d=>rooms[d.to].seen&&d.to>o.id).map(d=>'<i class="'+(d.x===1?'east':d.x===-1?'west':d.y===1?'south':'north')+'"></i>').join('');
 content+='<div class="tile '+(o===here?'current':'')+'" style="grid-column:'+(o.col+1)+';grid-row:'+(o.row+1)+';--ink:'+color+'">'+edges+'<small>'+state+(o.hearts.length?' <em style="color:#ff718e">♥</em>':'')+'</small><b>'+o.title+'</b><span>'+detail+'</span></div>'
 }
 show('atlas',content+'</div><p>已清空 '+progress()+' / 12　·　绿色箭头进入迷雾，蓝色箭头原路返回</p>'+btn('exitAtlas','返回冒险'));
 $('#exitAtlas').onclick=toggleAtlas
}
$('#mapToggle').onclick=toggleAtlas;
