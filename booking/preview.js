'use strict'
// Standalone design preview. TH4 does not offer public style saves in the pilot.
const publicLogo=()=>'../admin/brand/orbit/hora-biz-orbit'+
  (document.documentElement.dataset.theme==='dark'?'-on-dark':'')+'.svg'

function previewAppearance(theme,accent){
  const html=document.documentElement
  const dark=theme==='dark'
  html.dataset.theme=dark?'dark':'light'
  for(const logo of document.querySelectorAll('.split-head img,footer img'))logo.src=publicLogo()
  for(const name of ['hot','on-hot','brand','deep','tint','selected'])html.style.removeProperty('--'+name)
  if(!/^[\da-f]{6}$/i.test(accent)||accent.toLowerCase()==='ff501c')return

  // The chosen hue has separate variants for small labels, fills and the arrow on the main button.
  const rgb=accent.match(/../g).map(pair=>parseInt(pair,16))
  const mix=(from,to,amount)=>from.map((c,i)=>Math.round(c+(to[i]-c)*amount))
  const light=[255,255,255],black=[0,0,0]
  function luminance(colors){
    const [r,g,b]=colors.map(c=>c/255).map(c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4)
    return .2126*r+.7152*g+.0722*b
  }
  function adjust(background,ratio,lighten){
    const base=luminance(background)+.05
    for(let step=0;step<=100;step++){
      const color=mix(rgb,lighten?light:black,step/100)
      const contrast=(luminance(color)+.05)/base
      if((lighten?contrast:1/contrast)>=ratio)return color
    }
    return lighten?light:black
  }
  const tint=mix(dark?[24,24,25]:light,rgb,dark ? 0.14 : 0.095)
  const colors={
    tint,hot:adjust(dark?[36,36,37]:[242,242,239],3,dark),
    'on-hot':adjust(dark?[220,220,217]:[54,54,52],3,!dark),
    brand:adjust(tint,4.65,dark),deep:adjust(tint,6,dark),selected:adjust(tint,3,dark)
  }
  for(const [name,value] of Object.entries(colors))html.style.setProperty('--'+name,'rgb('+value.join(',')+')')
}
const previewParams=new URLSearchParams(location.search)
previewAppearance(previewParams.get('theme'),previewParams.get('accent')||'')
if(parent!==window)window.addEventListener('message',e=>{
  if(e.source!==parent||e.data?.type!=='public-appearance'||typeof e.data.accent!=='string')return
  previewAppearance(e.data.theme,e.data.accent)
})
