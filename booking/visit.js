'use strict'
// Same fixed Austin clock as the admin. The full 90-day demo window is in CST.
const DAY=1440, today=Date.UTC(2026,11,11), now=675, studioZone='America/Chicago'
const zones=[...new Set([studioZone,Intl.DateTimeFormat().resolvedOptions().timeZone,'America/New_York','America/Los_Angeles','Europe/Kyiv','Europe/London','Europe/Warsaw','UTC'])]
const branches=studio.branches.map((_,index)=>index)
const places=[...branches,'home','online']
const placeName=p=>studio.branches[p]||t(p)
const providers=(id,place)=>services[id].staff.filter(w=>Number.isInteger(place)?people[w].place===place:services[id].extra===place)
// Union of the public provider options for the offerings at this branch.
const branchTeam=place=>{
  const ids=new Set(services.flatMap(a=>providers(a.id,place)))
  return people.filter(p=>ids.has(p.id))
}
const branchHours=p=>Number.isInteger(p)&&p>1?[600,1080]:[540,1140]
const fits=(v,p)=>!(v.items.length>1&&p==='online')&&v.items.every(i=>providers(i.id,p).length)
const serviceName=id=>localized(services[id].name)
const sum=(v,field)=>v.items.reduce((n,i)=>n+services[i.id][field],0)
const lengthOf=v=>sum(v,'minutes')
const money=amount=>'$'+amount
const duration=n=>[n>=60?Math.floor(n/60)+' '+t('hr'):'',n%60?n%60+' '+t('min'):''].filter(Boolean).join(' ')
const dayDate=d=>new Date(today+d*86400000)
const sunday=d=>dayDate(d).getUTCDay()===0
const locale=()=>({en:'en-US',uk:'uk-UA',ru:'ru-RU'})[lang]
const calendarDate=(day,options={weekday:'short',month:'short',day:'numeric'})=>
  dayDate(day).toLocaleDateString(locale(),{timeZone:'UTC',...options})
const monthStart=d=>d-dayDate(d).getUTCDate()+1
const nextMonth=d=>monthStart(monthStart(d)+32)
const instant=m=>new Date(today+(m+360)*60000)
const clock=(m,zone=studioZone)=>instant(m).toLocaleTimeString(locale(),{timeZone:zone,hour:'numeric',minute:'2-digit'})
function timeRange(v){
  const first=clock(v.start,v.zone),last=clock(v.start+lengthOf(v),v.zone)
  const suffix=last.match(/\s[AP]M$/)?.[0]
  return (suffix&&first.endsWith(suffix)?first.slice(0,-suffix.length):first)+' – '+last
}
const localDay=(m,zone)=>Math.round((Date.parse(instant(m).toLocaleDateString('sv-SE',{timeZone:zone}))-today)/86400000)
const zoneName=(m,zone)=>new Intl.DateTimeFormat('en-US',{timeZone:zone,timeZoneName:'short'}).formatToParts(instant(m)).find(p=>p.type==='timeZoneName').value
const dateTime=(m,zone)=>calendarDate(localDay(m,zone))+' · '+clock(m,zone)+' '+zoneName(m,zone)
const freshVisit=()=>({items:[],place:0,zone:studioZone,day:0,start:null})
const s={page:'',branch:0,group:0,manual:true,visit:freshVisit(),booking:null,mode:'',notice:'',month:0,stopped:false}
const chosen=()=>s.visit
const moving=()=>s.page==='move'
const manual=()=>moving()?s.booking.manual:s.manual
const sold=new Set()
const bookings=[]
const policyOpen=b=>b.start-now>DAY
const mayCancel=b=>!b.cancelled&&(b.pending||policyOpen(b))
const mayMove=b=>!b.cancelled&&policyOpen(b)&&(!b.manual||(b.pending||b.selfMove)&&b.moves<3)
const deadline=b=>Math.min(now+DAY,b.start-60)
const eligible=(item,place)=>item.who===-1?providers(item.id,place):[item.who]

