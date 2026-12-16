'use strict'
const root=$('#app'),small=matchMedia('(max-width:760px)'),reduced=matchMedia('(prefers-reduced-motion:reduce)')
let toastTimer,scrollFrame
function notify(message){
  const toast=$('#toast')
  toast.hidden=false
  toast.textContent=message
  clearTimeout(toastTimer)
  toastTimer=setTimeout(()=>toast.hidden=true,3800)
}
function syncNav(){
  scrollFrame=0
  const anchors=all('.anchor')
  if(!anchors.length)return
  const sections=all('.sections-body section')
  const threshold=Math.min(innerHeight*.30,144)
  const end=scrollY+innerHeight>=document.documentElement.scrollHeight-3
  const clicked=sections.findIndex(node=>node.contains(document.activeElement)&&node.getBoundingClientRect().top>=0)
  const active=end?(clicked===-1?anchors.length-1:clicked):Math.max(0,sections.findLastIndex(node=>node.getBoundingClientRect().top<=threshold))
  const tab=anchors[active],nav=tab.parentNode
  const changed=!tab.hasAttribute('aria-current')
  for(const [index,node] of anchors.entries()){
    if(index!==active)node.removeAttribute('aria-current')
  }
  if(changed)tab.setAttribute('aria-current','location')
  const left=tab.offsetLeft,width=tab.offsetWidth
  nav.style.setProperty('--tab-x',left+'px')
  nav.style.setProperty('--tab-w',width+'px')
  if(changed&&(left<nav.scrollLeft||left+width>nav.scrollLeft+nav.clientWidth)){
    nav.scrollTo({left:left-(nav.clientWidth-width)/2,behavior:reduced.matches?'instant':'smooth'})
  }
}
const pairedCover=()=>profileLayout==='album'&&!small.matches
function showCover(gallery,index,fade=false){
  const paired=pairedCover()
  coverIndex=paired?index-index%2:index
  const count=coverPhotos().length
  if(count===1)return
  const expand=$('.expand'),counter=$('.counter-text')
  if(expand)expand.dataset.act='photo:'+coverIndex
  if(counter)counter.textContent=(coverIndex+1)+' / '+count
  all('.photo-steps i').forEach((step,i)=>step.classList.toggle('current',i===coverIndex))
  if(gallery.classList.contains('loop')){
    if(expand&&counter)expand.setAttribute('aria-label',t('allPhotos')+' · '+counter.textContent)
    all('button',gallery).forEach((photo,i)=>photo.tabIndex=i===coverIndex?0:-1)
  }
  if(profileLayout==='album'&&(paired||gallery.querySelector('[inert]'))){
    // Restart all layers on the same timeline, even if the last fade is still running.
    const photos=[...gallery.children]
    const animate=fade&&!reduced.matches&&CSS.supports('mix-blend-mode','plus-lighter')
    const from=animate?photos.map(photo=>Number(getComputedStyle(photo).opacity)):null
    for(const [i,photo] of photos.entries()){
      for(const animation of photo.getAnimations())animation.cancel()
      photo.inert=paired&&(i<coverIndex||i>coverIndex+1)
      const opacity=photo.inert?0:1
      if(from&&from[i]!==opacity){
        photo.animate([{opacity:from[i]},{opacity}],{duration:440,easing:'ease-in-out'})
      }
    }
  }
}
// Consecutive arrow presses continue from the requested slide, even mid-scroll.
let coverTarget=null
function stepCover(delta){
  const gallery=$('.gallery')
  const count=coverPhotos().length
  if(count===1)return 0
  if(gallery.classList.contains('loop')){
    coverTarget=(coverTarget??coverIndex)+delta
    scrollCover(gallery,coverTarget)
    return (coverTarget%count+count)%count
  }
  const next=(coverIndex+delta*(pairedCover()?2:1)+count)%count
  if(pairedCover())showCover(gallery,next,true)
  else scrollCover(gallery,next)
  return next
}
function scrollCover(gallery,next){
  const loop=gallery.classList.contains('loop')
  const instant=reduced.matches||(!loop&&Math.abs(next-coverIndex)>1)
  const left=(next+Number(loop))*gallery.getBoundingClientRect().width
  gallery.scrollTo({left,behavior:instant?'instant':'smooth'})
}
function positionCover(index=coverIndex){
  coverTarget=null
  const gallery=$('.gallery')
  if(!gallery)return
  showCover(gallery,index)
  if(!pairedCover())gallery.scrollLeft=(coverIndex+Number(gallery.classList.contains('loop')))*gallery.getBoundingClientRect().width
}
// Restore the same slide before the browser delivers a scroll event for a new width.
let coverViewport=innerWidth
window.addEventListener('resize',()=>{
  if(innerWidth===coverViewport)return
  coverViewport=innerWidth
  positionCover()
})
function enableCoverDrag(gallery){
  let start
  gallery.addEventListener('wheel',()=>{coverTarget=null},{passive:true})
  gallery.addEventListener('pointerdown',event=>{
    coverTarget=null
    if(event.pointerType!=='mouse'||event.button!==0)return
    start={x:event.clientX,left:gallery.scrollLeft,index:coverIndex}
  })
  gallery.addEventListener('pointermove',event=>{
    if(!start||event.pointerType!=='mouse'||!(event.buttons&1))return
    const dx=event.clientX-start.x
    if(!gallery.hasPointerCapture(event.pointerId)){
      if(Math.abs(dx)<6)return
      gallery.setPointerCapture(event.pointerId)
      gallery.classList.add('dragging')
    }
    gallery.scrollLeft=start.left-dx
  })
  const finish=event=>{
    if(!start)return
    const dx=event.clientX-start.x
    const index=start.index
    start=null
    if(!gallery.classList.contains('dragging'))return
    gallery.classList.remove('dragging')
    const step=event.type==='pointerup'&&Math.abs(dx)>Math.min(62,gallery.clientWidth*.14)?-Math.sign(dx):0
    scrollCover(gallery,index+step)
  }
  gallery.addEventListener('pointerup',finish)
  gallery.addEventListener('pointercancel',finish)
  gallery.addEventListener('lostpointercapture',finish)
}
function initGallery(){
  const gallery=$('.gallery')
  if(!gallery)return
  const loop=gallery.classList.contains('loop'),count=coverPhotos().length
  if(loop)enableCoverDrag(gallery)
  positionCover()
  gallery.addEventListener('scroll',()=>{
    if(!gallery.isConnected||pairedCover())return
    const width=gallery.getBoundingClientRect().width
    if(!width)return
    const position=gallery.scrollLeft/width
    const index=loop?(Math.round(position)+count-1)%count:Math.min(count-1,Math.max(0,Math.round(position)))
    if(index!==coverIndex)showCover(gallery,index)
    if(!loop||gallery.classList.contains('dragging'))return
    // Recenter on the identical slide and carry any further steps across the seam.
    const shift=position<=.002?count:position>=count+1-.002?-count:0
    if(coverTarget!==null&&Math.abs(position-1-coverTarget)<.002)coverTarget=null
    if(!shift)return
    gallery.scrollLeft=(index+1)*width
    if(coverTarget!==null){
      coverTarget+=shift
      scrollCover(gallery,coverTarget)
    }
  },{passive:true})
}
function soften(node){
  if(node&&!reduced.matches)node.animate([{opacity:.45,transform:'translateY(5px)'},{opacity:1,transform:'none'}],
    {duration:260,easing:'cubic-bezier(.2,.78,.23,1)'})
}
function focusAction(action){
  const target=all('[data-act]').find(b=>b.dataset.act===action&&!b.disabled&&b.getClientRects().length)
  target?.focus({preventScroll:true})
}
function revealChip(){
  const chip=$('.group-tabs [aria-pressed=true]')
  if(!chip)return
  const bar=chip.parentElement,box=bar.getBoundingClientRect(),item=chip.getBoundingClientRect()
  if(item.left<box.left+8||item.right>box.right-8)bar.scrollLeft+=item.left-box.left-(box.width-item.width)/2
}
function render(action='',transition=0){
  const y=scrollY
  const firstPaint=!root.firstElementChild
  const bar=$('.group-tabs')?.scrollLeft||0
  const active=s.page==='home',flow=steps.includes(s.page)||moving()
  document.documentElement.lang=lang
  document.body.classList.toggle('soft',!active)
  root.innerHTML=(active?landing():flow?checkout():specialPage())+footer()
  const title=$('h1')
  document.title=(s.page==='hidden'||s.page==='stop'?title.innerText:active?studio.name:title.innerText+' · '+studio.name)+' · Hora.biz'
  if(transition){
    scrollTo(0,0)
    title.tabIndex=-1
    title.focus({preventScroll:true})
    if(!reduced.matches&&!firstPaint){
      // Keep the fixed booking bar outside transformed containers on the return trip.
      const panels=active?all('.split-head,.profile,.section-bar,.business>.columns'):[$('.flow-body')||$('main')]
      const offset=small.matches?(transition>0?'64%':'-26%'):'0px'
      for(const panel of panels)panel.animate([{transform:'translateX('+offset+')',opacity:.25},{transform:'translateX(0)',opacity:1}],
        {duration:small.matches?330:185,easing:'cubic-bezier(.2,.78,.23,1)'})
    }
  }else{
    scrollTo(0,y)
    if($('.group-tabs'))$('.group-tabs').scrollLeft=bar
    if(action)focusAction(action)
  }
  revealChip()
  syncNav()
  initGallery()
}
let revision=0
function go(page,back=false,fromHistory=false){
  if(layer.open)layer.close()
  const v=chosen()
  if(steps.includes(page)){
    if(!v.items.length)page='services'
    else if(page==='details'&&v.start===null)page='time'
  }
  if(page==='move'&&(!s.booking||!mayMove(s.booking)))page='manage'
  if((page==='result'||page==='manage')&&!s.booking)page='home'
  if(page==='home'){
    s.visit=freshVisit()
    s.visit.place=s.branch
    s.group=0
  }
  if(!fromHistory){
    const hash=page==='home'?'#home':'#'+page
    if(location.hash!==hash)history.pushState({page,revision},'',hash)
  }
  s.page=page
  render('',back?-1:1)
}
function scene(key,initial=false){
  s.mode=key
  s.notice=''
  begin()
  const open=page=>go(page,false,initial)
  if(key==='manage'||key==='locked'){
    s.booking=sample(key==='locked')
    bookings.push(s.booking)
    return open('manage')
  }
  if(['hidden','limit','stop'].includes(key))return open(key)
  if(key==='full'||key==='taken'){
    begin(0)
    chosen().day=key==='full'?2:3
    if(key==='taken'){
      chosen().start=slots(chosen())[0]
      Object.assign(form,{name:'Alex Morgan',phone:'5125550132',prefix:'+1',email:'',apps:[],remember:false})
      return open('details')
    }
    return open('time')
  }
  if(key==='auto')s.manual=false
  if(key==='home')s.manual=true
  if(key==='services')return open('services')
  if(key==='home'&&!initial){
    s.booking=null
    s.stopped=false
    bookings.length=0
    sold.clear()
    revision++
  }
  open('home')
}
function launch(id,who=-1,place=chosen().place){
  begin(id,who,place)
  go('services')
}
function editItems(action,index){
  const v=chosen()
  if(action==='add'){
    if(v.items.length>=5||v.place==='online'&&v.items.length||!providers(index,v.place).length)return
    v.items.push({id:index,who:-1})
  }else{
    const pos=action==='drop'?index:v.items.findLastIndex(i=>i.id===index)
    if(pos<0)return
    v.items.splice(pos,1)
  }
  v.start=null
  render(action==='drop'?'drop:'+Math.min(index,v.items.length-1):'add:'+index)
}
function chooseDay(d,action){
  if(d<0||d>90)return
  const v=chosen()
  const changed=d!==v.day
  if(changed)v.start=null
  v.day=d
  s.notice=''
  render(action||'date:'+d)
  if(changed&&!reduced.matches){
    $('.available-times').animate([{opacity:.55,transform:'translateY(4px)'},{opacity:1,transform:'none'}],
      {duration:180,easing:'ease-out'})
  }
}
function moveVisit(){
  if(!mayMove(s.booking))return
  s.notice=''
  const b=s.booking
  s.visit={...b,items:b.items.map(item=>({...item})),start:null}
  go('move')
}
function advance(){
  const v=chosen()
  if(!v.items.length)return
  if(s.page==='services')return go('specialist')
  if(s.page==='specialist'){
    s.notice=''
    return go(s.mode==='limit'?'limit':'time')
  }
  if(v.start===null)return
  if(moving()){
    if(!mayMove(s.booking))return go('manage')
    if(!slots(v).includes(v.start))return slotTaken()
    Object.assign(s.booking,{start:v.start,day:v.day,zone:v.zone,moves:s.booking.moves+1})
    s.notice='moved'
    revision++
    return go('manage')
  }
  if(s.page==='time')go('details')
}
function slotTaken(){
  sold.add(chosen().start)
  s.mode=''
  chosen().start=null
  s.notice='taken'
  if(moving()){render('',-1);return}
  go('time',true)
}
function send(){
  if(s.page!=='details')return
  const fields=$('#details')
  const errors=validate()
  for(const node of all('.error',fields))node.textContent=''
  for(const node of all('[aria-invalid]',fields))node.removeAttribute('aria-invalid')
  if(Object.keys(errors).length){
    for(const [key,value] of Object.entries(errors)){
      $('#error-'+key).textContent=value
      fields.elements[key].setAttribute('aria-invalid','true')
    }
    $(':invalid,[aria-invalid]',fields)?.focus()
    return
  }
  const v=chosen()
  if(s.mode==='limit')return go('limit')
  if(s.mode==='taken'||!slots(v).includes(v.start))return slotTaken()
  s.booking={...v,items:assignments(v,v.start),address:v.place==='home'?addressLine():'',
    pending:s.manual,manual:s.manual,moves:0,selfMove:false,cancelled:false}
  bookings.push(s.booking)
  persist()
  revision++
  s.notice=''
  go('result')
}
function clearDetails(){
  forget()
  if(s.page==='details')resetForm()
  render()
  notify(t('cleared'))
}
function changeMode(manualMode){
  s.manual=manualMode
  const v=chosen()
  if(s.manual&&v.start!==null&&v.start<now+120&&steps.includes(s.page)){
    v.start=null
    return go('time',true)
  }
  render()
  notify(t(s.manual?'ask':'instant'))
}
async function copyLink(){
  try{await navigator.clipboard.writeText(studio.url)}
  catch{
    $('#share-link').select()
    if(!document.execCommand('copy'))return
  }
  layer.close()
  notify(t('copied'))
}

