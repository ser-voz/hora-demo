'use strict'
// These controls are only for design review.
const params=new URLSearchParams(location.search)
const options={
  layout:layoutName(params.get('layout'),'cards'),
  device:location.hash==='#phone'?'phone':'desktop',
  theme:params.get('theme')==='dark'?'dark':'light'
}
const paths={
  desktop:'M3 4h18v12H3zM12 16v4m-4 0h8',
  phone:'M8 2h8a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm3 17h2',
  light:'M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5',
  dark:'M20.8 14A9 9 0 0 1 10 3.2 9 9 0 1 0 20.8 14Z'
}
const frame=document.querySelector('iframe')
const stage=document.querySelector('#stage')
const viewport=document.querySelector('#viewport')
const controls=document.querySelector('#controls')
function group(key,values){
  return '<div>'+values.map(([value,text,letter])=>{
    const title=[letter,text].filter(Boolean).join(' · ')
    const symbol=letter||`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[value]}"/></svg>`
    return `<button type="button" data-${key}="${value}" aria-label="${title}" title="${title}">${symbol}<span>${text}</span></button>`
  }).join('')+'</div>'
}
document.documentElement.lang=lang
document.title=t('compare')+' · Hora.biz'
controls.innerHTML=group('layout',[['split',t('split'),'A'],['panorama',t('panorama'),'B'],['album',t('album'),'C'],['cover',t('cover'),'D'],['overview',t('overview'),'E'],['cards',t('cards'),'F']])+
  `<label class="sample"><select aria-label="${t('sampleBusiness')}">${['salon','fitness'].map(key=>
    `<option value="${key}">${t(key)}</option>`).join('')}</select><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></label>`+
  group('device',[['desktop',t('desktopView')],['phone',t('phoneView')]])+
  group('theme',[['light',t('lightView')],['dark',t('darkView')]])
const sample=controls.querySelector('select')
sample.value=fitnessDemo?'fitness':'salon'
function fit(){
  const width=viewport.clientWidth
  if(!width)return
  const target=options.device==='desktop'?Math.max(1200,width):width
  const scale=width/target
  frame.style.width=target+'px'
  frame.style.height=Math.ceil(viewport.clientHeight/scale)+'px'
  frame.style.transform=`scale(${scale})`
}
function update(){
  for(const button of controls.querySelectorAll('button')){
    const key=Object.keys(button.dataset)[0]
    button.setAttribute('aria-pressed',String(options[key]===button.dataset[key]))
  }
  document.documentElement.dataset.theme=options.theme
  stage.dataset.device=options.device
  fit()
}
function send(){
  // file: frames have opaque origins. Only send the public design choices.
  frame.contentWindow.postMessage({type:'preview-layout',layout:options.layout},'*')
  frame.contentWindow.postMessage({type:'public-appearance',theme:options.theme,accent:params.get('accent')||''},'*')
}
controls.addEventListener('click',event=>{
  const button=event.target.closest('button')
  if(!button)return
  Object.assign(options,button.dataset)
  update()
  send()
})
window.addEventListener('hashchange',()=>{
  options.device=location.hash==='#phone'?'phone':'desktop'
  update()
})
new ResizeObserver(fit).observe(viewport)
update()
frame.addEventListener('load',send)
function openSample(){
  params.set('large','1')
  params.set('layout',options.layout)
  params.set('theme',options.theme)
  params.set('business',sample.value)
  frame.title=sample.selectedOptions[0].textContent
  frame.src='index.html?'+params
}
sample.addEventListener('change',openSample)
openSample()
