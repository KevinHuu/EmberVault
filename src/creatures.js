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
// Keep the size of the vulnerable body close to the gameplay radius.
// The bright patch identifies the attack organ, weapon or weak-looking core.
// Ember crypt: scavengers, bone magic and molten armour.
mask('slime','......j|..m..mj|..nmmmn|..mnmml|.mjjmlL|.ljmLkk|.LmLkYY|llLkkYY|mllLLll|.LLL..L')
mask('bat','..u.......|.uT....p..|.up...vu..|uupp..vup.|uTuvp.pkkk|vpppupkXkf|p...pvkkww|.....pvv.p|......p...')
mask('skull','....wwww|...wYYww|...wawwa|...aakkw|...wkffk|....akwk|....w.wa|.u....a.|..v.uppv|.wvppp.v|..p...u.|.....p..')
mask('knight','>......srrr.....|....ssr..rr...w|...awaa.......w|..adaddd.....aw|..dkkkkky.....a|..dgdggg.....aa|gyggdbbrra..ggg|ggdggrrrbr...b.|gYgagbdbbb...b.|ggdgggdgggd..b.|ggggbbddbbr....|.gg.aa..dbrr...|....dd...dd....')
mask('spider','..r......|.s...rsrr|r..adrsrs|.rradddbb|..drrkkkf|.rsrkkfYf|rr..rwwkk|r....w.ww')
mask('golem','......aadd|..aa..agyo|.adad.door|adgdd..rrr|aggddadddd|ddooadggyy|dboobdggso|drrrd.dggo|.bd...bbdd|.bd..dda..|....adgd..|....bbbd..')
mask('mite','...g..|a..yyg|.ggkkk|.dkYsY|.dgkkk|g..bd.|..a..a')
mask('wisp','>........n.....|...c...n......|....c.nnn..c..|...clnnnncn...|...lnQYYnnl...|....lnYYnl....|.....lnnl.....|.n...clll.....|..ncccc.......|...ll.........')
mask('imp','>.....w.......w..|.....aw.rr..aw..|......ssoossr...|......rsrkYko...|...y..rrssrw....|.oo...gror......|.r...rsrooroo...|..rrrgrrkg...o..|....ggsrr.......|....r....r......|...bb....bb.....')
mask('healer','.......Y|......YY|....YYYY|.ww...YY|.ww....w|.wwa.mmL|..awmlkQ|.aaaLlkQ|...mwmnL|...w.mYY|....lm.Y|..mll..w')
mask('venom','>..j.............|.jjj...j....nj..|ljnjj..jj..ljj..|Ljjjjjljjllkjjl.|LlljlljjjjlXklj.|LLllljlllllljjjl|.LLLljjllLLLLwj.|..L.jl..jL....j.|.L..L...L......j')
mask('frost','....I..Q|.Q..I.JQ|.JI.JJJQ|..JJHJIJ|Q..HHHHH|.IJJkkPX|..HJIJJk|.JJJIHHH|JQ..JIJH|....HJ.J|....I..Q')
mask('marksman','>..rroooooyyygg.|...rrrsrsrrr...|....rkkkXX.....|....rbbddr.....|...rsrrgggd....|..rbdddb..b....|.r..bgbr.......|r..dd.brr......|..dd...dd......')
mask('summoner','Y......u|w..p..uT|.wa.puuh|.awwpuup|...bpkQm|..abpkkk|..buuuph|.wbuuphw|.b.ppuwu|..ppupwp|.puu..p.|pp...p..')
// Frost port: glacial predators and abandoned survey machines.
mask('hound','>.............Q..I|....I..Q..Q.IQI.I|Q..I..II.JJIJIIJJ.|.IIJJJJJHHJJHHkTTQ|..HHHJJJHHHHJJIIQQ|...HHJJHHHJH..QQ.Q|..JJH...HI.JJ.....|.JH...JH....J....|QI....Q.....IQ...')
mask('manta','Q..........|.IJ.......I|.IJJ...Q.IQ|..JHHHIIJJJ|...HHHHHkPX|.....HJIIIH|......JIHHJ|........H.J|..........J|..........Q')
mask('orb','..I...Q|.J...IQ|.H..JHQ|J..HJJJ|J..JkPY|J..JkTT|.H..HJJ|.J...HI|..I...J|...Q...')
mask('crab','Q..I......|I.IQ......|JQIJ......|.HH..Y...Y|..H..HIIJH|..JHHHHHHJ|..HHJggggg|.J.HJHggHH|Q..J.H..H.|..Q..I..Q.')
mask('drill','.......Y|......EY|.....YEU|....EEUY|...UYYYY|...YYUUE|..UUYYYU|.HIIIHHH|.JHkkkTR|.HHHJJJH|HH.H...J|II.Q...Q')
mask('prism','.......Q|......QI|.....QIS|....QISP|...QISPV|..QISPVV|.QISPVVV|.PHHHHHH|..H.J..J|..J.Q..Q|..I.....')
mask('blink','>...Q......P...|..Q......TP...|.IJ....PTH...I|.JH..IHHH..QJ.|QHHJIHHHIJJJ..|.HHkQkkTTTH..P|..JJIJHHH..TT.|P....H.J....PP|..T..I..Q....P')
mask('hive','.....n..n|..I..lHHl|..HJJIHHH|.HJHlllll|.HJlQnllQ|.HIlllHll|JHJJHHHHH|IJHHnllln|.JHlQnlQn|.HHllllll|..HHHHHHH|.IIJ..H..|QH....JI.')
// Solar ruins: brass, lapis and black stone.
mask('jackal','>.........X..X....|.........ZU.Z....|.X......XUUUUU...|.Z......UkUkcUUUU|.U....XXXlUkUUUZX|.UUUUUUUclXYY....|..UUUUUUUcU......|..U..U.U.U......|.XZ..Z..U.X.....|X....X..X..X....')
mask('scarab','...X....X|..Z..X..U|....XUXXZ|X.ZZZZUUU|.ZZQllcXX|..ZlcmlZX|.XZlllUZX|Z..ZlllZX|.XZ.UZZUX|Z....UZZU')
mask('sentry','.....X|....XY|....XX|...UXX|...UZZ|.XZUUU|..YYXX|..UkRR|...Ugg|...ggU|...ZUX|..XZUU|.XXZZU|UUUUUU')
mask('asp','>.........XXXXX.|........XjllUUZ|.......ZljlllkX|.......UlUlUUUU|...X...UUcUl..R|..XU....UcU....|.XU....UljU....|.UZZZZUlcU.....|..UUlclUXZZZZX.|.UZZUUUZZUUUUU.')
mask('priest','..w...X|..Y..Xc|.w.wXXc|..X...g|..U..UQ|..U.UcU|..gwwww|.XXwwcX|..U.wcl|..U.wXX|..Uwwcw|.XUwwXw|..Ugggg')
mask('sun','X....X....|.Z...X....|..Z..UUXXX|...XXXUkkk|.X.UUkRRRY|XXXUZkRYQY|...UUUkkkR|..X.ZXXXXU|.X..U....X|X...X....X')
// Fungal sea: predators, hanging flowers and symbiotic spores.
mask('mantis','j....n..|n.....j.|jn...nnj|.jn..LkT|.Lj..Ljj|..j..LLL|..j.LLjj|..LLj.jL|..j..j.L|.j...j..|L...L..L|...L...L|...j....')
mask('pod','.......Yn|....nnTTT|...nTThhT|.TTThTTYY|TTYYTTTTT|hhhhhhhTT|.LlllLLhh|....nknnk|....nnnLn|....lLLll|..ll.L..l')
mask('moth','S..........|.SG.....Y..|.SGGS....Y.|..GQQSG...U|..vSSGGGlUn|....vvGGLkn|...GGQGv.Ll|..SvvG...Ll|...S.....L.|...v.......')
mask('vine','.......j|....j..n|.L.jjjjj|.LLLjTTT|...LhYhY|...j....|..Lj....|..L.Y.Y.|..LhTTTh|n.LLjjjj|.jjllL.L|..LLL..j|..L...L.')
mask('pollen','....Y.|YY..YE|.YE.YE|..nnnn|.lnQQn|nnnQQn|.nlnnn|.j..j.|L...L.')
mask('bell','..n....j|...n..nL|....nnLh|....LhGG|...hTGSS|..hTGSQT|.hTGSQTT|hSSSSShh|....h...|..n.h..T|..n.Y..T|..Y....Y')
// Clock tower: glass, moving weights and animated siege engines.
mask('lancer','>...RRT.............|.RR..G.............|.R..GEGG...........|...GDkkR...........|...DDGDDD.......YY.|..GEDGDEEEEEEEEEEYY|.GGDEEED........YY.|...DGDDD...........|..DG...DD..........|.EE.....EE.........')
mask('gear','......EEE|..Y..EGGD|.YEGGGGGG|..GGDDDDD|..GED...D|EGGD..RRR|EGGD.RRYQ|EGGD..RRR|..GED...D|..GGDDDDD|.YEGGGGGG|..Y..EGGD|......EEE')
mask('pendulum','....YY|.....E|.....E|.....E|.....E|.....E|....GD|...GDD|..GDRR|.GDRRY|GGDRRk|EGDDkk|.EEGGD|....EE')
mask('rook','..E..E..E|..G..G..G|..GGGGGGG|..DDDDDDD|...DGkRRk|...DGDGGG|...EDDGGG|.DGDGGGGG|.GGDGDDDD|.EEEEEEEE|.kDDDDkDD|..GGG..GG')
mask('hour','..EEEEEE|..DDDDDD|..J.nnnn|..J..nQn|...J...Q|....J..Q|.....J.J|....J..n|...J...Q|..J...QQ|..J..QQn|..DDDDDD|..EEEEEE')
mask('warden','Y........E|EY......EG|.EY....EGG|..EY...Dkk|...EG..DGR|..GDEGGGGG|.DG.EDDGDG|..G..E.EGG|.G..GE..DE|E..DG...DG|...DE..EEG|..EE....DG')
// Bosses
mask('king','g.....y....g|gg...yy...yg|.yg..gys.gyy|..yyyyyyyyyy|..gggoorrggg|..bddaaaaddd|..dddkkkkkkk|..adkkfsYkkg|..adkkYYkkkb|...aaakkkwkw|.gg.dawawaaw|gyyg.bdaaaad|gYYggrrrgygg|ggggrrbbgYog|.ggbrrbggoys|.vprrgggggog|.vvppbbppggg|vpuuppupupgg|vp..up..p.pp|p...p.....p.')
mask('leviathan','>..Q...........Q...Q.....|..IQ.....Q...JI..IQ...Q.|Q.HJQ...JI..JIJ.JJQ..QQ.|IQ.HJQ.JJIJJQQIJIIJJQJH.|.JQHHJJQQIIIIJJJJJJHHHH.|..HHJQIJJJJJHHHHHHHJJJJQ|...HHJJJHHHHHkkkHHHHHHHJ|...JHHHHHHHHHkPXQHHHHHHH|..JIHHJJJHHHHHkkHHHHJJJJ|.QIHHHJIIIJJHHHHJJQQQQQQ|QIH..HHJHHIIJJQQQHHHHHH.|Q....JHHHHHHHHHJIIIQ....|....QI..HHIJJHHHJQ......|...QI....HJQQJJ.HJQ.....|...Q......JQQ....HHQ....|..........Q.......HQ....')
mask('cobra','....X......X|...XX..X..XX|..XZ..ZX.XXX|.XZZXXZZXccc|XZZcccZXUZZZ|XUccUUZZXUUU|ZUllZXXUkkYk|.ZUccZUUkkQX|..XUllZUZZkk|...XUcUZUQkk|....ZUccUQkk|.....XXUUckk|......UZZUcc|...XZZZUZZUU|.XZcccZUUZZZ|.UUUUUZZUUUU')
mask('bloom','..T......T..|.TT...T.TYT.|.TYT.TTTYYTT|.TnTTYYTYTTT|..TnTYTThhTh|T..hTTThhjjj|TT..hhjjYYnn|.hTTTjjLnnLL|..hnnjLkTTkk|...hTjLkYQYk|..TTThLkkkkk|.ThhLjjhhhhh|.h.jnLLTTTTT|j.jjL.jLhhhL|jjLL..LjnLLj|.LjjjjLLjnnj|...LLLjjjLLL')
mask('chronos','......E....E|..E..EE...EE|..GE....EEEE|..DGE.EEGGGG|...DEEEDDDDD|.E...GDDRRkk|..EE.DGGRRYk|...DGEEDDDDD|..EEGDEEEEEE|.EDDDDGEGGGD|..DEEGEDGkEY|.EG..DEDGkEE|.DGE..EDGkkk|..EG..DEGGGD|.EDG..GDEEEE|.EE..DGDDDDD|....EDG..DGG|...EEE...EEE')
