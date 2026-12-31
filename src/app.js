import {portrait} from './portraits.js'
import {annotations} from './annotations.js'
import {palettes,sets,pieceURL} from './appearance.js'
import {Chess} from 'chess.js'
const $=s=>document.querySelector(s),icon=i=>assets[i],btn=(id,i,t='',cls='')=>'<button class="'+cls+'" title="'+id+'" onclick="act(\''+id+'\')">'+(i?icon(i):'')+t+'</button>'
const lines=[
['Italian Game','Giuoco Piano','w','e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 exd4 cxd4 Bb4+ Nc3','Take the center and open lines for your bishop and queen.|Develop your kingside knight and attack the pawn on e5.|Aim your bishop at f7, the weakest point near the black king.|Prepare the central push d4 with your c-pawn.|Challenge the center with your queen’s pawn.|Recapture with the c-pawn to keep two pawns in the center.|Block the check by developing your queenside knight.'],
['Ruy Lopez','Morphy Defense','w','e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1','Occupy the center with your king’s pawn.|Attack e5 with your knight.|Pressure the knight defending e5.|Retreat along the same diagonal to keep the pressure.|Castle kingside to protect your king.|Bring your rook to the e-file to defend e4.'],
['Queen’s Gambit','Declined · Orthodox','w','d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3','Take the center with your queen’s pawn.|Offer your c-pawn to challenge d5.|Develop a knight to add pressure on d5.|Pin the knight against the queen.|Open the diagonal for your light-squared bishop with a single pawn step.|Develop your remaining knight toward the center.'],
['Sicilian Defense','Najdorf Variation','b','e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6','Control d4 from the flank with your c-pawn.|Prepare to develop your king’s knight by controlling e5.|Trade your c-pawn for White’s central pawn.|Develop with an attack on e4.|Keep white pieces out of b5 with your a-pawn.'],
['Caro-Kann','Classical Variation','b','e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6','Prepare d5 with your c-pawn.|Challenge the e4 pawn with your d-pawn.|Resolve the tension by capturing on e4.|Develop the light-squared bishop with tempo against the knight.|Save the bishop while staying on the same diagonal.'],
['French Defense','Advance Variation','b','e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6','Support a future d5 push with your e-pawn.|Strike at White’s e4 pawn with your d-pawn.|Attack the base of White’s pawn chain with your c-pawn.|Develop your queenside knight to pressure d4.|Target both d4 and b2 with your queen.']
].map(([name,sub,color,m,h])=>({name,sub,color,m:m.split(' '),h:h.split('|')}))
const art=`<svg viewBox="0 0 420 190" preserveAspectRatio="none"><defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#e0ecdf"/><stop offset="1" stop-color="#fff2cc"/></linearGradient><g id="tree"><path fill="#295647" d="M0 0Q-10-3 0-55Q10-3 0 0"/><path fill="#163e35" d="M0 3V-49Q9-2 0 3"/></g></defs>
<path fill="url(#sky)" d="M0 0H420V190H0Z"/><circle cx="340" cy="77" r="32" fill="#ffda89"/>
<path fill="#bfd0af" d="M0 160L60 150 100 155 165 132 196 137 279 99 295 105 330 92 364 106 420 72V190H0"/>
<path fill="#94b39a" d="M0 170Q120 112 233 156Q310 103 420 118V190H0"/>
<path fill="#608d71" d="M80 190Q227 114 420 136V190"/>
<g fill="#ffebbc"><path d="M304 143V116H356V143"/><path d="M315 121V95H330V121"/></g><path fill="#b96b40" d="M295 118L310 107H347L363 118M311 96L322 87 334 96"/><path stroke="#604d35" stroke-width="4" d="M322 100v5m-10 17v6m11-6v6m11-6v6m11-6v6"/>
<use href="#tree" x="284" y="145"/><use href="#tree" x="296" y="139"/><use href="#tree" x="373" y="136"/>
<path fill="#a5b565" d="M0 190Q220 124 420 134V190"/><path fill="#ecce85" d="M330 134Q245 144 264 155T143 190H209Q311 164 282 154T330 134"/>
<path fill="#467858" d="M0 154Q120 144 265 190H0"/><path fill="#315e4b" d="M219 190Q335 140 420 145V190"/>
<use href="#tree" transform="translate(400 160) scale(1.8)"/><use href="#tree" transform="translate(380 166) scale(1.3)"/><use href="#tree" transform="translate(56 181) scale(.7)"/><path fill="#21493b" d="M0 173Q65 167 170 190H0M310 190Q366 162 420 171V190"/></svg>`
let stats={},idx=0,g,line,n,pos,flip,selected,hint,msg,sound=true,locked=false,timer,drag,ctx
try{stats=JSON.parse(localStorage.tempo||'{}');idx=stats.idx||0;sound=stats.sound!==false}catch{}
const guided=lines.length,d=$('dialog'),page=$('#page')
let route='',base,night=stats.charcoal!==false,side='w',query='',limit=30,level='All',puzzles=[],pool=[],lastOpening=stats.opening??idx
function save(){try{localStorage.tempo=JSON.stringify({...stats,idx,sound,night,opening:lastOpening})}catch{}}
function start(i){remember();decision='';accepted=-1;clearTimeout(chatTimer);clearPlan();stopAdvance();errorView=mark=null;coaching=bot=testing=miss=false;epoch++;grade="";
clearTimeout(timer);locked=false;idx=i;line=lines[i];flip=line.color==='b'
base=line.fen?1:+flip;n=base;if(!line.fen)lastOpening=i;save();go(n)}
function go(p){pos=p;g=new Chess(line.fen);for(let m of line.m.slice(0,p))g.move(m);selected=hint=msg=null;render()}
function beep(){if(!sound)return;try{ctx??=new AudioContext;let o=ctx.createOscillator(),v=ctx.createGain();o.connect(v);v.connect(ctx.destination);o.frequency.value=410;v.gain.setValueAtTime(.13,ctx.currentTime);v.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.09);o.start();o.stop(ctx.currentTime+.1)}catch{}}
function board(){
let html='',last=g.history({verbose:true}).at(-1),targets=selected?g.moves({square:selected,verbose:true}).map(m=>m.to):[]
for(let j=0;j<64;j++){let k=flip?63-j:j,x=k%8,y=k>>3,s='abcdefgh'[x]+(8-y),p=(errorView?.copy||g).get(s)
if(bot&&premove?.to===s)p=g.get(premove.from)
html+='<div data-s="'+s+'" class="sq '+[(x+y)%2?'dark':'',last&&[last.from,last.to].includes(s)?'last':'',selected===s?'sel':'',bot&&premove&&premove.to===s?'queued':bot&&premove?.from===s?'origin':'',targets.includes(s)?'dot':'',hint&&[hint.from,hint.to].includes(s)?'hint':''].join(' ')+'">'+(j%8?'':'<small>'+s[1]+'</small>')+(j<56?'':'<small class=file>'+s[0]+'</small>')+(p?'<img alt="'+p.color+p.type+'" src="'+pieceURL(p.color+p.type.toUpperCase(),stats.pieces||0,assets)+'">':'')+'</div>'}
let root=$('#board')
if(!root.children.length){root.innerHTML=html;paint();return}
let t=document.createElement('template');t.innerHTML=html
Array.from(t.content.children).forEach((el,i)=>{
let cell=root.children[i];cell.className=el.className
if(cell.dataset.s!==el.dataset.s||cell.querySelector('img')?.getAttribute('src')!==el.querySelector('img')?.getAttribute('src'))cell.replaceWith(el)
});paint()}
function render(){applyLook()
board()
document.body.classList.toggle('night',night)
$('nav').innerHTML=[['train','graduation-cap','Train'],['openings','book-open','Openings'],['puzzles','puzzle','Puzzles'],['coach','presentation','Coach'],['bot','bot','Bot'],['progress','chart-no-axes-column','Progress']].map(([r,i,t])=>btn(r,i,t,route===r?'active':'')).join('')
$('.tools').innerHTML=flame()+btn('Theme',night?'sun':'moon')+btn('Sound',sound?'volume-2':'volume-x')+btn('Settings','settings','Settings')
let black=line.color==='b',done=n===line.m.length,review=pos<n,count=Math.ceil((n-base)/2),total=line.h.length,puz=!!line.fen
$('.bar').innerHTML='<span><i class="stone '+(black?'black':'')+'"></i>Playing as '+(black?'Black':'White')+'</span><div>'+btn('Previous','chevron-left')+btn('Next','chevron-right')+'</div><div>'+btn('Flip board','repeat-2')+btn('Focus',''+(document.body.classList.contains('focus')?'shrink':'expand'))+'</div>'
$('[title=Previous]').disabled=!pos||locked;$('[title=Next]').disabled=!review
$('#clocks')?.remove();$('#botstrip')?.remove()
if(bot)return botPanel()
if(errorView){
$('#hero').innerHTML=art+'<h1>'+line.name+'</h1><p>'+line.sub+'</p>'
$('#progress').innerHTML='<b>Outside this line</b>'
$('#coach').innerHTML='<div class=advice>'+errorView.text+'</div>'+btn('Retry','rotate-ccw',testing?'Restart test':'Try again','primary')
$('#moves').innerHTML='';$('footer').innerHTML='';return}
$('#hero').innerHTML=art+btn(puz?'Levels':'openings','chevron-down',puz?(brilliantOnly?'!! Brilliant · ':'')+'Level '+stats.level:'Opening')+'<h1>'+line.name+'</h1><p>'+line.sub+'</p>'
$('#progress').innerHTML='<div class="row label">'+(puz?'Puzzle':'Line')+' progress<span class=muted>'+count+' / '+total+' moves</span></div><div class=segments>'+line.h.map((_,i)=>'<i class="'+(i<count?'on':'')+'"></i>').join('')+'</div>'
$('#coach').innerHTML='<h2>'+(review?'Reviewing moves':done?(puz?'Puzzle solved!':'Line complete!'):locked?'Good move!':'<i class="stone '+(black?'black':'')+'"></i>'+(black?'Black':'White')+' to move')+'</h2><p>'+(review?'Use the arrows to step through the moves.':done?(puz?line.tags:'You played all '+total+' moves. Try another line or repeat this one.'):locked?'Waiting for the reply…':msg||line.h[count])+'</p>'
$('#moves').innerHTML='<div class=label>Move history</div><div class=moves>'+ (pos?line.m.slice(0,pos).map((m,i)=>(puz||i%2?'':'<em>'+(1+i/2)+'.</em>')+'<b class="'+(i===pos-1?'current':'')+'">'+m+(puz&&line.hits[i]?badge('Brilliant'):'')+'</b>').join(''):'<em>1.</em><b>...</b>')+'</div>'
if(puz){
$('#progress').innerHTML='<div class="row label">Level '+stats.level+' · '+count+'/'+total+' moves · '+stats.xp+'/5 solves '+btn('Levels','chevron-down','Levels')+'</div><div class=segments>'+Array.from({length:5},(_,i)=>'<i class="'+(i<stats.xp?'on':'')+'"></i>').join('')+'</div>'
if(done&&Object.keys(line.hits).length){
let details=Object.entries(line.hits).filter(([i])=>Number(i)+1<n).map(([i,t])=>line.m[i]+' sacrificed your '+piece[t]+' on '+line.m[Number(i)+1].match(/[a-h][1-8]/)[0]).join(' · ')
$('#coach').insertAdjacentHTML('beforeend','<div class=brilliantNote>'+badge('Brilliant')+details+'</div>')}
if(grade&&!review)$('#coach').insertAdjacentHTML('afterbegin','<b class=feedback>'+badge(mark?.label)+grade+'</b>')}
if(testing&&!review)$('#coach').innerHTML='<h2>'+(done?'Opening mastered!':'Memory test')+'</h2><p>'+(done?'You played the full line without help.':locked?'Good move!':msg||'Repeat the line without hints. A wrong move resets the test.')+'</p>'
$('footer').innerHTML=btn('Restart','rotate-ccw','Restart')+(review?btn('Resume',null,'Resume','primary'):done?(puz?btn('Another','chevron-right','Next puzzle','primary'):btn('openings','book-open','Openings','primary')):testing?'':btn('Hint','lightbulb','Show hint','primary'))+(puz&&!done?btn('Another','chevron-right','Skip'):'')+(remaining?btn('Pause',null,'Pause · '+remaining+'s'):'')
if(testing&&done&&!review){
let next=nextVariation(idx)
$('footer').innerHTML=btn('Restart','rotate-ccw','Repeat')+btn('Practice'+idx,'bot','Play this line','primary')+(next!==undefined?btn('Variation'+next,'chevron-right','Next line'):'')
if(next!==undefined)$('#coach').insertAdjacentHTML('beforeend','<p>Up next · '+lines[next].sub+'</p>')}
}
function play(s,automatic=false){if(bot){tick();if(flag)return}
if(s&&canPlan()){
if(selected&&g.get(s)?.color!==botColor){premove={from:selected,to:s};selected=null}
else clearPlan()
board();return}
if(!s||locked||pos<n||(bot?g.isGameOver():n===line.m.length))return
if(g.get(s)?.color===line.color){selected=selected===s?null:s;board();return}
if(!selected)return
let move=g.moves({verbose:true}).find(m=>m.from===selected&&m.to===s)
selected=null
if(bot){
if(!move){msg='Illegal move. Try again.';render();return}
if(move.promotion){let p=automatic?'q':prompt('Promote to Q, R, B or N','Q')?.toLowerCase();move=g.moves({verbose:true}).find(m=>m.from===move.from&&m.to===s&&m.promotion===p);if(!move){board();return}}
snapshots.push({n,grade,clock:{...clock},chat:chat.length});let before=g.fen();g.move(move);clock.turn=g.isGameOver()?null:g.turn();clock.stamp=Date.now();line.m.push(move.san);pos=++n;msg=null;locked=true;grade=move.san+' · Analyzing…';beep()
if(coaching&&g.isStalemate()){
decision='Stalemate';grades[n-1]=decision;grade=move.san+' · Stalemate'
notes[n-1]='My king is not in check, but I have no legal moves. This would be a draw. Try leaving me a legal move or look for checkmate.'
clearPlan();render();return}
render();reply(move,before);return}
if(line.fen&&move?.san.endsWith('#'))line.m.splice(n,Infinity,move.san);if(move?.san!==line.m[n]){
if(!line.fen&&move){explain(move);return}
if(testing){n=base;go(n);msg='Test restarted. Try the full line again.';render();return}
if(line.fen&&move){msg='Try a different move.';wrong(move);return}
msg=(move?'Try another move. ':'That move is illegal. ')+line.h[Math.floor((n-base)/2)];render();return}
if(line.fen){
epoch++
let sacrifice=line.hits[n]
let label=sacrifice?'Brilliant':'Best'
mark={to:move.to,label}
grade=move.san+' · '+label
if(sacrifice){stats.brilliants[idx+'-'+n]=true;save()}}
beep();n++
if(n===line.m.length){
if(!line.fen&&!testing){testing=true;n=base;go(n);msg='Line learned! Now repeat it without hints.';render();return}
if(testing)stats.mastered[idx]=true
if(line.fen&&!stats[idx]&&++stats.xp>=5){stats.xp=0;stats.level=Math.min(8,stats.level+1)}
stats[idx]=(stats[idx]||0)+1;save();if(line.fen)autoNext();go(n)}
else{locked=true;go(n);timer=setTimeout(()=>{locked=false;beep();go(++n)},450)}
}
const square=e=>document.elementFromPoint(e.clientX,e.clientY)?.closest('.sq')
$('#board').onpointerdown=e=>{
if((bot&&flag)||!e.isPrimary||e.button!==0||(locked&&!canPlan())||pos<n||(bot?g.isGameOver():n===line.m.length))return
let s=square(e)?.dataset.s;if(!s)return
if(g.get(s)?.color!==line.color)return play(s)
premove=null;drag={s,x:e.clientX,y:e.clientY,again:selected===s};selected=s;board()
}
document.onpointermove=e=>{
if(!drag||!e.isPrimary)return
if(!drag.img&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>5){
let cell=$('[data-s="'+drag.s+'"]');cell.classList.add('held')
let img=drag.img=cell.querySelector('img').cloneNode();img.id='ghost';img.width=cell.clientWidth;document.body.append(img)}
if(drag.img){drag.img.style.left=e.clientX+'px';drag.img.style.top=e.clientY+'px'}}
document.onpointercancel=()=>{drag?.img?.remove();drag=null;board()}
document.onpointerup=e=>{
if(!drag||!e.isPrimary)return
let {s,again}=drag,to=square(e)?.dataset.s;document.onpointercancel()
if(to&&to!==s)play(to);else if(again){selected=null;board()}}
const add=(name,sub,color,m,extra={})=>{
let h=Array(Math.ceil((m.length-(extra.fen||color==='b'?1:0))/2)).fill(extra.fen?'Find the strongest move. Look for checks, captures and threats.':'Play the next move in this variation. Use a hint if you get stuck.')
lines.push({name,sub,color,m,h,...extra})}
for(let [eco,title,m] of OPENINGS){
let [name,...rest]=title.split(': ')
for(let c of ['w','b']){let moves=m.slice(0,m.length-Number((m.length%2===0)===(c==='w')))
if(moves.length)add(name,rest.join(': ')||eco,c,moves,{eco,full:m})}}
let brilliantOnly=false
stats.brilliants??={}
for(let [id,fen,m,r,t,hits] of TACTICS){
let tags=t.split(' ').filter(v=>!['short','long','veryLong','oneMove'].includes(v)).map(v=>v.replace(/([A-Z])/g,' $1').toLowerCase()).join(' · ')
puzzles.push(lines.length);add('Puzzle #'+id,'Rating '+r,fen.split(' ')[1]==='b'?'w':'b',m,{fen,r,t,tags,hits})}
const card=i=>{
let l=lines[i];return '<button class=card onclick="choose('+i+')"><small>'+(l.fen?l.sub:(l.eco||'Guided'))+' · '+(l.color==='b'?'Black':'White')+(stats[i]?' · ✓ '+stats[i]:'')+'</small><b>'+l.name+'</b><span>'+(l.fen?l.h.length+' moves to solve':l.sub)+'</span>'+(l.eco?'<span>'+l.m.slice(0,10).join(' ')+(l.m.length>10?' …':'')+'</span>':'')+'</button>'}
function list(){
let p=false
pool=p?puzzles.filter(i=>{let {r,t}=lines[i];return level==='All'||(level==='Under 1200'?r<1200:level==='1200–1799'?r>=1200&&r<1800:level==='1800+'?r>=1800:t.split(' ').includes(level))}):lines.slice(0,puzzles[0]).map((l,i)=>i).filter(i=>{
let l=lines[i];return l.color===side&&[l.name,l.sub,l.eco,l.m.join(' ')].join(' ').toLowerCase().includes(query.trim().toLowerCase())})
let groups=new Map()
for(let i of pool){let k=lines[i].name.replaceAll('’',"'").trim()
if(!groups.has(k))groups.set(k,[]);groups.get(k).push(i)}
let names=[...groups.keys()].sort((a,b)=>groups.get(b).length-groups.get(a).length||a.localeCompare(b))
let items=family?groups.get(family)||[]:names
$('#results').innerHTML=(family?btn('Families','chevron-left','All openings')+'<h2>'+family+'</h2>':'')+'<p>'+items.length+(family?' variations':' opening families')+'</p><div class=grid>'+items.slice(0,limit).map((v,j)=>family?card(v):'<button class=card data-family="'+j+'"><b>'+v+'</b><span>'+groups.get(v).length+' variations →</span></button>').join('')+'</div>'+(limit<items.length?btn('More',null,'Show more','primary'):'')
document.querySelectorAll('[data-family]').forEach(el=>el.onclick=()=>{family=names[+el.dataset.family];limit=36;list();window.scrollTo(0,0)})}
function navigate(){
route=location.hash.slice(1)||'train'
document.body.classList.remove('focus')
if(route==='puzzles'){puzzle();return}
if(!route.startsWith('solve-'))stopAdvance()
if(route==='bot'||route==='coach'){
let wantsCoach=route==='coach'
if(!bot||coaching!==wantsCoach){
let saved=games.find(x=>!!x.coaching===wantsCoach)
remember()
if(saved){continueGame(saved);return}
if(wantsCoach){elo=stats.coachRating||1300;botColor=stats.coachSide||'w';duration=0}
else{elo=stats.elo||1000;botColor=stats.color||'w';duration=stats.duration||0}
newGame(null,wantsCoach)}
$('main').hidden=false;page.innerHTML='';render();window.scrollTo(0,0);return}
if(bot||route==='train'&&line.fen)start(lastOpening)
let p=route==='puzzles',playing=route.startsWith('solve-')
if(playing){let i=+route.slice(6);if(lines[i]?.fen&&idx!==i)start(i);route='puzzles'}
$('main').hidden=route!=='train'&&!playing;page.innerHTML='';render();window.scrollTo(0,0)
if(!$('main').hidden)return
if(route==='progress'){
let completed=lines.map((l,i)=>i).filter(i=>stats[i]),solved=completed.filter(i=>lines[i].fen),open=completed.filter(i=>!lines[i].fen)
page.innerHTML='<h1>Progress</h1><p>Saved on this device · Flame grows at 10, 30, 50, 100, 200 days and every 100 days to 1,000</p><div class=grid>'+[['Daily streak 🔥',stats.streak],['Longest streak',stats.best],['Mastered lines',Object.keys(stats.mastered).length],['Puzzle level',stats.level],['Opening repetitions',open.reduce((a,i)=>a+stats[i],0)],['Lines practiced',open.length],['Puzzles solved',solved.length],['Brilliant moves',Object.keys(stats.brilliants).length]].map(([t,v])=>'<div class=card><span>'+t+'</span><strong>'+v+'</strong></div>').join('')+'</div><h2>Practice again</h2>'+(completed.length?'<div class=grid>'+completed.map(i=>stats.mastered[i]?'<div class=master>'+card(i)+btn('Practice'+i,'bot','Play this line','primary')+'</div>':card(i)).join('')+'</div>':'<p>Complete a line or solve a puzzle to see it here.</p>'+btn('openings','book-open','Browse openings','primary'));return}
limit=30
page.innerHTML='<h1>'+(p?'Puzzles':'Openings')+'</h1><p>'+(p?'Find the best sequence against automatic replies.':'Choose a side and practice a named variation.')+'</p><div class=filters>'+(p?'<select aria-label="Difficulty or theme">'+['All','Under 1200','1200–1799','1800+','mateIn1','mateIn2','fork','pin','skewer','endgame'].map(t=>'<option value="'+t+'">'+t.replace('mateIn','Mate in ')+'</option>').join('')+'</select>'+btn('Another','puzzle','Random puzzle','primary'):'<input type=search placeholder="Search openings, ECO or moves"><select aria-label="Side"><option value=w>White</option><option value=b>Black</option></select>')+'</div><div id=results></div>'
$('select').value=p?level:side;$('select').onchange=e=>{if(p)level=e.target.value;else side=e.target.value;limit=30;list()}
if(!p){$('input').value=query;$('input').oninput=e=>{family='';query=e.target.value;limit=30;list()}}
list()}
window.choose=i=>{start(i);location.hash=line.fen?'solve-'+i:'train';navigate()}
window.onhashchange=navigate
function applyLook(){document.body.classList.toggle('rounded',!stats.pieces);
let [,light,dark]=palettes[stats.palette||0]
document.body.style.setProperty('--lightTile',light)
document.body.style.setProperty('--darkTile',dark)
document.body.classList.toggle('ivory',stats.palette===1)}
function preferences(){
let p=stats.palette||0,k=stats.pieces||0
let previews=['bB','bQ','bP','','','','wN','wK','wR'].map((key,i)=>'<div class="'+(i%2?'deep':'')+'">'+(key?'<img alt="" src="'+pieceURL(key,k,assets)+'">':'')+'</div>').join('')
function tile(type,i,name,content,chosen){
return '<button aria-pressed="'+chosen+'" onclick="act(\''+type+i+'\')">'+content+name+(chosen?'<i>'+icon('check')+'</i>':'')+'</button>'}
d.innerHTML='<div class=row><h2>Settings</h2>'+btn('Close','x')+'</div><div class=sample>'+previews+'</div><h3>Board</h3><div class=looks>'+palettes.map(([name,a,b],i)=>tile('Board',i,name,'<span style="background:conic-gradient('+b+' 25%,'+a+' 0 50%,'+b+' 0 75%,'+a+' 0)"></span>',i===p)).join('')+'</div><h3>Pieces</h3><div class=looks>'+sets.map((name,i)=>tile('Piece',i,name,'<img src="'+pieceURL('wN',i,assets)+'" alt="">',i===k)).join('')+'</div><div class=prefs>'+btn('Theme',night?'sun':'moon',night?'Light mode':'Dark mode')+btn('Sound',sound?'volume-2':'volume-x',sound?'Sound on':'Sound off')+btn('Flip board','repeat-2','Flip board')+'</div>'+btn('Close','check','Done','primary')+'<details><summary>About PlayChessline.com</summary><p>Preferences and progress are saved in this browser. Stockfish.js 17.1 · <a href="/GPL.txt">GPLv3</a>. Opening and puzzle data from Lichess (CC0). Classic pieces by Cburnett via Lichess (CC BY-SA 3.0). Icons by Lucide. Inter by Rasmus Andersson.</p></details>'
if(!d.open)d.showModal()}

