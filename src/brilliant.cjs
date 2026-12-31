const {Chess}=require('chess.js')
const value={p:1,n:3,b:3,r:5,q:9}
const rows=require('../dist/puzzles.json')
const counts=Array(8).fill(0)
let total=0
for(const row of rows){
 const [,fen,moves,rating,tags]=row
 const hits={}
 if(moves.length>=4&&(tags.includes('sacrifice')||moves.at(-1).endsWith('#'))){
   const board=new Chess(fen)
   const played=moves.map(s=>board.move(s))
   for(let i=1;i+2<played.length;i+=2){
     const m=played[i],reply=played[i+1]
     if(reply.to!==m.to||reply.captured!==m.piece||!(value[m.piece]>(value[m.captured]||0)))continue
     const next=played[i+2]
     if(!next.san.endsWith('#')&&next.to===m.to&&value[next.captured]+(value[m.captured]||0)>=value[m.piece])continue
     hits[i]=m.piece;total++
   }
 }
 if(Object.keys(hits).length)counts[[800,1100,1400,1700,2000,2300,2600,9999].findIndex(r=>rating<r)]++
 row[5]=hits
}
console.log(total,counts,counts.reduce((a,b)=>a+b))
module.exports=JSON.stringify(rows)
