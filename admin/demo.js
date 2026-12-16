'use strict';
// A fixed studio clock keeps the opening day and the request queue reproducible.
const TODAY = Date.UTC(2026, 11, 11)
const NOW = 11 * 60 + 15
const dateOf = day => new Date(TODAY + day * 86400000)
const dayOf = iso => Math.round((Date.parse(iso) - TODAY) / 86400000)
const isoDay = day => dateOf(day).toISOString().slice(0,10)
const formatDay = (day, options={weekday:'short', month:'short', day:'numeric'}) =>
  dateOf(day).toLocaleDateString('en-US',{timeZone:'UTC',...options})
const fullDate = day => formatDay(day,{weekday:'long', month:'long',day:'numeric'})
const weekStart = day => day - dateOf(day).getUTCDay()
const when = day => day===0?L.today:day===1?L.tomorrow:formatDay(day)
const pad = n => String(n).padStart(2,'0')
const time = (minute,suffix=true,short=false) => `${Math.floor(minute/60)%12||12}${short && minute%60===0?'':':'+pad(minute%60)}${suffix ? (minute<720?L.aM:L.pM):''}`
const range = (start,end,short=false) => `${time(start,start<720&&end>=720,short)} – ${time(end,true,short)}`
const duration = m => [m>=60?`${Math.floor(m/60)} ${L.hr}`:'', m%60?`${m%60} ${L.min}`:''].filter(Boolean).join(' ')
const money = amount => '$'+amount.toLocaleString('en-US',{maximumFractionDigits:2})
const count = (n,label) => `${n} ${label}${n===1?'':'s'}`
const branches = ['East 6th','South Congress']
const studio = {name:'Juniper Studio', owner:'Maya Chen'}
const groups = [
  {name:'Haircuts', color:'purple'},
  {name:'Color', color:'peach'},
  {name:'Styling', color:'blue'},
  {name:'Treatments', color:'green'},
  {name:'Brows & lashes',color:'pink'},
]
const staff = [
  ['Maya Chen','maya',9,18,'Creative director'],
  ['Jordan Ellis','jordan',9,17,'Hair stylist'],
  ['Ella Brooks','ella',9.5,18,'Colorist'],
  ['Sam Ortiz','sam',9,19,'Hair stylist'],
  ['Lily Hart','grace',10,19,'Beauty specialist'],
  ['Priya Nair','priya',9,18,'Hair stylist'],
].map(([name,photo,start,end,role],id)=>({name,photo,start:start*60,end:end*60,role,id,branch:id===5?1:0}))

const services = [
  ['Cut & blow dry',0,60,85,[0,1,2,3,5]],
  ['Men’s haircut',0,45,55,[0,1,3,5]],
  ['Full highlights',1,120,220,[0,2,3,5]],
  ['Root touch-up',1,90,110,[0,1,2,5]],
  ['Blowout',2,60,65,[0,1,2,3,5]],
  ['Gloss & tone',3,60,75,[0,1,2,3,5]],
  ['Balayage',1,150,245,[0,2,3,5]],
  ['Deep conditioning',3,60,80,[0,1,2,3,5]],
  ['Bridal styling',2,90,165,[0,2,3,5]],
  ['Lash lift & tint',4,75,95,[4]],
  ['Brow lamination',4,60,85,[4]],
  ['Brow shaping',4,30,40,[4]],
  ['Signature facial',3,90,125,[4]],
  ['Silk press',2,90,105,[1,2,3,5]],
  ['Fringe trim',0,30,35,[0,1,2,3,5]],
  ['Express facial',3,45,65,[4]],
].map(([name,group,minutes,price,people],id)=>({id,name,group,minutes,price,people}))