$('header').insertAdjacentHTML('beforebegin','<div class=mobile>'+btn('Menu','menu','Menu')+'<b>PlayChessline.com</b>'+btn('Settings','settings')+'</div><button class=shade aria-label="Close navigation" onclick="act(\'Dismiss\')"></button>')
window.act=id=>{
document.body.classList.toggle('drawer',id==='Menu')

if(id==='KeepMove'&&decision){
let draw=decision==='Stalemate'
decision='';accepted=n
if(draw)locked=false
render()
if(!draw)reply()
return}
if(id==='Undo'){undo();return}
if(id.startsWith('LoadGame')){
let key=id.slice(8)
if(bot&&gameId===key){d.close();if(pos<n)go(n);return}
let saved=games.find(x=>x.id===key)
if(saved)continueGame(saved)
else d.close()
return}
if(id==='Cancel plan'){clearPlan();board();return}
if(id==='Retry'){retry();return}
if(id==='Chat'){talk();return}
if(id==='Pause'||id==='Previous'&&remaining){stopAdvance();render()}
if(errorView&&['Next','Previous','Resume'].includes(id))return

if(id==='Sound'){sound=!sound;save();beep();render()}
if(id==='Flip board'){flip=!flip;board()}
if(id==='Focus'){document.body.classList.toggle('focus');render()}
if(id==='Previous'&&!locked&&pos)go(pos-1)
if(id==='Next'&&pos<n)go(pos+1)
if(id==='Resume')go(n)
if(id==='Restart'){stopAdvance();
if(testing){n=base;clearTimeout(timer);locked=false;go(n)}else start(idx)}
if(id==='Families'){family=query='';limit=30;$('input').value='';list();window.scrollTo(0,0)}
if(id.startsWith('Variation')){choose(+id.slice(9));return}
if(id.startsWith('Practice')&&stats.mastered[id.slice(8)])setup(lines[+id.slice(8)])
if(id==='coach')coachSetup()
if(id==='Configure')coaching?coachSetup():setup()
if(id==='Levels')levels()
if(id==='BrilliantMode'){brilliantOnly=!brilliantOnly;d.close();puzzle()}
if(/^Level[1-8]$/.test(id)){d.close();let v=+id.slice(5);if(stats.level!==v)stats.xp=0;stats.level=v;puzzle()}
if(id==='bot')setup()
if(id==='Hint'&&!locked&&!testing&&!bot&&n<line.m.length){hint=g.moves({verbose:true}).find(m=>m.san===line.m[n]);msg='Play '+hint.san+' from '+hint.from+' to '+hint.to+'.';render()}
if(id==='Close')d.close()
if(id==='train'){choose(recommend());return}
if(['openings','puzzles','progress'].includes(id))location.hash=id
if(id==='More'){limit+=36;list()}
if(id==='Theme'){night=!night;stats.charcoal=night;save();render()}
if(id==='Another')puzzle()
if(id==='Settings')preferences()
if(/^Board[0-4]$|^Piece[0-4]$/.test(id)){stats[id.startsWith('Board')?'palette':'pieces']=Number(id.at(-1));save();applyLook();board();preferences()}
if(['Sound','Theme'].includes(id)&&d.open&&d.querySelector('.looks'))preferences()
}
document.onkeydown=e=>{if(e.key==="Escape")document.body.classList.remove("drawer");if(e.key==='Escape'&&premove)act('Cancel plan');if(!d.open&&!$('main').hidden){if(e.key==='ArrowLeft')act('Previous');if(e.key==='ArrowRight')act('Next');if(e.key==='Escape'&&document.body.classList.contains('focus'))act('Focus')}}
let bot=false,epoch=0,grade='',testing=false,grades={},family='',elo=stats.elo||1200,botColor=stats.color||'w',worker,queue=Promise.resolve(),miss=false
stats.mastered??={}
stats.level??=1
stats.xp??=0
const bounds=[0,800,1100,1400,1700,2000,2300,2600,9999]
function visit(){
let t=new Date(),day=Date.UTC(t.getFullYear(),t.getMonth(),t.getDate())/86400000
if(stats.day!==day){stats.streak=stats.day===day-1?stats.streak+1:1;stats.day=day;stats.best=Math.max(stats.best||0,stats.streak);save()}}
function flame(){
let v=stats.streak,k=[10,30,50,100,200,300,400,500,600,700,800,900,1000].filter(i=>v>=i).length
return '<button class=fire title="Daily streak" onclick="act(\'progress\')"><b style="font-size:'+(16+2*k)+'px;filter:drop-shadow(0 0 '+k+'px orange)">🔥</b>'+v+'</button>'}
function analyse(fen,ms=180,skill=20){
let task=()=>new Promise(resolve=>{
let score=0,end=result=>{clearTimeout(timeout);resolve(result)},fail=()=>{worker?.terminate();worker=null;end(null)},timeout=setTimeout(fail,14000)
try{
worker??=new Worker('/stockfish-17.1-lite-single-03e3232.js')
worker.onerror=fail
worker.onmessage=({data})=>{
let m=data.match(/score (cp|mate) (-?\d+)/)
if(m)score=m[1]==='mate'?Math.sign(+m[2])*(10000-Math.abs(+m[2])):+m[2]
if(data.startsWith('bestmove'))end({score,uci:data.split(' ')[1]})}
worker.postMessage('uci');worker.postMessage('setoption name Skill Level value '+skill);worker.postMessage('position fen '+fen);worker.postMessage('go movetime '+ms)
}catch{fail()}})
return queue=queue.then(task,task)}
function assess(a,b,move){
if(move.san.endsWith('#'))return 'Best'
if(!a||!b)return 'Analysis unavailable'
let loss=a.score+b.score
if(a.uci!==move.lan&&a.score>=300&&b.score>=-50)return 'Missed Win'
return a.uci===move.lan?'Best':loss<=20?'Excellent':loss<=50?'Good':loss<=100?'Inaccuracy':loss<=200?'Mistake':'Blunder'}
async function wrong(move){
let id=++epoch,copy=new Chess(g.fen());copy.move(move);grade=move.san+' · Analyzing…';render()
let a=await analyse(g.fen()),b=copy.isGameOver()?{score:0}:await analyse(copy.fen())
if(id===epoch){grade=move.san+' · '+assess(a,b,move);mark={to:move.to,label:assess(a,b,move)};render()}}
const cast=[
[300,portrait(0),'Pip','Let’s learn together! I’m practicing pawn moves.'],
[500,portrait(1),'Hopper','Knights are my favorite. Watch me jump!'],
[750,portrait(2),'Bao','I like a quiet game and a solid center.'],
[800,portrait(3),'Clover','Race you to the other side!'],
[900,portrait(4),'Finn','Keep an eye out for forks.'],
[1000,portrait(5),'Sasha','Give me an open file and I’ll pounce.'],
[1300,portrait(6),'Bruno','I’ll build a fortress around my king.'],
[1500,portrait(7),'Sage','Look twice before you capture.'],
[1850,portrait(8),'Skye','I’m watching the long diagonals.'],
[2000,portrait(9),'Luna','My pieces hunt in packs.'],
[2350,portrait(10),'Otto','Eight files. Which one will open first?'],
[2500,portrait(11),'Dash','One tempo can change everything.'],
[2750,portrait(12),'Reef','Loose pieces catch my attention.'],
[2900,portrait(13),'Ember','Ready for a little fire on the kingside?'],
[3000,portrait(14),'Rex','Every square counts in my kingdom.'],
[3200,portrait(15),'Atlas','Let’s see how deep you can calculate.']]
const times={0:'Untimed',60:'Bullet · 1 min',180:'Blitz · 3 min',300:'Blitz · 5 min',600:'Rapid · 10 min',900:'Rapid · 15 min'}
let duration=stats.duration||0,clock,flag='',chat=[],errorView=null,mark=null
let coaching=false,notes={},decision='',accepted=-1
const mentor=[0,portrait(16),'Coach Theo','Play your move. I’ll explain the position and suggest alternatives.']
function coachSetup(){
let side=stats.coachSide||'w',rating=stats.coachRating||1300
let saved=games.find(x=>x.coaching)
d.innerHTML='<div class="botSetup school"><div class=row><h2>Coach</h2>'+btn('Close','x')+'</div>'+mentor[1]+'<h1>Coach Theo</h1><p>Play an untimed game. I’ll grade each move, explain the best line and let you try again.</p><h3>Play as</h3><div class=modes><button data-side=w><i class=stone></i>White</button><button data-side=b><i class="stone black"></i>Black</button></div><h3>Opponent strength</h3><div class=levels>'+[750,1300,2000].map((r,i)=>'<button data-rating="'+r+'">'+['Beginner','Intermediate','Expert'][i]+' · '+r+'</button>').join('')+'</div><p>Estimated Elo · Stockfish analysis</p>'+btn('Lesson','presentation','Start coaching game','primary')+(saved?btn('LoadGame'+saved.id,null,'Continue coaching game','option'):'')+'</div>'
function refresh(){for(let el of d.querySelectorAll('[data-side],[data-rating]'))el.setAttribute('aria-pressed',String(el.dataset.side===side||+el.dataset.rating===rating))}
for(let el of d.querySelectorAll('[data-side],[data-rating]'))el.onclick=()=>{if(el.dataset.side)side=el.dataset.side;else rating=+el.dataset.rating;refresh()}
refresh()
d.querySelector('[title=Lesson]').onclick=()=>{
remember();stats.coachSide=botColor=side;stats.coachRating=elo=rating;duration=0;save();d.close();newGame(null,true);location.hash='coach';navigate()}
d.showModal()}
function lesson(move,before,a,b,label){
if(move.san.endsWith('#'))return 'Checkmate! The king has no legal escape.'
if(!a||!b)return 'Analysis unavailable. You can still play or undo this move.'
let board=new Chess(before),best=board.moves({verbose:true}).find(m=>m.lan===a.uci)
if(!best)return 'No alternative was found.'
board.move(best)
let reason=purpose(board,best)
if(best.lan===move.lan)return 'My top choice was also '+best.san+reason+'.'
let response=new Chess(before);response.move(move)
let counter=response.moves({verbose:true}).find(m=>m.lan===b.uci)
let text=label==='Book'?'That’s a known opening move. ':label==='Excellent'||label==='Good'?'That works. ':''
if(counter&&['Mistake','Blunder','Inaccuracy','Missed Win'].includes(label)){
response.move(counter);text+='After '+move.san+', I could play '+counter.san+purpose(response,counter)+'. '}
return text+'Stockfish prefers '+best.san+reason+'.'}
function lessonPanel(review,over){
let last=pos-1
if(last>=0&&line.m[last]&&last%2!==(botColor==='w'?0:1))last--
let label=grades[last],note=notes[last]
$('#progress').innerHTML='<div class=rating>'+badge(label)+'<b>'+(label?line.m[last]+' · '+label:last>=0?'Analyzing '+line.m[last]+'…':'Your coaching game')+'</b></div><p class=explanation aria-live=polite></p>'
$('.explanation').textContent=note||(last<0?'Make a move to get feedback.':'Checking the strongest replies…')
$('#coach p').textContent=opening()
if(last>=0&&!review&&!locked)$('footer').innerHTML=btn('Undo','undo-2','Try again','primary')+btn('Configure','rotate-ccw','New game')
if(decision){
$('#coach h2').textContent='Your choice'
$('#botstrip').innerHTML='<strong>'+decision+'</strong>'+btn('Undo','undo-2','Undo','primary')+btn('KeepMove',null,decision==='Stalemate'?'Accept draw':'Keep playing')
$('footer').innerHTML=''
return}
if(over&&!review){
let totals={}
for(let grade of Object.values(grades))totals[grade]=(totals[grade]||0)+1
$('#coach').insertAdjacentHTML('beforeend','<div class=moves>'+Object.entries(totals).map(([k,v])=>'<b>'+badge(k)+k+' × '+v+'</b>').join('')+'</div>')}
}

