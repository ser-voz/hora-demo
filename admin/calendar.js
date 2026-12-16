'use strict';
const monthOf = day=>dateOf(day).getUTCFullYear()*12+dateOf(day).getUTCMonth()-2026*12-11
function monthGrid(origin){
  const first=(Date.UTC(2026,11+ui.month,1)-TODAY)/86400000
  const next=(Date.UTC(2026,12+ui.month,1)-TODAY)/86400000
  const start=weekStart(first)
  const days=Array.from({length:Math.ceil((next-start)/7)*7},(_,i)=>start+i)
  return `<div class="month-head"><strong>${formatDay(first,{month:'long',year:'numeric'})}</strong>
    ${ib('left','month:-1:'+origin,L.previousMonth,16)}${ib('right','month:1:'+origin,L.nextMonth,16)}</div>
    <div class="month-grid">${[...'SMTWTFS'].map(x=>`<span>${x}</span>`).join('')}${days.map(d=>btn(dateOf(d).getUTCDate(),'date:'+d,`${d<first||d>=next?'off ':''}${d===ui.day?'picked':d===0?'today':''}`,`aria-label="${fullDate(d)}" aria-pressed="${d===ui.day}"`)).join('')}</div>`
}
function changeDay(day,forceDay=false,focus=null){
  ui.day=day
  ui.month=monthOf(day)
  ui.earlier=false
  if(forceDay&&!(pilot&&sm.matches&&ui.view==='List'))ui.view='Day'
  ui.page='Calendar'
  ui.focusBooking=focus
  render(true)
}
function calendarToolbar(){
  const people=shownTeam()
  const first=weekStart(ui.day)
  const week=ui.view==='Week'
  const date=week ? `${formatDay(first,{month:'short',day:'numeric'})} – ${formatDay(first+6,{month:'short', day:'numeric',year:'numeric'})}` : formatDay(ui.day,{weekday:'short',month:'short',day:'numeric',year:'numeric'})
  const label=week ? staff[ui.weekPerson].name : people.length===team().length?L.allTeam:people.length===1?people[0].name:`${people.length} ${L.teamMembers}`
  return `<div class="bar">
      ${btn(L.today,'date:0')}
      <div class="date-nav">${ib('left','step:-1',week?L.previousWeek:L.previousDay,18)}
        ${btn(`${date}${icon('down',15)}`,'pick-date','date-btn')}
        ${ib('right','step:1',week?L.nextWeek:L.nextDay,18)}</div>
      <div class="grow"></div>
      ${btn(`${icon('team',18)}<span>${esc(label)}</span>${icon('down',15)}`,'people','btn team-btn')}
      ${ib('tune','tune',L.calendarDisplay,19,'btn')}
      <div class="segmented">${['Day','Week','List'].map(v=>btn(v,'view:'+v,'',`aria-pressed="${ui.view===v}"`)).join('')}</div>
    </div>`
}
function peopleMenu(){
  const all=ui.view==='Week'?'':popRow(`${icon('team',20)}${L.allTeam}`,'all',ui.team.length===0)
  return all+team().map(p=>{
    const marked=ui.view==='Week'?ui.weekPerson===p.id:pilot?ui.team.includes(p.id):shownTeam().includes(p)
    return popRow(`${avatar(p,30)}${esc(p.name)}`,'member:'+p.id,marked)
  }).join('')
}
function displaySettings(){
  return `<h4>${L.calendarDisplay}</h4>${toggle(L.showCompleted,'visibleCompleted',ui.visibleCompleted,'data-display')}${toggle(L.compactView,'compact',ui.compact,'data-display')}`
}
function calendar(){
  if(sm.matches)return mobileCalendar()
  return calendarToolbar()+(ui.view==='List'?`<div class="scroller">${agenda()}</div>`:timeGrid())
}
function timeGrid(){
  const week=ui.view==='Week'
  const cols=week?Array.from({length:7},(_,i)=>({p:staff[ui.weekPerson],day:weekStart(ui.day)+i})):shownTeam().map(p=>({p,day:ui.day}))
  const hours=Array.from({length:24},(_,i)=>i)
  const cells=cols.map(({p,day})=>{
    const h=shift(p.id,day)
    const info=h?range(h.start,h.end,true):L.dayOff
    const title=week?`<strong>${formatDay(day,{weekday:'short'})} ${dateOf(day).getUTCDate()}</strong>`:`${avatar(p,40)}`
    const body=week?`<small>${info}</small>`:`<span class="v"><strong>${esc(p.name)}</strong><small>${info}</small></span>`
    return btn(title+body,week?`focusDay:${day}`:`solo:${p.id}`,'column-head'+(week&&day===0?' is-today':''),`title="${week?fullDate(day):L.showOnly+esc(p.name)}"`)
  }).join('')
  const axis=hours.map(h=>`<span style="top:${h*100/24}%">${time(h*60,true,true)}</span>`).join('')
  const now=(week?weekStart(ui.day)===weekStart(0):ui.day===0)?`<span class="now-time" style="top:${NOW/14.4}%">${time(NOW,false)}</span>`:''
  return `<div class="grid-scroll ${week?'week':''} ${ui.compact?'compact':''}">
    <div class="schedule" style="--cols:${cols.length}">
      <div class="column-heads"><div class="zone">${pilot?zoneShort(ui.day):"CST"}</div>${cells}</div>
      <div class="day-grid">
        <div class="axis">${axis}${now}</div>
        ${cols.map(({p,day})=>lane(p,day,week)).join('')}
      </div>
    </div>
  </div>`
}
function position(start,length){
  return `top:${start/14.4}%;height:${length/14.4}%`
}
function lane(person,day,week){
  const list=appointments(day,person.id).filter(b=>!pilot||b.status!=='missed')
  const hours=shift(person.id,day)
  if(!hours&&!list.length)return `<div class="lane" data-person="${person.id}" data-day="${day}"><div class="closed" style="inset:0"></div></div>`
  const closed=(from,to)=>`<div class="closed" style="${position(from,to-from)}"></div>`
  const marker=day===0?`<div class="now" style="top:${NOW/14.4}%"></div>`:''
  const slots=[]
  const minimum=Math.min(30,...services.filter(s=>s.people.includes(person.id)).map(s=>s.minutes))
  if(pilot){
    const step=services.some(s=>[5,10].includes(s.step)&&serving(s,person.id))?5:15
    let next=0
    if(hours&&canBook())for(let t=hours.start;t<hours.end;t+=step){
      if(t<next||!slotAvailable(person.id,day,t))continue
      next=t+(sm.matches?15:step)
      slots.push(btn(icon('plus',15)+' '+time(t),`slot:${person.id}:${day}:${t}`,'slot',`style="${position(t,Math.min(sm.matches?15:step,hours.end-t))}" aria-label="${L.newBooking}, ${esc(person.name)}, ${formatDay(day)}, ${time(t)}"`))
    }
  }else for(let t=person.start;t<person.end;t+=15){
    if(free(person.id,day,t,minimum)){
      const span=free(person.id,day,t+15,minimum)?15:minimum
      slots.push(btn(`${icon('plus',15)} ${time(t)}`,`slot:${person.id}:${day}:${t}`,'slot',`style="${position(t,span)}" aria-label="${L.newBookingText} ${esc(person.name)}, ${formatDay(day)}, ${time(t)}"`))
    }
  }
  return `<div class="lane ${week&&day!==0?'other-day':''}" data-person="${person.id}" data-day="${day}">${hours?closed(0,hours.start)+closed(hours.end,1440):closed(0,1440)}
     ${marker}${slots.join('')}${list.map(b=>eventCard(b,week,list)).join('')}</div>`
}
function eventCard(b,week,list){
  const overlay=!isVisit(b)&&list.some(i=>isVisit(i)&&i.start<b.start+b.minutes&&i.start+i.minutes>b.start)
  const style=`style="${position(b.start,pilot&&b.released?b.released-b.start:b.minutes)}"`
  const at=range(b.start,b.start+b.minutes)
  if(!isVisit(b))return btn(`${icon(b.name===L.lunch?'coffee':'block',16)}${esc(b.name)}`,`open:${b.id}`,'event break'+(overlay?' overlap':''),`${style} title="${esc(b.name)} · ${at}"`)
  const name=clients[b.client].name
  const label=esc(`${name} · ${b.name} · ${at} · ${states[b.status]}`)
  if(!ui.visibleCompleted && b.status==='done')return `<div class="closed" ${style}></div>`
  const size=b.minutes<=30?'tiny':(b.minutes<=45||ui.compact?'short':'')
  const status=b.status==='done'?icon('done',16):b.status==='request'?icon('clock',16):''
  const stamp=week||b.minutes<=30?time(b.start):at
  const title=pilot?visitName(b):esc(b.name)
  const service=b.status==='request'?`<b>${L.request}</b> · ${title}`:title
  return btn(`<span class="stamp">${stamp}</span>${status}<strong>${esc(name)}</strong><span class="service">${service}</span>`,`open:${b.id}`,`event ${b.status} ${groups[b.group].color} ${size} ${ui.compact&&b.minutes===45?'extra-short':''} ${b.minutes===15?'quarter':''}`,`${style} title="${label}" aria-label="${label}" id="booking-${b.id}"${pilot&&canMove(b)?` data-move="${b.id}"`:''}`)
}
function agendaRow(b){
  if(sm.matches&&typeof phoneVisitRow==='function')return phoneVisitRow(b)
  const isBlock=!isVisit(b)
  const start=`<span class="v"><strong>${time(b.start)}</strong><small>${duration(b.minutes)}</small></span>`
  const main=isBlock?`<span class="v"><strong>${esc(b.name)}</strong><small>${esc(staff[b.person].name)}</small></span>`:`<span class="v"><strong>${esc(clients[b.client].name)}</strong><small>${esc(b.name)} · ${esc(staff[b.person].name)}</small></span>`
  const tag=isBlock?icon('coffee',17):b.status==='confirmed'?'':b.status==='done'?icon('done',17):`<span class="status ${b.status}">${states[b.status]}</span>`
  return btn(`${start}${isBlock?'':dot(b.group)}${main}<span class="grow"></span>${tag}${icon('right',16)}`,`open:${b.id}`,'agenda-row '+(isBlock?'break':''))
}
function agenda(){
  const people=shownTeam()
  const all=people.flatMap(p=>appointments(ui.day,p.id)).sort(order)
  const collapsed=ui.day===0&&sm.matches&&!ui.earlier
  const earlier=all.filter(b=>b.start+b.minutes<=NOW&&(ui.visibleCompleted||b.status!=='done'))
  const rows=[]
  if(ui.day===0&&sm.matches&&earlier.length)rows.push(btn(`${ui.earlier?L.hideEarlier:L.showEarlier+' ('+earlier.length+')'} ${icon(ui.earlier?'up':'down',15)}`,'earlier','earlier',`aria-expanded="${!!ui.earlier}"`))
  let last=people.length===1?Math.max(shift(people[0].id,ui.day)?.start??1440,ui.day===0?NOW:0):null
  const gap=end=>{
    if(ui.day<0||last===null||end-last<15||(!pilot&&holidays(ui.day)))return
    if(pilot){
      if(!canBook())return
      const h=shift(people[0].id,ui.day)
      if(!h)return
      last=h.start+Math.ceil((last-h.start)/5)*5
      while(last<end&&!slotAvailable(people[0].id,ui.day,last))last+=5
      if(end-last<15)return
    }
    rows.push(btn(`<strong>${time(last)}</strong>${L.free} ${duration(end-last)} <span class="grow"></span>${icon('plus',17)}`,`slot:${people[0].id}:${ui.day}:${last}`,'agenda-row free'))
  }
  let nowAdded=false
  for (const b of all){
    if(collapsed&&earlier.includes(b)||!ui.visibleCompleted&&b.status==='done'){
      if(last!==null)last=Math.max(last,b.start+b.minutes)
      continue
    }
    if(ui.day===0&&sm.matches&&!nowAdded&&b.start>=NOW){
      rows.push('<div class="now-divider">'+time(NOW)+'<span></span></div>')
      nowAdded=true
    }
    if(last!==null){gap(b.start);last=Math.max(last,b.start+b.minutes)}
    rows.push(agendaRow(b))
  }
  if(people.length)gap(shift(people[0].id,ui.day)?.end??0)
  const none=empty(holidays(ui.day)?L.studioClosed:L.noBookings,holidays(ui.day)?L.theStudioIsClosedOnSundays:L.thereAreNoBookingsForThisSelection)
  return `<div class="agenda${ui.compact?' compact':''}">${rows.join('')||none}</div>`
}
function mobileCalendar(){
  const first=weekStart(ui.day)
  const days=Array.from({length:7},(_,i)=>first+i)
  const title=formatDay(ui.day,{month:'long',year:'numeric'})
  const n=requests().length
  return `<div class="mobile-dates">
    <div class="row">${btn(`${title}${icon('down',16)}`,'pick-date','mobile-month')}
      <span class="grow"></span>${btn(L.today,'date:0','text-btn')}${ib('left','step:-1',L.previousWeek,18)}${ib('right','step:1',L.nextWeek,18)}</div>
    <div class="week-strip">${days.map(day=>btn(`${day===ui.day?'<span class="week-marker" aria-hidden="true"></span>':''}<small>${formatDay(day,{weekday:'short'})}</small><strong>${dateOf(day).getUTCDate()}</strong>`,'date:'+day,day===ui.day?'picked':day===0?'today':'',`aria-label="${fullDate(day)}" aria-pressed="${day===ui.day}"`)).join('')}</div>
  </div>
  <div class="people-strip">${btn(`${icon('team',17)}${L.allTeam}`,'all','btn '+(!ui.team.length?'primary':''))}${team().map(p=>btn(`${avatar(p,24)}${esc(p.name.split(' ')[0])}`,'solo:'+p.id,'btn '+(ui.team.includes(p.id)?'primary':''))).join('')}</div>
  <div class="scroller">${n?btn(`${icon('inbox',18)}${count(n,'booking request')}<span class="grow"></span>${icon('right',17)}`,'nav:Bookings','request-link'):''}${agenda()}</div>`
}
