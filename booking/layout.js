'use strict'
const $=(selector,root=document)=>root.querySelector(selector)
const all=(selector,root=document)=>Array.from(root.querySelectorAll(selector))
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const rows=(list,render)=>list.map(render).join('')
const paths={
  expand:'M3.5 9V3.5H9m6 0h5.5V9m0 6v5.5H15m-6 0H3.5V15',
  enlarge:'M14 4h6v6m0-6-6.5 6.5M4 14v6h6m-6 0 6.5-6.5',
  message:'M7 4h10a4 4 0 0 1 4 4v6a4 4 0 0 1-4 4h-6l-5 3v-3.2A4 4 0 0 1 3 14V8a4 4 0 0 1 4-4ZM7.5 11h.1m4.35 0h.1m4.35 0h.1',
  delivered:'M3 11.5C3 6.7 7 3 12 3s9 3.7 9 8.5S17 20 12 20q-2.1 0-4-.8L3 21l1.5-4.8A8.7 8.7 0 0 1 3 11.5Zm3.8.1 2.5 2.5 4.4-5m-1.6 4 1.1 1 4.4-5',
  send:'M3.1 10 20.4 3a.65.65 0 0 1 .88.78L16.6 21 11 14l-7.9-2.8a.65.65 0 0 1 0-1.2ZM11 14 20.7 3.6M11 14l-.9 5.6 3.1-2.9',
  voice:'M4 4.5 7 3l3 5-2 2.1a16 16 0 0 0 5.9 5.9l2.1-2 5 3-1.5 3c-.6 1.1-2 1.3-3.3.9A21 21 0 0 1 3.1 7.8C2.7 6.5 2.9 5.1 4 4.5ZM14 3a8 8 0 0 1 7 7m-7-3a4 4 0 0 1 3 3',
  search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM15 15l6 6',
  share:'M12 15V3m-4 4 4-4 4 4M7 10H5a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2h-2',
  globe:'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 1 1 19 0ZM2.5 12h19M12 2.5c5 4.5 5 14.5 0 19-5-4.5-5-14.5 0-19Z',
  pin:'M19.5 10c0 5.2-7.5 11.5-7.5 11.5S4.5 15.2 4.5 10a7.5 7.5 0 0 1 15 0Zm-5 0a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',
  clock:'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 1 1 19 0ZM12 6.5V12l3.5 2',
  down:'m6.5 9 5.5 5.5L17.5 9',right:'m9 6 6 6-6 6',left:'m15 6-6 6 6 6',arrow:'M4 12h16m-7-7 7 7-7 7',
  close:'M6 6l12 12M6 18 18 6',check:'m4.5 12.5 5 5 10-11',plus:'M5 12h14M12 5v14',minus:'M5 12h14',
  grid:'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
  calendar:'M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM3 10h18M8 3v4m8-4v4',
  people:'M15 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM3 20a7 6 0 0 1 14 0M18 5a4 4 0 0 1 0 7m1 3q3 1 3 5',
  phone:'M5 3h3l2 5-2.5 2a17 17 0 0 0 6.5 6.5l2-2.5 5 2v3q0 3-4 2C10 19 5 14 3 7q-1-4 2-4Z',
  email:'M4 5h16a1.5 1.5 0 0 1 1.5 1.5v11A1.5 1.5 0 0 1 20 19H4a1.5 1.5 0 0 1-1.5-1.5v-11A1.5 1.5 0 0 1 4 5ZM3 6l9 7 9-7',
  external:'M7 17 18 6M8 6h10v10',copy:'M9 9h12v12H9zM5 15H3V3h12v2',
  info:'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 1 1 19 0ZM12 11v5m0-8v.1'
}
const icon=(name,size=20)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]}"/></svg>`
const btn=(label,action,cls='plain',attrs='')=>`<button type="button" class="${cls}" data-act="${action}" ${attrs}>${label}</button>`
const aria=label=>`aria-label="${esc(label)}"`
const ib=(name,action,label,attrs='')=>btn(icon(name),action,'circle',aria(label)+' '+attrs)
const pressed=on=>`aria-pressed="${!!on}"`
const picture=(index,cls='')=>`<img class="${cls}" src="${photos[index][0]}" alt="${esc(localized(photos[index][1]))}" draggable="false">`
function avatar(who,size=48){
  if(who<0)return `<span class="any-icon" style="--size:${size}px">${icon('people',24)}</span>`
  const p=people[who]
  if(!p.file)return `<span aria-hidden="true" class="initials shade-${who%4}" style="--size:${size}px">${esc(p.name.split(' ').map(n=>n[0]).join(''))}</span>`
  return `<img class="avatar" src="../admin/portraits/${p.file}.jpg" width="${size}" height="${size}" alt="">`
}
const providerName=who=>who<0?t('any'):people[who].name
const policyLink=key=>`<a href="https://hora.biz/${key}" target="_blank" rel="noopener">${t(key)}</a>`
const languageButton=()=>btn(icon('globe',18)+lang.toUpperCase()+icon('down',15),'language','language',aria(t('language')+' · '+languages[lang]))
const hoursLine=(place=s.branch)=>`<span class="open"><i></i>${t('open')}</span><span>${t('closes',{time:clock(branchHours(place)[1])})}</span>`
const legalLinks=()=>`<span class="inline-links" lang="en">${policyLink('privacy')}${policyLink('terms')}</span>`
const footer=()=>`<footer class="wrap">
  <a class="admin-link" href="../admin/" target="_top" title="${t('openAdmin')}" aria-label="${t('openAdmin')}"><img alt="Hora.biz" width="73" height="18" src="${publicLogo()}"></a>
  ${legalLinks()}${btn(t('preview'),'demo','plain demo')}</footer>`
