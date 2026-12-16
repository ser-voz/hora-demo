'use strict'
// The small layout uses exactly the same workspace, forms and permission checks.
const primaryPages=()=>['Calendar','Bookings','Clients','Services'].filter(n=>visiblePages().includes(n))
const phoneViews={List:L.scheduleList,Day:L.scheduleDay,Week:L.scheduleWeek}
const pageMemory=new Map()
let returnPage='Calendar'
if(sm.matches)ui.view='List'
sm.addEventListener('change',e=>{
  if(!e.matches&&$('#confirmation'))closePanel(true)
  if(ui.view!=='Week')ui.view=e.matches?'List':'Day'
  if(e.matches&&ui.page==='Clients')ui.client=null
  render()
})

function bottomTabs(){
  const tabs=primaryPages(),count=requests().length
  const active=tabs.indexOf(ui.page)
  return `<nav class="bottom" style="--tabs:${tabs.length+1};--index:${active<0?tabs.length:active}"><i aria-hidden="true" class="current-tab"></i>${rows([...tabs,L.more],(key,i)=>
    btn(icon(sections[key]||'more',22)+'<span>'+ (titles[key]||L.more)+'</span>'+(key==='Bookings'&&count?`<b class="badge">${count}</b>`:''),
      key===L.more?'more':'nav:'+key,'nav-item',i===(active<0?tabs.length:active)?'aria-current="page"':''))}</nav>`
}
function moreSheet(){
  const links=visiblePages().filter(k=>!primaryPages().includes(k))
  const more=rows(links,k=>popRow(icon(sections[k])+titles[k],'nav:'+k,k===ui.page))
  const person={...me(),name:myName()}
  const profile=btn(avatar(person,42)+`<span class="v grow"><strong>${esc(studio.name)}</strong><small>${esc(person.name)} · ${roles[ui.role]}</small></span>${icon('right',17)}`,'overview','list-option studio-link')
  panel(L.more,profile+`<div class="menu-links">${more}${popRow(icon('arrow')+L.bookingDemo,'demoBooking')}</div>`+heading(L.manageLocation,scopeRows())+demoButton(),'','menu-sheet')
  // Keep the profile visible even when the phone loses the preview connection.
  const photo=$('#layer .studio-link img')
  if(photo&&!photo.naturalWidth){
    photo.hidden=true
    photo.insertAdjacentHTML('beforebegin',avatar({id:person.id,name:person.name},42))
    const initials=photo.previousElementSibling
    initials.setAttribute('aria-hidden','true')
    photo.onload=()=>{initials.remove();photo.hidden=false}
    photo.onerror=()=>photo.remove()
  }
}
function overview(){
  const next=bookings.filter(b=>onBranch(b)&&isVisit(b)&&b.status==='confirmed'&&!started(b)).sort(order).slice(0,3)
  const shifts=team().filter(p=>shift(p.id,0))
  const info=ui.mode==='onsite'?places[ui.branch].address:modes[ui.mode]
  const page=visiblePages().includes('Business page')?linkRow('nav:Business page',L.businessPage,pageStates[web.state],'system'):''
  panel(studio.name,hint(esc(info))+page+linkRow('nav:Bookings',L.bookingRequests,String(requests().length),'inbox')+
    heading(L.nextVisits,rows(next,b=>linkRow('open:'+b.id,visitClient(b).name,visitDate(b),'calendar'))||hint(L.noUpcomingBookings))+
    heading(L.shiftsToday,rows(shifts,p=>{
      const h=shift(p.id,0)
      return `<div class="shift-line">${avatar(p,32)}<strong class="grow">${esc(p.name)}</strong>${range(h.start,h.end,true)}</div>`
    })||hint(L.nothingToday)),canBook()?primary(L.newBooking,'new'):'','',sm.matches?'more':'')
}
function phoneVisitRow(b){
  const block=!isVisit(b),p=staff[b.person]
  const label=block?esc(b.name):esc(visitClient(b).name)
  const style=block?'blocked':groups[b.group].color+' '+b.status
  const movable=!block&&canMove(b)
  const tag=block?icon('block',16):b.status==='done'?icon('done',16):b.status!=='confirmed'?statusLabel(b):''
  const card=btn(`<span class="phone-time"><strong>${time(b.start)}</strong><small>${duration(b.minutes)}</small></span>
    <span class="phone-card ${style}"><span class="spread"><strong>${label}</strong>${tag}</span>
    ${block?'':visitName(b)}<span class="assigned">${avatar(p,22)}${esc(p.name)}</span></span>`,'open:'+b.id,'phone-event',`id="booking-${b.id}"${movable?' data-move="'+b.id+'"':''}`)
  const move=movable?ib('reschedule','move:'+b.id,L.reschedule+' · '+visitClient(b).name+' · '+time(b.start),20,'agenda-move '+groups[b.group].color):''
  return `<div class="agenda-entry">${card}${move}</div>`
}
function phoneCalendar(){
  const week=ui.view==='Week', count=requests().length, people=team()
  const inbox=btn(icon('inbox',20)+(count?`<b>${count}</b>`:''),'inbox','queue',`aria-label="${L.bookingRequests}"`)
  const top=`<div class="mast">${wordmark()} <span class="grow"></span>${inbox}${ib('search','search',L.search)}
    ${canBook()?primary(L.newBooking,'new'):''}</div>`
  const scope=ui.mode!=='onsite'||ui.branch?`<div class="calendar-scope">${icon(ui.mode==='onsite'?'pin':'system',16)}${esc(scopeName())}</div>`:''
  const date=formatDay(ui.day,{month:'long',year:'numeric'})
  const period=btn(date+icon('down',16),'pick-date','mobile-month')
  const view=ib(week?'calendar':ui.view==='Day'?'fold':'list','mode',L.switchView,20,'view-button')
  const days=Array.from({length:7},(_,i)=>weekStart(ui.day)+i)
  const strip=week?'':`<div class="week-strip">${rows(days,d=>btn(`<small>${formatDay(d,{weekday:'short'})}</small><strong>${dateOf(d).getUTCDate()}</strong>`,'date:'+d,d===ui.day?'picked':d===0?'today':'',`aria-label="${fullDate(d)}" aria-pressed="${d===ui.day}"`))}</div>`
  const nav=`<div class="mobile-dates"><div class="row">${period}<span class="grow"></span>${view}${btn(L.today,'date:0','text-btn')}${ib('left','step:-1',L.previousWeek,18)}${ib('right','step:1',L.nextWeek,18)}</div>${strip}</div>`
  const chip=(title,act,current)=>btn(title,act,'btn'+(current?' primary':''),`aria-pressed="${current}"`)
  const filters=people.length?`<div class="people-strip">${!week&&people.length>1?chip(icon('team',17)+L.allTeam,'all',!ui.team.length):''}${rows(people,p=>chip(avatar(p,24)+esc(p.name.split(' ')[0]),(week?'weekPerson:':'solo:')+p.id,week?p.id===ui.weekPerson:ui.team.includes(p.id)||people.length===1))}</div>`:''
  const grid=!people.length?empty(L.noSpecialists,L.thereIsNoWorkingCalendarHereYet,editor()?btn(L.openTeam,'nav:Team'):''):ui.view==='List'?`<div class="scroller agenda-scroll">${agenda()}</div>`:timeGrid()
  return `<main class="phone-calendar">${top}${scope}${nav}${filters}<div class="sheet-calendar">${grid}</div></main>`
}
function phoneActions(){
  const add=(name,key)=>ib('plus',key,name,21,'phone-add')
  switch(ui.page){
    case 'Clients':return (owner()?ib('list','cases',L.privacyRequests):'')+(editor()?add(L.newClient,'client:new'):'')
    case 'Services':return ib('tune','groups',L.manageGroups)+add(L.addService,'service:new')
    case 'Team':return (canInvite()?ib('invite','invite',L.inviteMember,22):'')+add(L.addSpecialist,'staff:new')
    case 'Bookings':return (assigned()&&ui.filter==='Requests'?'':ib('tune','bookingFilters',L.filters,20,ui.person||ui.status?'active-filter':''))+(canBook()?add(L.newBooking,'new'):'')
    case 'Locations':return editor()?add(L.addLocation,'location:new'):''
    case 'Journal':return ib('tune','eventFilters',L.filters)
    case 'Working hours':return ib('clock','history',L.history)
    case 'Business page':return ''
    default:return ''
  }
}
function phonePage(content){
  const nested=!primaryPages().includes(ui.page)
  const profile=ui.page==='Clients'&&ui.client!=null
  const back=profile?'clientList':nested?'nav:'+returnPage:''
  const heading=`<header class="phone-heading">${back?ib('back',back,L.back):''}<h1>${titles[ui.page]}</h1>
    <span class="grow"></span>${ib('search','search',L.search)}${profile?'':phoneActions()}</header>`
  const bar=ui.page==='Bookings'?`<div class="booking-bar">${queueTools()}</div>`:ui.page==='Business page'?`<div class="page-state">${publicationActions()}</div>`:''
  return `<main class="section-page ${ui.page.toLowerCase().replace(' ','-')}">${heading}${bar}<section class="section-sheet">${content[ui.page]()}</section></main>`
}
function phoneClientPage(){
  const c=clients[ui.client]
  if(c&&canSee(c))return `<div class="client-page scroller">${studioProfile(c)}</div>`
  return `<div class="names">${searchField('directory',canBook()?L.namePhoneOrEmail:L.searchByName,ui.query)}<div id="results" class="scroller">${clientsList(clientList(ui.query))}</div></div>`
}
function profileTabs(){
  const labels=[L.visitTab,owner()?L.detailsNotes:L.detailsOnly]
  return `<div class="client-tabs">${rows(labels,(label,i)=>btn(label,'clientTab:'+i,'',`aria-pressed="${!!i===!!ui.showNotes}"`))}</div>`
}
function phoneAction(act,arg,el){
  switch(act){
    case 'more':moreSheet();break
    case 'mode':panel(L.switchView,rows(Object.entries(phoneViews),([key,label])=>popRow(label,'view:'+key,ui.view===key)),'','menu-sheet');break
    case 'view':closePanel();return false
    case 'scope':closePanel();return false
    case 'inbox':panel(L.bookingRequests,inboxPreview().replace(/<h3>.*?<\/h3>/,''),'','menu-sheet inbox-preview');break
    case 'pick-date':ui.month=monthOf(ui.day);panel(L.date,monthGrid('popup'),'','menu-sheet dates');break
    case 'month':ui.month+=Number(arg);$('.dates .panel-body').innerHTML=monthGrid('popup');$('.dates [data-act="'+el.dataset.act+'"]').focus({preventScroll:true});break
    case 'date':closePanel();return false
    case 'step':changeDay(ui.day+Number(arg)*7);break
    case 'weekPerson':ui.weekPerson=Number(arg);render(true);break
    case 'earlier':ui.earlier=!ui.earlier;render();break
    case 'clientList':ui.client=null;ui.showNotes=false;render(true,[[0,ui.directoryTop||0]]);break
    case 'clientTab':ui.showNotes=!!Number(arg);render();break
    case 'nav':if(arg==='Bookings'&&el.closest('.inbox-preview,.sheet'))pageMemory.delete('Bookings');return false
    default:return false
  }
  return true
}
function rememberPage(){
  if(ui.auth||!sm.matches||!$('main'))return
  if(primaryPages().includes(ui.page))returnPage=ui.page
  const {query,filter,client,group,tab,offset,person,status,journal,showNotes,directoryTop}=ui
  pageMemory.set(ui.page,{query,filter,client,group,tab,offset,person,status,journal,showNotes,directoryTop,
    scroll:scrollPositions()})
}
const scrollPositions=()=>$$('#app :is(.scroller,.grid-scroll,.people-strip,.filters,.hours-picker)').map(n=>[n.scrollLeft,n.scrollTop])
function restorePositions(coords){
  if(!coords)return
  $$('#app :is(.scroller,.grid-scroll,.people-strip,.filters,.hours-picker)').forEach((n,i)=>{
    if(coords[i])n.scrollTo(...coords[i])
  })
}
