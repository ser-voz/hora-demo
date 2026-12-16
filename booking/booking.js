'use strict'
const steps=['services','specialist','time','details']
const stepTitles=['serviceTitle','proTitle','timeTitle','detailsTitle']
const charge=()=>t(s.manual?'request':'book')
const notice=text=>`<p class="notice" role="status">${icon('info',18)}${text}</p>`
const stepIndex=()=>steps.indexOf(s.page)
function flowHeader(){
  const step=stepIndex()
  return `<header class="flow-head"><div class="wrap">
    ${ib('left','back',t('back'))}
    ${moving()?`<strong>${t('visit')}</strong>`:`<nav class="steps">${rows(steps,(key,i)=>
      (i?icon('right',15):'')+btn(t(key),'go:'+key,'crumb',i>=step?'disabled'+(i===step?' aria-current="step"':''):''))}</nav>
      <div class="mobile-step"><span>${step+1} / 4</span> ${t(steps[step])}</div>`}
    ${languageButton()}${ib('close','exit',t('close'))}
    </div>${moving()?'':`<div class="progress" style="--progress:${(step+1)*25}%"></div>`}</header>`
}
function summary(v,editable=false){
  let cursor=v.start
  const closed=v.cancelled
  return `<div class="visit-summary">
    ${closed?'':`<div class="studio-row">${picture(1)}<div><strong>${studio.name}</strong><span class="sub">${placeName(v.place)}</span></div></div>`}
    ${moving()&&editable?`<div class="meta sub">${icon('clock',18)}<span>${t('oldTime')}<br>${dateTime(s.booking.start,v.zone)}</span></div>`:''}
    ${v.start!==null?`<div class="meta when">${icon('calendar',19)}<span>${moving()&&editable?t('newTime')+'<br>':''}${dateTime(v.start,v.zone)}</span>
    ${s.page==='details'&&editable?btn(t('edit'),'go:time','text-action'):''}</div>`:''}
    <div class="items">${rows(v.items,(item,i)=>{
      const svc=services[item.id],time=v.start!==null?clock(cursor,v.zone)+' · ':''
      cursor+=svc.minutes
      return `<div class="item"><div><strong>${serviceName(item.id)}</strong>
        <span class="sub">${time}${duration(svc.minutes)}${closed?'':' · '+providerName(item.who)}</span></div>
        ${closed?'':money(svc.price)}
        ${editable&&s.page==='services'?ib('close','drop:'+i,t('remove')+' · '+serviceName(item.id)):''}</div>`
    })||`<p class="sub">${t('empty')}</p>`}</div>
    ${v.items.length&&!closed?`<div class="total"><strong>${t('total')}</strong><span class="sub">${duration(lengthOf(v))}</span><strong>${money(sum(v,'price'))}</strong></div>`:''}
    ${v.address&&!closed?`<p class="meta">${icon('pin',18)}${esc(v.address)}</p>`:''}
    ${v.place==='online'&&!closed&&!v.pending&&!editable?`<a class="meta" href="https://meet.example.com/${fitnessDemo?'northline':'juniper'}" target="_blank" rel="noopener">${t('join')}${icon('external',16)}</a>`:''}
  </div>`
}
function actionButton(){
  const v=chosen()
  const disabled=!v.items.length||((moving()||s.page==='time')&&v.start===null)
  return btn(t(moving()?'move':'continue')+icon('arrow',19),'next','primary full',disabled?'disabled':'')
}
function dock(){
  const v=chosen()
  const timed=(moving()||s.page==='time')&&v.start!==null
  const label=timed?timeRange(v):v.items.length?money(sum(v,'price')):t('visit')
  const description=timed?calendarDate(v.day,{day:'numeric',month:'short'})+' · '+zoneName(v.start,v.zone):
    v.items.length?duration(lengthOf(v)):studio.name
  return `<div class="dock" aria-live="polite">
    ${btn(`<strong>${label}${icon('down',16)}</strong><span class="sub">${description}</span>`,
      'summary',timed?'dock-summary interval':'dock-summary',aria(t('visit')+' · '+label+' · '+description))}
    ${actionButton()}
  </div>`
}
function checkout(){
  const v=chosen(),details=s.page==='details',index=stepIndex()
  const title=moving()?'reschedule':stepTitles[index]
  const content=details?detailsForm():s.page==='services'?serviceStep():s.page==='specialist'?specialistStep():timeStep()
  return flowHeader()+`<main class="wrap flow columns">
    <div class="flow-body">
      <h1>${t(title)}</h1>
      ${details?`<div class="mobile-review card">${summary(v,true)}</div>`:''}
      ${content}
    </div>
    <aside class="card checkout">${summary(v,true)}${details?'':actionButton()}</aside>
    ${details?'':dock()}
  </main>`
}
function serviceStep(){
  const v=chosen()
  return `<div class="card choose">
    ${btn(picture(1)+`<span><strong>${studio.name}</strong><small>${placeName(v.place)}</small></span>`+icon('down',18),'place','place-pick')}
    ${v.place==='online'?notice(t('oneOnline')):v.items.length===5?notice(t('limitFive')):''}
    <div id="catalog">${catalog(true)}</div>
  </div>`
}
function providerChoice(i,who){
  const selected=chosen().items[i].who===who
  return btn(avatar(who,44)+`<span><strong>${providerName(who)}</strong><small>${who<0?t('widest'):localized(people[who].role)}</small></span>
    <i class="radio">${icon('check',15)}</i>`,'who:'+i+':'+who,'provider',pressed(selected))
}
function providerDialog(i){
  const v=chosen(),id=v.items[i].id
  directory(serviceName(id),[-1,...providers(id,v.place)].map(who=>providerChoice(i,who)),'findPerson',
    `<div class="context">${icon('pin',16)}${placeName(v.place)}</div>`)
}
function specialistStep(){
  const v=chosen()
  const location=btn(icon('pin',17)+placeName(v.place)+icon('down',16),'place','branch-button')
  const head=`<div class="pro-location">${location}</div>`+(s.notice==='reselect'?notice(t('reselect')):'')
  if(v.items.length>1)return head+`<div class="card per-service">${rows(v.items,(item,i)=>
    btn(avatar(item.who,44)+`<span><strong>${serviceName(item.id)}</strong><small>${providerName(item.who)} · ${duration(services[item.id].minutes)}</small></span>`+
      icon('down',18),'picker:'+i,'assignment'))}</div>`
  const item=v.items[0],team=providers(item.id,v.place)
  const preview=team.length>5?team.slice(0,3):team
  if(item.who>=0&&!preview.includes(item.who))preview[preview.length-1]=item.who
  return head+`<section class="card providers">
    <h2>${serviceName(item.id)}</h2>
    ${rows([-1,...preview],who=>providerChoice(0,who))}
    ${preview.length<team.length?btn(icon('search',18)+t('showTeam')+' ('+team.length+')','picker:0','secondary full more-link'):''}
  </section>`
}
function calendarDialog(){
  const first=s.month,after=nextMonth(first),empty=(dayDate(first).getUTCDay()+6)%7
  const head=`<div class="month-title">${ib('left','month:-1',t('prev'),first<=0?'disabled':'')}
    <strong>${calendarDate(first,{year:'numeric',month:'long'})}</strong>
    ${ib('right','month:1',t('next'),after>90?'disabled':'')}</div>`
  dialog(t('calendar'),head+`<div class="calendar-grid">
    ${rows([3,4,5,6,0,1,2],d=>`<small>${calendarDate(d,{weekday:'narrow'})}</small>`)}
    ${'<span></span>'.repeat(empty)}
    ${rows(Array.from({length:after-first},(_,i)=>first+i),d=>
      btn(dayDate(d).getUTCDate(),'date:'+d,'date',aria(calendarDate(d))+' '+pressed(d===chosen().day)+(d<0||d>90?' disabled':'')))}</div>`,'month-dialog')
}
function timeStep(){
  const v=chosen(),times=slots(v),from=Math.max(0,Math.min(84,Math.floor(v.day/7)*7))
  const professionals=Array.from(new Set(v.items.map(i=>i.who)))
  const head=`<div class="pro-line">
    <span class="stack">${rows(professionals,w=>avatar(w,36))}</span>
    <span>${professionals.map(providerName).join(', ')}</span>
    ${moving()?'':btn(t('change'),'go:specialist','text-action')}</div>`
  const days=`<div class="date-head">
    ${btn(icon('calendar')+calendarDate(v.day,{month:'long',year:'numeric'})+icon('down',16),'calendar','month-toggle',aria(t('calendar')))}
    ${ib('left','week:-7',t('prev'),from===0?'disabled':'')}${ib('right','week:7',t('next'),from===84?'disabled':'')}
    </div>
    <div class="day-strip">${rows(Array.from({length:7},(_,i)=>from+i),d=>
      btn(`<span>${calendarDate(d,{weekday:'short'})}</span><strong>${dayDate(d).getUTCDate()}</strong>`,'date:'+d,'day',pressed(d===v.day)+' '+aria(calendarDate(d))))}</div>`
  const later=!times.length?nextFree(v,v.day+1):null
  const zone=btn(icon('globe',16)+v.zone.replaceAll('_',' ')+' · '+zoneName(v.day*DAY+720,v.zone)+icon('down',14),'zone','zone',aria(t('zone')+' · '+v.zone))
  const parts=[['morning',0,12],['afternoon',12,17],['evening',17,24]]
  const formatHour=new Intl.DateTimeFormat('en-US',{timeZone:v.zone,hourCycle:'h23',hour:'numeric'})
  const groups=parts.map(([name,low,high])=>{
    const options=times.filter(m=>{
      const h=Number(formatHour.format(instant(m)))
      return h>=low&&h<high
    })
    return options.length?`<section class="times"><h3>${t(name)}</h3><div class="times-grid">${rows(options,m=>
      btn(clock(m,v.zone),'slot:'+m,'slot',pressed(v.start===m)))}</div></section>`:''
  }).join('')
  const current=moving()?`<div class="original-time"><small>${t('oldTime')}</small><strong>${dateTime(s.booking.start,v.zone)}</strong></div>`:''
  return `<div class="card time-card">
    ${s.notice?notice(t(s.notice)):''}${current}${head}${days}
    <div class="day-label"><strong>${v.day===localDay(now,v.zone)?t('today'):calendarDate(v.day)}</strong>${zone}</div>
    <div class="available-times">${groups||`<div class="no-times">${icon('calendar',28)}<h3>${t('noTimes')}</h3>${later!==null?btn(t('findNext'),'date:'+later,'secondary'):''}</div>`}</div>
    </div>`
}
const fieldLabel=(key,required)=>t(key)+(required?'':` <span class="sub">(${t('optional')})</span>`)
const field=(key,type='text',required=true,max=120,attrs='')=>`<label class="field">
  <span>${fieldLabel(key,required)}</span>
  <input name="${key}" type="${type}" maxlength="${max}" value="${esc(form[key])}" ${required?'required':''} ${attrs} aria-describedby="error-${key}">
  <small id="error-${key}" class="error"></small></label>`