function contactLinks(full=true){
  return `<div class="contacts">
    <a href="tel:${studio.phone.replaceAll(' ','')}">${icon('phone',18)}${studio.phone}</a>
    <a href="mailto:${studio.email}">${icon('email',18)}${studio.email}</a>
    ${full?`<a href="https://${studio.site}" target="_blank" rel="noopener">${icon('globe',18)}${studio.site}${icon('external',16)}</a>`:''}
  </div>`
}
function contactSection(){
  const details=`<h2>${t('contacts')}</h2>${contactLinks()}`
  if(!['split','cards'].includes(profileLayout)||previewParams.get('map')==='0')return `<section id="contacts">${details}</section>`
  // Design sample only. The public profile has no coordinates or map links.
  return `<section id="contacts" class="with-map">
    <div>${details}</div>
    <figure class="branch-map">
      <img src="gallery/branch-map.svg" alt="">
      <figcaption>${esc(placeName(s.branch))}</figcaption>
    </figure>
  </section>`
}
const selectedServices=()=>services.filter(svc=>providers(svc.id,chosen().place).length)
function groupTabs(available){
  const indices=groups.map((_,i)=>i).filter(i=>available.some(a=>a.group===i))
  if(!indices.includes(s.group))s.group=indices[0]
  return `<div class="group-tabs">${rows(indices,i=>btn(localized(groups[i]),'group:'+i,'chip',pressed(i===s.group)))}</div>`
}
function catalog(inFlow=false){
  const v=chosen()
  const available=selectedServices()
  return groupTabs(available)+`<div class="service-list">${rows(available.filter(a=>a.group===s.group),a=>{
    const qty=v.items.filter(item=>item.id===a.id).length
    const label=serviceName(a.id)
    const addButton=btn(t('book'),'book:'+a.id,'secondary',aria(t('book')+' · '+label))
    const picker=`<div class="counter">${qty?ib('minus','remove:'+a.id,t('remove')+' · '+label)+`<strong>${qty}</strong>`:''}
      ${ib('plus','add:'+a.id,t('add')+' · '+label,v.items.length>=5||v.place==='online'&&v.items.length?'disabled':'')}</div>`
    return `<div class="service-row">
      ${btn(`<strong>${label}</strong><span class="sub">${duration(a.minutes)}<b>·</b>${money(a.price)}</span>`,'service:'+a.id,'service-text')}
      ${inFlow?picker:addButton}</div>`
  })}</div>`
}
let profileLayout=layoutName(previewParams.get('layout'))
let coverIndex=0
const coverPhotos=()=>coverAlbums[profileLayout]
const wideCover=()=>profileLayout==='panorama'||profileLayout==='overview'||profileLayout==='cards'
function photoPager(){
  if(coverPhotos().length===1)return `<div class="photo-pager">${ib('expand','photo:0',t('photos'),'aria-haspopup="dialog"')}</div>`
  const allPhotos=profileLayout==='album'?`<span class="show-album">${icon('grid',17)}${t('allPhotos')}</span>`:''
  const progress=wideCover()?`<span class="photo-steps" aria-hidden="true">${rows(coverPhotos(),(_,i)=>
    `<i class="${i===coverIndex?'current':''}"></i>`)}</span>`:''
  return `${progress}<div class="photo-pager">
    ${ib('left','stepCover:-1',t('prev'))}
    ${btn(`${allPhotos}<span class="counter-text">${coverIndex+1} / ${coverPhotos().length}</span>${profileLayout==='split'?'':icon('expand',17)}`,
      'photo:'+coverIndex,'expand',aria(t('allPhotos'))+' aria-haspopup="dialog"')}
    ${ib('right','stepCover:1',t('next'))}
  </div>`
}
function gallery(){
  const album=coverPhotos()
  const loop=profileLayout!=='album'&&album.length>1
  // Non-interactive copies let the last and first slides meet at both ends.
  const edge=photo=>loop?`<span class="photo" aria-hidden="true">${picture(photo)}</span>`:''
  return `<div class="cover">
    <div class="gallery${loop?' loop':''}" role="group" ${aria(t('photos'))}>
      ${edge(album.at(-1))}${rows(album,(photo,i)=>btn(picture(photo),'photo:'+i,'photo','aria-haspopup="dialog"'))}${edge(album[0])}
    </div>
    ${photoPager()}
  </div>`
}
function branchButton(cls='branch-button'){
  const address=profileLayout==='cards'&&cls==='pin-link'?branchAddresses[s.branch]:''
  const label=icon('pin',17)+placeName(s.branch)+(address?`<small>${esc(address)}</small>`:'')
  if(branches.length===1)return `<span class="meta">${label}</span>`
  const plural=new Intl.PluralRules(lang).select(branches.length)
  const key=plural==='one'?'placeCountOne':plural==='few'?'placeCountFew':'placeCount'
  const count=cls==='pin-link'?`<span class="branch-total">${branches.length} ${t(key)}</span>`:''
  return btn(label+count+icon('down',16),'place',cls,aria([t('location'),placeName(s.branch),address,branches.length+' '+t(key)].filter(Boolean).join(' · ')))
}
function team(){
  const team=branchTeam(s.branch)
  const preview=team.length>6?team.slice(0,4):team
  return `<div class="section-title"><h2>${t('team')} <small>${team.length}</small></h2>${branchButton()}</div>
    <div class="team-grid ${preview.length<=4?'short':''}">${rows(preview,p=>btn(avatar(p.id,72)+`<strong>${p.name}</strong><span class="sub">${localized(p.role)}</span>`,'person:'+p.id,'person'))}</div>
    ${preview.length<team.length?btn(icon('search',18)+t('showTeam')+' ('+team.length+')','directory','secondary full more-link'):''}`
}
function hours(){
  const [open,close]=branchHours(s.branch)
  return `<div class="hours">${rows([3,4,5,6,0,1,2],d=>`<div class="${d===0?'current':''}"><span>${calendarDate(d,{weekday:'long'})}</span>
    <span>${sunday(d)?t('closed'):clock(open)+' – '+clock(close)}</span></div>`)}</div>`
}
const weekHours=()=>`<div class="week-hours">
  <h3>${t('hours')} <small>${zoneName(now,studioZone)}</small></h3>${hours()}</div>`
