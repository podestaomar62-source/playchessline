const fs=require('fs'),{Chess}=require('chess.js')
let a=[],b=[]
for(let f of 'abcde')for(let row of fs.readFileSync('/tmp/'+f+'.tsv','utf8').trim().split('\n').slice(1)){
let [eco,name,pgn]=row.split('\t'),g=new Chess,m=pgn.replace(/\d+\. */g,'').split(/ +/)
try{a.push([eco,name,m.map(s=>g.move(s).san)])}catch{}}
fs.writeFileSync('../dist/lines.json',JSON.stringify(a));console.log(a.length)
for(let row of fs.readFileSync('/tmp/puz.csv','utf8').trim().split('\n').slice(1,-1)){
let [id,fen,m,r,,pop,plays,t]=row.split(',')
if(+pop<85||+plays<100||m.length%5!==4||/[1-8][a-h][18][qrbn]/.test(m))continue
try{let g=new Chess(fen),moves=m.split(' ').map(s=>g.move(s).san);if(moves.length%2===0)b.push([id,fen,moves,+r,t])}catch{}
if(b.length===5000)break}
fs.writeFileSync('../dist/puzzles.json',JSON.stringify(b));console.log(b.length)