// Fit each service in order. A named specialist never changes during a move.
function free(who,start,end,ignore){
  const p=people[who],d=Math.floor(start/DAY),from=start-d*DAY,to=end-d*DAY
  if(sunday(d)||from<p.start||to>p.end)return false
  const busy=660+((d+who)%5)*60
  if(from<busy+60&&to>busy)return false
  for(const visit of bookings){
    if(visit===ignore||visit.cancelled)continue
    let cursor=visit.start
    for(const item of visit.items){
      const until=cursor+services[item.id].minutes
      if(item.who===who&&start<until&&end>cursor)return false
      cursor=until
    }
  }
  return true
}
function assignments(v,start,ignore){
  if(sold.has(start))return null
  const [open,close]=branchHours(v.place)
  if(start%DAY<open||start%DAY+lengthOf(v)>close)return null
  let cursor=start
  const available=v.items.map(item=>{
    const end=cursor+services[item.id].minutes
    const staff=eligible(item,v.place).filter(w=>free(w,cursor,end,ignore))
    cursor=end
    return staff
  })
  if(!available.length||available.some(a=>!a.length))return null
  const same=available[0].find(w=>available.every(a=>a.includes(w)))
  return v.items.map((i,n)=>({id:i.id,who:same??available[n][0]}))
}
function slots(v,day=v.day){
  const list=[],ignore=moving()?s.booking:null
  for(let d=Math.max(0,day-1);d<=Math.min(90,day+1);d++){
    if(sunday(d))continue
    const end=Math.min(d*DAY+1140,now+90*DAY)-lengthOf(v)
    for(let m=d*DAY+540;m<=end;m+=15){
      if(m<now+(manual()?120:0)||m===ignore?.start||!assignments(v,m,ignore))continue
      if((v.zone===studioZone?d:localDay(m,v.zone))===day)list.push(m)
    }
  }
  return list
}
function nextFree(v,from){
  for(let d=from;d<=90;d++)if(slots(v,d).length)return d
  return null
}
function begin(id,who=-1,place=0){
  s.visit=freshVisit()
  s.visit.place=place
  if(id!==undefined){
    s.visit.items.push({id,who})
    s.group=services[id].group
    if(!fits(s.visit,place))s.visit.place=places.find(p=>fits(s.visit,p))
  }else s.group=0
  if(Number.isInteger(s.visit.place))s.branch=s.visit.place
  s.notice=''
  resetForm()
}
function sample(locked=false){
  return {...freshVisit(),place:0,start:3*DAY+600,day:3,items:[{id:0,who:0},{id:11,who:4}],
    manual:locked,pending:false,selfMove:false,moves:0,cancelled:false}
}
const memoryKey='hora.biz.public-prototype.v1'
const usStates='AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY'.split(' ')
let saved=null,form={}
function readMemory(){
  try{
    const data=JSON.parse(localStorage.getItem(memoryKey))
    if(data?.expires>Date.now()&&data.contact)return data.contact
    if(data)localStorage.removeItem(memoryKey)
  }catch{}
  return null
}
function resetForm(){
  saved=readMemory()
  form={name:'',prefix:'+1',phone:'',email:'',street:'',apt:'',city:'',state:'',zip:'',...saved,
    apps:[...(saved?.apps||[])],remember:!!saved,consent:false,notes:''}
}
function forget(){
  try{localStorage.removeItem(memoryKey)}catch{}
  saved=null
}
function persist(){
  if(!form.remember){forget();return}
  const {name,phone,prefix,email,apps,street,apt,city,state,zip}=form
  const contact={name,phone,prefix,email,apps:[...apps]}
  if(chosen().place==='home')Object.assign(contact,{street,apt,city,state,zip})
  try{
    localStorage.setItem(memoryKey,JSON.stringify({expires:Date.now()+180*86400000,contact}))
    saved=contact
  }catch{saved=null;notify(t('storage'))}
}
function addressLine(){
  return [form.street,form.apt,form.city,form.state+' '+form.zip].filter(Boolean).join(', ')
}
function validate(){
  const errors={}
  if(!form.name.trim())errors.name=t('required')
  const raw=form.phone.replace(/[\s().-]/g,'')
  const number=raw.startsWith('+')?raw:form.prefix==='+1'&&raw.length===11&&raw[0]==='1'?'+'+raw:form.prefix+raw
  if(!/^\+[1-9]\d{7,14}$/.test(number)||number.startsWith('+1')&&number.length!==12)errors.phone=t('badPhone')
  if(form.email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))errors.email=t('badEmail')
  if(chosen().place==='home'){
    for(const k of ['street','city','state','zip','apt','notes']){
      if((!['apt','notes'].includes(k)&&!form[k].trim())||/[<>]|https?:\/\/|www\./i.test(form[k]))errors[k]=t('badAddress')
    }
    if(!/^\d{5}$/.test(form.zip)||form.zip==='00000')errors.zip=t('badAddress')
    if(!usStates.includes(form.state))errors.state=t('badAddress')
  }
  return errors
}
