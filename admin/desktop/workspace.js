'use strict'
const workspace=content=>`<div class="scroller"><div class="directory work-list">${content}</div></div>`
const labelFor=k=>k==='business'?L.business:k.startsWith('location-')?branches[+k.split('-')[1]]:staff[+k.split('-')[1]]?.name
const hoursContext=k=>k.startsWith('person')?k.split('-')[2]==='business'?'business':'location-'+k.split('-')[2]:k
const locationBookings=id=>bookings.filter(b=>isVisit(b)&&here(b)&&branchOf(b)===id&&outstanding(b))
const stamp=m=>pad(Math.floor(m/60))+':'+pad(m%60)
const minute=s=>Number(s.split(':')[0])*60+Number(s.split(':')[1])
const scheduleText=h=>h?.some(Boolean)?h.map((d,i)=>d?formatDay(weekStart(0)+i,{weekday:'short'})+' '+range(d.start,d.end,true):'').filter(Boolean).join(' · '):L.noHoursSet
function locationsPage(){
  const list=places.filter(p=>p.status!=='archived'&&(editor()||managed(p.id)))
  return workspace(rows(list,p=>{
    const state=p.paused?L.paused:p.status==='closing'?L.closing:L.active
    return btn(`${p.url?`<img src="${p.url}" class="location-img" alt="">`:`<span class="location-img">${icon('pin',24)}</span>`}
      <span class="v grow"><strong>${esc(p.name)}</strong><small>${esc(p.address)} · ${esc(p.zone)}</small></span>
      <span class="status ${state===L.active?'confirmed':'request'}">${state}</span>${icon('right',18)}`,'location:'+p.id,'list-option branch-line')
  })||empty(L.noLocations))
}
function locationEditor(key){
  const fresh=key==='new',p=places[key]||{zone:studio.zone}
  const address=field(L.locationName,'name',p.name,'text',required)+field(L.address,'address',p.address,'text',required)+select(L.timeZone,'zone',zones,p.zone)
  const hours=!fresh&&p.status==='active'?linkRow('hours:location-'+p.id,L.workingHours,p.hours?L.viewSchedule:L.noHoursSet,'clock'):''
  if(!editor())return panel(p.name,hint(esc(p.address)+' · '+p.zone)+hours)
  const manage=fresh?'':heading(L.availability,(p.status==='active'?linkRow('pause:'+key,p.paused?L.resumeBookings:L.pauseBookings,L.onlyAffectsOnSiteBookings,'block'):'')+linkRow('archivePlace:'+key,p.status==='active'?L.startClosing:L.archiveLocation,L.thisStepCannotBeUndone))
  formPage(fresh?L.newLocation:p.name,'placeForm',hiddenId(key)+address+photoInput(p)+toggle(L.visibleOnTheBusinessPage,'visible',p.visible)+hours+manage)
}
function availableHours(){
  const list=[]
  if(editor()||ui.role==='viewer')list.push('business')
  for(const loc of places.filter(b=>allowsMode('onsite')&&b.status==='active'&&(ui.role!=='manager'||managed(b.id)))){
    if(ui.role!=='staff')list.push('location-'+loc.id)
    for(const p of specialties())if(p.locations.includes(loc.id)&&(ui.role!=='staff'||p===me()))list.push('person-'+p.id+'-'+loc.id)
  }
  if(ui.role!=='manager')for(const p of specialties())if((ui.role!=='staff'||p===me())&&activeServices().some(s=>((allowsMode('online')&&s.online)||(allowsMode('at_customer')&&s.at_customer))&&s.people.includes(p.id)))list.push('person-'+p.id+'-business')
  return list
}
function hoursOf(key){
  if(key==='business')return studio.hours
  const id=+key.split('-')[1]
  if(key.startsWith('location'))return places[id].hours
  if(schedules.has(key))return schedules.get(key)??hoursOf(hoursContext(key))
  return allDays(staff[id].start,staff[id].end)
}
function hoursSummary(key){
  const days=hoursOf(key)?.filter(Boolean)||[]
  if(!days.length)return `<span class="schedule-summary">${L.noHoursSet}</span>`
  const {start,end}=days[0]
  const regular=days.every(d=>d.start===start&&d.end===end)
  return `<span class="schedule-summary">${count(days.length,'day')}${regular?`<small>${range(start,end,true)}</small>`:''}</span>`
}
const remoteHoursLabel=()=>studio.mode==='hybrid'?L.onlineAndAtTheClients:modes[studio.mode]
const scopeTitle=key=>key==='business'?remoteHoursLabel():labelFor(key)
function hoursLine(key){
  const person=key.startsWith('person-')?staff[+key.split('-')[1]]:null
  const business=key==='business'
  const title=person&&ui.role==='staff'?scopeTitle(hoursContext(key)):business?studio.name:labelFor(key)
  const subtitle=person?(schedules.get(key)===null?L.sameAsLocationHours:ui.role==='staff'?'':person.role)
    :business?(studio.mode==='onsite'?studio.zone:remoteHoursLabel()):places[+key.split('-')[1]].address
  const symbol=person?avatar(person,42):`<span class="location-img">${icon(business?'clock':'pin',21)}</span>`
  return btn(`${symbol}<span class="v grow"><strong>${esc(title)}</strong>${subtitle?`<small>${esc(subtitle)}</small>`:''}</span>
    ${hoursSummary(key)}${icon('right',17)}`,'hours:'+key,'list-option schedule-line')
}
function specialistHours(keys,scope){
  const people=keys.filter(k=>k.startsWith('person-')&&hoursContext(k)===scope)
  return rows(people,hoursLine)||empty(L.noSpecialists,'',editor()?btn(L.openTeam,'nav:Team'):'')
}
function hoursPage(){
  const keys=availableHours()
  if(!keys.length)return workspace(empty(L.noWorkingHours))
  const locations=keys.filter(k=>k.startsWith('location-'))
  const staffKeys=keys.filter(k=>k.startsWith('person-'))
  const heading=(title,html)=>`<section class="hours-group"><h2>${esc(title)}</h2>${html}</section>`
  const business=keys.includes('business')?heading(L.business,hoursLine('business')):''
  const sites=locations.length?heading(locations.length===1?L.location:L.locations,rows(locations,hoursLine)):''
  const schedules=business||sites?`<div class="hours-places">${business}${sites}</div>`:''
  const scopes=staffKeys.some(k=>hoursContext(k)==='business')?[...locations,'business']:locations
  const current=ui.mode==='onsite'?'location-'+ui.branch:'business'
  const selected=[ui.tab,current,scopes[0]].find(k=>scopes.includes(k))
  let teamHours=''
  if(ui.role==='staff'){
    teamHours=heading(me().name,rows(staffKeys,hoursLine))
  }else if(staffKeys.length||locations.length>1){
    // One visible location needs no picker.
    // Online and at-client work share a separate business-wide schedule.
    const multiple=locations.length>1
    const picker=multiple?`<div class="hours-picker" role="group" aria-label="${L.manageLocation}">${rows(scopes,k=>
      btn(esc(scopeTitle(k)),'hoursScope:'+k,'',`aria-pressed="${selected===k}"`))}</div>`:''
    const roster=multiple?specialistHours(keys,selected):rows(scopes,k=>
      (scopes.length===1?'':`<h3>${esc(scopeTitle(k))}</h3>`)+specialistHours(keys,k))
    teamHours=heading(L.specialists,picker+`<div class="hours-roster">${roster}</div>`)
  }else if(editor())teamHours=heading(L.specialists,empty(L.noSpecialists,'',btn(L.openTeam,'nav:Team')))
  const split=schedules&&teamHours?' split':''
  return `<div class="scroller"><div class="hours-layout${split}">${schedules}${teamHours}</div></div>`
}
function hoursEditor(key,restore=false){
  const preview=restore&&pendingHours?.[0]===key
  const value=preview?pendingHours[1]:hoursOf(key)
  const own=key.startsWith('person')&&!key.endsWith('business')
  const h=value||[],fromLocation=own&&(preview?value===null:schedules.get(key)===null)
  const location=hoursContext(key)
  const title=key.startsWith('person')?hint(esc(scopeTitle(location))):''
  const mode=own?select(L.schedule,'source',[['own',L.ownHours],['inherit',L.sameAsLocationHours]],fromLocation?'inherit':'own','data-handle="source"'):''
  const days=rows([1,2,3,4,5,6,0],i=>{
    const day=formatDay(weekStart(0)+i,{weekday:'short'}),d=h[i]
    const input=k=>`<input type="time" aria-label="${day} ${k}" name="${k}${i}" value="${stamp(d?.[k]??(k==='start'?540:1080))}" required>`
    return `<div class="day-line">${check('open',day,i,!!d,'data-handle="weekday"')}${input('start')}${input('end')}</div>`
  })
  const body=hiddenId(key)+title+`<fieldset ${canHours()?'':'disabled'}>${mode}<div class="week-fields">${days}</div></fieldset>`+linkRow('history:'+key,L.changeHistory,'','clock')
  if(canHours())formPage(labelFor(key),'hoursForm',body,L.saveHours,'','wide')
  else panel(labelFor(key),body,'','wide')
  for(const el of $$('#layer [data-handle]'))conditionalFields(el)
}
function scheduleChange(key,after,before=''){
  const e=addEvent('hours',null,'',before,after,hoursContext(key))
  e.target=key
  return e
}
function putHours(key,value){
  if(key==='business')studio.hours=value
  else if(key.startsWith('location'))places[+key.split('-')[1]].hours=value
  else schedules.set(key,value)
}
const reasons={break:L.breakTime,time_off:L.timeOff,other:L.other}
const affectedRows=list=>heading(L.affected,list.length?hint(L.keepBookings)+rows(list.sort(order),b=>
  `<div class="block-affected"><strong>${esc(visitClient(b).name)} · ${visitName(b)}</strong>${visitDate(b)}</div>`
):hint(L.noAffected))
function blockStep(){
  const {person,day}=draft.block||draft
  const h=shift(person,day)
  const start=draft.block?.start??draft.start??Math.max(day===0?NOW:0,h?.start??540)
  const days=field(L.date,'day',isoDay(day),'date',`required min="${isoDay(0)}"`)
  const who=select(L.specialist,'person',team().map(p=>[p.id,p.name]),person)
  const times=pair(field(L.startTime,'from',stamp(start),'time','required'),field(L.endTime,'to',stamp(draft.block?.end??Math.min(1439,start+30)),'time','required'))
  formPage(L.blockTime,'blockForm',who+days+times+select(L.reason,'reason',Object.entries(reasons),draft.block?.reason||'break'),L.previewBlock,'servicesStep')
}
function previewBlock(d){
  const person=+d.get('person'),day=dayOf(d.get('day')),start=minute(d.get('from')),end=minute(d.get('to'))
  const h=shift(person,day)
  if(!canHours()||!team().includes(staff[person])||!h||start<h.start||start>=end||end>h.end||day*1440+start<NOW)return refuse(L.chooseHours)
  const affected=bookings.filter(b=>b.day===day&&isOpen(b)&&b.status!=='missed'&&itemList(b).some(i=>
    i.person===person&&i.start-(i.before||0)<end&&(b.released??i.start+i.minutes)+(i.after||0)>start))
  if(affected.some(b=>!isVisit(b)))return refuse(L.anotherBlock)
  draft.block={person,day,start,end,reason:d.get('reason')}
  const summary=`<div class="summary"><strong>${esc(staff[person].name)} · ${reasons[draft.block.reason]}</strong><p>${fullDate(day)}</p><h2>${range(start,end)}</h2></div>`
  panel(L.reviewChanges,summary+affectedRows(affected.filter(canRead)),btn(L.goBack,'block')+primary(L.blockTime,'saveBlock','block'))
}
function saveBlock(){
  if(!canHours()||deny(L.theScheduleChangedReopenTheLatestHours))return
  const {person,day,start,end,reason}=draft.block
  const block=addBooking(person,day,start,end-start,reasons[reason])
  Object.assign(block,{location:ui.branch,mode:ui.mode,kind:'unavailable',reason})
  scheduleChange(hoursKey(person),block.name+' · '+visitDate(block))
  saved(L.timeBlocked)
}
let pendingHours=null
function saveHours(key,value){
  const old=hoursOf(key)
  if(JSON.stringify(old)!==JSON.stringify(value)||(schedules.get(key)===null)!==(value===null)){
    putHours(key,value)
    scheduleChange(key,scheduleText(hoursOf(key)),scheduleText(old))
  }
  pendingHours=null
  saved(L.workingHoursSaved)
}
const kinds={created:L.bookingCreated,moved:L.bookingRescheduled,cancelled:L.bookingCancelled,done:L.visitCompleted,missed:L.markedAsNoShow,hours:L.workingHoursChanged}
const actorName=e=>e.actor==='public'?L.client:e.actor===me().id?L.you:editor()?staff[e.actor]?.name||L.teamMember:L.teamMember
function eventVisible(e){
  if(editor())return true
  if(ui.role==='manager')return e.context.startsWith('location-')&&managed(Number(e.context.split('-')[1]))
  if(e.kind==='hours')return ui.role==='viewer'||e.target.startsWith('person-'+me().id+'-')
  return bookings[e.ref]&&canRead(bookings[e.ref])
}
function filteredEvents(f={}){
  return events.filter(e=>eventVisible(e)&&(!f.context||f.context===e.context)&&(!f.kind||f.kind===e.kind)&&(!f.actor||actorName(e)===f.actor)&&(!f.from||e.day>=dayOf(f.from))&&(!f.until||e.day<dayOf(f.until)))
}
const eventRows=list=>rows(list,e=>btn(`<span class="v event-time"><strong>${time(e.at)}</strong><small>${formatDay(e.day)}</small></span><span class="v grow"><strong>${kinds[e.kind]}</strong><small>${esc(labelFor(e.target||e.context))}</small></span><span>${esc(actorName(e))}</span>${icon('right',17)}`,'event:'+e.id,'list-option event-line'))
function journalPage(){
  const f=ui.journal||{}
  return workspace((ui.journal?btn(icon('close',14)+L.clearFilters,'resetJournal','btn'):'')+(eventRows(filteredEvents(f))||empty(L.noChangesFound,L.tryADifferentPeriodOrFilter)))
}
function eventFilters(){
  const f=ui.journal||{},list=filteredEvents()
  const unique=fn=>[...new Set(list.map(fn))]
  formPage(L.filterJournal,'eventFilter',pair(field(L.from,'from',f.from||isoDay(-29),'date','required'),field(L.untilExclusive,'until',f.until||isoDay(1),'date','required'))+
    select(L.changedBy,'actor',[['',L.everyone],...unique(actorName).map(x=>[x,x])],f.actor)+
    select(L.context,'context',[['',L.allContexts],...unique(e=>e.context).map(x=>[x,labelFor(x)])],f.context)+
    select(L.event,'kind',[['',L.allEvents],...unique(e=>e.kind).map(k=>[k,kinds[k]])],f.kind),L.applyFilters,'','',btn(L.reset,'resetJournal'))
}
function eventDetail(e){
  const before=e.before||states[e.previous],after=e.after||states[e.status]
  panel(kinds[e.kind],hint(formatDay(e.day)+' · '+time(e.at))+
    heading(L.changedBy,esc(actorName(e)))+heading(L.context,esc(labelFor(e.context)))+
    (e.target?heading(L.schedule,esc(labelFor(e.target))):heading(L.booking,'#'+(e.ref+1)))+
    (before?heading(L.before,hint(esc(before))):'')+(after?heading(L.after,hint(esc(after))):''))
}
for(const b of bookings.filter(b=>b.day===0&&isVisit(b)&&b.status!=='request').slice(0,8)){
  const e=addEvent('created',b)
  Object.assign(e,{actor:b.id%2?'public':2,day:-1,at:600+e.id*15,status:'confirmed'})
}
Object.assign(scheduleChange('location-0',scheduleText(places[0].hours),scheduleText(allDays(540,1080))),{at:510})
for(const b of bookings.filter(b=>b.status==='done'&&b.day===0).sort((a,b)=>finish(a)-finish(b)))addEvent('done',b,'confirmed').at=finish(b)
function handleWorkspace(act,key,extra,el){
  const place=places[key]
  switch(act){
    case 'location':locationEditor(key);break
    case 'pause':
      if(deny(L.thisLocationHasAlreadyStartedClosingIts))break
      place.paused=!place.paused
      saved(place.paused?L.onSiteBookingsPaused:L.bookingsResumed);break
    case 'archivePlace':{
      const active=place.status==='active'
      ask(active?L.startClosingQuestion:L.archiveLocationQuestion,hint(active?L.thisLocationWillLeaveThePublicPage:L.theLocationWillBeRemovedFromActive),'closePlace:'+key,active?L.startClosing:L.archive,'location:'+key)
      break
    }
    case 'closePlace':
      if(deny())break
      if(place.status==='closing'&&locationBookings(place.id).length)return refuse(L.thereAreUnfinishedBookingsHereFinishOr)
      place.status=place.status==='active'?'closing':'archived'
      place.paused=false
      if(ui.branch===place.id)switchScope('onsite',locationIds()[0]?.id??0)
      saved(place.status==='closing'?L.locationIsClosing:L.locationArchived);break
    case 'hoursScope':{
      ui.tab=key
      const picker=el.parentElement
      for(const button of $$('button',picker))button.setAttribute('aria-pressed',String(button===el))
      el.scrollIntoView({block:'nearest',inline:'nearest'})
      const list=$('.hours-roster')
      list.innerHTML=specialistHours(availableHours(),key)
      if(sm.matches)slideIn(list,0,6)
      break
    }
    case 'hours':hoursEditor(key,extra==='restore');break
    case 'commitHours':saveHours(...pendingHours);break
    case 'history':panel(L.changeHistory,eventRows(filteredEvents({kind:'hours'}).filter(e=>!key||key===e.target))||empty(L.noChangesYet),'','wide');break
    case 'eventFilters':eventFilters();break
    case 'resetJournal':ui.journal=null;closePanel();render(true);break
    case 'event':if(!deny(L.thisEventIsNoLongerAvailable))eventDetail(events.find(e=>e.id===+key));break
    default:return false
  }
  return true
}
function saveWorkspace(id,d){
  const key=d.get('id')
  if(id==='placeForm'){
    const p=places[key]||{id:places.length,status:'active',hours:null}
    if(p.zone&&p.zone!==d.get('zone')&&locationBookings(p.id).some(b=>!started(b)))return refuse(L.moveOrCancelUpcomingBookingsBeforeChanging)
    if(!attachPhoto(p,d))return
    Object.assign(p,{name:d.get('name').trim(),address:d.get('address').trim(),zone:d.get('zone'),visible:d.has('visible')})
    if(key==='new')places.push(p)
    branches[p.id]=p.name
    saved(L.locationSaved)
  }else if(id==='hoursForm'){
    let h=Array(7).fill(null)
    if(d.get('source')==='inherit'){
      if(!hoursOf(hoursContext(key)))return refuse(L.setTheLocationsHoursFirst)
      h=null
    }else for(const i of ids(d,'open')){
      const start=minute(d.get('start'+i)),end=minute(d.get('end'+i))
      if(end<=start)return refuse(L.theEndOfAShiftMustBe)
      h[i]={start,end}
    }
    const effective=h||hoursOf(hoursContext(key))
    const affected=bookings.filter(b=>{
      if(!outstanding(b)||!canRead(b))return false
      if(hoursContext(key)!==(here(b)?'location-'+branchOf(b):'business'))return false
      if(key.startsWith('person')&&!itemList(b).some(i=>i.person===+key.split('-')[1]))return false
      const day=effective[dateOf(b.day).getUTCDay()]
      return !day||b.start<day.start||b.start+b.minutes>day.end
    })
    if(affected.length){
      pendingHours=[key,h]
      panel(L.reviewChanges,affectedRows(affected),btn(L.goBack,'hours:'+key+':restore')+primary(L.saveHours,'commitHours','check'))
    }else saveHours(key,h)
  }else if(id==='eventFilter'){
    const span=dayOf(d.get('until'))-dayOf(d.get('from'))
    if(span<1||span>366)return refuse(L.chooseAPeriodBetween1And366)
    ui.journal=Object.fromEntries(d);closePanel();render(true)
  }else return false
  return true
}