const persona=()=>coaching?mentor:cast.find(c=>c[0]===elo)||cast[5]
elo=persona()[0]
const book=new Map(),prefix=new Set()
for(let [,name,moves] of OPENINGS){
book.set(moves.join(' '),name)
for(let i=1;i<=moves.length;i++)prefix.add(moves.slice(0,i).join(' '))}
function opening(){
for(let i=Math.min(pos,45);i>0;i--){let title=book.get(line.m.slice(0,i).join(' '));if(title)return title}
return pos?'Unclassified opening':'Starting position'}
const styles={Brilliant:['#109e9e','!!'],Best:['#639935',icon('star')],Excellent:['#54a449',icon('thumbs-up')],Good:['#388992','✓'],Book:['#ad7952',icon('book-open')],'Missed Win':['#d59611','−'],Inaccuracy:['#e7ab1d','?!'],Mistake:['#e37c28','?'],Blunder:['#d33735','??'],Wrong:['#ca3434','×']}
function badge(label){
let v=styles[label];return v?'<i class="medal" title="'+label+'" style="background:'+v[0]+'">'+v[1]+'</i>':''}
const drawNotes=annotations($('#board'))
function paint(){showPlan();drawNotes((errorView?.copy||g).fen(),flip);
document.querySelectorAll('#board .medal,#board .arrow').forEach(e=>e.remove())
let current=errorView||mark
if(bot){
let i=pos-1;if(pos===n&&!grades[i])i--
current=grades[i]?{to:ChessAt(i).to,label:grades[i]}:null}
if(!current||(!bot&&pos!==n))return
let cell=$('[data-s="'+current.to+'"]')
cell.insertAdjacentHTML('beforeend',badge(current.label))
if(!current.arrow)return
let coords=s=>{let x=s.charCodeAt(0)-97+.5,y=8.5-Number(s[1]);return flip?[8-x,8-y]:[x,y]}
let [x,y]=coords(current.arrow.from),[u,v]=coords(current.arrow.to),a=Math.atan2(v-y,u-x)*180/Math.PI,L=Math.hypot(u-x,v-y)
$('#board').insertAdjacentHTML('beforeend','<svg viewBox="0 0 8 8" class=arrow><g transform="translate('+x+' '+y+') rotate('+a+')"><path fill="#d52d28" opacity=".82" d="M0 -.09 H'+(L-.32)+' v-.13 L'+L+' 0 l-.32 .22 v-.13 H0Z"/></g></svg>')}
function ChessAt(i){return g.history({verbose:true})[i]}
const piece={p:'pawn',b:'bishop',n:'knight',r:'rook',q:'queen',k:'king'}
function purpose(after,m){
if(after.isCheckmate())return ' for checkmate'
if(m.captured)return ' to capture the '+piece[m.captured]+' on '+m.to
if(after.inCheck())return ' with check'
if(m.isKingsideCastle()||m.isQueensideCastle())return ' to castle'
let attacks=sq=>after.attackers(sq,m.color).includes(m.to)
let target=after.board().flat().filter(p=>p&&p.color!==m.color&&attacks(p.square)).sort((a,b)=>'pnbrq'.indexOf(b.type)-'pnbrq'.indexOf(a.type))[0]
if(target)return ' to attack the '+piece[target.type]+' on '+target.square
let center=['d4','e4','d5','e5'].filter(attacks)
if(center.length)return ' to control '+center.join(' and ')
if('nb'.includes(m.piece)&&'18'.includes(m.from[1]))return ' to develop the '+piece[m.piece]
return ' with the '+piece[m.piece]+' from '+m.from}
async function explain(move){
let id=++epoch,copy=new Chess(g.fen()),expected=g.moves({verbose:true}).find(m=>m.san===line.m[n])
copy.move(move)
let e=errorView={to:move.to,label:'Wrong',copy,text:move.san+' leaves this line. Checking the reply…'}
locked=true;hint=null;render()
let res=copy.isGameOver()?null:await analyse(copy.fen(),300)
if(id!==epoch||errorView!==e)return
let answer=copy.moves({verbose:true}).find(m=>m.lan===res?.uci)||copy.moves({verbose:true})[0]
let who=move.color==='w'?'Black':'White'
e.text=move.san+' leaves this variation. '
if(answer){
e.arrow=answer
let after=new Chess(copy.fen());after.move(answer)
let attack=after.attackers(move.to,answer.color).includes(answer.to)
e.text+=who+' can play '+answer.san+(attack&&!answer.captured&&!after.inCheck()?' to attack your '+piece[move.piece]+' on '+move.to:purpose(after,answer))+'. '}
else e.text+='This ends the game. '
if(!testing){let plan=new Chess(g.fen());plan.move(expected)
e.text+='This line calls for '+expected.san+purpose(plan,expected)+'.'}
render()}
function retry(){epoch++;errorView=null;locked=false;if(testing)n=base;go(n)}
let planned=null,repertoire=null
function onLine(){return repertoire&&line.m.every((m,i)=>m===(repertoire.full||repertoire.m)[i])}
let snapshots=[],gameId='',paused=false,games=[]
try{games=JSON.parse(localStorage.tempoGames||'[]')}catch{}
function remember(){
if(!bot||!gameId)return
games=games.filter(x=>x.id!==gameId)
if(n&&!flag&&(decision||pos<n||!g.isGameOver())){
games.unshift(JSON.parse(JSON.stringify({id:gameId,coaching,notes,decision,accepted,m:line.m,elo,duration,botColor,clock,grades,grade,chat,snapshots,flip,target:repertoire?lines.indexOf(repertoire):-1})))
games.length=Math.min(8,games.length)}
try{localStorage.tempoGames=JSON.stringify(games)}catch{}}
function undo(){
if(!bot||!snapshots.length)return
epoch++;clearPlan();locked=false;flag='';paused=false
decision='';accepted=-1;let state=snapshots.pop()
line.m.length=n=state.n
for(let i of Object.keys(grades))if(+i>=n){delete grades[i];delete notes[i]}
grade=state.grade;clock={...state.clock,stamp:Date.now(),turn:botColor}
chat.length=state.chat;chatter();go(n)}
function continueGame(x){
if(!x)return
if(d.open)d.close()
clearTimeout(timer);clearPlan();epoch++;stopAdvance();errorView=mark=null
decision=x.decision||'';accepted=x.accepted??-1;coaching=!!x.coaching;notes=x.notes||{};gameId=x.id;bot=true;testing=false;flag='';paused=false
elo=x.elo;duration=x.duration;botColor=x.botColor;repertoire=lines[x.target]||null
snapshots=x.snapshots;chat=x.chat;grade=x.grade;grades=x.grades;flip=x.flip
line={color:botColor,m:x.m,h:[],name:'PlayChessline.com Bot',sub:elo+' Elo · estimated'}
base=0;n=x.m.length;clock={...x.clock,stamp:Date.now()};locked=clock.turn!==botColor
chatter();go(n);location.hash=coaching?'coach':'bot';navigate()
if(locked)resumeReply()}
function resumeReply(){
if(decision)return
let last=g.history({verbose:true}).at(-1)
reply(last,last?.before)}
function pauseGame(){
if(!bot||paused)return
tick();paused=true;epoch++;clearPlan();remember()}
function unpause(){
if(!bot||!paused)return
paused=false;clock.stamp=Date.now();render()
if(locked&&!flag&&!g.isGameOver())resumeReply()}
window.addEventListener('pagehide',pauseGame)
window.addEventListener('pageshow',unpause)
document.addEventListener('visibilitychange',()=>document.hidden?pauseGame():unpause())

