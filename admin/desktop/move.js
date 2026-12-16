'use strict'
// Drag and the time picker both stage a draft. Only the confirmation changes a booking.
let lastMove=null
const placement=b=>({person:b.person,day:b.day,start:b.start})
const samePlace=(a,b)=>a.day===b.day&&a.start===b.start&&a.person===b.person
const assignedNames=(b,point)=>[...new Set((b.items||[point]).map(i=>staff[i.person].name))].join(', ')
const stampPlace=(b,point)=>visitDate({...point,minutes:b.minutes})+' · '+assignedNames(b,point)
function confirmMove(){
  const b=choice()
  const row=(label,p)=>{
    const people=b.items?[...new Set(b.items.map(i=>i.person))]:[p.person]
    const avatars=rows(people,id=>avatar(staff[id],30))
    return `<div class="summary"><h4>${label}</h4><strong>${visitDate({...p,minutes:b.minutes})}</strong>
      <div class="row">${avatars}${esc(assignedNames(b,p))}</div></div>`
  }
  const summary=`<div class="move-summary"><div class="row">${avatar(visitClient(b),48)}<div class="v">
    <h3>${esc(visitClient(b).name)}</h3>
    <small>${itemList(b).map(visitName).join(' + ')} · ${duration(b.minutes)} · ${priceText(b)}</small></div></div>
    ${row(L.movingFromLabel,b)}${row(L.placing,draft)}</div>`
  panel(L.confirmNewTime,summary,btn(L.cancel,'close')+primary(L.confirmReschedule,'commitMove','check'),'','timeStep')
}
function moveFits(b,target){
  return canMove(b)&&inScope(b)&&!samePlace(b,target)&&
    availableStarts(b,services[b.service],target.person,target.day,b.id).includes(target.start)
}
function applyMove(b,target){
  const before=stampPlace(b,b)
  b.history.push(L.rescheduledByTheTeam+before)
  for(const i of b.items||[]){
    i.start+=target.start-b.start
    i.day=target.day
  }
  Object.assign(b,placement(target),{moved:true})
  addEvent('moved',b,'confirmed',before,stampPlace(b,b))
  jumpBooking(b.id)
}
// In the refusal preview another guest can take the selected time while the
// confirmation is open. Never create a competing booking over the original.
function refreshBusyTime(b){
  const {person,day,start}=draft
  const s=services[b.service]
  const other=clients.find(c=>c.id!==b.client&&canSee(c))
  if(!other||!fits(person,day,start,s.minutes,null,s))return
  const guest=addBooking(person,day,start,other.id,s.id)
  Object.assign(guest,{location:branchOf(b),mode:b.mode,before:s.before,after:s.after,priceMode:s.priceMode,maxPrice:s.maxPrice})
  addEvent('created',guest).actor='public'
}
function commitMove(){
  const b=choice()
  if(ui.scene==='error'||!moveFits(b,draft)){
    if(ui.scene==='error'&&moveFits(b,draft))refreshBusyTime(b)
    draft.start=null
    render()
    timeStep()
    if(!deny(badTime))refuse(badTime)
    return
  }
  lastMove={booking:b,from:placement(b),to:placement(draft),role:ui.role}
  applyMove(b,draft)
  toast(L.moved+visitDate(b),L.undoMove,'undoMove')
}
function undoMove(){
  const last=lastMove
  lastMove=null
  if(!last||last.role!==ui.role||!samePlace(last.booking,last.to)||!moveFits(last.booking,last.from))return toast(L.undoUnavailable)
  applyMove(last.booking,last.from)
  toast(L.undoDone,'','','open:'+last.booking.id)
}

