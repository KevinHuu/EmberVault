const newNames=[
 '流砂营地 黄铜甬道 风蚀石窟 双子神龛 蛇纹井 灼日祭场 琥珀沙丘 断矛石林 翠玉河床 无影碑廊 流金沙殿 星盘密室 日蚀之门',
 '萤火渡口 虹菌浅滩 眠花湿地 毒蕈温室 幽光水潭 翡翠洞窟 树心巢室 腐木栈道 浮藻湖 幻蝶草甸 藤根密道 孢子之森 万花深渊',
 '星轨驿站 齿轮夹层 月相大厅 沙漏密室 停摆回廊 微光机库 逆时庭院 虚空熔井 群星穹顶 引力长阶 零点祭坛 日晷机房 永恒之钟'
].map(s=>s.split(' '));
function titlesFor(){return chapter===1?names:chapter===2?polarNames:newNames[chapter-3]}
function expandFloor(){
 // Expand only the interior of the room so the walls stay aligned with the doorways.
 const floor=document.createElement('canvas');floor.width=720;floor.height=390;
 const c=floor.getContext('2d');c.imageSmoothingEnabled=false;
 for(let [x,w,u,a] of [[0,14,0,14],[14,572,14,692],[586,14,706,14]])
 for(let [y,h,v,b] of [[0,58,0,58],[58,257,58,317],[315,15,375,15]])c.drawImage(ground,x,y,w,h,u,v,a,b);
 return floor
}
function realmLayout(id){
 if(!id)return [[105,105],[495,105],[105,264],[495,264]];
 const list=[
 [[118,110],[482,110],[118,260],[482,260],[220,185],[380,185]],
 [[100,170],[500,200],[189,115],[411,255],[222,245],[378,125]],
 [[88,120],[512,120],[88,252],[512,252],[280,115],[320,255],[183,185],[417,185]],
 [[122,104],[478,266],[102,257],[498,113],[206,157],[394,213],[248,263],[352,107]]
 ];
 return list[(id+chapter+ri(0,1))%4]
}
const realmPalette=[
 ['#382539','#604032','#724b36','#875c3d','#b88149','#ffd47a','#267c74','#ffe382','#175153'],
 ['#081f30','#12353f','#16434a','#1c5050','#388678','#80e2a4','#2dac9f','#7fffd1','#184b5a'],
 ['#120f2a','#212042','#29234e','#362d61','#614985','#c193e9','#8466bf','#ffb3ee','#4f447b']
];
function cog(x,y,r,n,c,b,a=0){
 for(let j=0;j<n;j++){
 let t=j*TAU/n+a;
 g.save();g.translate(x,y);g.rotate(t);box(r*.75,-r*.14,r*.43,r*.28,c);g.restore()
 }
 ellipse(x,y,r,r,c);ellipse(x,y,r*.72,r*.72,b);
 for(let j=0;j<6;j++){
 g.save();g.translate(x,y);g.rotate(j*TAU/6+a);box(0,-1,r*.8,2,c);g.restore()
 }
 ellipse(x,y,r*.28,r*.28,c);ellipse(x,y,r*.14,r*.14,b)
}
function mushroom(x,y,r,c){
 box(x-2,y-r,4,r,'#a2d9ba');box(x,y-r,2,r,'#389889');
 for(let i=0;i<=r;i++){let w=round(Math.sqrt(r*r-i*i));box(x-w,y-r-i,2*w+1,1,i<2?'#112c44':i<4?'#295375':c)}
 box(x-r*.42,y-r*1.7,3,2,'#dbfff2');box(x+r*.3,y-r*1.45,2,2,'#fff4df');glow(x,y-r,2*r,c+'44')
}
function obelisk(x,y){
 masonry(x-11,y-5,22,10,4);box(x-8,y-25,16,22,T[1]);box(x-7,y-25,7,21,T[4]);box(x,y-25,7,21,T[3]);
 for(let j=0;j<8;j++)box(x-j,y-33+j,2*j+1,1,j<5?T[5]:T[4]);
 for(let i=0;i<3;i++){box(x-3,y-22+6*i,6,2,T[8]);box(x-1,y-21+6*i,2,3,T[7])}
 box(x-9,y-26,18,2,T[5]);box(x-9,y-6,18,2,T[5])
}
function realmBackdrop(){
 const sand=chapter===3,grove=chapter===4;T=realmPalette[chapter-3];g=ground.getContext('2d');
 box(0,0,600,330,T[0]);
 for(let i=0;i<550;i++)box(ri(1,598),ri(20,58),ri(1,3),1,pick([T[4],T[1],T[7]]));
 for(let j=0;j<13;j++)for(let i=-1;i<=24;i++){
 let x=i*26+(j%2&&chapter!==5?13:0),y=55+j*22;
 if(sand){
 box(x,y,25,21,pick([T[1],T[2],T[2]]));box(x+1,y,23,1,T[3]);
 if(Math.random()<.18){box(x+8,y+9,10,2,T[3]);box(x+11,y+5,4,10,T[3])}
 }else if(grove){
 ellipse(x+13,y+11,17,14,pick([T[1],T[2]]));ellipse(x+6,y+4,6,2,T[3]);
 for(let k=0;k<3;k++)box(x+ri(2,19),y+ri(4,16),ri(2,6),1,T[3])
 }else{
 box(x,y,25,21,T[1]);box(x+1,y+1,23,19,pick([T[1],T[2]]));box(x+2,y+1,21,1,T[3]);
 for(let h of [2,21])box(x+h,y+17,2,2,T[3]);
 if((i+j)%4===0){box(x+5,y+10,15,1,T[3]);box(x+12,y+4,1,13,T[3]);box(x+11,y+9,3,3,T[4])}
 }
 }
 for(let j=0;j<1900;j++)box(ri(10,590),ri(57,315),ri(1,3),1,pick([T[3],T[1]]));
 if(sand){
 for(let k=0;k<16;k++){g.save();g.translate(300,185);g.rotate(k*TAU/16);
 for(let u=0;u<32;u++){let w=round((32-u)*.17);box(31+u,-w,1,w*2+1,k%2?T[3]:T[4])}g.restore()}
 ellipse(300,185,29,29,T[4]);ellipse(300,185,25,25,T[3]);ellipse(300,185,19,19,T[2]);
 for(let x of [70,530])for(let y=62;y<313;y+=16){box(x-6,y,12,15,T[8]);box(x-5,y+2,10,1,T[6]);box(x-1,y+6,3,3,T[4])}
 }else if(grove){
 for(let k=0;k<8;k++){let a=k*TAU/8;for(let j=0;j<50;j++){
 const w=sin(j*PI/50)*7;ellipse(300+j*cos(a),185+j*sin(a),w,w,T[3])}}
 for(let k=0;k<170;k++){let x=ri(20,579),y=pick([ri(60,89),ri(285,315)]);ellipse(x,y,5,3,T[8]);box(x,y-2,2,1,T[4])}
 }else{
 cog(300,185,48,16,T[3],T[1]);for(let k=0;k<60;k++){let a=k*TAU/60;box(300+63*sin(a),185-63*cos(a),k%5?1:3,k%5?1:3,T[4])}
 for(let x of [150,450])for(let y of [98,270])cog(x,y,20,10,T[3],T[2])
 }
 for(let x=0;x<600;x+=20)for(let y of [45,315]){masonry(x,y,20,15,3);box(x+2,y+5,16,2,T[6]);box(x+8,y+4,4,4,T[5])}
 for(let x of [0,586])for(let y=42;y<320;y+=20)masonry(x,y,14,20,3);
 for(let x of [44,133,225,375,467,556]){
 if(sand)obelisk(x,53);
 else if(grove){mushroom(x,53,12,'#5eeec2');mushroom(x-12,55,7,'#e886fc');for(let i=0;i<8;i++)ellipse(x+12+sin(i)*2,42+i*3,2,3,T[6])}
 else{cog(x,41,14,10,T[4],T[0]);box(x-2,39,4,4,T[7])}
 }
 for(let b of blocks){
 const x=b.x+12,y=b.y+14;
 ellipse(x,y+4,18,6,'#05081799');masonry(x-13,y-8,26,13,3);masonry(x-12,y-12,24,9,4);
 if(sand)obelisk(x,y-6);
 else if(grove){mushroom(x,y-4,13,'#37d8cb');mushroom(x-9,y,8,'#ec70dc');mushroom(x+8,y+1,6,'#b9f785')}
 else{box(x-10,y-26,20,20,T[0]);cog(x,y-16,11,8,T[5],T[1]);box(x-2,y-18,4,4,T[7])}
 }
 g=ctx
}
function realmLight(){
 for(let i=0;i<43;i++){
 const x=(i*71+session*(chapter===3?22:4))%590,y=54+((i*37+session*8)%304);
 if(chapter===3)box(x,y,5,1,'#ffd58d5a');
 else if(chapter===4){glow(x,y,6,'#77ffae62');box(x,y,1,1,'#fff986')}
 else{box(x,y,1,3,'#efafff8d');box(x-1,y+1,3,1,'#efafff8d')}
 }
 if(!room)for(let x of [180,420]){
 let y=205+sin(age*2)*3;glow(x,y,32,T[7]+'55');
 if(chapter===3){ellipse(x,y,16,16,T[7]);ellipse(x+4,y-4,14,14,T[0])}
 else if(chapter===4)mushroom(x,y+14,17,'#72eeac');
 else cog(x,y,19,12,T[5],T[1],age*.46)
 }
}
// Compact mirrored pixel masks. Each biome has its own four-tone ramp.
const masks={
 jackal:'Y.......|YW.....Y|YMY...YW|.YMY.YWM|.MYWYYMM|.YMMkkkM|.Ykkffkk|..MMkkWW|...YYMkk|..YMYWWY|.WYMkMMM|.MY..YY.',
 scarab:'.......Y|..W...YY|..YY..WM|.M.YYYYM|..YMMMMk|YYMYWYMk|..MYWWYk|YYMYWYYk|..MYMYMk|.YYMMYMM|.Y..MMM.',
 sentry:'.......W|......WY|Y....WYY|YY..YMMM|.YWWYkkk|..YMkffW|.YWWYkkk|YY..YMMM|Y....WYY|......WY|.......W',
 asp:'....YYYY|...YWWYY|..YMMkkk|..YMkffk|...YYMkk|.....YWW|......MY|..YY..YM|.YMMYYYY|YMYWWMMM|.YMYYYYY',
 priest:'.......W|......WY|....YYYW|...YMMYM|..YWWWWW|..Ykkkkk|..YMkffk|..YMMkkk|...YYWWY|.YYMMYYM|.YWMYMMY|YMMMYWWY|YMYMMMMM|..YYMMMM',
 sun:'.......W|..Y...WW|...YYYYY|..YWWMMM|..YWYkkk|WWYYkffW|..YWYkkk|..YWWMMM|...YYYYY|..Y...WW|.......W',
 cobra:'...........W|...W......WY|..YY..Y..WYY|.WY..YWYYMMM|.YY.YMWYYYWW|.YMYMMMMYWWY|..YYkffkkMYM|..MYkWWfkkkk|..YMMkkkYYYY|...YYMWWWkkk|...MYMYWkffk|....YMMMkffk|.....YYMYkkk|.YYY..YMYWWY|YMMYY.YMMYYM|YYWMMYYMYMMY|.YMMMWWYYMMY|...YYYYYMMMM',
 mantis:'..Y.....|...Y..YW|.W..YYYR|.WY.YWWY|.WY.Ykkk|.YM.YkfW|..YM.MYM|...YYWMM|.YY..YWM|Y..YY.MM|...M...Y',
 pod:'......WW|....WYRY|..WYYRRY|.WYYYYYY|WYRYWWYY|YYYRYYYY|.MMMMMMM|...WkkkW|...Wkfkk|...YWWMM|..MM..YY',
 moth:'W.......|YW..Y...|YYW..Y..|YRYY..WW|YYRYY.YM|.YYYYkkf|..MMYMYM|.YRYM.YW|.YYM..YM|.M.....Y',
 vine:'Y.....WW|YY...YYY|.YM.YRYR|..Y.YYYW|..M.Mkkk|Y..MMkfW|.YY..MYM|...Y..YM|..Y.MMYY|.YMYYMYY|..M..YM.',
 pollen:'.....Y..|.Y....YW|..Y.YYYY|.YYWYYMM|.YYRYkkk|..YYMkfW|.YRYMkkk|..MYMYYM|....Y.YM|...M..Y.',
 bell:'....R..Y|...RWYYW|..YYWWYY|.WYYYRYR|.YYYYYYY|..YMMkkk|YYYYMkff|.M..YMMM|..M.Y.YM|.Y.Y..MY|...R.Y.Y',
 bloom:'.....W.....W|.W..WY....WY|.YW.WYY..WYB|.YYWYRYW.YRY|..YYYRRYYRYM|...YYRYMMYMM|..WWYMkkkYWW|.WYRMkkffkkY|.YYMYkfWWffk|..YMYMkkkkkk|...MYYWWYYWW|..YYMMYWWMMY|.WYRYMMYMWYM|.YYMMYMYYMYM|.Y..YMYYRMMY|...YYMMYMYMM|..YM..YMM.YY',
 lancer:'.....Y.W|.....YYY|..W..YMM|..WWYYYY|.Y. YWMMM|.Y..Ykff|..Y.YMMM|..YYYYWY|.WYMYMMY|.Y..YYMM|....MYYM|....YM..',
 pendulum:'......WY|......WY|......MY|....YYYY|..YYMMMM|.YMWYYMM|YMWYkkff|.YMWYYMM|..YYMMMM|....YYYY|......WY|.......W',
 gear:'......YW|..YY..YM|..YMWYYM|...YMMMY|..YYYkkk|YYMMYkfW|..YYYkkk|...YMMMY|..YMWYYM|..YY..YM|......YW',
 rook:'..YY.YY.|..WY.WYM|..YYYYYY|..YMMMMM|...Ykkff|...MYMMM|.YYYMWYY|.YMMYYMY|.YYMMYWM|..MYYYYY|.YMM..YM',
 hour:'..WWWWWW|..YYYYYY|...MWWWW|....MYWW|.....MYW|......MY|.....MYk|....MYkf|...MYMMM|..YYYYYY|..WWWWWW',
 warden:'W......Y|YW....YW|.YW..WYM|.YY.YYYM|.MY.Ykkf|..YMYkkk|.YYMMYYW|Y..YYMWY|..YYMYYM|.YMM..YM|.M...YM.',
 chronos:'W..........W|YY....W...WY|.YY..WY..WYM|..YY.YYYYYWW|..YMYMMYWWYY|...YYMMYYYYM|....MYMkkkYk|.YY.MYYkfWkk|.YMMYMMYkkkM|..WYMYMMYWWY|.YYMMYYMMYYM|YYMMMYYYWMMW|YMMYMYMYWffW|.Y.YMYMYWffW|...YYMMMWMMW|..YMM.YMYYYY|..YM..YMYMMY|..Y..YM..YM.'
};
const families=[['jackal','scarab','sentry','asp','priest','sun','cobra'],['mantis','pod','moth','vine','pollen','bell','bloom'],['lancer','gear','pendulum','rook','hour','warden','chronos']];
const realmStats={};
function defineRealm(){
 const n=chapter-3;
 const stats=[[33,46,7],[39,37,7],[44,27,7],[64,28,8],[58,25,8],[50,32,7],[3500,38,16]];
 families[n].forEach((t,i)=>realmStats['abcdefK'[i]]=[t,...stats[i]])
}
families.forEach((family,index)=>family.forEach(t=>{
 const ramp=['ygwl','mlwP','SVWP'][index];
 sprites[t]=masks[t].replaceAll(' ','').split('|').map(row=>{
 const a=row.replace(/[YMWR]/g,k=>ramp['YMWR'.indexOf(k)]);
 return a+[...a].reverse().slice(1).join('')
 })
}));