const select=(key,options)=>`<span class="select-field"><select name="${key}" ${aria(t(key))} required>${rows(options,value=>
  `<option value="${value}" ${form[key]===value?'selected':''}>${value||'—'}</option>`)}</select>${icon('down',17)}</span>`
const check=(key,label)=>`<label class="check"><input type="checkbox" name="${key}" ${form[key]?'checked':''}><span>${label}</span></label>`
function addressFields(){
  return `<section class="card form-card"><h2>${t('address')}</h2>
    ${field('street','text',true,100,'autocomplete="off"')}
    ${field('apt','text',false,60,'autocomplete="off"')}
    ${field('city','text',true,60,'autocomplete="off"')}
    <div class="pair"><label class="field">${t('state')}${select('state',['',...usStates])}<small class="error" id="error-state"></small></label>
    ${field('zip','text',true,5,'inputmode="numeric" autocomplete="off"')}</div>
    ${field('notes','text',false,200)}<p class="sub" lang="en">${t('access')}</p></section>`
}
function memoryLine(){
  if(!saved)return ''
  const which=saved.street?(saved.apps?.length?'rememberBoth':'rememberAddress'):saved.apps?.length?'rememberApps':'rememberNote'
  return `<div class="memory sub" lang="en">${t(which)} ${btn(t('clear'),'forget','text-action clear')} · ${policyLink('privacy')}</div>`
}
function detailsForm(){
  const v=chosen()
  const prefixes=['+1','+380','+44','+48','+49','+33','+34','+39','+351','+40','+420','+90','+7','+61','+91','+81','+86','+52','+55']
  return `<form id="details" novalidate>
    <section class="card form-card">
      <p class="sub">${t('sampleOnly')}</p>${memoryLine()}${field('name','text',true,120,'autocomplete="off"')}
      <div class="field"><label for="phone">${t('phone')}</label>
        <div class="phone-input">${select('prefix',prefixes)}<input type="tel" name="phone" id="phone" autocomplete="off" value="${esc(form.phone)}" maxlength="28" required aria-describedby="error-phone phone-note"></div>
        <small id="error-phone" class="error"></small><small id="phone-note" lang="en">${t('phoneNote')}</small>
      </div>
      <div lang="en" class="consent">${check('consent',t('consent'))}</div>
      ${field('email','email',false,254,'autocomplete="off"')}
      <fieldset aria-describedby="channels-hint">
        <legend lang="en">${t('apps')}</legend>
        <span id="channels-hint" hidden>${t('selectMany')}</span>
        <div class="channels">${rows(channels,({label,glyph})=>`<label class="channel" data-glyph="${glyph}">
          <input type="checkbox" name="apps" value="${label}" ${form.apps.includes(label)?'checked':''}>
          <span class="channel-icon">${icon(glyph,21)}<i>${icon('check',12)}</i></span>
          <span lang="en">${label}</span></label>`)}</div>
      </fieldset>
      ${check('remember',t('remember'))}
    </section>
    ${v.place==='home'?addressFields():v.place==='online'?notice(t('onlineCopy')):''}
    <section class="card policy"><h2>${t('policy')}</h2>
      <p>${t('policyCopy')} ${s.manual?t('pendingCopy'):''}</p>
      <p class="submit-line" lang="en">${t('submit',{action:charge(),terms:policyLink('terms'),privacy:policyLink('privacy')})}</p>
      <button class="primary full" type="submit">${charge()}</button>
    </section>
  </form>`
}