function setup(target=null){
planned=target
let time=duration,side=target?.color||botColor,selectedElo
const head=(step,title)=>'<div class=row><div><small>PLAY A BOT　·　'+step+' / 2</small><h2>'+title+'</h2></div>'+btn('Close','x')+'</div>'
function first(){
d.innerHTML='<div class=botSetup>'+head(1,'Game settings')+
(target?'<p>'+target.name+' · '+target.sub+'</p>':'')+
'<h3>Game mode</h3><div class=modes>'+Object.entries(times).map(([v,t])=>'<button data-time="'+v+'">'+t+'</button>').join('')+'</div>'+
'<h3>Play as</h3><div class=modes><button data-side=w><i class=stone></i>White</button><button data-side=b><i class="stone black"></i>Black</button></div>'+
(target?'<p>Color follows your opening. Your opponent follows the line until it ends or you deviate.</p>':'<p>Timed games have no increment.</p>')+
btn('Rivals','chevron-right','Choose bot','primary')+'</div>'
let update=()=>{for(let b of d.querySelectorAll('[data-time],[data-side]'))b.setAttribute('aria-pressed',String(b.dataset.side===side||Number(b.dataset.time)===time))}
for(let b of d.querySelectorAll('[data-time]'))b.onclick=()=>{time=+b.dataset.time;update()}
for(let b of d.querySelectorAll('[data-side]')){b.disabled=!!target&&side!==b.dataset.side;b.onclick=()=>{side=b.dataset.side;update()}}
update()
d.querySelector('[title=Rivals]').onclick=second
d.scrollTop=0}
function second(){
let groups=[['Beginner',300,900],['Intermediate',1000,1850],['Expert',2000,3200]]
d.innerHTML='<div class=botSetup>'+head(2,'Choose your bot')+btn('Back','chevron-left',times[time]+' · '+(side==='w'?'White':'Black'))+
groups.map(([label,min,max])=>'<h3>'+label+' <small>'+min+'–'+max+'</small></h3><div class=roster>'+cast.filter(c=>c[0]>=min&&c[0]<=max).map(([r,a,name])=>'<button data-elo="'+r+'"><strong>'+a+'</strong>'+name+'<small>'+r+'</small></button>').join('')+'</div>').join('')+
'<div class=launch><p id=intro>Choose an opponent. Elo ratings are estimates.</p>'+btn('Begin','bot','Start game','primary')+'</div></div>'
d.querySelector('[title=Back]').onclick=first
let launch=d.querySelector('[title=Begin]')
launch.disabled=true
for(let b of d.querySelectorAll('[data-elo]')){
b.onclick=()=>{selectedElo=+b.dataset.elo;for(let c of d.querySelectorAll('[data-elo]'))c.setAttribute('aria-pressed',String(c===b))
let rival=cast.find(c=>c[0]===selectedElo)
let saved=games.find(x=>!x.coaching&&x.elo===selectedElo)
$('#intro').textContent=saved?rival[2]+' · Saved as '+(saved.botColor==='w'?'White':'Black')+' · '+times[saved.duration]+' · Move '+(1+Math.floor(saved.m.length/2)):rival[3]
d.querySelector('.launch .option')?.remove()
if(saved)launch.insertAdjacentHTML('beforebegin',btn('LoadGame'+saved.id,'chevron-right','Continue game','option'))
launch.disabled=false;launch.innerHTML=icon('bot')+'New game'}
if(+b.dataset.elo===selectedElo)b.click()}
launch.onclick=()=>{if(!selectedElo)return
remember();elo=stats.elo=selectedElo;duration=stats.duration=time;botColor=stats.color=side;save();d.close();newGame(target);location.hash='bot';navigate()}
d.scrollTop=0}
first()
d.showModal()}
function resetClock(){
flag='';clock={w:duration*1000,b:duration*1000,turn:'w',stamp:Date.now()};chat=[[persona()[2],persona()[3]]]}
function tick(){
if(paused||!bot||!duration||!clock?.turn||flag)return
let t=Date.now(),c=clock.turn;clock[c]-=Math.max(0,t-clock.stamp);clock.stamp=t
if(clock[c]<=0){clearPlan();clock[c]=0;flag=c;epoch++;locked=false;clock.turn=null;grade='Time expired';render()}
drawTime()}
function drawTime(){
for(let c of ['w','b']){let el=$('#clock'+c);if(!el)continue
let x=Math.ceil(clock[c]/1000);el.textContent=(c===botColor?'You':persona()[2])+' '+Math.floor(x/60)+':'+String(x%60).padStart(2,'0');el.classList.toggle('running',clock.turn===c)}}
setInterval(tick,150)
function say(text){lastSpeech=Date.now();if($(".bubble span"))$(".bubble span").textContent=text;chat.push([persona()[2],text]);if($('#talk'))showChat()}
function showChat(){
let log=$('#talk');log.replaceChildren()
for(let [speaker,words] of chat){let row=document.createElement('p');row.textContent=speaker+' · '+words;log.append(row)}
log.scrollTop=log.scrollHeight}
function talk(){
d.innerHTML='<div class=row><h2>'+persona()[1]+' '+persona()[2]+'</h2>'+btn('Close','x')+'</div><div id=talk></div><form class=controls><input maxlength=180 placeholder="Say hello or ask for a tip" required><button class=primary>Send</button></form><p>Scripted bot chat · clocks keep running</p>'
d.querySelector('form').onsubmit=e=>{
e.preventDefault();let input=d.querySelector('input'),q=input.value.trim();if(!q)return
chat.push(['You',q]);input.value=''
say(/opening/i.test(q)?opening():/tip|help|advice/i.test(q)?g.inCheck()?'Find a way out of check first.':'Look for checks and captures, then check what I’m threatening.':/good game|\bgg\b/i.test(q)?'Good game! Up for another?':/hello|hey|\bhi\b/i.test(q)?'Hi! '+persona()[3]:/rating|elo/i.test(q)?'I play around '+elo+' Elo.':/time/i.test(q)?times[duration]:['I’m watching your next move.','What’s your plan for the center?',persona()[3]][chat.length%3])}
d.showModal();showChat()}

