'use strict'
const specialties=()=>staff.filter(p=>!p.ended)
const activeServices=()=>services.filter(s=>!s.archived)
const activeGroups=()=>groups.map((g,id)=>({...g,id})).filter(g=>!g.archived).sort((a,b)=>Number(!!a.system)-Number(!!b.system))
function applyGroupOrder(){
  const colors=['purple','peach','blue','green','pink']
  activeGroups().forEach((g,i)=>{groups[g.id].color=g.system?'slate':colors[i%colors.length]})
}
applyGroupOrder()
const memberOf=id=>members.find(m=>m.active&&m.id===id)
const hiddenId=id=>`<input type="hidden" name="id" value="${id}">`
const fieldsByLanguage=fn=>rows([studio.lang,...studio.langs.filter(k=>k!==studio.lang)],(key,i)=>i?`<details><summary>${languages[key]}</summary><div class="stack">${fn(key,false)}</div></details>`:fn(key,true))
const chips=(items,name,values)=>rows(items,o=>check(name,esc(o.name),o.id,values.includes(o.id)))
const listSection=(title,body)=>`<div class="group-heading"><h3>${title}</h3></div>${body}`
const num=(label,name,value,min,max,step=1)=>field(label,name,value,'number',`required min="${min}" max="${max}" step="${step}"`)
const card=(id,title,body)=>`<section class="slab" id="${id}"><h3>${title}</h3><div class="stack">${body}</div></section>`
const validPhoto=f=>['image/png','image/jpeg','image/webp','image/avif'].includes(f.type)&&f.size&&f.size<=25*1024*1024
for(const type of ['dragenter','dragover','dragleave','drop'])document.addEventListener(type,event=>{
  const label=event.target.closest('.image-pick')
  const input=label?.querySelector('input')
  if(!input||input.matches(':disabled'))return
  event.preventDefault()
  label.classList.toggle('dropping',type==='dragenter'||type==='dragover')
  if(type!=='drop')return
  const files=event.dataTransfer.files
  if(!files.length)return
  if(!input.multiple&&files.length>1)return refuse(L.uploadLimit)
  input.files=files
  conditionalFields(input)
})
function photoInput(p,portrait=false,multi=false){
  const preview=multi?rows(p.photos,(url,i)=>`<img src="${url}" alt="">${check('remove',L.remove,i)}`):p.url?`<img src="${p.url}" alt="">`:p.photo?avatar(p,64):''
  return `<div class="photo-field"><div class="photo-list">${preview}</div>
    <label class="image-pick"><span class="upload-tile">${icon('plus',24)}${multi?L.addPhotos:preview?L.changePhoto:L.addPhoto}</span><input type="file" accept="image/png,image/jpeg,image/webp,image/avif" name="upload" data-handle="photo" ${multi?'multiple':''}><small><span>${L.dropPhoto}</span>${L.jPEGPNGWebPOrAVIF25MB}</small></label><div class="photo-list new-photo"></div>
    ${!multi&&preview?check('remove',L.removePhoto):''}${portrait?check('portrait',L.useAsPublicPortrait,'yes',p.portrait!==false):''}</div>`
}
function attachPhoto(obj,d,multi=false){
  const files=d.getAll('upload').filter(f=>f.name)
  if(files.some(f=>!validPhoto(f)))return refuse(L.chooseASupportedImageOfUpTo)
  if(multi)obj.photos=obj.photos.filter((url,i)=>!ids(d,'remove').includes(i)).concat(files.map(f=>URL.createObjectURL(f)))
  else if(files.length||d.has('remove')){
    obj.photo=null
    obj.url=files.length?URL.createObjectURL(files[0]):null
  }
  return true
}
function catalog(){
  const servicesPage=ui.page==='Services',all=activeServices()
  const filter=(id,label,n)=>btn(label+'<small>'+n+'</small>','group:'+id,'filter '+(ui.group===id?'active':''))
  const sidebar=servicesPage?`<aside class="filters"><h4>${L.groups}</h4>${filter(-1,L.allServices,all.length)}${rows(activeGroups().filter(g=>!g.system||all.some(s=>s.group===g.id)),g=>filter(g.id,dot(g.id)+esc(g.name),all.filter(s=>s.group===g.id).length))}</aside>`:''
  return `<div class="panes">${sidebar}<div class="scroller"><div class="directory">${searchField('directory',servicesPage?L.searchServices:L.searchTeam,ui.query)}<div id="results">${directoryRows()}</div></div></div></div>`
}
function serviceLine(s,flat){
  const people=s.people.map(id=>staff[id]).filter(p=>!p.ended)
  const faces=people.slice(0,3).map(p=>avatar(p,29)).join('')
  return btn(`<div class="v"><strong>${esc(s.name)}${!s.visible?` <small>${L.hidden}</small>`:""}</strong>${flat?`<small>${dot(s.group)} ${esc(groups[s.group].name)}</small>`:''}</div>
    <span class="crew" title="${esc(people.map(p=>p.name).join(', '))}">${faces}${people.length>3?`<small>+${people.length-3}</small>`:''}</span>
    <span>${duration(s.minutes)}</span><strong>${priceText(s)}</strong>${icon('right',17)}`,'service:'+s.id,'directory-row offering')
}
function staffLine(p){
  const today=appointments(0,p.id).filter(isVisit)
  return `<div class="roster-row">${btn(`${avatar(p,52)}<span class="v"><strong>${esc(p.name)}</strong><small>${esc([p.role,roles[memberOf(p.id)?.role]].filter(Boolean).join(" · "))}</small></span>
    <span class="v"><strong>${esc(p.locations.map(i=>branches[i]).join(", "))}</strong><small>${count(today.length,'booking')} ${L.todayText}</small></span><small>${count(activeServices().filter(s=>s.people.includes(p.id)).length,'service')}</small>${icon('right',17)}`,'staff:'+p.id,'directory-row team-row')}
    ${btn(`${icon('calendar',16)}<span>${L.calendar}</span>`,'staffCalendar:'+p.id,'btn',`aria-label="${L.openCalendarFor} ${esc(p.name)}"`)}</div>`
}
function directoryRows(){
  const q=ui.query
  if(ui.page==='Team'){
    const people=staff.filter(p=>!p.placeholder&&matches(q,p.name,p.role))
    const list=rows(people.filter(p=>!p.ended),staffLine)||empty(L.noTeamMembersFound)
    const ended=rows(people.filter(p=>p.ended),p=>linkRow('staff:'+p.id,p.name,L.endedWork,'client'))
    const invited=canInvite()?rows(invitations,(v,i)=>linkRow('invitation:'+i,v.email,roles[v.role]+' · '+v.status,'client')):''
    return listSection(L.specialists,list)+(invited?listSection(L.invitations,invited):'')+(ended?listSection(L.endedWork,ended):'')
  }
  const list=activeServices().filter(s=>(ui.group===-1||s.group===ui.group)&&matches(q,s.name,groups[s.group].name))
  if(!list.length)return empty(L.noServicesFound,'',btn(L.addService,'service:new'))
  if(q||ui.group!==-1)return rows(list,s=>serviceLine(s,true))
  return rows(activeGroups(),g=>{
    const items=list.filter(s=>s.group===g.id)
    return items.length?`<div class="group-heading">${dot(g.id)}<h3>${esc(g.name)}</h3><small>${items.length}</small>${ib('plus','service:new:'+g.id,L.addService)}</div>`+rows(items,s=>serviceLine(s)):''
  })
}
function groupMenu(){
  panel(L.serviceGroups,rows(activeGroups().filter(g=>!g.system),g=>linkRow('groupEditor:'+g.id,g.name,count(activeServices().filter(s=>s.group===g.id).length,'service')))||empty(L.noGroupsYet),primary(L.addGroup,'groupEditor:new'))
}
function groupEditor(key){
  const g=groups[key]||{}
  formPage(L.serviceGroup,'editGroup',hiddenId(key)+fieldsByLanguage((lang,main)=>field(L.groupName+languages[lang],lang,main?g.name:g.texts?.[lang],'text',main?required:'maxlength="120"')),L.saveGroup,'groups','',g.name?btn(L.archive,'archiveGroup:'+key,'btn danger-text'):'')
}
// A revision belongs to one record. Keep the last acknowledged values in the
// editor so a retry cannot overwrite the parts already saved.
const revisions=new Map()
function serviceParts(s){
  const parts=new Map()
  const fields=(key,label,names)=>{
    const value=Object.fromEntries(names.map(k=>[k,s[k]]))
    parts.set(key,{label,value,apply:target=>Object.assign(target,value)})
  }
  fields('details',L.savedDetails,['name','translations','group','priceMode','price','maxPrice','visible'])
  fields('settings',L.savedRules,['minutes','step','notice','horizon','before','after','policy'])
  for(const flag of ['online','at_customer'])if(allowsMode(flag)){
    fields(flag,modes[flag],flag==='online'?['online','link']:[flag])
  }
  const links=(key,list,label)=>{
    for(const {id,name} of list){
      const value=s[key].includes(id)
      parts.set(key+id,{label:label.replace('{name}',name),value,apply:target=>{
        target[key]=target[key].filter(i=>i!==id)
        if(value)target[key].push(id)
      }})
    }
  }
  links('places',locationIds(),L.savedPlace)
  links('people',specialties(),L.savedAssignment)
  return parts
}
function serviceSnapshot(service){
  const result=new Map()
  for(const [key,part] of serviceParts(service))result.set(key,JSON.stringify(part.value))
  return result
}
function commitService(form,service){
  const input=form.elements.id
  const fresh=input.value==='new'
  const target=services[input.value]||{id:services.length,people:[],places:[],online:false,at_customer:false,link:'',minutes:60,step:15,before:0,after:0,notice:0,horizon:90,policy:24}
  const partial=ui.scene==='partial'
  const savedParts=[],failed=[]
  if(fresh){
    services.push(target)
    input.value=target.id
  }
  for(const [key,part] of serviceParts(service)){
    const value=JSON.stringify(part.value),revisionKey=target.id+':'+key
    const demonstrate=partial&&['details','settings'].includes(key)
    if(!demonstrate&&form.acknowledged.get(key)===value)continue
    if(partial&&key==='settings'){
      failed.push(part.label)
      form.acknowledged.delete(key)
      continue
    }
    part.apply(target)
    revisions.set(revisionKey,(revisions.get(revisionKey)||0)+1)
    form.acknowledged.set(key,value)
    savedParts.push(part.label)
  }
  ui.group=-1
  if(!failed.length)return saved(L.serviceSaved)
  ui.scene='normal'
  render()
  const message=savedParts.length?L.servicePartsSaved:L.servicePartFailed
  refuse(message.replace('{saved}',savedParts.join(', ')).replace('{failed}',failed.join(', ')))
}
function serviceEditor(key,group){
  const fresh=key==='new'
  const s=services[key]||{people:[],places:[ui.branch],group:group??(ui.group<0?defaultGroup:ui.group),step:15,minutes:60,price:0,priceMode:'fixed',before:0,after:0,notice:0,horizon:90,policy:24}
  const texts=fieldsByLanguage((k,main)=>field(L.serviceName+languages[k],'name-'+k,main?s.name:s.translations?.[k]?.name,'text',main?required.replace('120','160'):'maxlength="160"')+area(L.description,'desc-'+k,s.translations?.[k]?.description,'maxlength="2000"'))
  const terms=num(L.durationMin,'minutes',s.minutes,1,10080)+select(L.price,'priceMode',[['fixed',L.fixed],['range',L.range],['none',L.noPrice]],s.priceMode,'data-handle="price"')+
    `<div class="form-grid" id="prices">${num(L.priceText,'price',s.price,0,99999999,0.01)}${num(L.maximum,'maxPrice',s.maxPrice||s.price,0,99999999,0.01)}</div>`+
    pair(num(L.bufferBeforeMin,'before',s.before,0,1440),num(L.bufferAfterMin,'after',s.after,0,1440))+
    pair(num(L.minimumNoticeMin,'notice',s.notice,0,525600),num(L.bookingWindowDays,'horizon',s.horizon,1,730))+
    select(L.timeBetweenStarts,'step',[5,10,15,30,60].map(n=>[n,duration(n)]),s.step)+
    select(L.cancellationPolicy,'policy',[[0,L.untilTheStart],...[2,6,12,24,48,72].map(n=>[n,duration(n*60)+L.spanBefore]),[-1,L.noSelfService]],s.policy)
  const where=chips(locationIds(),'place',s.places)+(allowsMode('online')?check('online',L.online,'yes',s.online,'data-handle="meeting"')+
    field(L.meetingLink,'link',s.link,'url','maxlength="500" placeholder="https://"'):'')+(allowsMode('at_customer')?check('at_customer',L.atTheClientsAddress,'yes',s.at_customer):'')
  const people=rows(specialties(),p=>check('person',avatar(p,32)+esc(p.name),p.id,s.people.includes(p.id)))||hint(L.addASpecialistToTheTeamFirst)
  const basics=select(L.group,'group',activeGroups().map(g=>[g.id,g.name]),s.group)+texts+toggle(L.publicService,'visible',s.visible)
  const parts=[['details',L.serviceDetails,basics],['terms',L.bookingTerms,terms],['where',L.where,where],['specialists',L.specialists,people]]
  const nav=rows(parts,([id,title],i)=>btn(title,'scroll:'+id,'filter'+(i?'':' active')))
  panel(fresh?L.addService:s.name,`<div class="full-layout"><nav>${nav}</nav><form id="serviceForm" class="editor">${hiddenId(key)}${rows(parts,a=>card(...a))}</form></div>`,
    (!fresh?btn(L.archive,'archiveService:'+key,'btn danger-text'):'')+'<div class="grow"></div>'+btn(L.cancel,'close')+submit(L.saveService,'serviceForm'),'full')
  for(const el of $$('#serviceForm [data-handle]'))conditionalFields(el)
  const original={...s,link:s.online?s.link||'':'',price:s.priceMode==='none'?0:s.price,maxPrice:s.priceMode==='range'?s.maxPrice:0,translations:{...s.translations}}
  for(const k of studio.langs)original.translations[k]={name:k===studio.lang?s.name:s.translations?.[k]?.name||'',description:s.translations?.[k]?.description||''}
  const form=$('#serviceForm')
  form.acknowledged=serviceSnapshot(fresh?{...original,places:[],people:[],online:false,at_customer:false}:original)
  if(fresh){
    form.acknowledged.delete('details')
    form.acknowledged.delete('settings')
  }
}
function staffEditor(key){
  const p=staff[key]||{locations:[ui.branch],name:'',role:'',bio:{}}
  const fresh=key==='new',member=memberOf(+key)
  if(p.ended)return panel(p.name,hint(L.endedWorkThisSpecialistCannotTakeNew))
  const publicFields=toggle(L.publicProfile,'visible',p.visible)+fieldsByLanguage(k=>area(L.descriptionText+languages[k],'bio-'+k,p.bio[k],'maxlength="500"'))
  const sections=hiddenId(key)+field(L.fullName,'name',p.name,'text',required)+field(L.jobTitle,'role',p.role,'text','maxlength="120"')+
    field(L.workEmail,'email',p.email,'email')+field(L.workPhone,'phone',p.phone,'tel')+photoInput(p,true)+
    heading(L.publicSettings,publicFields)+(allowsMode('onsite')?heading(titles.Locations,chips(locationIds(),'place',p.locations)):'')+
    heading(titles.Services,chips(activeServices(),'service',activeServices().filter(s=>s.people.includes(p.id)).map(s=>s.id))||hint(L.noServicesYet))
  const manage=fresh?'':heading(L.accessAndAvailability,
    (member?linkRow('editMember:'+key,L.memberRole,roles[member.role],'team'):'')+
    linkRow('hours:'+hoursKey(p.id,p.locations[0]??0),L.workingHours,'','clock')+googleRow(p)+
    (owner()||!member||canInvite()&&p!==me()?btn(L.endWork,'end:'+key,'text-btn danger-text'):''))
  formPage(fresh?L.addSpecialist:L.specialistProfile,'staffForm',sections+manage,L.saveChanges,'','',fresh?'':btn(titles.Calendar,'staffCalendar:'+key))
}
function googleRow(p){
  const label=p.connected?L.connected:p===me()?L.connectCalendar:L.notConnected
  return p.connected||p===me()?linkRow('google:'+p.id,'Google Calendar',label,'calendar'):hint(L.googleCalendar+label)
}
function memberEditor(key){
  const invite=key==='new',m=memberOf(+key)
  const person=staff[key],role=m?.role||'staff'
  const canChange=invite||canInvite()&&role!=='owner'&&me()!==person
  const fields=invite?field(L.email,'email','','email','required'):`<h3>${esc(person.name)}</h3>`
  const choices=canChange?select(L.role,'role',Object.entries(roles).slice(1),role,'data-handle="role"')+`<div id="scope">${heading(titles.Locations,chips(locationIds(),'place',m?.locations||[]))}</div>`:hint(roles[role])
  const grants=owner()&&m?(role==='staff'?toggle(L.canEditOwnWorkingHours,'hoursGrant',person.hoursGrant):role==='admin'?toggle(L.manageTheTeam,'delegated',person.delegated):''):''
  const details=fields+choices+grants
  if(!canChange&&!grants)return panel(L.teamMember,details,'','','staff:'+key)
  formPage(invite?L.inviteMember:L.memberRole,'memberForm',hiddenId(key)+details+(invite?hint(L.theInvitationLinkCanBeCopiedOnce):''),invite?L.createInvitation:L.saveChanges,invite?'':'staff:'+key)
  if(canChange)conditionalFields($('#memberForm select'))
}
function departure(p){
  const n=bookings.filter(b=>outstanding(b)&&itemList(b).some(i=>i.person===p.id)).length
  formPage(L.endWork,'endWork',hiddenId(p.id)+hint(esc(p.name)+' · '+count(n,'upcoming booking'))+hint(L.thisCannotBeUndoneNewBookingsWill)+select(L.upcomingVisits,'outcome',[['keep',L.keepExistingVisits],['cancel',L.cancelUpcomingVisits]],'keep'),L.endWork,'staff:'+p.id)
}

