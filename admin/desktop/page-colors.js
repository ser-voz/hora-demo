'use strict'
// Owner's design study, entered from Demo only. No writes to the profile or device settings.
const pageAccents=['ff501c','d43869','8852ec','2872de','008575']
const previewColors={theme:'dark',accent:pageAccents[0]}
let previewDevice='phone'
function openColorPreview(){
  ui.auth=null
  ui.role='owner'
  ui.previewColors=true
  navigate('Business page',true)
  switchConfigTab('colors')
  $('.filters .active')?.scrollIntoView({block:'nearest',inline:'nearest'})
}
function previewUrl(wide=false){
  return '../booking/'+(wide?'desktop':'index')+'.html?large=1&'+new URLSearchParams(previewColors)
}
function colorPreview(){
  const {theme,accent}=previewColors
  const devices=['phone','desktop'].map(value=>btn(icon(value==='phone'?'smartphone':'system',17)+L[value],
    'pageDevice:'+value,'theme-choice',`aria-pressed="${value===previewDevice}"`))
  const modes=['light','dark'].map(value=>btn(icon(value,18)+L[value],'pageMode:'+value,'theme-choice',`aria-pressed="${value===theme}"`))
  const palette=pageAccents.map((value,i)=>btn(`<span style="background:#${value}"></span>`,
    'pageAccent:'+value,'swatch',`aria-label="${L.swatches[i]}" title="${L.swatches[i]}" aria-pressed="${value===accent}"`))
  const wide=previewDevice==='desktop'
  return `<div class="color-preview" data-device="${previewDevice}">
    <header class="preview-heading">
      <h2>${L.pageColors}</h2>
      <div class="theme-switch device-switch" role="group" aria-label="${L.previewDevice}" style="--choice:${wide?1:0}">${devices.join('')}</div>
      <a href="${previewUrl(wide)}" class="btn primary" target="_blank" rel="noopener">${L.previewLink}${icon('arrow',17)}</a>
    </header>
    <section class="color-settings">
      <div class="mode-settings"><h3>${L.pageMode}</h3>
        <div class="theme-switch" role="group" aria-label="${L.pageMode}" style="--choice:${theme==='dark'?1:0}">${modes.join('')}</div>
      </div>
      <div class="accent-settings"><h3>${L.accentColor}</h3>
        <div class="swatches" role="group" aria-label="${L.accentColor}">${palette.join('')}</div>
      </div>
      <label class="custom-accent"><input type="color" id="customAccent" value="#${accent}">${L.pickAccent}<output for="customAccent">#${accent.toUpperCase()}</output></label>
      ${hint(L.previewScope)}
    </section>
    <div class="preview-stage"><iframe title="${L.preview}" src="${previewUrl()}"></iframe></div>
  </div>`
}
// Resize the live page in place so form fields, navigation and selected services survive.
function fitPreview(stage){
  const frame=$('iframe',stage)
  if(!stage.clientWidth||!frame)return
  const wide=stage.closest('.color-preview').dataset.device==='desktop'
  const width=wide?Math.max(1200,stage.clientWidth):stage.clientWidth
  const scale=stage.clientWidth/width
  frame.style.width=width+'px'
  frame.style.height=Math.ceil(stage.clientHeight/scale)+'px'
  frame.style.transform=`scale(${scale})`
}
const stageObserver=new ResizeObserver(entries=>{
  for(const entry of entries)fitPreview(entry.target)
})
function watchPreview(stage){
  stageObserver.disconnect()
  stageObserver.observe(stage)
  fitPreview(stage)
}
// The outer admin changes shells at the phone breakpoint. Keep the existing browsing context.
function keepPagePreview(app,markup){
  const frame=$('.preview-stage iframe',app)
  if(!frame)return false
  stageObserver.disconnect()
  if(!app.moveBefore)return false
  const next=document.createElement('template')
  next.innerHTML=markup
  const stage=$('.preview-stage',next.content)
  if(!stage)return false
  stage.replaceChildren()
  const oldNodes=Array.from(app.childNodes)
  app.append(next.content)
  stage.moveBefore(frame,null)
  oldNodes.forEach(node=>node.remove())
  watchPreview(stage)
  return true
}
function setPreviewDevice(device){
  const panel=$('.color-preview')
  if(!panel||!['phone','desktop'].includes(device))return
  previewDevice=panel.dataset.device=device
  const wide=device==='desktop'
  $('.device-switch',panel).style.setProperty('--choice',wide?1:0)
  for(const b of $$('.device-switch button',panel))b.setAttribute('aria-pressed',String(b.dataset.act==='pageDevice:'+device))
  $('a',panel).href=previewUrl(wide)
  fitPreview($('.preview-stage',panel))
}
function sendColors(frame){
  // Local file frames have an opaque origin. Send only these two preview settings.
  frame.contentWindow.postMessage({type:'public-appearance',...previewColors},'*')
}
document.addEventListener('load',event=>{
  const frame=event.target
  if(!frame.matches?.('.preview-stage iframe'))return
  watchPreview(frame.parentElement)
  sendColors(frame)
},true)
function setPreviewColor(action,value){
  const panel=$('.color-preview')
  if(!panel)return
  if(action==='pageMode')previewColors.theme=value
  else previewColors.accent=value
  const {theme,accent}=previewColors
  $('.mode-settings .theme-switch',panel).style.setProperty('--choice',theme==='dark'?1:0)
  for(const button of $$('.color-settings button',panel)){
    button.setAttribute('aria-pressed',String(['pageMode:'+theme,'pageAccent:'+accent].includes(button.dataset.act)))
  }
  $('#customAccent',panel).value='#'+accent
  $('output',panel).textContent='#'+accent.toUpperCase()
  $('a',panel).href=previewUrl(previewDevice==='desktop')
  sendColors($('iframe',panel))
}
document.addEventListener('input',event=>{
  if(event.target.id==='customAccent')setPreviewColor('pageAccent',event.target.value.slice(1))
})