const clients = [
  'Claire Dupont','Nora Walsh','Grace Liu','Julia Novak','Marcus Lee','Leo Park',
  'Daniel Reyes','Omar Haddad','Olivia Grant','Amelia Ross','Tara Singh','Emma Schultz',
  'Avery Wilson','Jenna Lane','Sofia Perez','Mia Torres','Ben Carter','Eva Taylor',
  'Olivia Reed','Liam Jones','Zoe Davis','Hannah Kim','Layla Collins','Isla Moore',
  'Lucy Morgan','Abby Nguyen','Kate Silva','Lena Brooks','Ana Ortiz','Madison Lee',
  'Annie Hayes','Jamie Park','Lola Hayes','Violet Cruz','Ruby Hill','Cleo Hall',
].map((name,id)=>({id,name,phone:`(512) 555-01${pad(42+id)}`,email:name.toLowerCase().replace(' ','.')+'@example.com',notes:[]}))
// Guests without a visit on the opening day fill out the surrounding weeks.
const firstNames=['Devin','Nicole','Mina','Rosa','Bea','Natalie','Isabel','Cassie','Jade','Naomi','Jules','Maya']
const lastNames=['Jones','Olsen','Yu','Campbell','Brooks','Bates','Bishop','Alvarez']
for(const first of firstNames)for(const last of lastNames){
  const id=clients.length
  clients.push({id,name:first+' '+last,phone:'(737) 555-01'+pad(id-36),email:first.toLowerCase()+'.'+last.toLowerCase()+'@example.com',notes:[]})
}
clients[25].notes.push({day:-3,text:'Prefers a dry trim. Keep the fringe just below the brows.'})
clients[0].notes.push({day:-28,text:'Likes a soft fringe and shoulder-length layers.'})
clients[1].notes.push({day:-14,text:'Prefers morning appointments.'})
const states = {confirmed:L.confirmed, request:L.request,done:L.completed,missed:L.noShow,cancelled:L.cancelled,declined:L.declined}
const bookings = []
function addBooking(person,day,start,client,service,status='confirmed') {
  const block = typeof service==='string'
  const {name,price,minutes,group} = block?{name:service,minutes:client}:services[service]
  const b={id:bookings.length,person,day,start,client:block?null:client,service,name,price,minutes,group,
    status:block?'block':status,history:[block?L.timeBlocked:status==='request'?L.requestReceived:L.bookingCreated]}
  if(['done','missed'].includes(b.status)) b.history.push(states[b.status])
  bookings.push(b)
  return b
}
// Staff member, hour in local studio time, client, service. Blocks use minutes and a label.
const sampleDay=[
  [0,9,0,0],[0,10.5,1,3],[0,12.5,30,L.lunch],[0,14,2,8],[0,16.5,3,0],
  [1,9.5,12,5],[1,11,4,0],[1,12,5,4],[1,13.5,6,3,'request'],[1,15.5,7,1],
  [2,9.5,8,2],[2,12,9,7],[2,13,30,L.lunch],[2,14.5,10,0],[2,16,11,3],
  [3,9,13,4],[3,10.25,14,7],[3,12.5,15,0],[3,14.5,17,6],[3,17.5,18,4],
  [4,10,19,10],[4,11.5,20,12],[4,14,21,9],[4,16,23,10,'request'],[4,17.5,24,12],
  [5,9,28,4],[5,10,29,3],[5,12.5,30,5],[5,14,31,2],
]
for(const [person,hour,client,service,status] of sampleDay) {
  addBooking(person,0,hour*60,client,service,status??(hour*60+services[service]?.minutes<=NOW?'done':'confirmed'))
}
// A real set of occupied times on adjacent days for week view and rescheduling.
let guest=51
for(let day=-42;day<=8;day++){
  if(!day||dateOf(day).getUTCDay()===0)continue
  for(const p of staff) {
    const available=services.filter(s=>s.people.includes(p.id))
    for(let i=0;i<3;i++){
      const seed=day*37+p.id*7+2000+i*11
      if(seed%7===0)continue
      const start=p.start+i*150+(seed%3)*15
      const service=available[seed%available.length]
      const client=guest++%clients.length
      if(start+service.minutes>p.end || (day===1&&p.id===3&&start+service.minutes>1020))continue
      addBooking(p.id,day,start,client,service.id,day<0?(seed%17===0?'cancelled':'done'):'confirmed')
    }
  }
}
addBooking(3,1,17*60,32,0,'request')
addBooking(0,0,17.5*60,25,14)
const ui={
  page:'Calendar',branch:0,day:0,month:0,view:'Day',team:[],
  filter:'Requests',selected:null,client:null,group:-1,query:'', earlier:false,
  visibleCompleted:true,compact:false,weekPerson:0,focusBooking:null,
}
// The desktop pilot supplies role and schedule rules. day.html keeps its original fixtures.
const pilot=document.body.classList.contains('desktop')
const team = () => pilot?roster():staff.filter(p=>p.branch===ui.branch)
const shownTeam = () => team().filter(p=>!ui.team.length||ui.team.includes(p.id))
const isOpen = b => !['declined','cancelled'].includes(b.status)
const onBranch = b => pilot?inScope(b):staff[b.person].branch===ui.branch
const isVisit = b=> b.client!==null
const order = (a,b) => a.day-b.day||a.start-b.start||a.person-b.person
const requests = () => bookings.filter(b=>onBranch(b)&&b.status==='request').sort(order)
const appointments = (day,p) => bookings.filter(b=>(!pilot||onBranch(b))&&b.day===day && b.person===p && isOpen(b)).sort(order)
const visitsOf = id=>bookings.filter(b=>(!pilot||canRead(b))&&b.client===id).sort(order)
const holidays = day => dateOf(day).getUTCDay()===0
function shift(p, day){
  if(pilot)return working(p,day)
  if(holidays(day))return null
  return staff[p]
}
const started = b => b.day<0||(!b.day&&b.start<=NOW)
function free(person,day,start,length,ignore=null){
  if(pilot)return fits(person,day,start,length,ignore)
  const hours = shift(person,day)
  return hours&&day>=0&&(day>0||start>=NOW)&&start>=hours.start&&start+length<=hours.end &&
    !appointments(day,person).some(b=>b.status!=='missed'&&b.id!==ignore&&b.start<start+length&&b.start+b.minutes>start)
}
function freeTimes(person,day,minutes,ignore){
  if(pilot)return openings(person,day,ignore)
  const slots=[]
  for(let t=staff[person].start;t+minutes<=staff[person].end;t+=15){
    if(free(person,day,t,minutes,ignore))slots.push(t)
  }
  return slots
}