let advance,remaining=0
function stopAdvance(){clearInterval(advance);remaining=0}
function autoNext(){
stopAdvance();remaining=5
advance=setInterval(()=>{
if(route!=='puzzles'||pos!==n||d.open||document.hidden){stopAdvance();render();return}
if(--remaining<=0){stopAdvance();puzzle();return}
let button=$('[title=Pause]');if(button)button.textContent='Pause · '+remaining+'s'
},1000)}
function newGame(target=null,asCoach=false){coaching=asCoach;notes={};decision='';accepted=-1;gameId=Date.now().toString();snapshots=[];paused=false;repertoire=target;clearPlan();lastSpeech=0;chatter();stopAdvance();errorView=mark=null;resetClock();
clearTimeout(timer);epoch++;testing=false;bot=true;grade='';grades={};flip=botColor==='b';line={color:botColor,m:[],h:[],name:'PlayChessline.com Bot',sub:elo+' Elo · estimated'};locked=flip;base=n=0;go(0);if(flip)reply()}
let premove=null,chatTimer,lastSpeech=0
function clearPlan(){
premove=null;selected=null;drag?.img?.remove();drag=null
}
function canPlan(){return bot&&locked&&!decision&&!flag&&pos===n&&g.turn()!==botColor&&!g.isGameOver()}
function showPlan(){
let el=$('#plan')
if(!el)return
el.hidden=!canPlan()
el.textContent=premove?'Cancel '+premove.from+'–'+premove.to:'Premove available'
el.disabled=!premove}
function pace(pick,options,move){
let easy=options.length===1||move?.to===pick.to&&pick.captured
let familiar=n<8&&prefix.has([...line.m,pick.san].join(' '))
let scale=duration===60?.33:duration&&duration<=300?.64:1
let ms=easy?700+Math.random()*900:familiar||n<3?1000+Math.random()*1500:1500+Math.random()**1.6*4400
if(!easy&&!familiar&&g.inCheck())ms+=600
if(duration)ms=Math.min(ms*scale,clock[g.turn()]*.06)
return Math.max(240,ms)}
function chatter(){
clearTimeout(chatTimer);if(coaching)return
chatTimer=setTimeout(()=>{
if(!bot||flag)return
if(!document.hidden&&!d.open&&pos===n&&!g.isGameOver()&&Date.now()-lastSpeech>9000){
let pool=locked?['Give me a second. I’m comparing a few moves.','I think I have an idea…']:['What’s your plan from here?','I wonder which piece you’ll move next.','I’m keeping an eye on the center.','Have you played this position before?','I’m looking for a way into your position.']
if(duration&&clock[botColor]<15000)pool=['Watch the clock!','We’re playing fast now.']
else if(g.inCheck())pool=['How are you getting out of check?','Will you block, capture or move your king?']
else if(n>12)pool.push('Would you trade pieces here?','I’m thinking about the endgame already.')
let choices=pool.filter(s=>!chat.slice(-4).some(c=>c[1]===s))
if(choices.length)say(choices[Math.floor(Math.random()*choices.length)])}
chatter()
},12000+Math.random()*16000)}
function botComment(pick,move,ply){
let choose=arr=>arr[Math.floor(Math.random()*arr.length)]
if(g.isCheckmate())return say('Checkmate. Good game!')
if(g.isDraw())return say('A draw! That was close.')
if(Date.now()-lastSpeech<3500&&n>2)return
let options=[]
if(n<=2)options.push('We’re playing '+opening()+'.','Let’s see where this opening takes us.')
if(g.inCheck())options.push('Check! Your move.','Your king needs some attention.')
if(grades[ply]==='Blunder')options.push('You might want to revisit '+move.san+' after the game.')
if(grades[ply]==='Best')options.push('Nice find with '+move.san+'!')
if(pick.captured)options.push('I spotted a capture on '+pick.to+'.')
if(pick.san.startsWith('O-O'))options.push('Time to get my king somewhere safe.')
if(!options.length)options.push('Your turn. Watch my '+piece[pick.piece]+' on '+pick.to+'.','I’m curious how you’ll answer '+pick.san+'.')
if(n<=2||Math.random()<(g.inCheck()?.8:.42))say(choose(options))}

