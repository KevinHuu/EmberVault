() => {
 const check=(ok,msg)=>{if(!ok)throw Error(msg)};
 for(const options of trails)for(const path of options){
  const tiles=Array.from(path,h=>parseInt(h,16));
  check(tiles.length===13&&new Set(tiles).size===13,'duplicate tile');
  for(const [i,n] of tiles.entries())if(i){
   const a=tiles[i-1];
   check(Math.abs(n%4-a%4)+Math.abs((n>>2)-(a>>2))===1,'broken path '+path)
  }
 }
 check(guns.length===72&&new Set(guns.map(w=>w.trait)).size===72,'weapon traits');
 check(new Set(frames.flat().map(f=>f.split('|')[0])).size===72,'weapon outlines');
 check(new Set(Object.values(sprites).map(rows=>rows.join('|'))).size===Object.keys(sprites).length,'duplicate sprite');
 for(const [i,n] of [3.4,4.8,2.9,5.6,5.2,1.65,2.4,2.1].entries())
  check(Math.abs(deviationDegrees[i]-n*1.3)<.00001,'drift '+i);
 for(const [i,n] of [32,47,122,109,43,35,21,64,91,70,36,62,51,34,50,98].entries())
  check(guns[6+8*(i>>1)+i%2].dmg===round(n*.7),'bow damage '+i);
 const random=Math.random;
 try{
  for(const [i,w] of guns.entries()){
   applyPractice({gun:i,target:'group',talents:[],skill:0,safe:true});
   check(p.weapon.q===w.q,'practice quality '+w.name);
   blocks=[];Math.random=()=>.5;
   for(let j=0;j<420;j++)step(1/120);
   draw();check(lab.total>0,'no hits '+w.name);Math.random=random
  }
 }finally{Math.random=random}
}
