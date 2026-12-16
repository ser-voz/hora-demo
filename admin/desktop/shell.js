'use strict'
Object.assign(sections,{Locations:'pin','Working hours':'clock','Business page':'system',Journal:'list'})
const visiblePages=()=>Object.keys(sections).filter(name=>{
  if(['Services','Team'].includes(name))return editor()
  if(name==='Locations')return allowsMode('onsite')&&(editor()||ui.role==='manager')
  if(name==='Business page')return editor()||ui.role==='viewer'
  return true
})
function morePages(){return visiblePages().filter(k=>!['Calendar','Bookings','Clients','Services','Team','Settings'].includes(k))}
function wordmark(){
  return btn(`<img src="${logoSource()}" alt="Hora.biz">`,'nav:Calendar','wordmark','aria-label="Hora.biz calendar"')
}
function inboxPreview(){
  const rows=requests().map(b=>btn(`${avatar(visitClient(b),38)}<span class="v"><strong>${esc(visitClient(b).name)}</strong><small>${visitName(b)} · ${when(b.day)}, ${time(b.start)}</small><small class="deadline">${deadline(b)}</small></span>${icon('right',16)}`,'open:'+b.id,'list-option')).join('')
  return `<h3>${L.bookingRequests}</h3>${rows||empty(L.allCaughtUp)}${btn(L.viewAllBookings+icon('arrow',16),'nav:Bookings','text-btn')}`
}
function scopeRows(){
  return rows(locationIds(),p=>popRow(icon('pin',17)+esc(p.name),'scope:onsite:'+p.id,ui.mode==='onsite'&&ui.branch===p.id))+
    (ui.role==='manager'?'':rows(['online','at_customer'].filter(allowsMode),k=>popRow(icon(k==='online'?'system':'client',17)+modes[k],'scope:'+k,ui.mode===k)))
}
function mastTab(label,action,active){
  const line=active?'<i class="tab-line" aria-hidden="true"></i>':''
  return btn(label+line,action,'tab',active?'aria-current="page"':'')
}
function moveTabLine(from){
  const line=$('#app .tab-line')
  if(!line)return
  const to=line.getBoundingClientRect()
  const delta=from.left-to.left
  if(!to.width||(!delta&&from.width===to.width))return
  line.animate([
    {transform:`translateX(${delta}px) scaleX(${from.width/to.width})`},
    {transform:'none'}
  ],{duration:motionTime.tab,easing:easeOut})
}
function mast(){
  const nav=rows(['Calendar','Bookings','Clients','Services','Team'].filter(n=>visiblePages().includes(n)),n=>mastTab(titles[n],'nav:'+n,n===ui.page))
  const moreActive=morePages().includes(ui.page)
  const extra=mastTab((moreActive?titles[ui.page]:L.more)+icon('down',15),'more',moreActive)
  const business=ui.mode==='onsite'&&!ui.branch?studio.name:scopeName()
  return `<div class="mast">${wordmark()}<nav>${nav}${extra}</nav><div class="grow"></div>
    ${demoButton()}${ib('search','search',L.search,21)}${ib('settings','nav:Settings',L.settings,21)}
    ${btn(avatar(me(),34)+'<span>'+esc(business)+'</span>'+icon('down',15),'locations','workspace',`aria-label="${L.studioLocation}"`)}</div>`
}
const demoButton=()=>btn((ui.scene!=='normal'?ui.scene==='empty'?L.empty:L.refusal:ui.role==='owner'?L.demo:roles[ui.role])+icon('down',13),'demo','demo-control',`aria-label="${L.demoOptions}"`)
function demoPanel(){
  const roleList=Object.entries(roles).filter(([r])=>ui.scene==='empty'||r==='owner'||members.some(m=>m.role===r&&m.active)).map(([r,name])=>[r,name+' · '+(r==='manager'?members.find(m=>m.active&&m.role===r)?.locations.map(id=>branches[id]).join(', ')||branches[0]:rolePerson(r).name)])
  panel(L.demo,linkRow('demoBooking',L.bookingDemo,'','arrow')+select(L.viewAs,'role',roleList,ui.role,'data-demo')+select(L.sampleState,'scene',[['normal',L.everydayUse],['empty',L.emptyWorkspace],['error',L.refuseTheNextAction],...editor()?[['partial',L.demoPartial]]:[],...canBook()?[['expired',L.demoExpired],['removed',L.demoUnassigned]]:[]],ui.scene,'data-demo')+hint(L.emptyWorkspaceResetsTheSampleDataChanges)+
    heading(L.preview,linkRow('auth:signin',L.signIn,'','client')+linkRow('auth:signup',L.createABusiness,'','plus')+linkRow('auth:terms',L.updatedTerms,'','book')+linkRow('demoReview',L.pageInReview,'','system')+linkRow('demoLive',L.publishedPage,'','system')+linkRow('demoColors',L.previewColors,'','light')),btn(L.resetDemo,'reset')+primary(L.done,'close','check'))
}
function actions(){
  switch(ui.page){
    case 'Bookings':return canBook()?primary(L.newBooking,'new'):''
    case 'Clients':return (owner()?btn(L.privacyRequests,'cases'):'')+(editor()?primary(L.newClient,'client:new'):'')
    case 'Services':return btn(L.manageGroups,'groups')+primary(L.addService,'service:new')
    case 'Team':return (canInvite()?btn(L.inviteMember,'invite'):'')+primary(L.addSpecialist,'staff:new')
    case 'Locations':return editor()?primary(L.addLocation,'location:new'):''
    case 'Working hours':return btn(icon('clock',17)+L.history,'history')
    case 'Business page':return publicationActions()
    case 'Journal':return btn(icon('tune',17)+L.filters,'eventFilters')
    default:return ''
  }
}
function studioScreen(){
  if(ui.auth)return authPage()
  ui.team=ui.team.filter(id=>team().some(p=>p.id===id))
  if(ui.page==='Calendar'&&!team().some(p=>p.id===ui.weekPerson))ui.weekPerson=team()[0]?.id??0
  const top=sm.matches?'':mast()
  if(ui.page!=='Calendar'){
    const content={Bookings:()=>studioQueue(queueData()),Clients:clientsPage,Services:catalog,Team:catalog,Locations:locationsPage,'Working hours':hoursPage,'Business page':configFrame,Journal:journalPage,Settings:configFrame}
    if(sm.matches)return bottomTabs()+phonePage(content)
    return `<main class="section-page ${ui.page.toLowerCase().replace(' ','-')}">${top}
      <div class="day-tools"><h1>${titles[ui.page]}</h1>${ui.page==='Bookings'?queueTools():''}<span class="grow"></span>${actions()}</div>
      <section class="section-sheet">${content[ui.page]()}</section></main>`
  }
  if(sm.matches)return bottomTabs()+phoneCalendar()
  const inbox=requests().length
  const queue=btn(`${icon('inbox',19)}<span>${L.requests}</span>${inbox?`<b>${inbox}</b>`:''}`,'inbox','queue',`aria-label="${L.bookingRequests}"`)
  const week=ui.view==='Week'
  const date=week?`${formatDay(weekStart(ui.day),{month:'short',day:'numeric'})} – ${formatDay(weekStart(ui.day)+6,{month:'short',day:'numeric'})}`:fullDate(ui.day)
  const label=week?staff[ui.weekPerson]?.name??L.allTeam:ui.team.length===0?L.allTeam:ui.team.length===1?staff[ui.team[0]].name:`${ui.team.length} ${L.selected}`
  const tools=`<div class="day-tools">
      ${btn(`<h1>${date}</h1>${icon('down',18)}`,'pick-date','big-date')}
      <div class="stepper">${ib('left','step:-1',L.previous,18)}${btn(L.today,'date:0')}${ib('right','step:1',L.nextText,18)}</div>
      <div class="grow"></div>${queue}<div class="tool-line"></div>
      ${btn(`${icon('team',18)}<span>${esc(label)}</span>${icon('down',15)}`,'people','btn team-btn')}
      ${btn(`${titles[ui.view]}${icon('down',15)}`,'mode','btn mode-btn')}
      ${canBook()?primary(L.newBooking,'new'):''}
    </div>`
  const grid=!team().length?empty(L.noSpecialists,L.thereIsNoWorkingCalendarHereYet,editor()?btn(L.openTeam,'nav:Team'):''):ui.view==='List'?`<div class="scroller">${agenda()}</div>`:timeGrid()
  return `<main>${top}${tools}<div class="sheet-calendar">${grid}</div></main>`
}
function render(reset=false,scroll){
  const snapshot=capturePhone()
  // Read the moving line before replacing the header, including mid-flight on a quick second click.
  const previousLine=!sm.matches&&!reduceMotion.matches&&$('#app .tab-line')?.getBoundingClientRect()
  const existing=$('.grid-scroll')
  const oldTop=existing?.scrollTop
  const left=existing?.scrollLeft
  const pos=scrollPositions()
  const focus=document.activeElement?.dataset.act
  document.title=ui.auth?'Hora.biz':titles[ui.page]+' · Hora.biz'
  const app=$('#app'),screen=studioScreen()
  if(!keepPagePreview(app,screen))app.innerHTML=screen
  if(scroll||!reset)restorePositions(scroll||pos)
  if(focus&&!$('#layer').open)$$('#app [data-act]').find(n=>n.dataset.act===focus)?.focus({preventScroll:true})
  templateExample()
  if(!ui.auth&&ui.page==='Bookings'&&ui.selected!=null){
    const a=$('.studio-visit')
    if(a)a.scrollTop=0
  }
  const grid=$('.grid-scroll')
  if(grid){
    const firstSlot=$('.slot',grid)
    if(firstSlot)for(const slot of $$('.slot',grid))slot.tabIndex=slot===firstSlot?0:-1
    const unit=parseFloat(getComputedStyle(grid).getPropertyValue('--hour'))
    const nearNow=sm.matches&&(ui.day===0||ui.view==='Week'&&weekStart(ui.day)===weekStart(0))
    grid.scrollTop=!reset&&oldTop!=null?oldTop:unit*(nearNow?NOW/60-.5:8.8)
    grid.scrollLeft=(!reset&&left)||0
    if(sm.matches&&ui.view==='Week'&&(reset||!existing?.matches('.week'))){
      const col=$$('.column-head',grid)[ui.day-weekStart(ui.day)]
      if(col)grid.scrollLeft=col.offsetLeft-parseFloat(getComputedStyle(grid).getPropertyValue('--axis'))
    }
  }
  if(ui.page==='Calendar'){
    const target=$('#booking-'+ui.focusBooking)
    if(target){
      target.scrollIntoView({block:'center',inline:'nearest'})
      target.classList.add('marked')
      ui.focusBooking=null
    }
  }
  if(sm.matches){
    for(const a of $$('.people-strip .primary,.filters .active,.hours-picker [aria-pressed=true]'))a.scrollIntoView({block:'nearest',inline:'nearest'})
    animatePhone(snapshot)
  }else if(previousLine)moveTabLine(previousLine)
}
function navigate(page,discard=false){
  closePanel();hidePopup()
  const name=visiblePages().includes(page)?page:'Calendar'
  if(discard)lastMove=null
  if(discard){pageMemory.clear();returnPage='Calendar'}
  else rememberPage()
  const state=!discard&&sm.matches&&name!==ui.page?pageMemory.get(name):null
  const {scroll,...filters}=state||{}
  if(name==='Clients'&&filters.client!=null&&!canSee(clients[filters.client]))filters.client=null
  Object.assign(ui,{page:name,query:'',filter:'Requests',selected:null,group:-1,client:null,tab:'',offset:0,person:'',status:'',journal:null,showNotes:false,directoryTop:0},filters)
  render(true,scroll)
}
function jumpBooking(id){
  const b=bookings[id]
  closePanel()
  rememberPage()
  if(!onBranch(b))pageMemory.clear()
  switchScope(b.mode||'onsite',branchOf(b))
  ui.visibleCompleted=true
  changeDay(b.day,true,b.id)
}
function scenario(scene){
  if(scene==='empty'||ui.scene==='empty'){
    const url=new URL(location.href);url.search=scene==='empty'?'empty':'';url.hash=ui.page;location.href=url.href;if(ui.scene==='empty'&&location.search==='')location.reload()
    return
  }
  if(scene==='removed'||scene==='expired'){
    const request=requests().find(b=>canAct(b)&&!b.expired)
    if(!request)return refuse(L.noRequestsAreWaitingForAnAnswer)
    ui.auth=null
    if(scene==='removed'){
      const s=services[request.service]
      s.people=s.people.filter(id=>id!==request.person)
    }else request.demoExpiry=true
    ui.scene='normal'
    navigate('Bookings',true)
    bookingDrawer(request.id)
    return
  }
  ui.scene=scene
  closePanel();render()
}
function activate(el){
  const [act,arg,arg2,arg3]=el.dataset.act.split(':')
  const id=Number(arg)
  if(!['pick-date','month','people','member','locations','more','mode','inbox'].includes(act))hidePopup()
  if(sm.matches&&phoneAction(act,arg,el))return
  switch(act){
    case 'demo':demoPanel();break
    case 'demoBooking':location.assign('../booking/');break
    case 'demoColors':openColorPreview();break
    case 'pageDevice':setPreviewDevice(arg);break
    case 'pageMode':case 'pageAccent':setPreviewColor(act,arg);break
    case 'demoLive':case 'demoReview':
      ui.auth=null;ui.role='owner';web.state=act==='demoLive'?'published':'review';navigate('Business page');break
    case 'reset':if(location.search||location.hash){const url=new URL(location.href);url.search='';url.hash='';location.href=url.href;if(!location.search)location.reload()}else location.reload();break
    case 'clearError':el.closest('.feedback').remove();break
    case 'inbox':popup(el,inboxPreview(),'inbox-preview');break
    case 'mode':popup(el,['Day','Week','List'].map(v=>popRow(titles[v],'view:'+v,ui.view===v)).join(''));break
    case 'nav':navigate(arg);break
    case 'theme':selectTheme(arg);break
    case 'close':closePanel(true);break
    case 'untoast':$('#toast').hidden=true;break
    case 'date':changeDay(id);break
    case 'step':changeDay(ui.day+id*(ui.view==='Week'?7:1));break
    case 'pick-date':ui.month=monthOf(ui.day);popup(el,monthGrid('popup'),'dates');break
    case 'month':ui.month+=id;$('#popup').innerHTML=monthGrid('popup');break
    case 'locations':popup(el,`<h4>${esc(studio.name)}</h4>`+popRow(icon('home',17)+L.overview,'overview')+scopeRows()+popRow(icon('client',17)+L.myAccount,'account'));break
    case 'overview':overview();break
    case 'scope':switchScope(arg,+arg2||0);navigate(ui.page,true);break
    case 'more':popup(el,rows(morePages(),n=>popRow(icon(sections[n],18)+titles[n],'nav:'+n,ui.page===n)));break
    case 'people':popup(el,peopleMenu());break
    case 'member':
      if(ui.view==='Week'){ui.weekPerson=id;hidePopup()}
      else {
        if(ui.team.includes(id))ui.team=ui.team.filter(p=>p!==id)
        else ui.team.push(id)
        if(ui.team.length===team().length)ui.team=[]
        $('#popup').innerHTML=peopleMenu()
      }
      render();break
    case 'all':ui.team=[];render();break
    case 'solo':ui.team=ui.team.length===1&&ui.team[0]===id?[]:[id];ui.weekPerson=id;render();break
    case 'focusDay':ui.team=[ui.weekPerson];changeDay(id,true);break
    case 'view':
      if(arg==='Week')ui.weekPerson=shownTeam()[0]?.id??0
      ui.view=arg;render(sm.matches);break
    case 'jump': $('#toast').hidden=true; jumpBooking(id);break
    case 'open':el.classList.add('marked');bookingDrawer(id);break
    case 'slot':el.classList.add('marked');newBooking({person:id,day:+arg2,start:+arg3,fromSlot:true});break
    case 'new':newBooking(arg?{client:id}:{});break
    case 'search':searchPanel();break
    case 'searchTab':{
      ui.searchTab=arg
      for(const b of $$('.search-tabs button'))b.setAttribute('aria-pressed',String(b===el))
      filterContent('global',$('[data-search=global]').value)
      el.scrollIntoView({inline:'nearest',block:'nearest'})
      break
    }
    default:
      for(const handler of [handleBooking,handleClients,handleCatalog,handleWorkspace,handleBusiness])if(handler(act,arg,arg2,el))break
  }
}
function searchPanel(){
  ui.searchTab='All'
  const tabs=['All','Bookings','Clients',...editor()?['Services','Team']:[]]
  const controls=`<div class="search-tabs" role="group" aria-label="${L.searchIn}">${rows(tabs,key=>btn(titles[key]||L.all,'searchTab:'+key,'',`aria-pressed="${key===ui.searchTab}"`))}</div>`
  panel(L.search,searchField('global',editor()?L.clientsBookingsServicesOrTeam:L.searchWorkspace)+controls+'<div id="global-results">'+globalResults('')+'</div>','','omni')
}
function globalResults(q){
  const tab=ui.searchTab,all=tab==='All',initial=all&&!q.trim()
  const take=all?5:40
  const section=(title,body)=>body?heading(title,body):''
  let html=''
  if(all||tab==='Bookings'){
    const list=bookings.filter(b=>isVisit(b)&&onBranch(b)&&isOpen(b)&&!started(b)&&
      (matchClient(q,visitClient(b))||matches(q,visitClient(b).name,...itemList(b).flatMap(i=>[i.name,staff[i.person].name])))).sort(order)
    html+=section(L.upcomingBookings,rows(list.slice(0,take),b=>btn(`${dot(b.group)}<div class="v"><strong>${esc(visitClient(b).name)} · ${visitName(b)}</strong><small>${visitDate(b)} · ${esc(staff[b.person].name)}</small></div>${icon('right',16)}`,'open:'+b.id,'list-option')))
  }
  if(initial)return html||empty(L.searchThisStudio)
  if(all||tab==='Clients')html+=section(titles.Clients,rows(clientList(q).slice(0,take),personRow))
  if(editor()&&(all||tab==='Services'))html+=section(titles.Services,rows(activeServices().filter(s=>matches(q,s.name,groups[s.group].name)).slice(0,take),s=>serviceLine(s,true)))
  if(editor()&&(all||tab==='Team'))html+=section(titles.Team,rows(specialties().filter(p=>matches(q,p.name,p.role)).slice(0,take),staffLine))
  return html||empty(L.noMatchesFound,L.tryADifferentNameOrService)
}
function filterContent(key,q){
  if(key==='directory'){
    ui.query=q
    if(ui.page==='Clients'){
      ui.client=sm.matches?null:clientList(q)[0]?.id
      $('#results').innerHTML=clientsList(clientList(q))
      if($('.client-page'))$('.client-page').innerHTML=ui.client==null?empty(L.noClientSelected):studioProfile(clients[ui.client])
    }else $('#results').innerHTML=directoryRows()
  }else if(key==='global'){
    const results=$('#global-results')
    results.innerHTML=globalResults(q)
    results.scrollTop=0
  }
  else $('#choices').innerHTML=key==='clients'?clientOptions(q):serviceOptions(q)
}
document.addEventListener('click',e=>{
  if(e.target.matches('dialog')){closePanel(true);return}
  const el=e.target.closest('[data-act]')
  if(el){if(!el.closest('#toast'))$('#toast').hidden=true;activate(el)}
  else if(!e.target.closest('#popup'))hidePopup()
})
document.addEventListener('change',e=>{
  const el=e.target
  if(el.name==='role'&&el.hasAttribute('data-demo')){
    ui.role=el.value;ui.auth=null;switchScope('onsite',locationIds()[0]?.id??0);navigate(ui.page,true);return
  }
  if(el.name==='scene'&&el.hasAttribute('data-demo'))return scenario(el.value)
  if(el.hasAttribute('data-handle'))return conditionalFields(el)
  if(el.matches('[data-display]')){
    ui[el.name]=el.checked
    if(ui.page!=='Settings')render(true)
    return
  }
  if(el.matches('[data-booking]'))bookingChoice(el)
})
document.addEventListener('input',e=>{
  const el=e.target
  const key=el.dataset.search
  if(el.name==="message")templateExample()
  if(key)filterContent(key,el.value)
  if(el.closest('#client-form'))checkCreate()
})
document.addEventListener('submit',e=>{
  e.preventDefault()
  const form=e.target,d=new FormData(form),id=form.getAttribute('id')
  if(id==='client-form')return createBooking(d)
  if(id==='bookingFilters'){
    const start=d.get('from')
    Object.assign(ui,{offset:start?dayOf(start)/7:0,person:d.get('person')||'',status:d.get('status')||'',selected:null})
    closePanel();render(true);return
  }
  if(id==='blockForm')return previewBlock(d)
  if(deny(refusals[id]||conflict))return
  if(!saveClient(id,d)&&!saveCatalog(id,d,form)&&!saveWorkspace(id,d,form))saveBusiness(id,d,form)
})
document.addEventListener('keydown',e=>{
  if(e.target.classList?.contains('slot')&&e.key.startsWith('Arrow')){
    e.preventDefault()
    const button=e.target,lane=button.closest('.lane'),slots=$$('.slot',lane)
    const timeOf=el=>Number(el.dataset.act.split(':')[3])
    const dir=e.key==='ArrowUp'||e.key==='ArrowLeft'?-1:1
    let next=slots[slots.indexOf(button)+dir]
    if(['ArrowLeft','ArrowRight'].includes(e.key)){
      let neighbor=lane
      do{neighbor=dir===1?neighbor.nextElementSibling:neighbor.previousElementSibling}while(neighbor&&!$('.slot',neighbor))
      next=neighbor&&$$('.slot',neighbor).sort((a,b)=>Math.abs(timeOf(a)-timeOf(button))-Math.abs(timeOf(b)-timeOf(button)))[0]
    }
    if(next){button.tabIndex=-1;next.tabIndex=0;next.focus()}
    return
  }
  if(e.key==='Escape'&&!$('#popup').hidden){
    const target=$('#popup').dataset.action
    hidePopup()
    $$('[data-act]').find(el=>el.dataset.act===target)?.focus()
  }
  if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'&&!$('#layer').open&&!ui.auth){
    e.preventDefault();searchPanel()
  }
})
$('#layer').addEventListener('cancel',e=>{e.preventDefault();closePanel(true)},true)
window.addEventListener('resize',hidePopup)
function pageFromLink(){
  const target=decodeURIComponent(location.hash.slice(1)).toLowerCase()
  if(target==='page-style')return openColorPreview()
  if(['signin','signup','terms','register','recovery'].includes(target))ui.auth=target
  else if(!['closed','erased'].includes(ui.auth))ui.auth=null
  navigate(visiblePages().find(k=>k.toLowerCase()===target)||'Calendar')
  if(target==='overview'&&!ui.auth)overview()
}
window.addEventListener('hashchange',pageFromLink)
function resetWorkspace(){
  ui.scene='empty'
  pageMemory.clear()
  revisions.clear()
  lastMove=null
  for(const list of [bookings,events,clients,services,cases,invitations])list.length=0
  for(const p of staff){p.ended=true;p.placeholder=true;p.visible=false}
  members.splice(1);places.splice(1);branches.splice(1)
  web.services=[];web.staff=[];web.locations=[]
  web.phone='';web.email='';web.website='';web.slug=''
  studio.templates={};schedules.clear()
  groups.forEach(g=>g.archived=!g.system)
  web.state='draft';web.title='';web.about={};web.photos=[]
  studio.hours=null;places[0].hours=null
  places[0].name=branches[0]=L.mainLocation;places[0].address=''
}
if(location.search==='?empty')resetWorkspace()
pageFromLink()