let placeOrigin=''
function changePlace(place){
  const v=chosen(),home=s.page==='home'
  if(!fits(v,place))return
  const section=home&&placeOrigin?$('#'+placeOrigin):null
  const before=section?.getBoundingClientRect().top
  if(place!==v.place){
    v.place=place
    if(Number.isInteger(place))s.branch=place
    s.notice=''
    for(const item of v.items){
      if(item.who!==-1&&!providers(item.id,place).includes(item.who)){
        item.who=-1
        s.notice='reselect'
      }
    }
    v.start=null
  }
  render()
  if(home)for(const node of all('.week-hours,.service-list,.team-grid'))soften(node)
  if(section){
    const current=$('#'+placeOrigin)
    scrollBy(0,current.getBoundingClientRect().top-before)
    const target=$('[aria-pressed=true]',current)||$('button',current)
    target?.focus({preventScroll:true})
    syncNav()
  }else focusAction('place')
  placeOrigin=''
}
function activate(button){
  const action=button.dataset.act
  const [key,arg,arg2]=action.split(':'),id=Number(arg),v=chosen()
  const wasDialog=layer.open
  if(wasDialog&&key==='dismiss')return dismissLayer()
  if(wasDialog&&!['prevPhoto','nextPhoto','month','copy'].includes(key))layer.close()
  switch(key){
    case 'language':dialog(t('language'),rows(Object.keys(languages),key=>option(languages[key],'lang:'+key,key===lang)));break
    case 'lang':lang=arg;render('language');break
    case 'demo':showDemo();break
    case 'mode':changeMode(arg==='manual');break
    case 'scene':scene(arg);break
    case 'share':
      dialog(t('share'),`<input id="share-link" value="${studio.url}" readonly ${aria(t('share'))}>${btn(icon('copy')+t('copyLink'),'copy','primary full')}`)
      break
    case 'copy':copyLink();break
    case 'hours':dialog(placeName(s.branch),weekHours());break
    case 'stepCover':stepCover(id);break
    case 'photo':showPhoto(id,false);break
    case 'work':showPhoto(id,true);break
    case 'prevPhoto':showPhoto(photoIndex-1);focusAction(key);break
    case 'nextPhoto':showPhoto(photoIndex+1);focusAction(key);break
    case 'jump':{
      const node=$('#'+arg)
      node.tabIndex=-1
      node.focus({preventScroll:true})
      node.scrollIntoView({behavior:reduced.matches?'instant':'smooth'})
      syncNav()
      break
    }
    case 'group':{
      if(s.group===id)break
      const catalogNode=$('#catalog'),bar=$('.group-tabs').scrollLeft
      s.group=id
      catalogNode.innerHTML=catalog(s.page==='services')
      $('.group-tabs').scrollLeft=bar
      focusAction(action)
      revealChip()
      soften($('.service-list'))
      break
    }
    case 'directory':teamDialog();break
    case 'picker':providerDialog(id);break
    case 'person':personDialog(id,wasDialog);break
    case 'with':launch(+arg2,id,people[id].place);break
    case 'service':serviceDialog(id);break
    case 'quick':s.page==='home'?launch(id):editItems('add',id);break
    case 'book':launch(arg===undefined?undefined:id);break
    case 'another':launch(undefined,-1,v.place);break
    case 'place':
      placeOrigin=button.closest('section')?.id||(wasDialog?'team':'')
      placeDialog()
      break
    case 'setPlace':
      changePlace(Number.isInteger(id)?id:arg)
      break
    case 'setSize':{
      const url=new URL(location.href)
      if(largeDemo)url.searchParams.set('large','0')
      else url.searchParams.set('large','1')
      url.searchParams.set('lang',lang)
      url.hash=''
      location.href=url.href
      break
    }
    case 'back':s.notice='';go(moving()?'manage':steps[stepIndex()-1]||'home',true);break
    case 'exit':go(moving()?'manage':'home',true);break
    case 'go':s.notice='';go(arg,steps.includes(arg)||arg==='home');break
    case 'add':case 'remove':case 'drop':editItems(key,id);break
    case 'summary':dialog(t('visit'),summary(v,true));break
    case 'next':advance();break
    case 'who':
      if(v.items[id].who!==+arg2)v.start=null
      v.items[id].who=+arg2
      s.notice=''
      render(wasDialog?'picker:'+id:action)
      break
    case 'calendar':s.month=monthStart(v.day);calendarDialog();break
    case 'month':
      s.month=id===1?nextMonth(s.month):monthStart(s.month-1)
      calendarDialog()
      focusAction(action)
      break
    case 'week':chooseDay(Math.min(90,Math.max(0,v.day+id)),action);break
    case 'date':chooseDay(id);break
    case 'zone':dialog(t('zone'),rows(zones,(z,i)=>option(z.replaceAll('_',' '),'timezone:'+i,v.zone===z)));break
    case 'timezone':
      v.zone=zones[id]
      if(v.start!==null)v.day=localDay(v.start,v.zone)
      render('zone')
      break
    case 'slot':
      v.start=id
      s.notice=''
      $('.time-card .notice')?.remove()
      for(const node of all('.slot'))node.setAttribute('aria-pressed',String(node===button))
      $('.checkout').innerHTML=summary(v,true)+actionButton()
      $('.dock').outerHTML=dock()
      break
    case 'forget':clearDetails();break
    case 'reschedule':moveVisit();break
    case 'cancel':
      if(mayCancel(s.booking))dialog(t('cancelQuestion'),`<p>${t('cancelInfo')}</p>`+btn(t('cancel'),'cancelYes','danger full')+btn(t('keep'),'dismiss','plain full'))
      break
    case 'cancelYes':
      if(!mayCancel(s.booking))break
      s.booking.cancelled=true
      s.notice=''
      revision++
      render('',1)
      break
    case 'stop':s.stopped=true;render('',1);break
  }
}
document.addEventListener('click',event=>{
  const button=event.target.closest('button[data-act]')
  if(button&&!button.disabled)activate(button)
  else if(event.target===layer){
    const r=layer.getBoundingClientRect()
    if(event.clientY<r.top||event.clientY>r.bottom||event.clientX<r.left||event.clientX>r.right)dismissLayer()
  }
})
document.addEventListener('keydown',e=>{
  if(layer.open){
    if(layer.classList.contains('viewer')&&['ArrowLeft','ArrowRight'].includes(e.key)){
      e.preventDefault()
      showPhoto(photoIndex+(e.key==='ArrowLeft'?-1:1))
    }
  }else if(e.target.closest('.cover')&&['ArrowLeft','ArrowRight'].includes(e.key)){
    e.preventDefault()
    const photo=e.target.closest('.photo')
    const side=pairedCover()&&photo?.matches(':nth-child(even)')?1:0
    const next=stepCover(e.key==='ArrowLeft'?-1:1)
    if(photo)$(`.gallery button[data-act="photo:${next+side}"]`).focus({preventScroll:true})
  }else if(e.target.closest('.work-grid')&&['ArrowLeft','ArrowRight'].includes(e.key)){
    e.preventDefault()
    const current=e.target.closest('.work-image')
    const next=e.key==='ArrowRight'?current.nextElementSibling:current.previousElementSibling
    next?.focus()
  }else if(e.key==='Escape'&&(moving()||steps.includes(s.page)))go(moving()?'manage':'home',true)
})
root.addEventListener('input',e=>{
  const input=e.target
  if(input.form?.id!=='details')return
  if(input.name==='apps'){
    form.apps=new FormData(input.form).getAll('apps')
    return
  }
  form[input.name]=input.type==='checkbox'?input.checked:input.value
  input.removeAttribute('aria-invalid')
  const error=$('#error-'+input.name)
  if(error)error.textContent=''
})
root.addEventListener('submit',e=>{
  e.preventDefault()
  send()
})
// Touch browsers can defer :active until the finger is lifted.
root.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.pointerType==='mouse')return
  const row=e.target.closest('.service-row')
  if(!row)return
  row.classList.add('pressed')
  e.target.addEventListener('lostpointercapture',()=>row.classList.remove('pressed'),{once:true})
})
let touch
document.addEventListener('touchstart',e=>{
  if(e.touches.length!==1){touch=null;return}
  const swipeCover=pairedCover()&&e.target.closest('.album .gallery')
  touch=swipeCover||e.target.closest('.day-strip,.viewer .photo-frame')?e.touches[0]:null
},{passive:true})
// Don't let a horizontal photo swipe consume the next tap as a scroll stop.
layer.addEventListener('touchmove',e=>{
  if(!touch||e.touches.length!==1||!e.cancelable||!layer.classList.contains('viewer'))return
  const p=e.touches[0]
  if(Math.abs(touch.clientX-p.clientX)>Math.abs(touch.clientY-p.clientY))e.preventDefault()
},{passive:false})
document.addEventListener('touchcancel',()=>{touch=null},{passive:true})
document.addEventListener('touchend',e=>{
  if(!touch)return
  const dx=e.changedTouches[0].clientX-touch.clientX,dy=e.changedTouches[0].clientY-touch.clientY
  touch=null
  if(Math.abs(dx)<42||Math.abs(dx)<Math.abs(dy)*1.5)return
  const delta=dx>0?-1:1
  if(layer.open)showPhoto(photoIndex+delta)
  else if(e.target.closest('.album .gallery'))stepCover(delta)
  else chooseDay(chosen().day+delta*7)
},{passive:true})
window.addEventListener('scroll',()=>{
  if(s.page==='home'&&!scrollFrame)scrollFrame=requestAnimationFrame(syncNav)
},{passive:true})
history.scrollRestoration='manual'
// Design review only. Switch covers without resetting branch, locale or an in-progress booking.
if(parent!==window)window.addEventListener('message',event=>{
  if(event.source!==parent||event.data?.type!=='preview-layout')return
  const next=layoutName(event.data.layout)
  if(profileLayout===next)return
  const current=s.page==='home'&&all('.sections-body section').find(node=>node.getBoundingClientRect().bottom>90)
  const anchor=current&&current.getBoundingClientRect().top<150?current:null
  const top=anchor?.getBoundingClientRect().top
  if(layer.open&&layer.classList.contains('viewer'))layer.close()
  profileLayout=next
  coverIndex=0
  if(s.page!=='home')return
  render()
  if(anchor)scrollBy(0,$('#'+anchor.id).getBoundingClientRect().top-top)
  syncNav()
})
window.addEventListener('resize',syncNav)
document.fonts.ready.then(syncNav)
window.addEventListener('popstate',e=>{
  const page=e.state?.page
  if(!page)return scene(location.hash.slice(1)||'home',true)
  if(e.state.revision!==revision&&(steps.includes(page)||page==='move'))return go(s.booking?'manage':'home',true,true)
  go(page,true,true)
})
scene(location.hash.slice(1)||'home',true)
history.replaceState({page:s.page,revision},'')
