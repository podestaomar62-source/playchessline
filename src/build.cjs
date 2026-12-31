const fs=require('fs'),read=p=>fs.readFileSync(p,'utf8')
let assets={}
for(let f of fs.readdirSync('pieces'))assets[f.slice(0,2)]='data:image/svg+xml;base64,'+fs.readFileSync('pieces/'+f).toString('base64')
for(let i of 'menu presentation settings book-open thumbs-up undo-2 star bot sun moon puzzle chart-no-axes-column lock-keyhole settings-2 rotate-ccw lightbulb chevron-left chevron-right chevron-down arrow-left-right expand shrink x check graduation-cap volume-2 volume-x repeat-2'.split(' '))assets[i]=read('node_modules/lucide-static/icons/'+i+'.svg')
let js=require('esbuild').buildSync({entryPoints:['app.js'],bundle:true,minify:true,write:false,define:{OPENINGS:read('../dist/lines.json'),TACTICS:require('./brilliant.cjs'),assets:JSON.stringify(assets)}}).outputFiles[0].text
fs.writeFileSync('../dist/index.html',read('index.html').replace('EXTRA',read('extra.css')).replace('FONTDATA',fs.readFileSync('node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2').toString('base64')).replace('SCRIPTJS',()=>js))
