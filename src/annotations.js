export function annotations(root) {
  const marks = new Set()
  let active, position, flipped
  function point(square) {
    const x = square.charCodeAt(0)-96.5, y = 8.5-Number(square[1])
    return flipped ? [8-x,8-y] : [x,y]
  }
  function arrow(pair) {
    const [x,y]=point(pair.slice(0,2)),[u,v]=point(pair.slice(2))
    if(x===u && y===v) return `<rect x="${x-.5}" y="${y-.5}" width="1" height="1" fill="#ff3b30" opacity=".58"/>`
    const dx=Math.abs(u-x),dy=Math.abs(v-y)
    const bend=dx*dy===2
    const a=bend && dx===2?u:x, b=bend && dy===2?v:y
    const angle=Math.atan2(v-b,u-a)*180/Math.PI
    const length=Math.hypot(u-a,v-b)
    const endX=a+(u-a)*(1-.31/length),endY=b+(v-b)*(1-.31/length)
    return `<g opacity=".82"><path d="M${x} ${y} ${bend?'L'+a+' '+b:''} L${endX} ${endY}" stroke="#ffa915" stroke-width=".19" stroke-linejoin="round" fill="none"/><path transform="translate(${u} ${v}) rotate(${angle})" d="M0 0L-.38 -.25V.25Z" fill="#ffa915"/></g>`
  }
  function draw() {
    root.querySelector('.annotations')?.remove()
    const pairs=new Set(marks)
    if(active?.end)pairs.add(active.start+active.end)
    if(pairs.size)root.insertAdjacentHTML('beforeend','<svg class="annotations" aria-hidden="true" viewBox="0 0 8 8">'+Array.from(pairs).sort((a,b)=>Number(b.slice(0,2)===b.slice(2))-Number(a.slice(0,2)===a.slice(2))).map(arrow).join('')+'</svg>')
  }
  function clear(){marks.clear();active=null;draw()}
  const hit=e=>document.elementFromPoint(e.clientX,e.clientY)?.closest('#board .sq')?.dataset.s
  root.addEventListener('contextmenu',e=>e.preventDefault())
  root.addEventListener('pointerdown',e=>{
    if(e.button===0){clear();return}
    if(e.button!==2||!e.isPrimary)return
    const start=hit(e)
    if(!start)return
    e.preventDefault()
    active={start,end:start,id:e.pointerId}
    root.setPointerCapture?.(e.pointerId)
    draw()
  })
  root.addEventListener('pointermove',e=>{
    if(!active||active.id!==e.pointerId)return
    const end=hit(e)
    if(end!==active.end){active.end=end;draw()}
  })
  root.addEventListener('pointerup',e=>{
    if(!active||active.id!==e.pointerId)return
    const end=hit(e),key=active.start+end
    if(end&&!marks.delete(key))marks.add(key)
    active=null;draw()
  })
  const cancel=()=>{if(active){active=null;draw()}}
  root.addEventListener('lostpointercapture',cancel)
  window.addEventListener('blur',cancel)
  document.addEventListener('keydown',e=>{if(e.key==='Escape')clear()})
  return (fen,flip)=>{
    flipped=flip
    if(position!==fen){position=fen;clear()}else draw()
  }
}
