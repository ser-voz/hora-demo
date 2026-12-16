'use strict'
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)')
const buzz=()=>{if(!reduceMotion.matches)navigator.vibrate?.(8)}
const easeOut='cubic-bezier(.2,.78,.23,1)'
const motionTime={page:270,drawer:320,detail:340,close:205,step:240,tab:260,row:325}
const panelEase='cubic-bezier(.26,.48,.25,1)'
const listEase='cubic-bezier(.24,.55,.25,1)'
function slideIn(el,x=0,y=0,duration=motionTime.step,easing=easeOut){
  if(!el||reduceMotion.matches)return
  el.animate([{translate:`${x}px ${y}px`,opacity:.35},{translate:'0px 0px',opacity:1}],{duration,easing})
}
let clientTransition
function capturePhone(){
  if(!sm.matches||reduceMotion.matches)return
  const main=$('#app main')
  if(!main)return
  const active=$('.bottom [aria-current]')
  const name=main.dataset.name
  const client=main.dataset.client
  const snapshot={main,name,client,index:active?.offsetLeft,day:main.dataset.day,sub:main.dataset.sub}
  if(clientTransition){
    // A quick Back (or a second tap on the same row) resumes at the current frame.
    const {id,back,cover,finish}=clientTransition
    if(back===(ui.client!=null)&&id===String(ui.client??client)){
      snapshot.reverseAt=1-Math.min(1,cover.currentTime/cover.effect.getTiming().duration)
    }
    finish()
  }
  if(name!==(ui.auth||ui.page)||client!==String(ui.client)){
    snapshot.positions=scrollPositions()
    snapshot.rect=main.getBoundingClientRect()
    if(name==='Clients'&&ui.page==='Clients'){
      if(ui.client!=null)snapshot.row=clientAnchor(main,ui.client)
      snapshot.heading=$('.phone-heading h1',main).getBoundingClientRect()
      snapshot.search=$('.phone-heading [data-act="search"]',main).getBoundingClientRect()
    }
  }
  return snapshot
}
function makeInert(node){
  // A non-interactive outgoing surface, removed when the slide finishes.
  for(const el of $$('[id],[name],[form],[data-act],[data-search]',node)){
    for(const attr of ['id','name','form','data-act','data-search'])el.removeAttribute(attr)
  }
  node.inert=true
  node.setAttribute('aria-hidden','true')
}
function slideAway(node,rect,keyframes,{duration=235,host=document.body,delay=0,easing=easeOut}={}){
  makeInert(node)
  Object.assign(node.style,{position:'fixed',pointerEvents:'none',zIndex:10,left:rect.left+'px',top:rect.top+'px',width:rect.width+'px',height:rect.height+'px'})
  host.append(node)
  const surface=host===document.body?node:host
  const anim=node.animate(keyframes,{duration,delay,easing,fill:'both'})
  anim.onfinish=anim.oncancel=()=>surface.remove()
}
function clientAnchor(main,id){
  const row=$('.names:not(.profile-underlay) [data-act="profileClient:'+id+'"]',main)
  if(!row)return
  const box=row.getBoundingClientRect(),view=row.parentElement.getBoundingClientRect()
  if(box.bottom<=view.top||box.top>=view.bottom)return
  const name=$('strong',row)
  return {row,box,face:$('.avatar',row).getBoundingClientRect(),name:name.getBoundingClientRect(),size:parseFloat(getComputedStyle(name).fontSize)}
}
function animateClient(main,old,back){
  const anchor=back?clientAnchor(main,old.client):old.row
  const list=$('.names:not(.profile-underlay)',back?main:old.main)
  const card=$('.client-page:not(.profile-underlay)',back?old.main:main)
  if(!anchor||!card||!list||back&&old.positions[0]?.[1]>10)return false
  const sheet=$('.section-sheet',main),leaving=back?card:list
  const fill=document.createElement('div')
  fill.className='profile-fill'
  makeInert(leaving)
  leaving.classList.add('profile-underlay')
  card.classList.add('profile-motion')
  sheet.append(leaving,fill)
  if(!back) $('.scroller',list).scrollTop=old.positions[0][1]
  // Read both endpoints before starting any motion. Avatar and text use a left-centre origin.
  const box=sheet.getBoundingClientRect(),face=$('.guest .avatar',card),name=$('.guest h2',card)
  const photo=face.getBoundingClientRect(),title=name.getBoundingClientRect()
  const fontRatio=anchor.size/parseFloat(getComputedStyle(name).fontSize)
  const heading=$('.phone-heading h1',main),to=heading.getBoundingClientRect()
  const search=$('.phone-heading [data-act="search"]',main),searchLeft=search.getBoundingClientRect().left
  const align=(from,to,scale,lift=0)=>'translate('+(from.left-to.left)+'px,'+(from.top-to.top+(from.height-to.height)/2-lift)+'px) scale('+scale+')'
  heading.animate([{transform:align(old.heading,to,old.heading.height/to.height)},{transform:'none'}],{duration:290,easing:listEase})
  search.animate([{transform:'translateX('+(old.search.left-searchLeft)+'px)'},{transform:'none'}],{duration:290,easing:listEase})
  for(const button of $$('.phone-heading button:not([data-act="search"])',main)){
    button.animate([{opacity:0},{opacity:0,offset:.4},{opacity:1}],{duration:260})
  }
  const timing={duration:back?330:390,easing:'cubic-bezier(.35,.1,.3,1)',direction:back?'reverse':'normal',fill:'both'}
  const animations=[]
  const play=(el,frames)=>{
    const anim=el.animate(frames,timing)
    if(old.reverseAt!=null)anim.currentTime=timing.duration*old.reverseAt
    animations.push(anim)
    return anim
  }
  const move=(el,transform)=>play(el,[{transform},{transform:'none'}])
  // Move the whole profile with the portrait so controls never cross its path.
  const lift=anchor.face.top-photo.top+(anchor.face.height-photo.height)/2
  move($('.bio',card),'translateY('+lift+'px)')
  move(face,align(anchor.face,photo,anchor.face.width/photo.width,lift))
  move(name,align(anchor.name,title,fontRatio,lift))
  // Expand a plain paper layer from the tapped row without resizing the scroll view.
  const start='translateY('+(anchor.box.top-box.top)+'px) scaleY('+anchor.box.height/box.height+')'
  const cover=play(fill,[{transform:start,opacity:0},{opacity:1,offset:.12},{transform:'none',opacity:1}])
  for(const el of $$('.avatar,strong',anchor.row))play(el,[{opacity:0},{opacity:0}])
  play(list,[{opacity:1},{opacity:0,offset:.52},{opacity:0}])
  for(const part of $$('.guest small,.guest .btn,.client-tabs,.profile-body',card)){
    play(part,[{opacity:0},{opacity:0,offset:.48},{opacity:1}])
  }
  const finish=()=>{
    clientTransition=null
    cover.onfinish=cover.oncancel=null
    fill.remove()
    leaving.remove()
    card.classList.remove('profile-motion')
    for(const anim of animations)anim.cancel()
  }
  clientTransition={id:back?old.client:String(ui.client),back,cover,finish}
  cover.onfinish=cover.oncancel=finish
  if(back)anchor.row.focus({preventScroll:true})
  return true
}
function animateRows(root){
  const menu=root.matches('.menu-sheet')
  const items=$$(menu?'.panel-body :is(.list-option,.pop-row,.section>h3,.demo-control,.text-btn)':
    '.person-choice,.queue-entry,.agenda-entry,.group-heading,.offering,.roster-row,.branch-line,.event-line,.schedule-line',root)
  if(!items.length)return false
  const view=(items[0].closest('.scroller,.panel-body')||root).getBoundingClientRect()
  const visible=[]
  for(const item of items){
    const rect=item.getBoundingClientRect()
    if(rect.top>=view.bottom)break
    if(rect.bottom>view.top&&rect.height)visible.push(item)
  }
  // Stagger the visible window, including its last partial row, even after restoring a scroll offset.
  const step=Math.min(22,(menu?95:125)/Math.max(1,visible.length-1))
  const from=menu?{transform:'translateY(10px)',opacity:.35}:{transform:'translateY(20px)',opacity:0}
  visible.forEach((el,i)=>el.animate([from,{transform:'none',opacity:1}],
    {duration:menu?270:motionTime.row,delay:i*step,easing:listEase,fill:'backwards'}))
  return visible.length>0
}
function animatePhone(old){
  const main=$('#app main')
  if(!main)return
  const name=ui.auth||ui.page,client=String(ui.client),sub=[ui.tab,ui.group,ui.filter,ui.showNotes,ui.view].join('/')
  Object.assign(main.dataset,{name,client,day:ui.day,sub})
  if(reduceMotion.matches)return
  const tab=$('.bottom [aria-current]')
  if(tab&&old?.index!=null){
    const delta=old.index-tab.offsetLeft
    const indicator=$('.bottom .current-tab')
    if(delta&&indicator)indicator.animate([{translate:delta+'px 0'},{translate:'0 0'}],{duration:motionTime.tab,easing:easeOut})
  }
  const profile=old?.name==='Clients'&&name==='Clients'&&old.client!==client
  const nested=old&&old.name!==name&&(!primaryPages().includes(name)||!primaryPages().includes(old.name))
  if((profile||nested)&&old.rect){
    const back=profile?ui.client==null:primaryPages().includes(name)
    if(profile&&animateClient(main,old,back))return
    const detail=name==='Journal'||name==='Business page'
    const timing=detail?{duration:motionTime.detail,easing:panelEase}:undefined
    const previous=old.main
    slideAway(previous,old.rect,[{translate:'0 0',opacity:1},{translate:back?'100% 0':'-26% 0',opacity:back?1:0}],timing)
    const scrollers=$$('.scroller,.grid-scroll,.people-strip,.filters,.hours-picker',previous)
    scrollers.forEach((n,i)=>n.scrollTo(...(old.positions[i]||[0,0])))
    if(!back)previous.style.zIndex='0'
    main.style.position='relative'
    main.style.zIndex='1'
    slideIn(main,back?-innerWidth*.18:innerWidth*.73,0,timing?.duration??motionTime.page,timing?.easing)
  }else if(!old||old.name!==name||old.sub!==sub){
    if(!animateRows(main))slideIn($('.profile-body,.config-scroll .editor',main)||$('.section-sheet',main)||main,0,9)
  }else if(name==='Calendar'&&Number(old.day)!==ui.day){
    slideIn($('.sheet-calendar',main),Math.sign(ui.day-old.day)*50)
    const picked=$('.week-strip .picked',main)
    if(picked)slideIn(picked,0,3,175)
  }
}
let returning=false
document.addEventListener('click',e=>{
  const button=e.target.closest('#layer button')
  returning=!!button&&(button.matches('.panel-head button:not(.dismiss)')||[L.goBack,L.back].includes(button.textContent.trim()))
},true)
function animateSheet(el,previous){
  if(reduceMotion.matches)return
  const sheet=$('.sheet',el),bottom=el.matches('.confirm,.menu-sheet')
  if(el.matches('.omni')){
    // Keep the focused field still while the phone opens its keyboard.
    sheet.animate([{opacity:.65},{opacity:1}],{duration:150,easing:'ease-out'})
    return
  }
  if(previous==='full'&&!bottom){
    slideIn($('.panel-body',el),returning?-42:42)
    return
  }
  // A confirmation starts below the viewport even over a full-height booking.
  if(el.matches('.confirm')){
    sheet.animate([{translate:'0 100%'},{translate:'0 0'}],{duration:motionTime.drawer,easing:panelEase})
  }else{
    slideIn(sheet,bottom?0:innerWidth*.7,bottom?Math.min(220,el.offsetHeight):0,motionTime.drawer,panelEase)
  }
  if(!bottom&&el.id==='layer'){
    $('#app main')?.animate([{translate:'0 0'},{translate:'-16% 0'}],{duration:motionTime.drawer,easing:panelEase})
  }
  if(el.matches('.menu-sheet'))animateRows(el)
}
function exitSheet(el,host=document.body,afterConfirmation=false){
  if(reduceMotion.matches)return
  const sheet=$(':scope > .sheet',el)
  if(!sheet)return
  const bottom=el.matches('.confirm,.menu-sheet')||sheet.style.translate
  const rect=sheet.getBoundingClientRect()
  const copy=sheet.cloneNode(true)
  copy.style.translate=''
  const frame=document.createElement('div')
  frame.className='out-sheet '+el.className
  frame.inert=true
  frame.style.zIndex=el.id==='confirmation'?16:15
  const delay=afterConfirmation?85:0
  const fade=el.matches('.omni')&&!bottom
  const duration=fade?140:motionTime.close
  frame.style.setProperty('--exit-ms',duration+'ms')
  frame.style.setProperty('--exit-delay',delay+'ms')
  host.append(frame)
  const to=bottom?'0 100%':'100% 0'
  const frames=fade?[{opacity:1},{opacity:0}]:[{translate:'0 0'},{translate:to}]
  slideAway(copy,rect,frames,{duration,host:frame,delay})
  $('.panel-body',copy).scrollTop=$('.panel-body',sheet).scrollTop
}
function settleRequest(b,verb){
  if(!sm.matches||ui.page!=='Bookings'||ui.filter!=='Requests')return false
  const entry=$('[data-booking-id="'+b.id+'"]')
  if(!entry)return false
  closePanel()
  buzz()
  const h=entry.offsetHeight
  const note=verb+' · '+visitClient(b).name
  entry.innerHTML=`<div class="answered" role="status">${icon('done',20)}${esc(note)}</div>`
  const finish=()=>{
    if(entry.isConnected){
      render()
      toast(note,'','',b.status==='confirmed'?'jump:'+b.id:'')
    }
  }
  if(reduceMotion.matches){finish();return true}
  entry.style.height=h+'px'
  $('.answered',entry).style.height='100%'
  entry.animate([{height:h+'px',opacity:1},{height:'0px',marginBlock:'0px',opacity:0}],{duration:255,delay:520,easing:easeOut,fill:'forwards'}).finished.then(finish)
  return true
}

