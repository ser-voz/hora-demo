'use strict';
const $ = (selector,node=document)=>node.querySelector(selector)
const $$ = (selector,node=document)=>Array.from(node.querySelectorAll(selector))
const esc = v => String(v??'').replace(/[&<>"']/g, s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]))
const matches = (query,...fields) => fields.join(' ').toLowerCase().includes(query.trim().toLowerCase())
const matchClient = (q,c) => pilot?clientMatches(q,c):matches(q,c.name,c.phone,c.email) || (/^[\d ()+-]+$/.test(q) && c.phone.replace(/\D/g,'').includes(q.replace(/\D/g,'')))
const sm = matchMedia('(max-width: 760px)')
const md = matchMedia('(max-width: 1120px)')
const icons = {
  home:'M3 10 12 3l9 7v10H15v-7H9v7H3Z',
  system:'M4 4h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Zm8 12v4M8 20h8',
  smartphone:'M8 2h8a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm3 17h2',
  light:'M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
  dark:'M20.8 14A9 9 0 0 1 10 3.2 9 9 0 1 0 20.8 14Z',
  calendar:'M6 5h12c2 0 3 1 3 3v10q0 3-3 3H6q-3 0-3-3V8q0-3 3-3ZM7 3v4m10-4v4M3 10h18M8 14h1m3 0h1m3 0h.2M8 17.5h1m3 0h1',
  reschedule:'M9 20H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h13a2 2 0 0 1 2 2v2M7 3v4m9-4v4M3 10h10M22 17a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM17 14.5V17l1.6 1',
  book:'M7 5H5q-2 0-2 2v12q0 2 2 2h13q2 0 2-2V7q0-2-2-2h-2M9 3h5q2 0 2 2t-2 2H9Q7 7 7 5t2-2Zm-1.5 9h8m-8 4h5',
  client:'M16 7.5a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM4.5 21v-1a6 6 0 0 1 6-5.5h3a6 6 0 0 1 6 5.5v1',
  invite:'M14 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM3 20a7 6 0 0 1 13-3M19 12v6m-3-3h6',
  team:'M12.5 8a3.8 3.8 0 1 1-7.6 0 3.8 3.8 0 1 1 7.6 0ZM2 20q.4-5 6.7-5t6.7 5m.5-15.6c4.5.4 4.5 6.8 0 7.2m1.7 3.6c2.6.5 4.1 2 4.4 4.5',
  services:'M9.25 6.3a3.1 3.1 0 1 1-6.2 0 3.1 3.1 0 1 1 6.2 0Zm0 11.4a3.1 3.1 0 1 1-6.2 0 3.1 3.1 0 1 1 6.2 0ZM8.4 8.45l12 11.1M8.4 15.55 20.5 4.6',
  settings:'m9.8 3 .4-1h3.6l.6 2.4q1.1.2 2.2 1.2l2.5-.7L21 8l-1.8 1.9a8 8 0 0 1 0 4.2L21 16l-1.9 3.1-2.5-.7q-1.1 1-2.2 1.2l-.6 2.4h-3.6l-.6-2.4q-1.1-.2-2.2-1.2l-2.5.7L3 16l1.8-1.9a8 8 0 0 1 0-4.2L3 8l1.9-3.1 2.5.7q1.1-1 2.2-1.2ZM15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0Z',
  fold:'M5 4h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V6q0-2 2-2Zm4 0v16',
  search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM16 16l5 5',
  bell:'M12 3c-3.8 0-6.4 2.5-6.4 7 0 3-1 4.6-1.8 5.8Q3 18 5 18h14q2 0 1.2-2.2c-.8-1.2-1.8-2.8-1.8-5.8 0-4.5-2.6-7-6.4-7ZM10 21q2 1.5 4 0',
  pin:'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Zm-5 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
  plus:'M12 5v14M5 12h14',close:'m6 6 12 12M6 18 18 6',down:'m6 9 6 6 6-6',up:'m6 15 6-6 6 6',
  left:'m14.5 6-6 6 6 6',right:'m9.5 6 6 6-6 6',back:'M20 12H4l7-7m-7 7 7 7',
  swap:'m8 8 4-4 4 4m-8 8 4 4 4-4',check:'m5 12 4.5 4.5L19 7',
  done:'M21.5 12A9.5 9.5 0 1 1 2.5 12a9.5 9.5 0 1 1 19 0ZM8 12l3 3 5-6',
  clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 7v5l3.5 2',
  tune:'M3 7h4m5 0h9M3 17h10m5 0h3M12 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Zm6 10a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Z',
  coffee:'M3 9h14v7q0 4-4 4H7q-4 0-4-4ZM17 10h1a3 3 0 0 1 0 6h-1M6 3v2M10 3v2M14 3v2',
  list:'M8 6h13M8 12h13M8 18h13M3 6h.5M3 12h.5M3 18h.5',
  more:'M4 12h1m6.5 0h1m6.5 0h1',block:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM5.65 5.65l12.7 12.7',
  inbox:'M3 14 6 5h12l3 9v5H3ZM3 13h5l1.5 2.5h5L16 13h5',
  copy:'M9 9h11v12H9zM5 15H3V3h11v2',
  edit:'m4 15 12-12a1 1 0 0 1 1.5 0L21 6.5a1 1 0 0 1 0 1.5L9 20l-6 1zM14 5l5 5',
  arrow:'M4 12h16m-6-6 6 6-6 6',
}
function icon(name, size=20){
  return `<svg class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${name==='more'?3:1.75}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[name]}"/></svg>`
}
const btn=(label,act,cls='btn',attrs='')=>`<button type="button" class="${cls}" data-act="${act}" ${attrs}>${label}</button>`
const ib=(symbol,act,title,size=20,cls='')=>btn(icon(symbol,size),act,'ib '+cls,`title="${esc(title)}" aria-label="${esc(title)}"`)
const primary=(label,act,symbol='plus')=>btn(`${symbol?icon(symbol):''}<span>${label}</span>`,act,'btn primary',`aria-label="${label}"`)
const empty=(title,detail='',action='')=>`<div class="empty"><h3>${title}</h3><p>${detail}</p>${action}</div>`
const dot = idx=>`<i class="dot ${groups[idx].color}"></i>`
const avatar = (person,size=40) => person.photo||person.url ? `<img class="avatar" src="${person.url||`portraits/${person.photo}.jpg`}" alt="" width="${size}" height="${size}">` :
  `<span class="avatar initial ${groups[(person.id||0)%groups.length].color}" style="width:${size}px;height:${size}px;font-size:${Math.max(12,Math.round(size*.345))}px">${esc(person.name.split(' ').filter(Boolean).slice(0,2).map(n=>n[0]).join('').toUpperCase())}</span>`
const searchField=(type,placeholder,query='')=>`<label class="search">${icon('search',19)}<input type="search" data-search="${type}" placeholder="${esc(placeholder)}" aria-label="${esc(placeholder)}" value="${esc(query)}"${pilot&&type==='global'?' autofocus':''}></label>`
const field=(label,name,value='',type='text',options='')=>`<label class="field">${label}<input name="${name}" type="${type}" value="${esc(value)}" ${options}></label>`
function select(label,name,options,value,attrs=''){
  return `<label class="field">${label}<span class="select"><select name="${name}" ${attrs}>${options.map(([val,txt])=>`<option value="${esc(val)}" ${val==value?'selected':''}>${esc(txt)}</option>`).join('')}</select>${icon('down',16)}</span></label>`
}
const toggle=(text,name,checked,extra='')=>`<label class="toggle">${text}<input type="checkbox" name="${name}" ${checked?'checked':''} ${extra}></label>`
const sections = {Calendar:'calendar',Bookings:'book',Clients:'client',Services:'services',Team:'team',Settings:'settings'}
function navLink(name,active,amount){
  return btn(`${icon(sections[name]||'more',21)}<span>${name}</span>${amount?`<b class="badge">${amount}</b>`:''}`,name===L.more?'more':'nav:'+name,'nav-item',`${active?'aria-current="page"':''} title="${name}" aria-label="${name}"`)
}
function sidebar(){
  const n=requests().length
  const links=Object.keys(sections)
  if(sm.matches)return `<nav class="bottom">${[...links.slice(0,4),L.more].map(name=>navLink(name,name===L.more?links.indexOf(ui.page)>3:ui.page===name,name==='Bookings'?n:0)).join('')}</nav>`
  return `<aside class="sidebar">
    <div class="brand-row">
      ${btn(`<svg width="32" height="32" viewBox="0 0 34 34" aria-hidden="true"><circle cx="17" cy="17" r="16" fill="currentColor"/><path d="M16 7v11l8-5" stroke="#1d1d21" stroke-width="3.7" stroke-linejoin="round" stroke-linecap="round" fill="none"/></svg><span>hora.biz</span>`,'nav:Calendar','brand','aria-label="Hora.biz calendar"')}
      ${ib('fold','fold',document.body.classList.contains('rail')?L.expandSidebar:L.collapseSidebar,19)}
    </div>
    <nav class="side-nav">${links.slice(0,5).map(name=>navLink(name,name===ui.page,name==='Bookings'?n:0)).join('')}</nav>
    ${ui.page==='Calendar'?`<div class="mini">${monthGrid('side')}</div>`:''}
    <div class="side-foot">
      ${navLink('Settings',ui.page==='Settings')}
      ${btn(`${avatar(staff[0],36)}<span class="v"><strong>${esc(studio.owner)}</strong><small>${esc(studio.name)}</small></span>${icon('swap',17)}`,'profile','profile',`aria-label="${L.accountAndStudio}"`)}
    </div>
  </aside>`
}
function header(action=''){
  const location=btn(`${icon('pin',17)}<span>${branches[ui.branch]}</span>${icon('down',15)}`,'locations','branch',`aria-label="${L.switchLocation}"`)
  return `<header class="head"><h1>${ui.page}</h1>${location}<div class="grow"></div>
    ${btn(`${icon('search',21)}<span>${L.search}</span><kbd>${navigator.platform.includes('Mac')?'⌘':'Ctrl'} K</kbd>`,'search','top-search',`aria-label="${L.search}"`)}
    ${ib('bell','notices',L.notifications,21,requests().length?'notified':'')}${action}</header>`
}
function popup(anchor,html,style=''){
  const el=$('#popup')
  if(el.dataset.action===anchor.dataset.act && !el.hidden){hidePopup();return}
  el.dataset.action=anchor.dataset.act
  el.className=style
  el.innerHTML=html
  el.hidden=false
  if(pilot)el.querySelector("button")?.focus({preventScroll:true})
  const r=anchor.getBoundingClientRect()
  const x=r.left+el.offsetWidth>innerWidth-10?r.right-el.offsetWidth:r.left
  const y=r.bottom+el.offsetHeight+10>innerHeight?r.top-el.offsetHeight-8:r.bottom+8
  el.style.transformOrigin=(r.left+el.offsetWidth>innerWidth-10?'right':'left')+' '+(y<r.top?'bottom':'top')
  el.style.left=`${Math.max(10,Math.min(x,innerWidth-el.offsetWidth-10))}px`
  el.style.top=`${Math.max(10,y)}px`
}
const hidePopup=()=>{$('#popup').hidden=true}
const popRow=(html,act,selected=false)=>btn(`${html}${selected?icon('check',17):''}`,act,'pop-row'+(selected?' chosen':''))
let toastTimer
function toast(message,cta='',action='',link=''){
  const el=$('#toast')
  const label=link?btn(esc(message)+` <span>${L.view}</span>`,link,'toast-label'):'<span>'+esc(message)+'</span>'
  el.innerHTML=`${icon('done',19)}${label}${cta?btn(cta,action,'text-btn'):''}${ib('close','untoast',L.dismiss,17)}`
  el.hidden=false
  clearTimeout(toastTimer)
  toastTimer=setTimeout(()=>{el.hidden=true},action==='undo'?9000:4000)
}
function panel(title,content,footer='',style='',back=''){
  hidePopup()
  const layer=$('#layer')
  // Keep the open form (including its scroll and any unsaved edits) under a confirmation.
  const nested=pilot&&sm.matches&&layer.open&&style==='confirm'
  const el=nested?document.createElement('dialog'):layer
  const headingID=nested?'confirmation-title':'panel-title'
  if(nested){
    el.id='confirmation'
    el.setAttribute('aria-labelledby',headingID)
    layer.prepend(el)
  }
  const replacing=el.open
  const previous=replacing?(el.matches('.confirm,.menu-sheet')?'bottom':'full'):null
  if(pilot&&replacing)for(const img of $$('.new-photo img',el))URL.revokeObjectURL(img.src)
  el.className=style
  el.innerHTML=`<section class="sheet"><div class="panel-head">${back?ib('back',back,L.back):''}<h2 id="${headingID}">${esc(title)}</h2>${ib('close','close',L.close,22,'dismiss')}</div>
      <div class="panel-body">${content}</div>${footer?`<footer class="panel-foot">${footer}</footer>`:''}</section>`
  if(!replacing)el.showModal()
  if(!pilot){
    prepareSheet(el,replacing)
    el.querySelector('[autofocus]')?.focus()
  }else {
    const first=el.querySelector('[autofocus]')||el.querySelector('button')
    if(first!==document.activeElement)first?.focus({preventScroll:true})
    if(sm.matches)animateSheet(el,previous)
  }
}
function closePanel(onlyTop=false){
  if(!pilot)clearSheet()
  const layer=$('#layer'),confirm=$('#confirmation')
  if(confirm){
    if(sm.matches)exitSheet(confirm,onlyTop?layer:document.body)
    confirm.close()
    confirm.remove()
    if(onlyTop)return
  }
  if(pilot&&layer.open){
    if(sm.matches)exitSheet(layer,document.body,!!confirm)
    for(const img of $$('.new-photo img',layer))URL.revokeObjectURL(img.src)
  }
  layer.close()
  layer.innerHTML=''
  $$('.marked').forEach(el=>el.classList.remove('marked'))
}
