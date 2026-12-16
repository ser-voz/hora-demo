'use strict'
// In-memory fixtures only. All clocks use the same sample day as the approved calendar.
const owner=()=>ui.role==='owner', admin=()=>ui.role==='admin'
const editor=()=>owner()||admin(), assigned=()=>['staff','viewer'].includes(ui.role)
const canBook=()=>ui.role!=='viewer'
const roles={owner:L.owner,admin:L.admin,manager:L.manager,staff:L.staff,viewer:L.viewer}
const personFor={owner:0,admin:2,manager:1,staff:3,viewer:4}
const rolePerson=r=>staff[members.find(m=>m.active&&m.role===r)?.id??personFor[r]]
const me=()=>rolePerson(ui.role)
const canHours=()=>editor()||ui.role==='manager'&&managed(ui.branch)||(ui.role==='staff'&&me().hoursGrant&&!me().ended)
const canInvite=()=>owner()||(admin()&&me().delegated)
const zoneList=['America/Chicago','America/New_York','America/Denver','America/Los_Angeles','Europe/London','Europe/Kyiv','Europe/Warsaw']
const languages={en:L.english,uk:L.ukrainian,ru:L.russian}
const modes={onsite:L.atALocation,online:L.online,at_customer:L.atTheClients}
const zones=zoneList.map(s=>[s,s.replaceAll('_',' ')])
const allDays=(start,end)=>Array.from({length:7},(_,i)=>i?{start,end}:null)
Object.assign(ui,{role:'owner',scene:'normal',offset:0,person:'',status:'',tab:'',mode:'onsite',group:-1})
const allowsMode=k=>studio.mode==='hybrid'||studio.mode===k
Object.assign(studio,{mode:'hybrid',zone:zoneList[0],lang:'en',langs:['en','uk','ru'],manual:true,selfMove:false,hours:allDays(540,1140),templates:{},notifications:{}})
const places=branches.map((name,id)=>({id,name,zone:studio.zone,address:['608 E 6th St, Austin, TX 78701','1412 S Congress Ave, Austin, TX 78704'][id],hours:allDays(540,1140),status:'active',visible:true}))
const managed=id=>members.some(m=>m.active&&m.role==='manager'&&m.id===me().id&&m.locations.includes(id))
const locationIds=()=>places.filter(p=>allowsMode('onsite')&&p.status==='active'&&(editor()||(assigned()?me().locations.includes(p.id):managed(p.id))))
const scopeName=()=>ui.mode==='onsite'?branches[ui.branch]:modes[ui.mode]
const scopeZone=()=>ui.mode==='onsite'?places[ui.branch].zone:studio.zone
const zoneShort=day=>new Intl.DateTimeFormat('en-US',{timeZone:scopeZone(),timeZoneName:'short'}).formatToParts(dateOf(day)).find(x=>x.type==='timeZoneName').value
const invitations=[],cases=[],events=[],schedules=new Map()
const members=Object.keys(personFor).map(role=>({role,id:personFor[role],active:true,locations:role==='manager'?[0]:[]}))
for(const p of staff)Object.assign(p,{locations:[p.branch],visible:true,hoursGrant:p.id===3,bio:{},connected:p.id===0})
for(const s of services)Object.assign(s,{step:15,before:0,after:0,notice:0,horizon:90,policy:24,visible:true,translations:{},priceMode:'fixed',places:[...new Set(s.people.map(id=>staff[id].branch))],online:false,at_customer:false})
const defaultGroup=groups.push({name:L.uncategorized,color:'slate',system:true})-1
services[14].online=true
services[14].link='https://meet.example.com/juniper'
services[8].at_customer=true
const priceText=s=>s.priceMode==='none'?'—':money(s.price)+(s.priceMode==='range'?' – '+money(s.maxPrice):'')
const itemList=b=>b.items||[b]
const finish=b=>b.day*1440+b.start+b.minutes
const outstanding=b=>['confirmed','request'].includes(b.status)&&finish(b)>NOW
const here=b=>b.mode!=='online'&&b.mode!=='at_customer'
const branchOf=b=>b.location??staff[b.person].branch
for(const b of bookings){
  b.location=staff[b.person].branch
  if(!isVisit(b))Object.assign(b,{kind:'unavailable',reason:'break',name:L.breakTime})
}
// One visit has two consecutive items. Its operations apply to both.
const sampleVisit=bookings.find(b=>b.status==='request')
sampleVisit.items=[{...sampleVisit,minutes:60,service:0,name:services[0].name,price:85,group:0},
  {...sampleVisit,start:sampleVisit.start+60,minutes:30,service:14,name:services[14].name,price:35,group:0}]
