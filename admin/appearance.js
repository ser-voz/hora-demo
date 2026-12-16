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
function logoSource(){
  return isDark()?'brand/type/hora-biz-on-dark.svg':'brand/type/hora-biz.svg'
}
function syncAppearance(){
  document.documentElement.dataset.theme=isDark()?'dark':'light'
  document.querySelector('meta[name=theme-color]').content=isDark()?'#191918':'#ffffff'
  const src=logoSource()
  for(const logo of document.querySelectorAll('.wordmark img,img.brand-img')){
    if(logo.getAttribute('src')!==src)logo.src=src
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
    ${hint(L.deviceOnly)}</section>`
}
systemTheme.addEventListener('change',syncAppearance)
window.addEventListener('storage',e=>{
  if(e.key!==themeKey)return
  themeChoice=themeChoices.includes(e.newValue)?e.newValue:'system'
  syncAppearance()
})
syncAppearance()
