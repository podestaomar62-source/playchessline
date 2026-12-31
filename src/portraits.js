const profiles=[
['f6bf91','924331','49a49c',0],['94553e','281f28','e89744',1],['e9ae83','252132','719ce6',2],['ffd2af','a2482d','a48cdb',3],
['efb486','e39243','ca5944',4],['af6850','3a2129','32aa98',5],['c28358','412630','b59447',6],['ffcea7','51403d','6076a8',7],
['864631','2c2024','d9924a',5],['db9974','2b253f','bc698d',3],['f6c097','74402d','45828e',6],['a25f42','271d24','ba5346',0],
['f7c79e','dbb278','5584a5',1],['d38861','98382e','be6252',2],['714234','241e27','6b9676',4],['da986f','37303a','8571b0',7],
['ad6748','352933','227c70',6]]
const hair=[
'M24 50Q11 25 25 20L18 14Q35 17 47 6L45 13Q85 2 76 46L70 36L63 24Q48 38 29 31Z',
'M24 49Q17 43 18 31Q9 20 24 17Q28 3 40 9Q50 -1 62 8Q79 5 79 20Q92 25 78 39L74 48L68 29Q55 36 49 28Q38 34 29 29Z',
'M22 60Q8 15 46 12Q84 8 77 59L68 35L62 27L61 34L39 36L41 27L34 36L28 37Z',
'M23 49C8 23 35 2 55 12C77 11 84 32 75 51Q61 36 58 24Q46 43 28 40Z',
'M23 47Q9 28 28 19Q20 19 24 11Q42 15 59 5Q89 10 76 47L67 26Q49 35 31 28Z',
'M22 55Q10 30 29 16Q37 7 51 15Q77 5 82 32L79 58L69 40L64 24Q55 32 40 30L28 41Z',
'M24 48Q13 22 32 17Q37 4 65 10Q79 13 79 25L71 24Q79 30 74 47L69 31L63 25Q49 31 31 29Z',
'M23 53Q11 42 21 24Q16 15 32 17Q61 -4 77 21L84 19Q83 26 76 30L74 50L65 29Q49 41 29 31Z']
export function portrait(i){
const [skin,h,shirt,cut]=profiles[i],beard=[6,10,14,15,16].includes(i),glasses=[2,7,10,16].includes(i),long=[2,3,5,7,8,9,13].includes(i)
const eyes=[39,62].map(x=>`<g transform="translate(${x} 47)"><path d="M-7 -7 Q-1 -11 6 -8" stroke="#${h}" stroke-width="2.8" fill="none" stroke-linecap="round"/><path d="M-7 2Q0 -7 7 1Q1 6 -7 2" fill="white"/><ellipse cx="1" cy="0" rx="3.5" ry="4" fill="#34282a"/><circle cy="-1.5" r="1.1" fill="white"/>${glasses?'<rect x="-10" y="-6" width="20" height="13" rx="5" fill="#ffffff" fill-opacity=".09" stroke="#302d36" stroke-width="2"/>':''}</g>`).join('')
return `<svg class="face" aria-hidden="true" viewBox="0 0 100 100"><rect width="100" height="100" rx="16" fill="#${shirt}"/><rect width="100" height="100" rx="16" fill="#101522" opacity=".55"/><circle cx="53" cy="60" r="46" fill="#fff" opacity=".09"/>
${long?'<path fill="#'+h+'" d="M20 37Q18 65 11 88H89Q80 65 80 32Z"/>':''}
<path fill="#${shirt}" d="M4 100Q9 82 35 79L50 74L66 79Q91 83 96 100Z"/>
<path fill="#${skin}" d="M39 62H61V80L50 92L39 80Z"/><path fill="#6e312d" opacity=".35" d="M39 67L61 68V77L39 83Z"/>
<path fill="white" opacity=".8" d="M39 76L50 91L34 86L31 80ZM61 76L50 91L66 86L69 80Z"/>
<g transform="rotate(${[-5,3,0,-3][i%4]} 50 48)">
<g fill="#${skin}"><ellipse cx="26" cy="51" rx="6" ry="8"/><ellipse cx="74" cy="51" rx="6" ry="8"/><path d="M25 37Q26 15 50 16Q77 15 75 39L72 59Q69 71 53 76H46Q29 70 28 57Z"/></g>
<path fill="#6a2f2b" opacity=".18" d="M27 29L65 21Q58 31 35 34Q29 61 46 75Q24 70 27 29Z"/>
${cut===5?'<circle cx="42" cy="14" r="13" fill="#'+h+'"/>':''}
<path fill="#${h}" d="${hair[cut]}"/><path fill="#fff" opacity=".12" d="M26 24Q32 11 54 13Q40 14 26 24"/>
${beard?'<path fill="#'+h+'" d="M27 46Q33 62 43 57H58Q68 61 73 46L71 64Q51 91 30 65Z"/>':''}
${eyes}${glasses?'<path stroke="#302d36" stroke-width="2" d="M49 46H52"/>':''}
<path fill="#803526" opacity=".36" d="M50 45L55 55L48 56Z"/>
<path fill="#672f30" d="M41 60Q50 64 60 59Q53 73 41 60"/><path fill="white" d="M42 60Q50 63 59 59Q52 67 42 60"/>
${i===16?'<path fill="#b6b1ab" d="M24 32L32 29L26 45ZM75 32L68 27L74 44Z"/>':''}</g></svg>`}
