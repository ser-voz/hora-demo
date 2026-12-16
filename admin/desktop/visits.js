'use strict'
const deadline=b=>b.expired?L.deadlinePassed:b.day===0?`${L.answerBy} ${time(b.start-60)}`:L.answerByTomorrow
const visitDate=b=>`${when(b.day)} · ${range(b.start,b.start+b.minutes)}`
const visitClient=b=>clients[b.client]
const statusLabel=b=>`<span class="status ${b.status}">${b.status==='request'?icon('clock',14):b.status==='confirmed'?icon('check',14):''}${states[b.status]}</span>`
const visitName=b=>esc(b.name)+(b.items?' +'+(b.items.length-1):'')
const canMove=b=>canAct(b)&&b.status==='confirmed'&&!started(b)&&(!here(b)||places[branchOf(b)]?.status==='active'&&!places[branchOf(b)].paused)&&itemList(b).every(i=>{
  const s=services[i.service],p=staff[i.person]
  return !s.archived&&!p.ended&&s.people.includes(i.person)&&(here(b)?s.places.includes(branchOf(b))&&p.locations.includes(branchOf(b)):s[b.mode])
})
const filters=['Requests','Upcoming','Past']
function queueData(){
  const from=ui.offset*7
  const list=bookings.filter(b=>isVisit(b)&&onBranch(b)&&(!ui.person||itemList(b).some(i=>i.person===+ui.person)))
  if(ui.filter==='Requests')return list.filter(b=>b.status==='request').sort(order)
  return list.filter(b=>b.day>=from&&b.day<from+7&&(ui.filter==='Past'?(started(b)||!isOpen(b)):!started(b)&&isOpen(b))&&(!ui.status||ui.status===b.status||ui.status==='cancelled'&&b.status==='declined')).sort(ui.filter==='Past'?(a,b)=>order(b,a):order)
}
function queueTools(){
  const tabs=rows(filters,name=>btn(titles[name]+(name==='Requests'&&requests().length?`<small>${requests().length}</small>`:''),'filter:'+name,'',`aria-pressed="${name===ui.filter}"`))
  const applied=ui.person||ui.status
  const from=ui.offset*7
  const date=n=>formatDay(n,{month:'short',day:'numeric'})
  const paging=ui.filter==='Requests'?'':`<div class="week-pager">${ib('left','period:-1',L.previousWeek,16)}<span>${date(from)} – ${date(from+6)}</span>${ib('right','period:1',L.nextWeek,16)}</div>`
  return `<div class="queue-filters">${tabs}</div>${sm.matches?'':btn(icon('tune',18)+L.filters+(applied?' · '+L.onFilter:''),'bookingFilters','btn')}${paging}`
}
function bookingFilters(){
  const people=select(L.specialist,'person',[['',L.allSpecialists],...team().map(p=>[p.id,p.name])],ui.person)
  const statuses=ui.filter==='Past'?['confirmed','done','cancelled','missed']:['confirmed','request']
  formPage(L.filterBookings,'bookingFilters',(!assigned()?people:'')+(ui.filter==='Requests'?'':field(L.weekStarting,'from',isoDay(ui.offset*7),'date','required')+select(L.status,'status',[['',L.allStatuses],...statuses.map(s=>[s,states[s]])],ui.status)),L.applyFilters,'','',btn(L.reset,'filter:'+ui.filter))
}
function studioQueue(list){
  if(!list.length)return empty(ui.filter==='Requests'?L.allCaughtUp:L.noBookings,ui.filter==='Requests'?L.noRequestsAreWaitingForAnAnswer:L.noVisitsInThisPeriod,btn(L.resetFilters,'filter:'+ui.filter))
  const current=list.find(b=>b.id===ui.selected)||list[0]
  const rows=list.map(b=>{
    const request=b.status==='request'
    const actions=sm.matches&&request&&canAct(b)?`<div class="quick-actions">${bookingActions(b)}</div>`:''
    const summary=`<div class="spread"><h3>${esc(visitClient(b).name)}</h3>${request?icon('right',17):statusLabel(b)}</div>
      <strong>${visitDate(b)}</strong><span class="row">${dot(b.group)}${visitName(b)} · ${esc(staff[b.person].name)}</span>
      ${request?`<small class="deadline">${icon('clock',15)}${deadline(b)}</small>`:''}`
    return `<div class="queue-entry" data-booking-id="${b.id}">${btn(summary,'choose:'+b.id,'booking-item '+(current===b?'active':''))}${actions}</div>`
  }).join('')
  if(sm.matches)return `<div class="booking-list scroller">${rows}</div>`
  return `<div class="booking-list scroller">${rows}</div>
    <div class="visit-column"><article class="studio-visit scroller">${studioVisit(current)}</article><div class="actions">${bookingActions(current)}</div></div>`
}
function studioVisit(b){
  const c=visitClient(b),p=staff[b.person],requested=b.status==='request'
  return `<div class="guest">${avatar(c,58)}<div class="v"><h2>${esc(c.name)}</h2>
    ${!canSee(c)?'':btn(L.viewClient+icon('arrow',15),'profileClient:'+c.id,'inline-link')}</div>
    ${statusLabel(b)}</div>
    <div class="appointment-date"><div class="date-square"><span>${formatDay(b.day,{month:'short'})}</span><strong>${dateOf(b.day).getUTCDate()}</strong></div><div class="v"><strong>${b.day===0||b.day===1?when(b.day)+' · ':''}${formatDay(b.day,{weekday:'long',month:'long',day:'numeric'})}</strong><h2>${range(b.start,b.start+b.minutes)}</h2></div>
    ${requested?`<span class="deadline">${icon('clock',16)}${deadline(b)}</span>`:''}</div>
    <section class="visit-section"><h3>${b.items?L.services:L.service}</h3>
      ${rows(itemList(b),i=>`<div class="service-info"><div class="v"><strong class="row">${dot(i.group)}${esc(i.name)}</strong><small>${b.items?range(i.start,i.start+i.minutes):duration(i.minutes)} · ${esc(here(b)?branches[branchOf(b)]:modes[b.mode])}</small></div><div class="row">${avatar(staff[i.person],32)}${esc(staff[i.person].name)}</div><strong>${priceText(i)}</strong></div>`)}
      ${b.items?`<div class="spread total"><strong>${L.total} ${duration(b.minutes)}</strong><strong>${priceText(b)}</strong></div>`:''}
      ${b.mode==='online'&&requested?hint(L.theClientGetsTheMeetingLinkOnce):''}
      ${b.link&&b.status==='confirmed'?linkRow('meeting:'+b.id,L.meetingLink,b.link,'copy'):''}
      ${b.mode==='at_customer'&&isOpen(b)&&canBook()?hint(esc(b.address||L.addressNeeded)):''}
    </section>
    ${canBook()?contactPanel(b,c):''}
    <section class="visit-section"><h3>${L.bookingHistory}</h3>${rows(b.history,x=>`<div class="history">${esc(x)}</div>`)}</section>`
}
const messengers=['WhatsApp','Telegram','Viber']
const standardTemplates={
  confirmed:L.yourBookingWithBusinessIsConfirmedFor,
  moved:L.yourBookingWithBusinessHasBeenMoved,
  cancelled:L.yourBookingWithBusinessOnDateTime,
  request:L.weReceivedYourRequestAtBusinessFor
}
function draftText(template,b){
  const fields={business:studio.name,date:formatDay(b.day,{month:'short',day:'numeric',year:'numeric'}),time:time(b.start),zone:zoneShort(b.day)}
  return template.replace(/\{(business|date|time|zone)\}/g,(_,k)=>fields[k])
}
function contactPanel(b,c){
  const canSend=c.phone&&!['missed','done'].includes(b.status)&&canAct(b)
  const pref=preference(c)
  const channels=canSend?[L.call,...pref.blocked?[]:[...pref.sms==='agreed'?[L.text]:[],...pref.apps.length?pref.apps:messengers]]:[]
  const contacts=rows([c.phone,c.email].filter(Boolean),(x,i)=>btn(esc(x)+`<span>${icon('copy',16)}</span>`,'copy:'+c.id+':'+i,'contact-copy',`title="${L.copy} ${esc(x)}"`))
  return `<section class="visit-section"><h3>${L.contact}</h3><div class="contact-grid">${contacts}</div>
    ${c.phone?`<small>${contactStatus(c)}</small>`:''}
    ${canSend?`<div class="channel-row">${rows(channels,k=>btn(k,'compose:'+b.id+':'+k,'btn'))}</div>`:''}</section>`
}
function compose(b,channel){
  const c=visitClient(b)
  if(deny(L.contactOptionsAreUnavailableForThisBooking))return
  const kind=b.status==='declined'?'cancelled':b.moved&&b.status==='confirmed'?'moved':b.status
  const template=studio.templates[(c.lang||'en')+kind]||standardTemplates[kind]
  const call=channel===L.call
  panel(channel,`<div class="row">${avatar(c)}<div class="v"><h3>${esc(c.name)}</h3><span>${esc(c.phone)}</span></div></div>`+(!call?heading(L.message,`<p class="draft">${esc(draftText(template,b))}</p>`):'')+hint(L.demoOnlyNothingWillBeSentThis),btn(L.back,'open:'+b.id)+primary(call?L.call:L.open+channel,'handoff','arrow'))
  const sheet=$('.sheet')
  setTimeout(()=>{if(sheet.isConnected){sheet.querySelector('[data-act=handoff]').disabled=true;refuse(L.thisDraftExpiredReopenTheBooking)}},120000)
}
function bookingActions(b){
  if(!canAct(b))return ''
  if(b.status==='request')return btn(L.decline,'reason:'+b.id+':declined','btn danger-text')+(b.expired?'':primary(L.acceptRequest,'status:'+b.id+':confirmed','check'))
  if(b.status==='confirmed'){
    if(started(b))return btn(L.markNoShow,'reason:'+b.id+':missed','btn danger-text')+primary(L.completeVisit,'reason:'+b.id+':done','check')
    return btn(L.cancelBooking,'reason:'+b.id+':cancelled','btn danger-text')+(canMove(b)?primary(L.reschedule,'move:'+b.id,'calendar'):'')
  }
  return canSee(visitClient(b))?primary(L.bookAgain,'new:'+b.client):''
}
function bookingDrawer(id){
  const b=bookings[id]
  if(!isVisit(b))return panel(b.name,`<div class="summary"><h2>${esc(staff[b.person].name)}</h2><p>${visitDate(b)}</p></div>`,canHours()?btn(L.removeBlock,'unblock:'+id,'btn danger'):'')
  panel(L.bookingDetails,studioVisit(b),bookingActions(b),'visit-sheet')
}
function confirmReason(b,status){
  const label={declined:L.declineRequest,cancelled:L.cancelBooking,missed:L.markAsNoShow,done:L.completeVisit}[status]
  const release=status==='done'&&!b.items&&finish(b)>NOW?check('release',L.releaseTheRestOfTheTime):''
  ask(label+'?',`<h3>${esc(visitClient(b).name)}</h3>`+hint(visitName(b)+' · '+visitDate(b))+hint(L.thisActionCannotBeUndone)+release,`status:${b.id}:${status}`,label,'open:'+b.id,status!=='done')
}
function setStatus(b,status){
  if(!canAct(b))return
  if(status==='confirmed'){
    if(b.expired||b.demoExpiry){
      b.expired=true
      render()
      if(sm.matches||$('#layer').open)bookingDrawer(b.id)
      return refuse(L.theRequestExpiredThisTimeCanNo)
    }
    const removed=itemList(b).some(i=>!services[i.service].people.includes(i.person))
    if(removed||ui.scene==='error'){
      const message=removed?L.aSpecialistNoLongerOffersThisService:L.cannotAccept
      if(!$('#layer').open&&sm.matches)bookingDrawer(b.id)
      if(!deny(message))refuse(message)
      return
    }
  }else if(deny(L.theBookingHasChangedCheckItsCurrent))return
  const old=b.status
  if(old!=='request'&&old!=='confirmed')return refuse(conflict)
  if($('[name=release]')?.checked)b.released=NOW
  b.status=status
  const verb={confirmed:L.requestAccepted,declined:L.requestDeclined,missed:L.markedAsNoShow,done:L.visitCompleted,cancelled:L.bookingCancelled}[status]
  b.history.push(verb)
  if(status!=='confirmed')addEvent(status==='declined'?'cancelled':status,b,old)
  if(old==='request'&&settleRequest(b,verb))return
  saved(verb+' · '+visitClient(b).name,status==='confirmed'?'jump:'+b.id:'')
}
let draft
function newBooking(values={}){
  if(!team().length)return refuse(L.noAvailableSpecialistsAtThisLocation)
  draft={day:ui.page==='Calendar'&&ui.day>=0?ui.day:0,start:null,person:ui.page==='Calendar'&&ui.view==='Week'?ui.weekPerson:shownTeam()[0].id,client:null,service:null,...values}
  serviceStep()
}
const choice=()=>draft.move!=null?bookings[draft.move]:services[draft.service]
function timeSummary(showService=true){
  const s=choice()
  const label=showService?range(draft.start,draft.start+s.minutes):time(draft.start)
  const service=showService?`<div class="summary-service">${dot(s.group)}<strong>${esc(s.name)}</strong>${draft.move==null?btn(L.change,'servicesStep','text-btn'):''}</div>`:''
  return `<div class="summary">
    <div class="spread"><div class="v"><span>${fullDate(draft.day)}</span><h2>${label}</h2></div>
    ${showService?btn(L.change,'timeStep','text-btn'):btn(L.change,'resetSlot','text-btn')}</div>
    <div class="row">${avatar(staff[draft.person],26)}${esc(staff[draft.person].name)}</div>${service}</div>`
}
function serviceOptions(q=''){
  const options=services.filter(s=>matches(q,s.name,groups[s.group].name)&&
    s.people.some(p=>team().some(t=>t.id===p)&&serving(s,p))&&(!draft.fromSlot||(serving(s,draft.person)&&fits(draft.person,draft.day,draft.start,s.minutes,null,s))))
  return groups.map((g,i)=>{
    const items=options.filter(s=>s.group===i)
    if(!items.length)return ''
    return `<section class="service-group"><h4>${dot(i)}${esc(g.name)}</h4>${items.map(s=>btn(`<div class="v"><strong>${esc(s.name)}</strong><small>${duration(s.minutes)}</small></div><span class="grow"></span>${priceText(s)}${icon('right',16)}`,'pickService:'+s.id,'list-option')).join('')}</section>`
  }).join('')||empty(q?L.noMatchingServices:L.noServiceFitsHere,q?L.tryADifferentName:L.chooseADifferentTimeOrBlockThis)
}
function serviceStep(){
  const info=draft.fromSlot?timeSummary(false):''
  panel(L.newBooking,`${info}<div class="section"><h3>${L.selectAService}</h3>${searchField('services',L.searchServices)}</div><div id="choices">${serviceOptions()}</div>`,canHours()?btn(icon('block',18)+L.blockTime,'block'):'')
}
function pickerPeople(){
  return services[draft.service].people.filter(id=>serving(services[draft.service],id)&&(!choice().items||id===choice().person)&&team().some(p=>p.id===id)).map(id=>[id,staff[id].name])
}
function timeStep(){
  const s=choice(),people=pickerPeople()
  if(!people.length)return refuse(L.noSpecialistsAreAvailableForThisService)
  if(!people.some(([id])=>draft.person===id))draft.person=people[0][0]
  const isMove=draft.move!=null

  const detail=isMove?`<small>${esc(visitClient(s).name)} ${L.currently} ${visitDate(s)}</small>`:''
  panel(isMove?L.reschedule:L.newBooking,`<div class="compact-card"><div class="v"><h3>${visitName(s)}</h3><small>${duration(s.minutes)} · ${priceText(s)}</small>${detail}</div>${!isMove?btn(L.change,'servicesStep','text-btn'):''}</div>
    <div class="form-grid">${select(L.specialist,'person',people,draft.person,'data-booking')}${field(L.date,'day',isoDay(draft.day),'date',`min="${isoDay(0)}" max="${isoDay(services[draft.service].horizon)}" data-booking`)}</div>
    <div id="quick-dates" class="quick-dates"></div><section class="section"><div class="spread"><h3>${L.availableTimes}</h3><small>${esc(scopeZone())}</small></div><div id="times"></div></section>`,
    btn(L.continue+icon('arrow',18),'continue','btn primary','disabled'),'',
    isMove?'open:'+draft.move:'servicesStep')
  availableTimes()
}
function closestOpening(){
  const s=choice()
  for(let day=draft.day;day<=draft.day+14;day++){
    let best=null
    for(const [person] of pickerPeople()){
      const start=freeTimes(person,day,s.minutes,draft.move).find(t=>draft.move==null||day!==s.day||person!==s.person||t!==s.start)
      if(start!=null&&(!best||best.start>start))best={day,person,start}
    }
    if(best)return best
  }
  return null
}
function timeSuggestion(){
  const next=closestOpening()
  if(!next)return empty(L.noTimesAvailable,L.chooseAnotherDayOrSpecialist)
  const {person,day,start}=next
  return `<div class="suggestion"><p>${L.noOpeningsFor} ${esc(staff[draft.person].name)} ${L.on} ${formatDay(draft.day)}.</p>
    <strong>${L.nextAvailable}</strong>${btn(`${avatar(staff[person],34)}<span class="v"><strong>${esc(staff[person].name)}</strong><small>${when(day)} · ${time(start)}</small></span>${icon('arrow',18)}`,`suggest:${person}:${day}:${start}`,'list-option')}</div>`
}
function quickDays(){
  const start=Math.max(0,draft.day-2)
  return Array.from({length:7},(_,i)=>{
    const d=start+i
    const text=`<small>${formatDay(d,{weekday:'short'})}</small><strong>${dateOf(d).getUTCDate()}</strong>`
    return btn(text,'quick:'+d,d===draft.day?'selected':'',`title="${fullDate(d)}" aria-pressed="${d===draft.day}"`)
  }).join('')
}
function availableTimes(){
  $('#quick-dates').innerHTML=quickDays()
  const slots=freeTimes(draft.person,draft.day,choice().minutes,draft.move)
    .filter(t=>draft.move==null||draft.day!==choice().day||t!==choice().start||draft.person!==choice().person)
  if(!slots.includes(draft.start))draft.start=null
  $('#times').innerHTML=slots.length?`<div class="times">${slots.map(t=>btn(time(t),'pickTime:'+t,`btn ${t===draft.start?'primary':''}`,`aria-pressed="${t===draft.start}"`)).join('')}</div>`:timeSuggestion()
  $('#layer [data-act=continue]').disabled=draft.start===null
}
function bookingChoice(el){
  if(el.name==='day'){
    if(!el.value||!el.validity.valid){
      draft.start=null
      $('#times').textContent=L.chooseADateWithinTheBookingWindow
      $('#layer [data-act=continue]').disabled=true
      return
    }
    draft.day=dayOf(el.value)
  }else draft.person=+el.value
  draft.start=null
  if($('[name=day]').value&&$('[name=day]').validity.valid)availableTimes()
}
function moveBooking(b){
  if(!canMove(b))return refuse(badTime)
  if(!inScope(b)){
    switchScope(b.mode||'onsite',branchOf(b))
    pageMemory.clear()
    render()
  }
  draft={move:b.id,person:b.person,day:b.day,service:b.service,client:b.client,start:null}
  timeStep()
}
function clientOptions(q=''){
  const list=clients.filter(c=>canSee(c)&&matchClient(q,c)).sort((a,b)=>a.name.localeCompare(b.name))
  return (editor()?btn(icon('plus',18)+L.newClient,'pickClient:new','list-option add-client'):'')+
    (!list.length?empty(L.noClientsFound):list.map(c=>btn(`${avatar(c,36)}<span class="v"><strong>${esc(c.name)}</strong><small>${esc(c.phone||c.email)}</small></span>${icon('right',16)}`,'pickClient:'+c.id,'list-option')).join(''))
}
const contactFields=()=>`${field(L.fullName,'name','','text','required autocomplete="off" maxlength="160" pattern=".*\\S.*"')}${field(L.phoneOrEmail,'contact','','text','required autocomplete="off" maxlength="254"')}<small id="contact-error" class="danger-text"></small>`
function clientStep(){
  const s=choice(),c=clients[draft.client]
  const picker=draft.client===null?`<div class="section"><h3>${L.selectAClient}</h3>${searchField('clients',L.searchByNamePhoneOrEmail)}<div id="choices">${clientOptions()}</div></div>`:
    `<div class="section"><div class="spread"><h3>${c?L.client:L.newClient}</h3>${btn(L.change,'pickClient:reset','text-btn')}</div>
    ${c?`<div class="row">${avatar(c,44)}<div class="v"><h4>${esc(c.name)}</h4><small>${esc(c.phone||c.email)}</small></div></div>`:contactFields()}</div>
    <label class="checkrow consent"><input type="checkbox" name="agree" required>${L.iEnteredThisContactForThisBooking}</label>`
  panel(L.newBooking,`${timeSummary()}<form id="client-form">${picker}</form>`,
    `<div class="spread"><strong>${L.total} ${duration(s.minutes)}</strong><strong>${priceText(s)}</strong></div>
      <button class="btn primary" type="submit" form="client-form" disabled>${L.createBooking}</button>`,'',draft.fromSlot?'servicesStep':'timeStep')
}
function checkCreate(){
  const form=$('#client-form')
  const data=new FormData(form)
  $('[form=client-form]').disabled=!(data.has('agree')&&(clients[draft.client]||data.get('name')?.trim()&&data.get('contact')?.trim()))
}
function appendClient(data){
  const contact=data.get('contact').trim()
  const email=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact)
  if(!validName(data.get("name")))return refuse(L.enterAValidName)||null
  if(!email&&!validPhone(contact)){
    $('#contact-error').textContent=L.enterAPhoneNumberOrAValid
    return null
  }
  const id=clients.length
  clients.push({id,name:data.get('name').trim(),phone:email?'':contact,email:email?contact:'',notes:[]})
  return id
}
function createBooking(data){
  if(!data.has('agree'))return
  if(deny(badTime))return
  if(!openings(draft.person,draft.day).includes(draft.start))return timeStep()
  const client=draft.client==='new'?appendClient(data):draft.client
  if(client===null)return
  const b=addBooking(draft.person,draft.day,draft.start,client,draft.service)
  const s=choice()
  Object.assign(b,{location:ui.branch,mode:ui.mode,priceMode:s.priceMode,maxPrice:s.maxPrice,link:ui.mode==='online'?s.link:null,before:s.before,after:s.after})
  addEvent('created',b)
  closePanel()
  ui.team=[]
  changeDay(b.day,true,b.id)
  toast(`${L.booked} ${visitClient(b).name}, ${time(b.start)}`,'','','open:'+b.id)
}
function selectTime(start){
  const next=$('#times [data-act="pickTime:'+start+'"]')
  if(!next||draft.start===start)return
  draft.start=start
  for(const slot of $$('#times .times button')){
    slot.classList.toggle('primary',slot===next)
    slot.setAttribute('aria-pressed',String(slot===next))
  }
  $('#layer [data-act=continue]').disabled=false

}
async function copyContact(el,client,index){
  const value=[client.phone,client.email].filter(Boolean)[index]
  try{
    await navigator.clipboard.writeText(value)
    const target=el.querySelector('span')||el
    const original=target.innerHTML
    target.innerHTML=icon('check',17)
    setTimeout(()=>{target.innerHTML=original},1500)
  }catch{
    if($('#inviteLink')){$('#inviteLink').select();return}
    const r=document.createRange()
    r.selectNodeContents(el.matches('.contact-copy')?el:el.parentElement)
    window.getSelection().removeAllRanges()
    window.getSelection().addRange(r)
  }
}
function handleBooking(act,arg,arg2,el){
  const id=Number(arg),b=bookings[id]
  switch(act){
    case 'choose':
      if(innerWidth<=900)bookingDrawer(id)
      else{
        ui.selected=id
        const listTop=$('.booking-list').scrollTop
        render()
        $('.booking-list').scrollTop=listTop
      }
      break
    case 'period':ui.offset+=id;ui.selected=null;render(true);break
    case 'filter':closePanel();Object.assign(ui,{filter:arg,selected:null,person:'',status:'',offset:arg==='Past'?-6/7:0});render(true);break
    case 'bookingFilters':bookingFilters();break
    case 'meeting':copyContact(el,{phone:b.link},0);break
    case 'compose':compose(b,arg2);break
    case 'handoff':closePanel();toast(L.previewOnlyNoExternalAppWasOpened);break
    case 'status':setStatus(b,arg2);break
    case 'reason':confirmReason(b,arg2);break
    case 'move':moveBooking(b);break
    case 'commitMove':commitMove();break
    case 'servicesStep':serviceStep();break
    case 'resetSlot':draft.fromSlot=false;draft.start=null;serviceStep();break
    case 'pickService':draft.service=id;draft.fromSlot?clientStep():timeStep();break
    case 'timeStep':draft.fromSlot=false;timeStep();break
    case 'quick':draft.day=id;draft.start=null;$('[name=day]').value=isoDay(id);availableTimes();break
    case 'suggest':draft.person=id;draft.day=+arg2;draft.start=+el.dataset.act.split(':')[3];timeStep();break
    case 'pickTime':selectTime(id);break
    case 'continue':draft.move==null?clientStep():confirmMove();break
    case 'pickClient':draft.client=arg==='reset'?null:arg==='new'?'new':id;clientStep();break
    case 'block':blockStep();break
    case 'saveBlock':saveBlock();break
    case 'undoMove':undoMove();break
    case 'unblock':{
      if(deny())break
      b.status='cancelled'
      scheduleChange(hoursKey(b.person),L.blockRemoved,b.name+' · '+visitDate(b))
      saved(L.blockRemoved)
      break
    }
    case 'copy':copyContact(el,clients[id],+arg2);break
    default:return false
  }
  return true
}
