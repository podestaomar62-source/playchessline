import {roundedURL} from './rounded.js'
export const palettes=[
['Olive','#ebedcf','#789653'],['Ivory','#fffbea','#e2dcb6'],['Walnut','#f0d8b4','#b58863'],['Mint','#d1faeb','#07956f'],['Slate','#fff','#555557']]
export const sets=['Rounded','Classic','Bold','Satin','Minimal']
const cache={}
export function pieceURL(key,i,assets){
if(i===1)return assets[key]
let id=i+key
if(cache[id])return cache[id]
if(i===0)return cache[id]=roundedURL(key)
let black=key[0]==='b',bold=i===2,satin=i===3,flat=i===4,rounded=i===0
let color=black?['#565251','','#050505','#292b32','#202122'][i]:'#fcfcfb'
let edge=black&&flat?'#ddd':flat?'#454545':black?'#151517':'#302e30'
let detail=black&&bold?'#fff':edge
let body={
P:'M17 53Q14 41 25 32C17 25 22 14 30 14S43 25 35 32Q46 41 43 53Z',
R:bold?'M13 51L17 25L11 21V10H49V21L43 25L47 51Z':'M14 51L18 25L12 21V9H20V14H26V9H34V14H40V9H48V21L42 25L46 51Z',
N:[
'M12 52Q12 44 24 34L29 25L19 32L14 31L10 35L5 28L18 11L18 4L26 10Q51 9 49 52Z','',
'M10 52Q12 43 24 34L31 22L18 30L10 35L5 29L16 12L15 4L24 10Q42 6 49 31L50 52Z',
'M12 52Q12 46 22 38Q31 31 31 22L20 30L13 30L9 35L4 28L18 12L19 4L26 10Q51 9 49 52Z',
'M10 53L15 42L28 27L17 31L10 36L5 29L18 12L17 5L27 11L36 10L46 19L50 52Z'][i],
B:'M16 51Q18 45 24 41Q7 33 23 15L26 12A5 5 0 1 1 34 12Q57 32 36 41Q42 45 44 51Z',
Q:'M14 51L7 20L20 33L18 14L26 29L30 9L34 29L42 14L40 33L53 20L46 51Z',
K:'M14 51C12 38 2 28 11 22Q17 17 26 23V15H20V9H26V4H34V9H40V15H34V23Q43 17 49 22C58 28 48 38 46 51Z'}[key[1]]
let base=flat?'':bold?'M10 56V51L15 47H45L50 51V56Z':'M10 56Q10 47 18 47Q30 44 42 47Q50 47 50 56Z'
let accents={N:'M18 19L21 17',B:'M37 16L27 28',R:'M13 21H47M18 25H42',K:'M30 26V34',Q:'M14 41Q30 37 46 41',P:''}
let type=key[1]
let svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 60"><defs><linearGradient id="g" x2=".95" y2=".3"><stop stop-color="${black?'#77787d':'#fff'}"/><stop offset=".45" stop-color="${color}"/><stop offset="1" stop-color="${black?'#141416':'#c1c1c0'}"/></linearGradient></defs><g stroke="${edge}" stroke-width="${flat?1:rounded?2.1:1.55}" stroke-linejoin="round" stroke-linecap="round" fill="${satin||rounded?'url(#g)':color}"><path d="${body}"/>${type==='Q'?[[7,20],[18,14],[30,9],[42,14],[53,20]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3.5"/>`).join(''):''}${base?'<path d="'+base+'"/>':''}<path d="${accents[type]}" stroke="${detail}" fill="none" stroke-width="${type==='N'?3:2}"/></g></svg>`
return cache[id]='data:image/svg+xml,'+encodeURIComponent(svg)
}
