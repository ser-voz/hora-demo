const params=new URLSearchParams(location.search)
params.set('large','1')
document.querySelector('iframe').src='index.html?'+params+location.hash
