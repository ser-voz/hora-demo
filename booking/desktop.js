
    // Keep the desktop layout in a narrow preview pane without resizing the page itself.
    const frame=document.querySelector('iframe')
    const params=new URLSearchParams(location.search)
    params.set('large','1')
    frame.src='index.html?'+params+location.hash
    function fit(){
      const width=Math.max(1200,innerWidth)
      const scale=innerWidth/width
      frame.style.width=width+'px'
      frame.style.height=Math.ceil(innerHeight/scale)+'px'
      frame.style.transform='scale('+scale+')'
    }
    window.addEventListener('resize',fit)
    fit()
  