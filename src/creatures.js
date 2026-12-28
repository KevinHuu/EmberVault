// Hand-drawn pixel masks. A leading > marks a full, asymmetric side view.
// Otherwise each row includes the center pixel and mirrors to the right.
Object.assign(colors,{
 H:'#2267ad',J:'#19b6da',Q:'#cdfbff',X:'#ffd541',U:'#8e4122',Z:'#f99237',
 T:'#f85ba2',h:'#b4357d',j:'#80e85c',n:'#91fddc',D:'#40418a',G:'#967ce9',
 E:'#ffcb87',Y:'#fffcca',R:'#ed5078',K:'#19213f'
});
function mask(type,rows){
 const side=rows.startsWith('>');
 const pixels=(side?rows.slice(1):rows).split('|');
 const width=Math.max(...pixels.map(row=>row.length));
 sprites[type]=pixels.map(row=>{
  const left=row.padEnd(width,'.');
  return side?left:left+[...left].reverse().slice(1).join('')
 })
}
// Starport: finned gliders, diving machines and translucent ice.
mask('hound','>...........Q..Q|....Q..Q..JQ.JQ|Q..JQ.JQ.JJJJJJJ|JQJHIJIJJHHQHHHHQ|.HHHHHHHHHHHXXHHJ|..HJJJJJJJHHHJJQQ|..JHHHHHHJJJJ..H|.JH....HJ..JH.|QJ....QJ...QJ')
mask('manta','Q........|JQ......Q|JJQ....QI|.HJJQQQJI|.HHJJJJHH|..HIIHHkP|...HHIHHk|.....HHIJ|.......HJ|........Q')
mask('orb','......Q|.Q...JI|..J.HJJ|...HJJH|Q.HJIIQ|JJHHkPQ|.HJHkPP|..HHJkk|..J.HIJ|.Q...HJ|......I')
mask('crab','Q..Q.....|JIJQ....Q|JHHJ..Q.J|.HJ...JJJ|..HHJJJHH|...JIHHkX|..HHIHHkk|.J..HJQQJ|Q..J..HH.|..Q..Q...')
mask('drill','.....Q|....JI|...JIH|..QJIJ|..HJIJ|.HHJIH|QHHHHH|.JIQII|.HHkPP|..HJJJ|.J.HHH|Q..J.J')
mask('prism','......Q|.....QI|....QIJ|...QIJH|..QIJHH|.QIJHHI|QIHHHIQ|.HIJHPQ|..HIJHH|...HIJJ|....HIJ|.....HI|......Q')
mask('blink','>......Q....P...|.....QJ...PP...|.P..JHJ..PP..Q.|.PPJHHHQIH..JJ.|..HHHHHJJHHHJ..|...HkQQQkkHH...|Q..HkPPPQkH..Q.|.J..HHHHHH..J..|.....JHHH......|...I.....J....P|..Q.......I....')
mask('hive','...Q...Q|..QJQ.QI|.QIHJJJH|.HIJJHHJ|HJHHkPQH|HHIJHHHH|.HJHHJJJ|HJJQJHHH|HJHHHkPI|HHJHHkkk|.IIJHHHH|.HJ...HJ|QJ...QJI')
mask('leviathan','>..Q...........Q...Q.....|..IQ.....Q...JI..IQ...Q.|Q.HJQ...JI..JIJ.JJQ..QQ.|IQ.HJQ.JJIJJQQIJIIJJQJH.|.JQHHJJQQIIIIJJJJJJHHHH.|..HHJQIJJJJJHHHHHHHJJJJQ|...HHJJJHHHHHkkkHHHHHHHJ|...JHHHHHHHHHkPXQHHHHHHH|..JIHHJJJHHHHHkkHHHHJJJJ|.QIHHHJIIIJJHHHHJJQQQQQQ|QIH..HHJHHIIJJQQQHHHHHH.|Q....JHHHHHHHHHJIIIQ....|....QI..HHIJJHHHJQ......|...QI....HJQQJJ.HJQ.....|...Q......JQQ....HHQ....|..........Q.......HQ....')
// Sun temple: long animal profiles, turquoise inlays and engraved gold.
mask('jackal','>...........X..X|..........ZX.ZX|..........ZZZZU|.......c..UUUUUU|.X....cccUUXkQkkU|.ZX..ccUUccUUUZZX|..UZZUUUUUcXXU...|...UUUUUUUUc.....|...ZUUUUUUU......|..ZU..U..ZU......|.XU....U..XX.....')
mask('scarab','...X...X|..Z..c.X|...UXZZZ|Z..XXUcU|.ZZZcccU|..UZcllU|.ZZUlllX|Z..UcllZ|..ZZUccU|.Z..UZZZ|X....UUU')
mask('sentry','......X|.....XQ|....XXZ|....ZZU|Z..UUUU|.XXXXXZ|..Zkkkc|..UZkkQ|..UZZZU|..ZcUcU|.XXXZZZ|.UUUUUU')
mask('asp','>........XXXXXX..|.......XZUUUUZZ.|......XUckQkUUUX|......ZUUkUUXX..|..X....ZZZcU...R|..ZX....ZccU....|...UZZ..UZcU....|....UUUUUZZU....|..XZZcUXZUZZZX..|.ZUUUUZZZUUUUUZ.')
mask('priest','.....X.X|..X..XXX|..Z.cZZZ|.ZX.Xccc|.Z..ZUUU|.Z..UkYk|.X..Zkkk|.ZZXXcXc|..ZUZUcc|..Z.ZZUU|..Z.XcXc|..ZXUUUU|..ZXXXZZ')
mask('sun','X...X...X|.Z..Z...Z|..Z...XXX|....XZUUU|.X.XZUccc|..UZZckkk|...XUckYQ|XZ.XUckkk|...XZUccc|..Z.ZXUUU|.X....XZX|.....Z..Z|....X...X')
mask('cobra','....X......X|...XX..X..XX|..XZ..ZX.XXX|.XZZXXZZXccc|XZZcccZXUZZZ|XUccUUZZXUUU|ZUllZXXUkkYk|.ZUccZUUkkQX|..XUllZUZZkk|...XUcUZUQkk|....ZUccUQkk|.....XXUUckk|......UZZUcc|...XZZZUZZUU|.XZcccZUUZZZ|.UUUUUZZUUUU')
// Tidal forest: translucent wings, luminous fungi, grasping roots.
mask('mantis','j...j..|nj...j.|.jn..Lj|.Lj..jj|..j.jnj|..j.LkT|.j..Lkk|j.LLjjL|..j.jLL|.L..LnL|j..L.jL|..j...L')
mask('pod','......nT|....nTTT|..nTTYYT|.TTYYTTT|TTTTTTYY|hhhTTTTT|.hhhhhhh|..nYYnnn|...nkLnk|...nnnnn|..jLLjjL')
mask('moth','T........|nT....T..|TYYT...T.|TTnnh..hn|.Tnjnh.Ln|..TTTT.Lk|...hhnnLL|.TThnjnLj|.hTnT..LL|..hT....L|..T.....j')
mask('vine','.......j|....j..L|..TTTTTT|.hhYYTTT|..hhhhhT|...Q..Q.|.j......|.L.Q..Q.|.L.hhhhh|..LTTTTh|j..LLLjj|jjL...LL|..LLjjLj|.jLLjLLL')
mask('pollen','...Y..T|.....TT|.T..TYY|TTTTTnh|.TTnnjj|..hjYYn|..TTnjj|.TThhTT|..h...h|...Y..L')
mask('bell','.....jj|.j..jLL|..LjLnn|...LnYY|..LnTnT|..LTTTT|.hTTYYT|hTTYYTT|...h.hh|...T..Y|..T...n|..Y....')
mask('bloom','..T......T..|.TT...T.TYT.|.TYT.TTTYYTT|.TnTTYYTYTTT|..TnTYTThhTh|T..hTTThhjjj|TT..hhjjYYnn|.hTTTjjLnnLL|..hnnjLkTTkk|...hTjLkYQYk|..TTThLkkkkk|.ThhLjjhhhhh|.h.jnLLTTTTT|j.jjL.jLhhhL|jjLL..LjnLLj|.LjjjjLLjnnj|...LLLjjjLLL')
// Clock tower: hard metal silhouettes, asymmetric tools and illuminated cores.
mask('lancer','>..G...E..........|.DG..EYE.........|.D..GGGGG........|.D..DkkkR........|..GEDDGDD........|..DDGGEDDDDDEEEY.|...DDEEGD........|..DEGDGGD........|.DG.DD..DD.......|...EE....EE......')
mask('gear','.....EEE|..E..DGD|.EGEGGGG|..DGEEDD|..GEDkkk|EDGDkRRY|EDGDkRRR|..GEDkkk|..DGEEDD|.EGEGGGG|..E..DGD|.....EEE')
mask('pendulum','....EE|....ED|....ED|....ED|....ED|...EGG|..EGDD|.EGDkk|EGDkRR|.EGDkk|..EGDD|...EGG|....EE')
mask('rook','..EE..EE|..GG..GG|..GGGGGG|..DDDDDD|...ERkkR|...DDGGD|...EGDDE|..DGGDDD|..GDDGGG|..EEEEEE|.DGGDDDD|.DDDDDDD')
mask('hour','..EEEEEE|..DDDDDD|...E.YYY|...E..YY|....E..Y|.....EGG|......ER|.....EDG|....E..Y|...E..YY|...E.YYY|..DDDDDD|..EEEEEE')
mask('warden','E......E|GE....EE|GGE..DGG|.GGE.EDD|..DGGkkR|EG..EDDD|.DDDEEGG|..EEDGDE|.DD.DGDE|.E..DGGD|...ED..E|..EE...G')
mask('chronos','......E....E|..E..EE...EE|..GE....EEEE|..DGE.EEGGGG|...DEEEDDDDD|.E...GDDRRkk|..EE.DGGRRYk|...DGEEDDDDD|..EEGDEEEEEE|.EDDDDGEGGGD|..DEEGEDGkEY|.EG..DEDGkEE|.DGE..EDGkkk|..EG..DEGGGD|.EDG..GDEEEE|.EE..DGDDDDD|....EDG..DGG|...EEE...EEE')