function sheet(title,body,symbol='info',secondary=''){
  return `<main class="wrap result">
    <header>${languageButton()}</header>
    <section class="card">
      <span class="symbol">${icon(symbol,28)}</span>
      <h1>${title}</h1>
      ${secondary?`<p class="sub">${secondary}</p>`:''}
      ${body}
    </section>
  </main>`
}
function outcome(){
  const b=s.booking,done=s.page==='result',cancelled=b.cancelled
  const title=cancelled?'cancelled':done?b.pending?'sent':'booked':'visit'
  const info=cancelled?'':b.pending?t('deadline',{date:dateTime(deadline(b),b.zone)}):done?'':t('confirmed')
  let controls=''
  if(done&&!cancelled)controls=btn(t('manage'),'go:manage','primary full')+memoryLine()
  else if(!cancelled){
    if(mayMove(b))controls+=btn(t('reschedule'),'reschedule','primary full')
    else controls+=notice(t(mayCancel(b)?'locked':'cutoff'))
    if(mayCancel(b))controls+=btn(t('cancel'),'cancel','plain full cancel')
  }
  const message=s.notice?notice(t(s.notice)):''
  return sheet(t(title),message+summary(b)+controls+
    (done||cancelled?btn(t('another'),'another','secondary full'):'')+
    (done?'':contactLinks(false))+btn(t('business'),'go:home','text-action full'),
    cancelled?'close':b.pending?'clock':'check',info)
}
function specialPage(){
  if(s.page==='hidden')return sheet(t('hidden'),'<p>'+t('checkLink')+'</p>')
  if(s.page==='limit')return sheet(studio.name,notice(t('unavailable'))+contactLinks(false)+btn(t('business'),'go:home','text-action full'),'calendar')
  if(s.page==='stop')return s.stopped?sheet(t('stopped'),'','check'):
    sheet(t('stopTitle'),`<p lang="en">${t('stopBody')}</p>${btn(t('stop'),'stop','primary full','lang="en"')}`,'email')
  return outcome()
}