const servicePhoto=id=>fitnessDemo?-1:photos.findIndex(photo=>photo[2]===id)
const workPhotos=()=>selectedServices().map(service=>servicePhoto(service.id)).filter(i=>i>=0)
const workImage=(photo,i)=>btn(picture(photo)+icon('enlarge',16),'work:'+i,'work-image','aria-haspopup="dialog"')
function portfolio(works){
  return `<section id="portfolio" aria-labelledby="work-title">
    <h2 id="work-title">${t('portfolio')}</h2>
    <div class="work-grid">${rows(works,workImage)}</div>
  </section>`
}
function bookingCard(){
  if(profileLayout==='cover'||profileLayout==='overview')return `<aside class="booking-card card">
    ${weekHours()}
    ${btn(t('bookNow')+icon('arrow'),'book','primary full')}
    <p class="sub">${t(s.manual?'manual':'auto')}</p>
  </aside>`
  return `<aside class="booking-card card">
    ${branchButton('place-pick')}
    <div class="open-row">${hoursLine()}</div>
    ${btn(t('bookNow')+icon('arrow'),'book','primary full')}
    <p class="sub">${t(s.manual?'manual':'auto')}</p>
    ${weekHours()}
  </aside>`
}
function profileHeader(){
  if(profileLayout==='cover'){
    const specialists=branchTeam(s.branch)
    const portraits=rows(specialists.slice(0,3),person=>avatar(person.id,36))
    const teamLink=btn(`<span class="faces" aria-hidden="true">${portraits}</span>${t('meetTeam')}`,'jump:team','meet-team')
    const words=studio.name.trim().split(/\s+/)
    const title=words.length===2?esc(words[0])+' <em>'+esc(words[1])+'</em>':esc(studio.name)
    return `<header class="profile">
      <div class="headline">
        ${btn(hoursLine()+icon('down',16),'hours','open-row','aria-haspopup="dialog"')}
        <h1>${title}</h1>
        <p>${t('intro')}</p>
        <div class="cover-actions">
          ${btn(t('bookNow')+icon('arrow'),'book','primary')}
          ${specialists.length?teamLink:''}
        </div>
      </div>
      ${gallery()}
    </header>`
  }
  return `<header class="profile">
      <div class="name">
        ${btn(hoursLine()+icon('down',16),'hours','open-row','aria-haspopup="dialog"')}
        <div class="identity"><h1>${esc(studio.name)}</h1><p>${t('intro')}</p></div>
        ${branchButton('pin-link')}
        ${profileLayout==='overview'||profileLayout==='split'?btn(t('bookNow')+icon('arrow'),'book','primary profile-book'):''}
      </div>
      ${gallery()}
    </header>`
}
function cardProfile(nav,content){
  return `<div class="profile">${gallery()}</div>
    <div class="columns">
      <header class="card-intro"><h1>${esc(studio.name)}</h1><p>${t('intro')}</p></header>
      <aside class="booking-card card">
        ${branchButton('pin-link')}
        ${btn(hoursLine()+icon('down',16),'hours','open-row','aria-haspopup="dialog"')}
        <div class="card-actions">
          <div class="open-row">${hoursLine()}</div>
          ${btn(t('bookNow')+icon('arrow'),'book','primary full')}
          <p class="sub">${t(s.manual?'manual':'auto')}</p>
          ${weekHours()}
        </div>
      </aside>
      <div class="sections-body">${nav}${content}</div>
    </div>`
}
function landing(){
  const works=workPhotos()
  const sections=['services','team',...(works.length?['portfolio']:[]),'about','contacts']
  const cover=profileLayout==='cover',cards=profileLayout==='cards'
  const masthead=profileLayout==='split'||cards
  const toolbar=`<div class="toolbar">${languageButton()}${btn(icon('share',18)+`<span>${t('share')}</span>`,'share','share',aria(t('share')))}</div>`
  const nav=`<nav class="sections" aria-label="${esc(studio.name)}">${rows(sections,(key,i)=>
    btn(t(key),'jump:'+key,'anchor',i===0?'aria-current="location"':''))}</nav>`
  const bar=`<div class="section-bar">
      ${cover?branchButton('pin-link'):''}
      ${nav}
      ${masthead?'':toolbar}
    </div>`
  const length=Array.from(studio.name).length
  const size=length>54?'extended':length>22?'long':'short'
  const mast=masthead?`<header class="split-head"><div class="wrap">
    <a class="admin-link" href="../admin/" target="_top" title="${t('openAdmin')}" aria-label="${t('openAdmin')}"><img alt="Hora.biz" width="92" height="22" src="${publicLogo()}"></a>${toolbar}
  </div></header>`:''
  const content=`<section id="services"><h2>${t('services')}</h2><div id="catalog">${catalog()}</div></section>
    <section id="team">${team()}</section>
    ${works.length?portfolio(works):''}
    <section id="about"><h2>${t('about')}</h2><p>${t('aboutText')}</p></section>
    ${contactSection()}`
  const body=cards?cardProfile(nav,content):`${cover?bar+profileHeader():profileHeader()+bar}
    <div class="columns"><div class="sections-body">${content}</div>${bookingCard()}</div>`
  return `${mast}<main class="wrap business ${cover?'feature':profileLayout}" data-name-length="${size}">
    ${body}
    <div class="dock landing-dock">${btn(t('bookNow')+icon('arrow'),'book','primary full')}</div>
  </main>`
}
const layer=$('#layer')
function dialog(title,body,cls=''){
  layer.className=cls
  layer.innerHTML=`<header class="dialog-title"><h2 id="dialog-title">${title}</h2>${ib('close','dismiss',t('close'))}</header>${body}`
  if(!layer.open)layer.showModal()
  layer.scrollTop=0
}
const option=(label,action,active=false,disabled=false)=>btn(`<span>${label}</span>${icon(active?'check':'right',18)}`,action,'option',disabled?'disabled':'')
function directory(title,entries,searchKey,context=''){
  const searchable=entries.length>6
  const field=searchable?`<label class="find">${icon('search',19)}
    <input id="find" type="search" autocomplete="off" placeholder="${t(searchKey)}" ${aria(t(searchKey))}></label>`:''
  dialog(title,`${context}${field}<div class="matches">
    ${entries.join('')}<p class="sub" role="status" hidden>${t('noMatch')}</p></div>`,'directory')
  const input=$('#find',layer)
  if(input){
    const buttons=all('.matches button',layer)
    const normalize=value=>value.normalize('NFD').replace(/\p{M}/gu,'').toLocaleLowerCase(locale()).trim()
    const labels=buttons.map(b=>normalize(b.textContent))
    input.addEventListener('input',()=>{
      const q=normalize(input.value)
      buttons.forEach((b,i)=>b.hidden=!labels[i].includes(q))
      $('.matches p',layer).hidden=buttons.some(b=>!b.hidden)
      $('.matches',layer).scrollTop=0
    })
  }
}
function placeDialog(){
  const home=s.page==='home',v=chosen()
  const options=home?branches:places
  const list=options.map(p=>{
    const disabled=!home&&!fits(v,p)
    const [open,close]=branchHours(p)
    const subtitle=disabled?t('notHere'):Number.isInteger(p)?clock(open)+' – '+clock(close):''
    const lead=icon(Number.isInteger(p)?'pin':p==='online'?'globe':'people',19)
    return btn(lead+`<span>${placeName(p)}<small>${subtitle}</small></span>`+icon(p===v.place?'check':'right',18),
      'setPlace:'+p,'option',pressed(p===v.place)+(disabled?' disabled':''))
  })
  directory(home?t('locations'):t('where'),list,'findPlace')
}
function teamDialog(query='',position=0){
  directory(t('team'),branchTeam(s.branch).map(p=>btn(avatar(p.id,42)+`<span>${p.name}<small>${localized(p.role)}</small></span>`+
    icon('right',18),'person:'+p.id,'option')),'findPerson',`<div class="context">${branchButton()}</div>`)
  if(query){
    const input=$('#find',layer)
    input.value=query
    input.dispatchEvent(new Event('input'))
  }
  $('.matches',layer).scrollTop=position
}
function personDialog(id,fromTeam){
  const p=people[id]
  const query=$('#find',layer)?.value,position=$('.matches',layer)?.scrollTop
  dialog(p.name,`<div class="pro-meta">${avatar(id,66)}<div>${localized(p.role)}<p class="sub">${studio.branches[p.place]}</p></div></div>
    <h3>${t('services')}</h3>${rows(services.filter(a=>a.staff.includes(id)),a=>option(serviceName(a.id)+`<small>${duration(a.minutes)} · ${money(a.price)}</small>`,'with:'+id+':'+a.id))}`)
  if(fromTeam){
    const header=$('.dialog-title',layer)
    header.insertAdjacentHTML('afterbegin',btn(icon('left'),'directory','circle return-team',aria(t('back'))))
    $('.return-team',layer).onclick=e=>{
      e.stopPropagation()
      teamDialog(query,position)
      $('[data-act="person:'+id+'"]',layer)?.focus({preventScroll:true})
    }
  }
}
function serviceDialog(id){
  const a=services[id],inFlow=s.page==='services',v=chosen()
  const available=places.filter(place=>providers(id,place).length)
  const disabled=v.items.length>=5||v.place==='online'&&v.items.length>0
  const photo=servicePhoto(id)
  dialog(serviceName(id),`${photo<0?'':picture(photo,'service-photo')}<p>${duration(a.minutes)} · ${money(a.price)}</p>
    <div class="meta">${icon('pin',18)}${[v.place,...available.filter(p=>!Number.isInteger(p)&&p!==v.place)].map(placeName).join(' · ')}</div>
    <h3>${t('policy')}</h3><p class="sub">${t('policyCopy')} ${s.manual?t('pendingCopy'):''}</p>
    ${btn(t(inFlow?'add':'book'),'quick:'+id,'primary full',inFlow&&disabled?'disabled':'')}`)
}
let photoIndex=0,viewingWorks=false
function showPhoto(i,portfolioMode=viewingWorks){
  if(layer.classList.contains('returning'))return
  viewingWorks=portfolioMode
  const album=portfolioMode?workPhotos():coverPhotos()
  if(album.length===1&&layer.open&&layer.classList.contains('viewer'))return
  photoIndex=(i+album.length)%album.length
  const photo=album[photoIndex]
  const title=t(portfolioMode?'portfolio':'photos')
  const label=album.length>1?`<span class="photo-kind">${title} · </span>${photoIndex+1} / ${album.length}`:title
  const caption=localized(photos[photo][1])
  if(layer.open&&layer.classList.contains('viewer')){
    clearPhotoMotion()
    if(!viewingWorks)positionCover(photoIndex)
    $('#dialog-title',layer).innerHTML=label
    $('figcaption',layer).textContent=caption
    const frame=$('.photo-frame',layer)
    const previous=frame.lastElementChild
    frame.insertAdjacentHTML('beforeend',picture(photo))
    if(reduced.matches)previous.remove()
    else frame.lastElementChild.animate([{opacity:0},{opacity:1}],{duration:320,easing:'ease-in-out'}).onfinish=()=>previous.remove()
    return
  }
  const arrows=album.length>1?`<div class="photo-controls">
    ${ib('left','prevPhoto',t('prev'))}${ib('right','nextPhoto',t('next'))}
  </div>`:''
  dialog(label,`<figure>
    <div class="photo-stage"><div class="photo-frame">${picture(photo)}</div>${arrows}</div>
    <figcaption aria-live="polite">${esc(caption)}</figcaption>
  </figure>`,'viewer')
  if(!layer.contains(document.activeElement))$('button',layer).focus()
  animatePhoto(false)
}
function showDemo(){
  const scenes={manage:'demoManage',locked:'demoLocked',stop:'demoStop',full:'demoNoTimes',taken:'demoTaken',limit:'demoLimit',hidden:'demoHidden',home:'reset'}
  dialog(t('preview'),`<h3>${t('mode')}</h3><div class="switch">
    ${btn(t('ask'),'mode:manual','chip',pressed(s.manual))}${btn(t('instant'),'mode:auto','chip',pressed(!s.manual))}</div>
    ${option(t(largeDemo?'smallTeam':'largeTeam'),'setSize')}
    ${rows(Object.entries(scenes),([scene,label])=>option(t(label),'scene:'+scene))}`)
}