Object.assign(sampleVisit,{name:services[0].name,service:0,group:0,price:120})
Object.assign(addBooking(0,1,18*60,40,14),{mode:'online',link:services[14].link})
Object.assign(addBooking(3,3,17*60+15,41,8),{mode:'at_customer',address:'214 Barton Springs Rd, Austin, TX 78704'})
// Distinct cases for a location-limited role and an erasure without an open visit.
const southGuest=clients.length
clients.push({id:southGuest,name:'Victor Scott',phone:'(512) 555-0104',email:'victor.scott@example.com',notes:[]})
clients.push({id:clients.length,name:'Zara Brown',phone:'(512) 555-0105',email:'zara.brown@example.com',notes:[]})
Object.assign(addBooking(5,0,16*60,southGuest,0),{location:1})
const canRead=b=>editor()||(assigned()?itemList(b).some(i=>i.person===me().id):here(b)&&managed(branchOf(b)))
const inScope=b=>canRead(b)&&(here(b)?ui.mode==='onsite'&&branchOf(b)===ui.branch:b.mode===ui.mode)
const canAct=b=>canRead(b)&&canBook()&&(!assigned()||itemList(b).every(i=>i.person===me().id))
const canSee=c=>!c.erased&&(editor()||bookings.some(b=>b.client===c.id&&canRead(b)&&(!assigned()||b.person===me().id)))
const serving=(s,id)=>!s.archived&&s.people.includes(id)&&!staff[id].ended&&(ui.mode==='onsite'?s.places.includes(ui.branch)&&staff[id].locations.includes(ui.branch):s[ui.mode])
const roster=()=>staff.filter(p=>!p.ended&&(!assigned()||p===me())&&(ui.mode==='onsite'?p.locations.includes(ui.branch):services.some(s=>serving(s,p.id))))
const hoursKey=(p,branch=ui.branch)=>'person-'+p+'-'+(ui.mode==='onsite'?branch:'business')
function working(id,day){
  const p=staff[id], d=dateOf(day).getUTCDay()
  const place=ui.mode==='onsite'?places[ui.branch]:studio
  if((ui.mode!=='onsite'&&!studio.hours)||p.ended||!place||place.paused||place.status&&place.status!=='active')return null
  const local=place.hours?.[d]
  const own=schedules.get(hoursKey(id))
  const h=own?own[d]:own===null?local:holidays(day)?null:p
  if(!h||(!local&&place.hours))return null
  const start=Math.max(h.start,local?.start??0),end=Math.min(h.end,local?.end??1440)
  return end>start?{start,end}:null
}
function fits(person,day,start,length,ignore=null,s={}){
  const hours=shift(person,day),a=start-(s.before||0),z=start+length+(s.after||0)
  if(!hours||a<hours.start||z>hours.end||day*1440+start<NOW+(s.notice||0)||day*1440+start+length>NOW+(s.horizon||730)*1440||(start-hours.start)%(s.step||5))return false
  return !bookings.some(b=>b.day===day&&b.id!==ignore&&isOpen(b)&&b.status!=='missed'&&
    itemList(b).some(i=>i.person===person&&i.start-(i.before||0)<z&&(b.released??i.start+i.minutes)+(i.after||0)>a))
}
const slotAvailable=(id,d,t)=>services.some(s=>serving(s,id)&&fits(id,d,t,s.minutes,null,s))||(canHours()&&fits(id,d,t,15))
function openings(id,day,ignore){
  return availableStarts(choice(),services[draft.service],id,day,ignore)
}
function availableStarts(visit,s,id,day,ignore){
  const h=shift(id,day),slots=[]
  if(visit.items&&visit.person!==id)return slots
  if(!h||!serving(s,id)||!team().some(p=>p.id===id))return slots
  for(let t=h.start;t+visit.minutes<=h.end;t+=s.step){
    if(visit.items?visit.items.every(i=>fits(i.person,day,t+i.start-visit.start,i.minutes,ignore,services[i.service])&&serving(services[i.service],i.person)):fits(id,day,t,visit.minutes,ignore,s))slots.push(t)
  }
  return slots
}
function switchScope(mode,branch=0){
  ui.mode=allowsMode(mode)?mode:studio.mode
  ui.branch=branch
  ui.team=[]
  ui.weekPerson=team()[0]?.id??0
  ui.person=''
}
function addEvent(kind,b,previous='',before='',after='',context=''){
  const event={id:events.length,kind,day:0,at:NOW,actor:me().id,ref:b?.id,previous,status:b?.status,before,after,context:context||(here(b)?'location-'+branchOf(b):'business')}
  events.unshift(event)
  return event
}
const badTime=L.someoneElseJustTookThisTimePick
const conflict=L.someoneChangedTheseDetailsReopenThemAnd
function refuse(message){
  const parent=$('#layer').open?$('.panel-body',$('#confirmation')||$('#layer')):$('.auth-content')||$('.section-sheet')||$('.sheet-calendar')||$('main')
  parent.querySelector('.feedback')?.remove()
  parent.insertAdjacentHTML('afterbegin',`<div role="alert" class="feedback" tabindex="-1">${icon('block',18)}<span>${esc(message)}</span>${ib('close','clearError',L.dismiss,16)}</div>`)
  const alert=parent.querySelector('.feedback')
  alert.focus()
  alert.scrollIntoView({block:'nearest'})
  return false
}
function deny(reason=conflict){
  if(ui.scene!=='error')return false
  ui.scene='normal'
  const button=$('.demo-control')
  if(button)button.outerHTML=demoButton()
  refuse(reason)
  return true
}
function saved(message,link=''){
  closePanel()
  render()
  toast(message,'','',link)
}
const submit=(label,form)=>`<button form="${form}" type="submit" class="btn primary">${label}</button>`
const hint=text=>`<p class="explain">${text}</p>`
const heading=(title,body)=>`<section class="section"><h3>${title}</h3>${body}</section>`
const pair=(a,b)=>`<div class="form-grid">${a}${b}</div>`
const check=(name,label,value='yes',checked=false,attr='')=>`<label class="checkrow"><input type="checkbox" name="${name}" value="${esc(value)}" ${checked?'checked':''} ${attr}><span>${label}</span></label>`
const area=(label,name,value='',attrs='')=>`<label class="field">${label}<textarea name="${name}" rows="3" ${attrs}>${esc(value)}</textarea></label>`
const linkRow=(key,label,desc='',symbol='')=>btn(`${symbol?icon(symbol):''}<span class="v grow"><strong>${esc(label)}</strong>${desc?`<small>${esc(desc)}</small>`:''}</span>${icon('right',17)}`,key,'list-option')
const rows=(items,fn)=>items.map(fn).join('')
const ids=(data,key)=>data.getAll(key).map(Number)
const required='required maxlength="120" pattern=".*\\S.*"'
const formPage=(title,id,body,save=L.saveChanges,back='',style='',extra='')=>panel(title,`<form id="${id}" class="stack">${body}</form>`,extra+submit(save,id),style,back)
const ask=(title,body,action,label,back='',danger=true)=>panel(title,body,btn(L.goBack,sm.matches?'close':back||'close')+btn(label,action,danger?'btn danger':'btn primary'),'confirm')