async function reply(move,before){
let began=Date.now()
let id=++epoch,fen=g.fen(),over=g.isGameOver(),ply=n-1
let fast=duration===60||duration&&clock[g.turn()]<15000;let a=move?await analyse(before,coaching?450:fast?65:180):null
if(id!==epoch)return
let b=over?{score:g.isCheckmate()?-10000:0}:await analyse(fen,coaching?450:fast?125:Math.round(110+1200*(elo/3200)**5))
if(id!==epoch)return
if(move){grades[ply]=onLine()||prefix.has(line.m.join(' '))?'Book':assess(a,b,move);if(coaching)notes[ply]=lesson(move,before,a,b,grades[ply]);grade=move.san+' · '+grades[ply]
if(coaching&&!over&&grades[ply]==='Blunder'&&accepted!==n){
decision='Blunder';clearPlan();render();return}
render()}
if(!over){
if(b&&elo<2800){
let weak=await analyse(fen,fast?55:Math.round(60+elo/12),Math.max(0,Math.round((elo-1000)/90)))
if(id!==epoch)return
if(weak)b.uci=weak.uci}
let options=g.moves({verbose:true}),pick=options.find(m=>m.lan===b?.uci)
if(!pick||Math.random()<.85*(Math.max(0,1700-elo)/1400)**2)pick=options[Math.floor(Math.random()*options.length)]
let script=onLine()&&(repertoire.full||repertoire.m)[n]
if(script)pick=options.find(m=>m.san===script)||pick
if(!b&&!script)grade='Engine unavailable · random reply'
let delay=pace(pick,options,move)-(Date.now()-began)
if(delay>0)await new Promise(resolve=>setTimeout(resolve,delay))
if(id!==epoch)return
tick();if(flag)return
g.move(pick);line.m.push(pick.san);pos=++n;beep()
clock.turn=g.isGameOver()?null:g.turn();clock.stamp=Date.now()
if(coaching)say(notes[ply]||'Your turn. Look for checks, captures and threats.');else botComment(pick,move,ply)}
locked=false
let pending=premove;premove=null
if(selected&&g.get(selected)?.color!==botColor)clearPlan()
if(pending&&!g.isGameOver()){
let legal=g.moves({square:pending.from,verbose:true}).some(m=>m.to===pending.to)
if(legal){selected=pending.from;play(pending.to,true);return}
msg='Premove canceled. The position changed.'}
render()}
function botPanel(){remember();
let review=pos<n,over=g.isGameOver(),title=review?'Reviewing moves':flag?(flag===botColor?'You lost on time':'You won on time'):over?(g.isCheckmate()?(g.turn()===botColor?'Bot wins':'You win'):'Draw'):locked?'Bot thinking…':g.inCheck()?'Check · your move':'Your move'
$('#hero').innerHTML=art+btn('Configure',coaching?'presentation':'bot',coaching?'Coach settings':'Change bot')+'<h1>'+persona()[1]+' '+persona()[2]+'</h1><p>'+line.sub+' · '+times[duration]+'</p>'
if(duration){$('#board').insertAdjacentHTML('beforebegin','<div class=row id=clocks><b id=clock'+(flip?'w':'b')+'></b><b id=clock'+(flip?'b':'w')+'></b></div>');drawTime()}
$('#progress').innerHTML='<div class=rating>'+badge(grade.split(' · ')[1])+'<b>'+(grade||'Move analysis')+'</b></div><p>'+opening()+'</p>'+(repertoire?'<p>'+repertoire.name+' · '+(onLine()&&n<(repertoire.full||repertoire.m).length?'Following your line':'Free play')+'</p>':'')
$('#coach').innerHTML='<h2>'+title+'</h2><p>'+(msg||'Playing as '+(botColor==='w'?'White':'Black'))+'</p><button class=bubble onclick="act(\'Chat\')">'+persona()[1]+' <span></span></button>'
$('.bubble span').textContent=chat.at(-1)[1]
let strip=document.createElement('div');strip.id='botstrip'
strip.append($('.bubble'))
strip.insertAdjacentHTML('beforeend',btn('Undo','undo-2','Undo'))
strip.querySelector('[title=Undo]').disabled=!snapshots.length
strip.insertAdjacentHTML('beforeend','<button id=plan onclick="act(\'Cancel plan\')"></button>')
$('#board').before(strip);showPlan()
$('#moves').innerHTML='<div class=label>Game history</div><div class="moves log">'+line.m.slice(0,pos).map((v,i)=>'<b>'+(!(i%2)?(i/2+1)+'. ':'')+v+(grades[i]?badge(grades[i])+grades[i]:'')+'</b>').join('')+'</div>'
$('.log').scrollTop=99999
$('footer').innerHTML=btn('Configure','rotate-ccw','New game')+btn('Chat','bot','Chat')+(review?btn('Resume',null,'Resume','primary'):'')
if(coaching)lessonPanel(review,over)}
function puzzle(){
let a=puzzles.filter(i=>lines[i].r>=bounds[stats.level-1]&&lines[i].r<bounds[stats.level]&&i!==idx)
let special=a.filter(i=>Object.keys(lines[i].hits).length)
if(special.length&&(brilliantOnly||Math.random()<.24&&special.some(i=>!stats[i])))a=special
let b=a.filter(i=>!stats[i]);if(!b.length)b=a
let longer=b.filter(i=>lines[i].h.length>1)
if(longer.length&&(!line.fen||line.h.length===1||Math.random()<.65))b=longer
choose(b[Math.floor(Math.random()*b.length)])}
function levels(){
d.innerHTML='<div class=row><h2>Puzzle levels</h2>'+btn('Close','x')+'</div>'+btn('BrilliantMode',null,brilliantOnly?'Return to mixed puzzles':'!! Brilliant sacrifices only','option')+'<p>Five new solves advance a level. Choose any level to practice.</p>'+bounds.slice(0,-1).map((r,i)=>btn('Level'+(i+1),null,'Level '+(i+1)+' · '+r+(i===7?'+':'–'+(bounds[i+1]-1)),'option '+(i+1===stats.level?'active':''))).join('');d.showModal()}

visit();setInterval(()=>{if(!document.hidden){visit();$('.fire').outerHTML=flame()}},60000);document.addEventListener('visibilitychange',()=>{if(!document.hidden){visit();render()}})
function nextVariation(i){
let current=lines[i],name=l=>l.name.replaceAll('’',"'").trim(),first,short
for(let step=1;step<puzzles[0];step++){
let j=(i+step)%puzzles[0],v=lines[j]
if(v.color!==current.color||name(v)!==name(current)||v.m.join(' ')===current.m.join(' '))continue
first??=j
if(!stats.mastered[j]){if(v.h.length>=3&&v.sub!==v.eco)return j;short??=j}}
return short??first}
function recommend(){
let choices=[]
for(let i=0;i<puzzles[0];i++)if(i!==lastOpening&&lines[i].h.length>=3&&lines[i].name!==lines[lastOpening]?.name)choices.push(i)
let fresh=choices.filter(i=>!stats.mastered[i])
if(fresh.length)choices=fresh
return choices[Math.floor(Math.random()*choices.length)]}
start(!location.hash||location.hash==='#train'?recommend():lines[idx]?idx:0);navigate()
