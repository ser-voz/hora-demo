'use strict'

// The tile crops the photo (cover), while the viewer fits the entire image (contain).
// Scale uniformly and animate the crop separately so portraits never stretch.
function photoStartFrame(tile,image){
  const thumb=$('img',tile)
  const mask=viewingWorks||pairedCover()?tile:tile.closest('.cover')
  const crop=mask.getBoundingClientRect()
  if(!thumb.naturalWidth||!crop.width||crop.bottom<=0||crop.top>=innerHeight)return
  const from=thumb.getBoundingClientRect()
  const to=image.getBoundingClientRect()
  if(!to.width||!to.height)return
  const ratio=thumb.naturalWidth/thumb.naturalHeight
  const width=Math.max(from.width,from.height*ratio),height=width/ratio
  const scale=width/Math.min(to.width,to.height*ratio)
  const [px,py]=getComputedStyle(thumb).objectPosition.split(' ').map(v=>parseFloat(v)/100)
  const x=from.left+(from.width-width)*px+width/2
  const y=from.top+(from.height-height)*py+height/2
  const inset=[to.height/2+(crop.top-y)/scale,to.width/2+(x-crop.right)/scale,
    to.height/2+(y-crop.bottom)/scale,to.width/2+(crop.left-x)/scale]
  const corners=getComputedStyle(mask).borderRadius.split(' ').map(v=>parseFloat(v)/scale+'px')
  return {
    transform:'translate('+(x-to.left-to.width/2)+'px,'+(y-to.top-to.height/2)+'px) scale('+scale+')',
    clipPath:'inset('+inset.map(v=>Math.max(0,v)+'px').join(' ')+' round '+corners.join(' ')+')'
  }
}

let photoMotion=[]
function clearPhotoMotion(){
  for(const animation of photoMotion)animation.cancel()
  photoMotion=[]
  layer.classList.remove('zooming','returning')
}
function returnToPhoto(tile){
  layer.close()
  tile?.focus({preventScroll:true})
}
function animatePhoto(returning){
  const tile=all(viewingWorks?'.work-grid .work-image':'.gallery button.photo')[photoIndex]
  const image=$('.photo-frame',layer).lastElementChild
  const start=!reduced.matches&&tile&&photoStartFrame(tile,image)
  if(!start){
    if(returning)returnToPhoto(tile)
    return
  }
  layer.classList.add('zooming')
  layer.classList.toggle('returning',returning)
  const timing={duration:returning?240:310,easing:'cubic-bezier(.32,.04,.18,1)',fill:'both'}
  const move=(node,frames)=>{
    const motion=node.animate(returning?frames.reverse():frames,timing)
    photoMotion.push(motion)
    return motion
  }
  const radius=getComputedStyle(image).borderRadius
  const zoom=move(image,[start,{transform:'translate(0,0) scale(1)',clipPath:'inset(0px round '+radius+')'}])
  move(tile,[{opacity:0},{opacity:0,offset:returning ? .2 : .8},{opacity:1}])
  for(const control of all('.dialog-title,figcaption,.photo-controls',layer)){
    move(control,[{opacity:0},{opacity:0,offset:returning ? .08 : .92},{opacity:1}])
  }
  zoom.onfinish=()=>{
    if(photoMotion[0]!==zoom)return
    const close=layer.classList.contains('returning')
    clearPhotoMotion()
    if(close)returnToPhoto(tile)
  }
}
function dismissLayer(){
  if(!layer.classList.contains('viewer'))return layer.close()
  if(layer.classList.contains('returning'))return
  if(photoMotion.length){
    layer.classList.add('returning')
    for(const animation of photoMotion)animation.reverse()
    return
  }
  // A quick close during a crossfade should return just the last photo.
  const frame=$('.photo-frame',layer)
  while(frame.childElementCount>1)frame.firstElementChild.remove()
  for(const animation of frame.lastElementChild.getAnimations())animation.finish()
  animatePhoto(true)
}
layer.addEventListener('cancel',event=>{
  if(!layer.classList.contains('viewer'))return
  event.preventDefault()
  dismissLayer()
})
layer.addEventListener('close',()=>{if(!layer.open)clearPhotoMotion()})