// A hold starts a touch drag without taking normal calendar scrolling away.
let drag=null,swallowTap=false
function holdBooking(e,point,touch){
  const el=e.target.closest('[data-move]')
  if(!el||drag||$('#layer').open||(!touch&&e.button!==0))return
  const b=bookings[el.dataset.move]
  if(!canMove(b))return
  drag={b,el,touch,x:point.clientX,y:point.clientY,grid:el.closest('.grid-scroll')}
  if(touch||!drag.grid)drag.timer=setTimeout(beginMove,360)
}
function beginMove(){
  const d=drag
  if(!d||!d.el.isConnected||!canMove(d.b))return stopDrag()
  d.active=true
  if(d.touch)buzz()
  if(!d.grid){
    moveBooking(d.b)
    return
  }
  d.startLeft=d.grid.scrollLeft
  d.startTop=d.grid.scrollTop
  d.grid.classList.add('dragging')
  d.el.classList.add('drag-origin')
  d.tip=document.createElement('div')
  d.tip.className='drag-bubble'
  document.body.append(d.tip)
  d.lanes=$$('.lane',d.grid).map(el=>{
    const person=Number(el.dataset.person),day=Number(el.dataset.day)
    const step=services[d.b.service].step
    const starts=availableStarts(d.b,services[d.b.service],person,day,d.b.id)
      .filter(start=>!samePlace(d.b,{person,day,start}))
    const windows=starts.map((start,i)=>{
      const mark=document.createElement('div')
      const first=starts[i-1]!==start-step,last=starts[i+1]!==start+step
      mark.className='move-window '+(first&&last?'only':first?'first':last?'last':'')
      mark.style.cssText=position(start,Math.min(step,d.b.minutes))
      el.append(mark)
      return {start,person,day,mark}
    })
    return {el,windows,step}
  })
  markTarget()
}
function markTarget(){
  const {x,y,grid,lanes,tip}=drag
  const boundary=grid.getBoundingClientRect()
  const inside=x>$('.axis',grid).getBoundingClientRect().right&&x<boundary.right&&y>$('.column-heads',grid).getBoundingClientRect().bottom&&y<boundary.bottom
  let next
  if(drag.moved&&inside)for(const {el,windows,step} of lanes){
    const r=el.getBoundingClientRect()
    if(x<r.left||x>=r.right)continue
    const t=(y-r.top)*1440/r.height
    next=windows.find(w=>w.start<=t&&t<w.start+Math.min(step,drag.b.minutes))
    break
  }
  if(drag.target!==next||!tip.textContent){
    drag.target?.mark.classList.remove('drop-here')
    next?.mark.classList.add('drop-here')
    drag.target=next
    tip.classList.toggle('valid',!!next)
    tip.innerHTML=next?`<b>${esc(staff[next.person].name)}</b>${when(next.day)} · ${range(next.start,next.start+drag.b.minutes)}`:L.dragTime
  }
  const margin=tip.offsetWidth/2+10
  tip.style.left=Math.max(margin,Math.min(innerWidth-margin,x))+'px'
  tip.style.top=Math.max(8,y-tip.offsetHeight-(drag.touch?42:18))+'px'
}
function scrollByEdge(){
  if(!drag?.active||!drag.grid)return
  const {grid,x,y}=drag
  const bounds=grid.getBoundingClientRect()
  const speed=(value,start,end)=>value<start+28?-7:value>end-28?7:0
  const dx=speed(x,$('.axis',grid).getBoundingClientRect().right,bounds.right)
  const dy=speed(y,$('.column-heads',grid).getBoundingClientRect().bottom,bounds.bottom)
  if((dx||dy)&&x>=bounds.left&&x<=bounds.right&&y>=bounds.top&&y<=bounds.bottom){
    grid.scrollBy(dx,dy)
    markTarget()
  }
  drag.frame=requestAnimationFrame(scrollByEdge)
}
function movePointer(e,p){
  if(!drag)return
  const moved=drag.moved||Math.hypot(p.clientX-drag.x,p.clientY-drag.y)>7
  if(!drag.active&&moved){
    if(drag.touch||!drag.grid)return stopDrag()
    beginMove()
  }
  if(!drag?.active)return
  if(e.cancelable)e.preventDefault()
  // Holding a tall booking may put the finger over another start time.
  // Wait for actual movement before targeting a slot or scrolling the grid.
  if(!moved||!drag.grid)return
  if(!drag.moved){
    drag.moved=true
    drag.frame=requestAnimationFrame(scrollByEdge)
  }
  drag.x=p.clientX
  drag.y=p.clientY
  markTarget()
}
function stopDrag(commit=false){
  const d=drag
  if(!d)return
  drag=null
  clearTimeout(d.timer)
  if(!d.active)return
  swallowTap=true
  setTimeout(()=>{swallowTap=false},420)
  if(!d.grid)return
  if(d.frame!=null)cancelAnimationFrame(d.frame)
  d.tip.remove()
  $$('.move-window',d.grid).forEach(el=>el.remove())
  d.grid.classList.remove('dragging')
  d.el.classList.remove('drag-origin')
  if(!commit||!d.moved)return
  if(!d.target||!moveFits(d.b,d.target)){
    d.grid.scrollTo(d.startLeft,d.startTop)
    d.el.focus({preventScroll:true})
    return refuse(L.dragInvalid)
  }
  draft={move:d.b.id,service:d.b.service,client:d.b.client,...placement(d.target)}
  confirmMove()
}
document.addEventListener('pointerdown',e=>{
  swallowTap=false
  if(e.pointerType!=='touch')holdBooking(e,e,false)
},{capture:true})
document.addEventListener('pointermove',e=>{if(drag&&!drag.touch)movePointer(e,e)})
document.addEventListener('pointerup',e=>{if(drag&&!drag.touch)stopDrag(true)})
document.addEventListener('pointercancel',()=>{if(drag&&!drag.touch)stopDrag()})
document.addEventListener('touchstart',e=>{
  if(e.touches.length===1)holdBooking(e,e.touches[0],true)
  else stopDrag()
},{passive:true})
document.addEventListener('touchmove',e=>{if(drag?.touch)movePointer(e,e.touches[0])},{passive:false})
document.addEventListener('touchend',e=>{
  if(!drag?.touch)return
  if(drag.active&&e.cancelable)e.preventDefault()
  stopDrag(true)
},{passive:false})
document.addEventListener('touchcancel',()=>stopDrag())
document.addEventListener('contextmenu',e=>{if(drag||e.target.closest('[data-move]'))e.preventDefault()})
document.addEventListener('click',e=>{
  if(swallowTap&&e.detail){e.preventDefault();e.stopImmediatePropagation();swallowTap=false}
},true)
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&drag)stopDrag()})
window.addEventListener('blur',()=>stopDrag())
window.addEventListener('resize',()=>stopDrag())