// Horizontal paging belongs only to the date strip and agenda, never the time grid.
let gesture
document.addEventListener('pointerdown',e=>{
  if(!sm.matches||!e.isPrimary||e.button!==0)return
  const el=e.target.closest('.agenda-scroll,.week-strip,.panel-head')
  if(!el||el.matches('.panel-head')&&e.target.closest('button'))return
  gesture={el,x:e.clientX,y:e.clientY,id:e.pointerId,sheet:el.closest('.sheet')}
})
document.addEventListener('pointermove',e=>{
  if(!gesture||e.pointerId!==gesture.id||drag?.active)return
  const {el,x,y,sheet}=gesture
  const diff=sheet?e.clientY-y:e.clientX-x
  const cross=sheet?e.clientX-x:e.clientY-y
  if(!gesture.active){
    if(Math.abs(diff)<10)return
    if(Math.abs(cross)>Math.abs(diff)||sheet&&diff<0||!el.isConnected){gesture=null;return}
    gesture.active=true
    el.setPointerCapture(e.pointerId)
  }
  if(sheet&&!reduceMotion.matches)sheet.style.translate='0 '+Math.max(0,diff)+'px'
})
function endGesture(e,cancel=false){
  if(!gesture||gesture.id!==e.pointerId)return
  const {el,x,y,sheet,active}=gesture
  gesture=null
  if(!active||!el.isConnected)return
  if(sheet){
    if(!cancel&&e.clientY-y>76)closePanel(true)
    else{slideIn(sheet,0,Math.max(0,e.clientY-y),185);sheet.style.translate=''}
  }else if(!cancel&&Math.abs(e.clientX-x)>54&&!$('#layer').open){
    changeDay(ui.day+Math.sign(x-e.clientX)*(el.matches('.week-strip')?7:1))
  }
}
document.addEventListener('pointerup',e=>endGesture(e))
document.addEventListener('pointercancel',e=>endGesture(e,true))
if(window.visualViewport){
  const layerStyle=$('#layer').style
  let pending=false
  const keyboardFit=()=>{
    pending=false
    const {height,offsetTop}=visualViewport
    layerStyle.setProperty('--usable-height',height+'px')
    layerStyle.setProperty('--keyboard-top',offsetTop+'px')
  }
  const scheduleFit=()=>{
    if(pending)return
    pending=true
    requestAnimationFrame(keyboardFit)
  }
  visualViewport.addEventListener('resize',scheduleFit)
  visualViewport.addEventListener('scroll',scheduleFit)
  keyboardFit()
}