function handleCatalog(act,arg,extra,el){
  const id=+arg,p=staff[id],s=services[id]
  switch(act){
    case 'group':ui.group=id;ui.query='';render(true);break
    case 'groups':groupMenu();break
    case 'groupEditor':groupEditor(arg);break
    case 'archiveGroup':ask(L.archiveGroupQuestion,hint(L.theServicesWillMoveToUncategorized),'dropGroup:'+arg,L.archive,'groups');break
    case 'dropGroup':
      if(deny())break
      groups[id].archived=true
      for(const item of services)if(item.group===id)item.group=defaultGroup
      applyGroupOrder()
      ui.group=-1;saved(L.groupArchived);break
    case 'service':serviceEditor(arg,extra==null?undefined:+extra);break
    case 'scroll':
      for(const b of $$('.full-layout .filter'))b.classList.toggle('active',b===el)
      el.scrollIntoView({inline:'nearest',block:'nearest'})
      $('#'+arg).scrollIntoView({block:'start',behavior:reduceMotion.matches?'instant':'smooth'})
      break
    case 'archiveService':ask(L.archiveServiceQuestion,hint(L.existingBookingsWillBeKeptThisService),'dropService:'+id,L.archive,'service:'+id);break
    case 'dropService':if(!deny()){s.archived=true;saved(L.serviceArchived)}break
    case 'staff':staffEditor(arg);break
    case 'staffCalendar':
      closePanel();switchScope('onsite',p.locations[0]??0);ui.team=[id];changeDay(0,true);break
    case 'google':
      ask(p.connected?L.disconnectGoogleCalendarQuestion:L.connectGoogleCalendarQuestion,hint(p.connected?L.futureBookingEventsWillBeRemoved:L.onlyYourOwnAccountCanBeConnected),'linkCalendar:'+id,p.connected?L.disconnect:L.connect,'',p.connected);break
    case 'linkCalendar':
      if(deny(L.calendarAccessWasRefusedNoChangesWere))break
      if(p.connected||p===me()){p.connected=!p.connected;saved(p.connected?L.calendarConnected:L.calendarDisconnected)}break
    case 'invite':memberEditor('new');break
    case 'editMember':memberEditor(arg);break
    case 'copyInvite':copyContact(el,{phone:$('#inviteLink').value},0);break
    case 'invitation':{
      const v=invitations[id]
      panel(L.invitation,hint(esc(v.email)+' · '+roles[v.role]) +hint(v.status),v.status===L.pending?btn(L.revokeInvitation,'revoke:'+id,'btn danger'):'');break
    }
    case 'revoke':if(!deny()){invitations[id].status=L.revoked;saved(L.invitationRevoked)}break
    case 'end':departure(p);break
    default:return false
  }
  return true
}
function saveCatalog(id,d,form){
  const key=d.get('id'),fresh=key==='new',p=staff[key],m=memberOf(+key)
  const name=d.get('name')?.trim(),locations=ids(d,'place'),role=d.get('role')
  if(id==='editGroup'){
    const texts=Object.fromEntries(studio.langs.map(k=>[k,d.get(k).trim()]))
    const group={name:texts[studio.lang],texts}
    if(fresh)groups.push(group)
    else Object.assign(groups[key],group)
    applyGroupOrder()
    saved(L.groupSaved)
  }else if(id==='serviceForm'){
    const people=ids(d,'person'),link=d.get('link')?.trim()||'',online=d.has('online'),at_customer=d.has('at_customer')
    if(people.length>50||!people.length&&(locations.length||online||at_customer))return refuse(L.chooseBetween1And50Specialists)
    if(people.length&&!locations.length&&!online&&!at_customer)return refuse(L.chooseWhereThisServiceIsOffered)
    if(online&&!/^https:\/\/[a-z0-9.-]+\.[a-z]{2,}(?:\/[^\s<>""]*)?$/i.test(link))return refuse(L.enterAValidHTTPSMeetingLink)
    if(locations.some(l=>!people.some(i=>staff[i].locations.includes(l))))return refuse(L.chooseASpecialistWhoWorksAtEach)
    const numbers=Object.fromEntries(['group','minutes','price','maxPrice','step','notice','before','after','horizon','policy'].map(k=>[k,Number(d.get(k))]))
    if(d.get('priceMode')==='range'&&numbers.price>numbers.maxPrice)return refuse(L.theMaximumMustBeAtLeastThe)
    const translations={...services[key]?.translations}
    for(const k of studio.langs)translations[k]={name:d.get('name-'+k).trim(),description:d.get('desc-'+k).trim()}
    const service={name:translations[studio.lang].name,...numbers,priceMode:d.get('priceMode'),online,at_customer,link,places:locations,translations,visible:d.has('visible'),people}
    commitService(form,service)
  }else if(id==='staffForm'){
    if(!validName(name)||d.get('phone')&&!validPhone(d.get('phone')))return refuse(L.checkTheNameAndWorkPhone)
    const person=p||{id:staff.length,start:540,end:1080,bio:{}}
    if(!attachPhoto(person,d))return
    Object.assign(person,{name,role,email:d.get('email'),phone:d.get('phone'),portrait:d.has('portrait'),visible:d.has('visible'),locations,branch:locations[0]??0})
    for(const k of studio.langs)person.bio[k]=d.get('bio-'+k).trim()
    if(fresh)staff.push(person)
    for(const s of activeServices()){
      s.people=s.people.filter(i=>i!==person.id)
      if(ids(d,'service').includes(s.id))s.people.push(person.id)
    }
    saved(L.specialistSaved)
  }else if(id==='memberForm'){
    if(role==='manager'&&!locations.length)return refuse(L.chooseAtLeastOneLocationForThis)
    if(fresh){
      invitations.push({role,locations:role==='manager'?locations:[],email:'***@'+d.get('email').split('@')[1],status:L.pending})
      render()
      // Local HTTP previews on a phone may lack randomUUID.
      const token=crypto.randomUUID?.()??crypto.getRandomValues(new Uint32Array(4)).join('-')
      panel(L.invitationReady,hint(L.copyThisLinkNowItWontAppear)+`<input id="inviteLink" readonly aria-label="${L.invitationLink}" value="https://example.invalid/invite/${token}">`,btn(L.copyLink,'copyInvite')+primary(L.done,'close','check'))
    }else{
      if(role!==m.role){p.hoursGrant=false;p.delegated=false}
      else if(owner()){p.hoursGrant=d.has('hoursGrant');p.delegated=d.has('delegated')}
      m.role=role;m.locations=role==='manager'?locations:[]
      saved(L.roleSaved)
    }
  }else if(id==='endWork'){
    if(d.get('outcome')==='cancel')for(const b of bookings){
      if(outstanding(b)&&itemList(b).some(i=>i.person===p.id)){
        const old=b.status
        b.status=b.status==='request'?'declined':'cancelled'
        b.history.push(L.specialistEndedWork);addEvent('cancelled',b,old)
      }
    }
    p.ended=true;p.visible=false;p.connected=false;p.hoursGrant=false
    if(m&&m.role!=='owner')m.active=false
    ui.team=[]
    saved(L.workEnded)
  }else return false
  return true
}
