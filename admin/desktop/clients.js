'use strict'
const alpha=(a,b)=>a.name.localeCompare(b.name)
const validName=n=>n.trim()&&!/[<>\x00-\x1f]/.test(n)
const validPhone=n=>/^\+[1-9]\d{6,14}$/.test(phoneKey(n))&&/^\+?[\d\s()-]+$/.test(n)
function phoneKey(raw){
  const digits=raw.replace(/\D/g,'')
  return '+'+(!raw.startsWith('+')&&digits.length===10?'1':'')+digits
}
const preferences=new Map()
function preference(c){
  const key=phoneKey(c.phone)
  if(!preferences.has(key))preferences.set(key,{sms:c.id===20?'stopped':c.id>=132?'none':'agreed',blocked:false,apps:[]})
  return preferences.get(key)
}
preference(clients[1]).apps=['Viber']
function contactStatus(c){
  const p=preference(c)
  return [p.blocked?legal.contactBlocked:'',p.sms==='stopped'?legal.smsStatusStopped:p.sms==='agreed'?legal.smsStatusAgreed:legal.smsStatusNotAgreed,p.apps.length?legal.preferredContactLabel.replace('{apps}',p.apps.join(', ')):''].filter(Boolean).join(' · ')
}
function clientMatches(query,c){
  const q=query.toLowerCase().trim().replace(/\s+/g,' ')
  if(!q)return true
  if(q.includes('@'))return canBook()&&c.email.toLowerCase()===q
  if(/^[+\d(]/.test(q))return canBook()&&validPhone(q)&&phoneKey(c.phone)===phoneKey(q)
  return c.name.toLowerCase().startsWith(q)
}
const clientList=q=>clients.filter(c=>canSee(c)&&clientMatches(q,c)).sort(alpha)
function personRow(c){
  const next=visitsOf(c.id).find(b=>outstanding(b))
  return btn(avatar(c,38)+`<span class="v"><strong>${esc(c.name)}</strong><small>${next?`${L.next} ${when(next.day)}, ${time(next.start)}`:count(visitsOf(c.id).length,'booking')}</small></span>`,'profileClient:'+c.id,'person-choice '+(ui.client===c.id?'active':''))
}
const clientsList=list=>rows(list,personRow)||empty(L.noClientsFound,canBook()?L.useTheStartOfANameA:L.tryTheStartOfAName)
function clientsPage(){
  if(sm.matches)return phoneClientPage()
  const list=clientList(ui.query)
  const current=list.find(c=>c.id===ui.client)||list[0]
  ui.client=current?.id
  return `<div class="panes"><div class="names">${searchField('directory',canBook()?L.namePhoneOrEmail:L.searchByName,ui.query)}<div id="results" class="scroller">${clientsList(list)}</div></div><div class="client-page scroller">${current?studioProfile(current):empty(L.noClientSelected)}</div></div>`
}
function visitRow(b){
  const d=formatDay(b.day,{month:'short'})
  return btn(`<span class="date-tile"><small>${d}</small><strong>${dateOf(b.day).getUTCDate()}</strong></span><div class="v"><strong>${visitName(b)}</strong><small>${time(b.start)} · ${esc(staff[b.person].name)} · ${priceText(b)}</small></div>${statusLabel(b)}`,'open:'+b.id,'visit-row')
}
function showClient(id){
  if(!canSee(clients[id]))return
  closePanel()
  const old=$('.names #results')?.scrollTop
  if(sm.matches){
    if(ui.page!=='Clients')rememberPage()
    ui.directoryTop=old??(ui.client===id?ui.directoryTop:0)
  }
  if(ui.page!=='Clients'||!clientMatches(ui.query,clients[id]))ui.query=''
  ui.page='Clients'; ui.client=id; ui.showNotes=false
  render(true)
  if($('.names #results')){
    if(old!=null)$('.names #results').scrollTop=old
    else $('.person-choice.active')?.scrollIntoView({block:'nearest'})
  }
}
function studioProfile(c){
  const list=visitsOf(c.id)
  const upcoming=list.filter(b=>!started(b)&&isOpen(b))
  const past=list.filter(b=>started(b)||!isOpen(b)).reverse()
  const done=past.filter(b=>b.status==='done')
  const notes=c.notes.map(n=>`<div class="note"><small>${when(n.day)}</small><p>${esc(n.text)}</p></div>`).join('')
  const info=`<aside class="about"><h3>${L.clientDetails}</h3>
    <dl>${canBook()?`<dt>${L.phone}</dt><dd>${esc(c.phone||'—')}</dd><dt>${L.email}</dt><dd>${esc(c.email||'—')}</dd>`:''}
    <dt>${L.language}</dt><dd>${languages[c.lang||'en']}</dd>
    <dt>${L.completedVisits}</dt><dd>${done.length}</dd><dt>${L.lastVisit}</dt><dd>${done.length?formatDay(done[0].day,{month:'long',day:'numeric',year:'numeric'}):'—'}</dd></dl>
    ${editor()?linkRow('client:'+c.id,L.correctDetails,'','edit'):''}
    ${canBook()&&c.phone?linkRow('preferences:'+c.id,L.contactPreferences,contactStatus(c)):''}
    ${owner()?linkRow('export:'+c.id,L.exportClientData)+linkRow('privacy:'+c.id,L.privacyRequest,caseFor(c)?.state)+`<div class="spread section"><h3>${L.notes}</h3>${ib('plus','note:'+c.id,L.addANote,18)}</div>
    ${notes||btn(L.addANote,'note:'+c.id,'inline-link')}`:''}</aside>`
  const visits=items=>items.map(b=>`<div class="client-visit ${groups[b.group].color}">${visitRow(b)}</div>`).join('')
  return `<div class="bio">
    <div class="guest">${avatar(c,66)}<div class="v"><h2>${esc(c.name)}</h2><small>${canBook()?esc(c.phone||c.email):count(list.length,"booking")}</small></div>${canBook()?primary(L.newBooking,'new:'+c.id):''}</div>
    ${sm.matches?profileTabs():''}<div class="profile-body ${ui.showNotes?'notes-open':''}"><div class="visit-feed"><h3>${L.upcoming}</h3>${visits(upcoming)||`<small>${L.noUpcomingBookings}</small>`}
    <h3>${L.visitHistory}</h3>${visits(past)||`<small>${L.noPastVisits}</small>`}</div>${info}</div></div>`
}
function clientEditor(key){
  const c=clients[key]||{name:'',phone:'',email:''}
  const add=key==='new'||(!c.phone&&!c.email)
  formPage(add?L.newClient:L.correctDetails,'client',
    field(L.fullName,'name',c.name,'text',required.replace('120','160'))+
    (add||c.phone?field(L.phone,'phone',c.phone,'tel',add?'':'required'):'')+
    (add||c.email?field(L.email,'email',c.email,'email','maxlength="254" '+(add?'':'required')):'')+
    select(L.language,'lang',Object.entries(languages),c.lang||'en')+(!add?hint(L.previousContactDetailsAreKeptInThe):'')+`<input type="hidden" name="id" value="${key}">`,L.saveClient)
}
function editContacts(c){
  const p=preference(c)
  const actions=(!p.blocked?linkRow('stop:block',legal.actionDoNotContact):linkRow('stop:allow',legal.actionAllowContact))+(p.sms!=='stopped'?linkRow('stop:sms',legal.actionStopTexts):'')
  formPage(L.contactPreferences,'contacts',hint(esc(c.phone)+' · '+contactStatus(c))+heading(L.preferredApps,rows(messengers,m=>check('apps',m,m,p.apps.includes(m)))+hint(L.leaveAllUncheckedToAllowEveryMessenger))+actions)
}
function changeContact(kind){
  const c=clients[ui.client], p=preference(c)
  const t=kind==='sms'?'actionStopTexts':kind==='block'?'actionDoNotContact':'actionAllowContact'
  const detail=legal[t+L.confirm].replace('{business}',studio.name).replace('{customer}',c.name).replace('{product}','Hora.biz')
  ask(legal[t],hint(esc(detail)),'confirmContact:'+kind,kind==='allow'?legal.actionAllowContactButton:kind==='sms'?L.stopTexts:L.confirm,'preferences:'+c.id,kind!=='allow')
}
function exportClient(c){
  if(deny(L.thisExportIsTooLargeNoFile))return
  const data={schemaVersion:'customer_operational.v1',scope:'owner_internal',consistency:'single_snapshot',
    coverage:{excluded:['credentials','audit','email_log','provider_payloads','privacy_cases','meeting_links','sms_consent_text']},
    customer:{id:c.id,name:c.name,locale:c.lang||'en'},contacts:[...(c.old||[]),{phone:c.phone,email:c.email,preference:c.phone?preference(c):null}],notes:c.notes,
    bookings:visitsOf(c.id).map(b=>({id:b.id,customer:c.name,date:isoDay(b.day),status:b.status,address:b.address,termsVersion:'1.0',items:itemList(b).map(i=>({name:i.name,start:time(i.start),minutes:i.minutes,specialist:staff[i.person].name,price:i.price})),events:b.history}))}
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}))
  a.download='customer-export.json'
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),1000)
  saved(L.clientDataExported)
}
const caseFor=c=>cases.find(k=>k.client===c.id)
function privacyCases(){
  panel(L.privacyRequests,rows(cases,k=>linkRow('privacy:'+k.client,k.state===L.erased?L.requestText+k.id:clients[k.client].name,k.state))||empty(L.noPrivacyRequests,L.startOneFromAClientsProfile))
}
function privacy(c){
  const k=caseFor(c)
  if(!k)return ask(L.recordErasureRequestQuestion,hint(esc(c.name))+hint(L.theResponseIsDue30DaysAfter),'received:'+c.id,L.recordRequest,'',false)
  const done=k.state===L.erased,open=k.state===L.received
  const title=done?L.requestText+k.id:esc(c.name)
  const progress=rows([L.received,L.inReview,L.erased],(text,i)=>`<li class="${i===0||i===1&&!open||done?'passed':''}">${text}</li>`)
  const overview=`<h3>${title}</h3><ol class="steps">${progress}</ol>`+hint(done?L.erasedText+formatDay(0):L.replyDue+fullDate(30))
  if(open||done)return panel(L.privacyRequest,overview,done?btn(L.allRequests,'cases'):primary(L.startReview,'review:'+c.id,'arrow'))
  const n=visitsOf(c.id).filter(outstanding).length
  const warning=n?`<p class="warning">${n} ${L.activeBookingsFinishOrCancelThemBefore}</p>`:''
  const checks=rows([L.iVerifiedTheClientsIdentity,L.iConfirmedTheScopeOfTheRequest,L.thereAreNoOutstandingObligations,L.noHoldPreventsErasure],(label,i)=>check('verified',label,i))
  formPage(L.privacyRequest,'erasure',overview+warning+checks+hint(L.erasurePermanentlyRemovesThisCardContactsNotes)+`<input type="hidden" name="id" value="${c.id}">`,L.eraseClientData)
}
function handleClients(act,arg,extra,el){
  const c=clients[arg],current=clients[ui.client]
  switch(act){
    case 'profileClient':showClient(+arg);break
    case 'client':clientEditor(arg);break
    case 'note':formPage(L.addANote,'note',area(c.name?esc(c.name):L.note,'note','','required maxlength="2000" autofocus')+hint(legal.notesHint),L.addNote);break
    case 'preferences':editContacts(c);break
    case 'stop':changeContact(arg);break
    case 'confirmContact':{
      if(deny())break
      const pref=preference(current)
      if(arg==='sms')pref.sms='stopped'
      else pref.blocked=arg==='block'
      saved(L.contactPreferencesUpdated);break
    }
    case 'export':ask(L.exportClientDataQuestion,hint(L.thisFileIncludesPreviousContactsAndInternal),'exportFile:'+arg,L.downloadJSON,'',false);break
    case 'exportFile':exportClient(c);break
    case 'cases':privacyCases();break
    case 'privacy':privacy(c);break
    case 'received':if(!deny()){cases.push({id:cases.length+1,client:c.id,state:L.received});render();privacy(c)}break
    case 'review':if(!deny()){caseFor(c).state=L.inReview;render();privacy(c)}break
    default:return false
  }
  return true
}
function saveClient(id,d){
  const current=clients[ui.client]
  if(id==='contacts'){
    preference(current).apps=d.getAll('apps')
    saved(L.contactPreferencesUpdated)
  }else if(id==='client'){
    const name=d.get('name').trim(),phone=d.get('phone')?.trim()||'',email=d.get('email')?.trim()||''
    if(!validName(name)||(!phone&&!email)||phone&&!validPhone(phone))return refuse(L.enterANameAndAValidPhone)
    const c=clients[d.get('id')]||{id:clients.length,notes:[],old:[]}
    if(!clients[c.id])clients.push(c)
    else if(c.phone!==phone||c.email!==email)(c.old??=[]).push({phone:c.phone,email:c.email,superseded:true})
    Object.assign(c,{name,phone,email,lang:d.get('lang')})
    if(sm.matches&&ui.client===c.id&&ui.page==='Clients')saved(L.clientSaved)
    else {showClient(c.id);toast(L.clientSaved)}
  }else if(id==='note'){
    const text=d.get('note').trim()
    if(!text||/[<>]/.test(text))return refuse(L.enterANoteWithoutAngleBrackets)
    current.notes.unshift({day:0,text})
    saved(L.noteAdded)
  }else if(id==='erasure'){
    const c=clients[d.get('id')]
    if(visitsOf(c.id).some(outstanding))return refuse(L.aBookingIsStillOpenCompleteIt)
    if(d.getAll('verified').length!==4)return refuse(L.confirmAllFourChecksBeforeErasingAny)
    caseFor(c).state=L.erased
    for(const b of visitsOf(c.id))bookings[b.id]={id:b.id,status:'cancelled',client:null,person:b.person,location:b.location,day:b.day}
    if(!clients.some(x=>x!==c&&x.phone&&phoneKey(x.phone)===phoneKey(c.phone)))preferences.delete(phoneKey(c.phone))
    clients[c.id]={id:c.id,erased:true}
    ui.client=null;render();privacy(clients[c.id])
  }else return false
  return true
}
