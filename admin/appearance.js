'use strict'
const themeChoices=['system','light','dark']
const systemTheme=matchMedia('(prefers-color-scheme: dark)')
const themeKey='hora.biz.appearance'
let themeChoice='system'
try {
  const saved=localStorage.getItem(themeKey)
  if(themeChoices.includes(saved))themeChoice=saved
} catch { /* The file preview also works without storage. */ }

function isDark(){
  return themeChoice==='dark'||(themeChoice==='system'&&systemTheme.matches)
}
const logoKey='hora.biz.preview.type.logo'
const defaultBrand='type'
const typeMark='brand/type/hora-icon-rounded.svg'
const timeMark='brand/time/hora-biz-time-mark.svg'
const brandChoices={
  type:{label:'Wordmark',word:['brand/type/hora-biz.svg','brand/type/hora-biz-on-dark.svg'],mark:[typeMark,typeMark]},
  time:{label:'Time',word:['brand/time/hora-biz-time.svg','brand/time/hora-biz-time-on-dark.svg'],mark:[timeMark,timeMark]},
  orbit:{label:'Orbit',word:['brand/orbit/hora-biz-orbit.svg','brand/orbit/hora-biz-orbit-on-dark.svg'],mark:['brand/orbit/hora-biz-orbit-mark.svg','brand/orbit/hora-biz-orbit-mark-on-dark.svg']},
  dial:{label:'Dial',word:['brand/dial/hora-biz-dial.svg','brand/dial/hora-biz-dial-on-dark.svg'],mark:['brand/dial/hora-biz-dial-mark.svg','brand/dial/hora-biz-dial-mark-on-dark.svg']},
  tie:{label:'Tie',word:['brand/tie/hora-biz-tie.svg','brand/tie/hora-biz-tie-on-dark.svg'],mark:['brand/tie/hora-biz-tie-mark.svg','brand/tie/hora-biz-tie-mark-on-dark.svg']}
}
let brand=defaultBrand
try{
  const saved=localStorage.getItem(logoKey)
  if(Object.hasOwn(brandChoices,saved))brand=saved
}catch{}
function logoSource(id=brand,kind='word'){
  return brandChoices[id][kind][Number(isDark())]
}
function logoOptions(){
  return `<div class="logo-options" role="group" aria-label="${L.logo}">${Object.entries(brandChoices).map(([id,item])=>
    btn(`<img src="${logoSource(id)}" alt="Hora.biz"><span>${item.label}</span>${icon('check',16)}`,
      'brand:'+id,'logo-option',`aria-pressed="${id===brand}"`)
  ).join('')}</div>`
}
function selectLogo(id){
  if(!Object.hasOwn(brandChoices,id))return
  brand=id
  try{localStorage.setItem(logoKey,id)}catch{}
  syncAppearance()
  if($('#layer').open)pilot?closePanel():dismissPanel()
}
function syncAppearance(){
  document.documentElement.dataset.brand=brand
  document.documentElement.dataset.theme=isDark()?'dark':'light'
  document.querySelector('meta[name=theme-color]').content=isDark()?'#191918':'#ffffff'
  const src=logoSource()
  for(const logo of document.querySelectorAll('.wordmark img,img.brand-img')){
    if(logo.getAttribute('src')!==src)logo.src=src
  }
  document.querySelector('link[rel=icon]').href=logoSource(brand,'mark')
  for(const option of document.querySelectorAll('.logo-option[data-act^="brand:"]')){
    const key=option.dataset.act.split(':')[1]
    option.querySelector('img').src=logoSource(key)
    option.setAttribute('aria-pressed',String(key===brand))
  }
  const selector=document.querySelector('.theme-switch')
  if(selector){
    selector.style.setProperty('--choice',themeChoices.indexOf(themeChoice))
    for(const item of selector.querySelectorAll('button')){
      item.setAttribute('aria-pressed',String(item.dataset.act==='theme:'+themeChoice))
    }
  }
}
function selectTheme(choice){
  if(!themeChoices.includes(choice))return
  themeChoice=choice
  syncAppearance()
  try{localStorage.setItem(themeKey,choice)}catch{}
}
function appearancePanel(){
  const options=themeChoices.map(choice=>btn(
    icon(choice,18)+L[choice],
    'theme:'+choice,'theme-choice',`aria-pressed="${choice===themeChoice}"`
  ))
  return `<section class="slab"><h3>${L.appearance}</h3>
    <div class="theme-switch" role="group" aria-label="${L.appearance}" style="--choice:${themeChoices.indexOf(themeChoice)}">
      ${options.join('')}
    </div>
    ${pilot?hint(L.deviceOnly):typeof studioScreen==='function'?logoOptions():''}</section>`
}
systemTheme.addEventListener('change',syncAppearance)
window.addEventListener('storage',e=>{
  if(e.key===logoKey){
    brand=Object.hasOwn(brandChoices,e.newValue)?e.newValue:defaultBrand
    syncAppearance()
    return
  }
  if(e.key!==themeKey)return
  themeChoice=themeChoices.includes(e.newValue)?e.newValue:'system'
  syncAppearance()
})
syncAppearance()
