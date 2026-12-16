'use strict'
const refusals={
  signup:L.thisAccountHasAlreadyCreatedOrJoined,
  recovery:L.recoveryError,
  register:L.weCouldntVerifyYourAccountCheckYour,
  verify:L.verifyAgain,
  signin:L.weCouldntVerifyYourAccountCheckYour,
  terms:L.theTermsHaveChangedReviewTheCurrent,
  client:L.thisClientWasEditedByAColleague,
  erasure:L.thisReviewIsBlockedCheckTheClients,
  serviceForm:L.serviceDetailsChangedReopenTheServiceBefore,
  memberForm:L.theInvitationIsUnavailableCheckYourTeam,
  staffForm:L.theSpecialistsProfileChangedReopenItBefore,
  placeForm:L.theTimeZoneCannotChangeWhileThere,
  hoursForm:L.theScheduleChangedReopenTheLatestHours,
  eventFilter:L.theJournalIsTemporarilyUnavailableTryAgain,
  pageForm:L.thePageHasChangedReopenTheEditor,
  addressForm:L.thisAddressIsAlreadyTakenTryAnother,
  templateForm:L.thisTemplateChangedElsewhereYourEditsAre,
  businessForm:L.theBusinessChangedReopenSettingsBeforeSaving,
  accountForm:L.weCouldNotUpdateYourAccountTry
}
const pageStates={published:L.published,draft:L.notPublished,review:L.inReview,required:L.reviewRequired}
const web={state:'published',base:'b-87dbbc11934548f88a7fa9ff07db277e',slug:'juniper-studio',
  title:studio.name,about:{en:{name:studio.name,short:'Cuts, color and styling in East Austin and South Congress.',long:'A neighborhood studio for lived-in color, precision cuts and everyday hair care.'}},
  email:'hello@example.com',phone:'+15125550108',website:'https://juniper.example.com',photos:[],
  gallery:true,captions:true,servicePhotos:true,services:activeServices().map(s=>s.id),staff:specialties().map(p=>p.id),locations:places.map(p=>p.id)}
const accountNames={}
const myName=()=>accountNames[ui.role]||me().name
const authTitles={signin:L.welcomeBack,register:L.createIdentity,recovery:L.resetPassword,sent:L.emailSent,signup:L.createYourBusiness,terms:legal.reacceptTitle,closed:L.businessClosed,erased:L.businessErased,verify:L.verifyYourEmail}
const businessTypes=[['beauty_hair',L.beautyHair],['barber',L.barber],['nails_lashes',L.nailsLashes],['fitness',L.fitness],['education_tutoring',L.educationTutoring],['coaching_consulting',L.coachingConsulting],['other',L.other]]
function authPage(){
  const page=ui.auth
  const link=(path,label)=>`<a href="https://hora.biz/${path}" target="_blank" rel="noopener">${label}</a>`
  const terms=legal.acceptTerms.replace('**Terms of Service**',link('terms',L.termsOfService)).replace('**Data Processing Agreement**',link('dpa',legal.dpa))
  let body=''
  if(page==='signin'||page==='register')body=(page==='signin'?hint(L.signInToYourWorkspace):hint(L.oneBusinessPerAccount))+
    field(L.emailAddress,'email','maya@example.com','email','readonly autocomplete="off"')+
    field(L.password,'password','demoonly','password','readonly autocomplete="off"')+
    (page==='signin'?submit(L.continueWithEmail,'signin')+`<div class="auth-actions">${btn(L.forgotPassword,'auth:recovery','text-btn')}${btn(L.createAccount,'auth:register','text-btn')}</div>`:submit(L.createAccount,'register')+btn(L.signIn,'auth:signin','text-btn'))
  if(page==='recovery')body=field(L.emailAddress,'email','maya@example.com','email','readonly autocomplete="off"')+submit(L.resetEmail,'recovery')+btn(L.signIn,'auth:signin','text-btn')
  if(page==='sent')body=hint(L.recoverySent)+primary(L.signIn,'auth:signin','back')
  if(page==='verify')body=hint(L.verificationSent)+submit(L.verified,'verify')+btn(L.resend,'resend','text-btn')+btn(L.signIn,'auth:signin','text-btn')
  if(page==='signup')body=hint(L.oneBusinessPerAccount+legal.nonMedicalNote.replace('{product}','Hora.biz'))+
    field(L.businessName,'name','','text',required)+
    select(L.businessType,'category',businessTypes,'beauty_hair','data-handle="category"')+`<div id="otherType" hidden>${field(L.otherBusinessType,'other','','text','maxlength="80"')}</div>`+
    select(L.howYouWork,'mode',[...Object.entries(modes),['hybrid',L.hybrid]],'hybrid')+
    select(L.timeZone,'zone',zones,studio.zone)+check('terms',terms)+submit(L.createAccount,'signup')+btn(L.signIn,'auth:signin','text-btn')
  if(page==='terms')body=hint(legal.reacceptBody.replace('{version}','1.0').replace('{product}','Hora.biz'))+check('terms',terms)+submit(legal.reacceptButton,'terms')+btn(legal.reacceptSignOut,'auth:signin','text-btn')
  if(page==='closed')body=hint(L.thePageIsHiddenAndEmailIs)+hint(L.recoverBefore+fullDate(30)+'. Your page will need a new review.')+primary(L.recoverBusiness,'recover','back')
  if(page==='erased')body=hint(L.theBusinessAndItsDataAreNo)+btn(L.resetDemo,'reset')
  return `<main class="auth"><div class="mast"><img class="brand-img" src="${logoSource()}" alt="Hora.biz"><div class="grow"></div>${demoButton()}</div>
    <div class="scroller"><div class="auth-content"><h1>${authTitles[page]}</h1><form class="stack" id="${page}" autocomplete="off">${body}</form>
    <small>${L.localDemoSampleDataNoRealAccount}</small><div class="legal-links">${link('terms',legal.terms)}${link('privacy',legal.privacy)}</div></div></div></main>`
}
const configContent=()=>ui.page==='Settings'?settingsContent():publicEditorContent()
function configFrame(){
  const {items,active,body}=configContent()
  return `<div class="panes"><aside class="filters">${rows(items,([k,title,symbol])=>btn(icon(symbol,18)+title,'tab:'+k,'filter '+(active===k?'active':''),active===k?'aria-current="page"':''))}</aside>
    <div class="scroller config-scroll"><div class="editor">${body}</div></div></div>`
}
function switchConfigTab(key){
  const next=$('#app .filters [data-act="tab:'+key+'"]')
  if(!next||next.classList.contains('active'))return
  ui.tab=key
  // Keep the actual tab strip, its focus and its horizontal scroll position.
  for(const button of $$('.filter',next.parentElement)){
    button.classList.toggle('active',button===next)
    if(button===next)button.setAttribute('aria-current','page')
    else button.removeAttribute('aria-current')
  }
  const scroller=$('#app .config-scroll')
  $('#app .section-sheet>.feedback')?.remove()
  scroller.innerHTML=`<div class="editor">${configContent().body}</div>`
  scroller.scrollTop=0
  templateExample()
  if(sm.matches)slideIn(scroller.firstElementChild,0,7)
}
function accountContent(){
  return `<form class="stack" id="accountForm"><div class="row">${avatar(me(),56)}<div class="v"><h3>${esc(myName())}</h3><small>${roles[ui.role]}</small></div></div>
    ${field(L.yourName,'name',myName(),'text',required)}<div class="row">${submit(L.saveChanges,'accountForm')}${btn(L.signOut,'auth:signin','btn danger-text')}</div></form>`
}
const templateKinds={confirmed:L.bookingConfirmation,moved:L.bookingRescheduled,cancelled:L.bookingCancelled}
function templateContent(){
  const key=(ui.templateLang||'en')+(ui.templateKind||'confirmed')
  return `<form id="templateForm" class="stack"><h2>${L.messageTemplates}</h2>${hint(L.messagesArePreparedInTheClientsLanguage)}
    ${pair(select(L.language,'lang',Object.entries(languages),ui.templateLang||'en','data-handle="template"'),select(L.bookingEvent,'kind',Object.entries(templateKinds),ui.templateKind||'confirmed','data-handle="template"'))}
    ${area(L.messageText,'message',studio.templates[key]||standardTemplates[ui.templateKind||'confirmed'],'required')}
    <div class="channel-row">${rows(['business','date','time','zone'],k=>btn('{'+k+'}','variable:'+k,'btn'))}</div>
    <div class="preview-box"><h4>${L.preview}</h4><p id="example"></p></div>
    <div class="row action-bar">${submit(L.saveTemplate,'templateForm')}${btn(L.restoreDefault,'restoreTemplate')}</div></form>`
}
function templateExample(){
  if($('#example'))$('#example').textContent=draftText($('#templateForm textarea').value,{day:3,start:900})
}
function businessContent(){
  const manual=studio.manual
  return `<form id="businessForm" class="stack"><h2>${L.businessDetails}</h2>
    ${field(L.businessName,'name',studio.name,'text',required)}${select(L.timeZone,'zone',zones,studio.zone)}
    ${select(L.defaultLanguage,'lang',Object.entries(languages),studio.lang)}
    ${heading(L.businessLanguages,rows(Object.entries(languages),([k,label])=>check('langs',label,k,studio.langs.includes(k))))}
    <div class="divider"></div><h3>${L.bookingRequests}</h3>
    ${toggle(L.confirmBookingsAutomatically,'auto',!manual,'data-handle="auto"')}
    <div id="manual" ${manual?'':'hidden'}>${hint(L.eachRequestHoldsATimeUntilYour)+toggle(L.clientsCanRescheduleConfirmedBookings,'selfMove',studio.selfMove)}</div>
    <div id="automatic" ${manual?'hidden':''}>${hint(L.newBookingsAreConfirmedImmediatelyEarlierRequests)}</div>
    <div class="action-bar">${submit(L.saveChanges,'businessForm')}</div></form>`
}
function settingsContent(){
  const list=[['appearance',L.appearance,'light'],['account',L.myAccount,'client'],['email',L.emailNotifications,'bell']]
  list.push(['business',L.business,'settings'])
  if(owner())list.push(['messages',L.messageTemplates,'book'],['closure',L.closeBusiness,'block'])
  const active=ui.tab||'appearance'
  const content={
    appearance:()=>appearancePanel()+`<section class="slab">${displaySettings()}</section>`,
    account:()=>accountContent()+heading('Google Calendar',googleRow(me())),
    business:()=>owner()?businessContent():heading(L.businessDetails,hint(esc(studio.name))+hint(esc(studio.zone))+hint(studio.langs.map(k=>languages[k]).join(' · '))),messages:templateContent,
    email:()=>`<h2>${L.emailNotifications}</h2>`+heading(L.yourTeam,hint(L.bookingUpdatesGoToEligibleTeamMembers))+heading(titles.Clients,hint(L.clientsWhoLeaveAnEmailReceiveBooking))+heading(titles.Requests,hint(L.pendingRequestsGetASeparateEmailVisit)),
    closure:()=>`<h2>${L.closeBusiness}</h2>`+heading(L.closeFor30Days,hint(L.hideThePublicPageAndStopEmails)+btn(L.closeBusiness,'closeBusiness','btn danger-text'))+heading(L.erasePermanently,hint(L.reviewAllOpenVisitsBeforeErasingYour)+btn(L.reviewErasure,'eraseBusiness','btn danger-text'))
  }
  return {items:list,active,body:content[active]()}
}
function publicationActions(){
  const live=web.state==='published',pending=web.state==='review'
  const next=pending?L.withdrawRequest:live||web.state==='required'?L.unpublish:L.publish
  return `<span class="status ${live?'confirmed':'request'}">${pageStates[web.state]}</span>`+(owner()?btn(next,'publish',next===L.publish?'btn primary':'btn'):'')
}
function publicEditorContent(){
  const items=[['texts',L.pageDetails,'edit'],['photos',L.photos,'system'],['layout',L.appearance,'tune'],['selection',L.shownOnPage,'list'],['address',L.pageAddress,'pin']]
  const active=ui.tab||'texts'
  const admin=editor()
  if(ui.previewColors&&admin){
    items.splice(3,0,['colors',L.pageColors,'light'])
    if(active==='colors')return {items,active,body:colorPreview()}
  }
  const tabs={
    texts:()=>fieldsByLanguage((k,main)=>{
      const v=web.about[k]||{}
      return field(L.displayName+languages[k],'title-'+k,v.name,'text',main?required:'maxlength="120"')+area(L.shortDescription,'short-'+k,v.short,(main?'required ':'')+'maxlength="500"')+area(L.about,'long-'+k,v.long,'maxlength="5000"')
    })+heading(L.publicContacts,field(L.email,'email',web.email,'email','maxlength="254"')+field(L.phone,'phone',web.phone,'tel')+field(L.website,'website',web.website,'url')),
    photos:()=>photoInput(web,false,true)+(!web.photos.length?empty(L.noPhotosYet,L.addTheFirstPhotoOfYourBusiness):''),
    layout:()=>toggle(L.photoGallery,'gallery',web.gallery)+toggle(L.photoCaptions,'captions',web.captions)+toggle(L.servicePhotos,'servicePhotos',web.servicePhotos),
    selection:()=>heading(titles.Services,chips(activeServices().filter(s=>s.visible),'services',web.services)||hint(L.noPublicServicesYet))+
      heading(L.specialists,chips(specialties().filter(p=>p.visible),'staff',web.staff)||hint(L.noPublicSpecialistsYet))+
      heading(titles.Locations,chips(places.filter(p=>p.status==='active'&&p.visible),'locations',web.locations)||hint(L.noPublicLocationsYet)),
    address:()=>heading(L.baseAddress,`<p class="draft">${web.base}.hora.biz</p>`+hint(L.thisAddressAlwaysStaysTheSame))+
      field(L.customAddress,'slug',web.slug,'text','minlength="3" maxlength="63"')+hint(L.theAddressEndsInHoraBizThe)
  }
  const form=active==='address'?'addressForm':'pageForm',edit=active==='address'?owner():admin
  const status=web.state==='review'?L.yourRequestIsInReviewChangesMay:web.state==='published'?L.savedChangesAreVisibleToClientsImmediately:web.state==='required'?L.unpublishThisPageBeforeSubmittingItFor:L.thisPageIsHiddenUntilItIs
  const body=`<h2>${items.find(t=>t[0]===active)[1]}</h2>${hint(status)}
    <form id="${form}"><fieldset class="stack" ${edit?'':'disabled'}>${tabs[active]()}</fieldset>${edit?'<div class="action-bar">'+submit(L.saveChanges,form)+'</div>':''}</form>`
  return {items,active,body}
}
function conditionalFields(el){
  const form=el.form||el.closest('fieldset')
  switch(el.dataset.handle){
    case 'price':
      for(const k of ['price','maxPrice']){
        const input=form.elements[k],hide=el.value==='none'||k==='maxPrice'&&el.value!=='range'
        input.disabled=hide;input.closest('label').hidden=hide
      }
      $('#prices').hidden=el.value==='none'
      break
    case 'meeting':{
      const input=form.elements.link
      input.required=el.checked;input.disabled=!el.checked;input.parentElement.hidden=!el.checked;break
    }
    case 'role':$('#scope').hidden=el.value!=='manager';break
    case 'source':$('.week-fields').hidden=el.value==='inherit';break
    case 'weekday':for(const i of $$('input[type=time]',el.closest('.day-line')))i.disabled=!el.checked;break
    case 'auto':$('#manual').hidden=el.checked;$('#automatic').hidden=!el.checked;break
    case 'category':$('#otherType').hidden=el.value!=='other';form.elements.other.required=el.value==='other';break
    case 'template':
      ui.templateLang=form.elements.lang.value;ui.templateKind=form.elements.kind.value
      render();break
    case 'photo':{
      const files=Array.from(el.files)
      const tile=el.closest('.photo-field')
      for(const img of $$('.new-photo img',tile))URL.revokeObjectURL(img.src)
      tile.querySelector('.image-pick').classList.remove('dropping')
      if(files.some(f=>!validPhoto(f))){
        el.value=''
        $('.new-photo',tile).replaceChildren()
        return refuse(L.chooseASupportedImageOfUpTo)
      }
      $('.new-photo',el.closest('.photo-field')).innerHTML=rows(files,f=>`<img src="${URL.createObjectURL(f)}" alt="">`)
      break
    }
  }
}
function handleBusiness(act,key){
  switch(act){
    case 'resend':if(!deny(L.recoveryError))toast(L.verificationSent);break
    case 'auth':closePanel();pageMemory.clear();ui.auth=key;render(true);break
    case 'account':navigate('Settings');ui.tab='account';render(true);break
    case 'tab':switchConfigTab(key);break
    case 'variable':{
      const field=$('#templateForm textarea')
      field.setRangeText('{'+key+'}',field.selectionStart,field.selectionEnd,'end')
      field.focus();templateExample();break
    }
    case 'restoreTemplate':
      if(!deny()){
        delete studio.templates[(ui.templateLang||'en')+(ui.templateKind||'confirmed')]
        saved(L.defaultRestored)
      }break
    case 'publish':{
      const pending=web.state==='review',newPage=web.state==='draft'
      const label=pending?L.withdrawRequest:newPage?L.submitForReview:L.unpublish
      const info=pending?L.youCanSubmitANewRequestWhen:newPage?L.thePageWillBePublicOnlyAfter:L.clientsWillLoseAccessImmediatelyPublishingAgain
      ask(label+'?',hint(info),'changeState',label,'',!newPage)
      break
    }
    case 'changeState':
      if(deny(L.thePageChangedReviewItsLatestVersion))break
      if(web.state==='draft'&&!web.about[studio.lang]?.short)return refuse(L.addADisplayNameAndAShort)
      web.state=web.state==='draft'?'review':'draft'
      saved(pageStates[web.state]);break
    case 'closeBusiness':
      ask(L.closeThisBusinessQuestion,hint(count(bookings.filter(outstanding).length,'unfinished booking')+' will stay on the calendar. Emails stop now. Recover within 30 days.'),'confirmClosure',L.closeBusiness);break
    case 'confirmClosure':
      if(!deny()){ui.auth='closed';me().connected=false;web.state='required';for(const p of staff)p.connected=false;saved(L.businessClosed)}break
    case 'recover':
      if(!deny(L.theRecoveryWindowHasEnded)){ui.auth=null;web.state='draft';navigate('Business page')}break
    case 'eraseBusiness':
      formPage(L.eraseThisBusinessQuestion,'eraseForm',hint(count(bookings.filter(isVisit).length,'booking')+' · '+count(clients.filter(c=>!c.erased).length,'client'))+
        hint(count(bookings.filter(outstanding).length,'unfinished booking'))+check('identity',L.iVerifiedTheBusinessOwnersIdentity)+check('scope',L.iConfirmTheScopeAllBusinessData),L.erasePermanently);break
    default:return false
  }
  return true
}
function saveBusiness(id,d){
  const text=k=>d.get(k)?.trim()||''
  if(['recovery','register','verify'].includes(id)){
    ui.auth={recovery:'sent',register:'verify',verify:'signup'}[id]
    render(true)
  }else if(id==='signin'||id==='signup'||id==='terms'){
    if(id!=='signin'&&!d.has('terms'))return refuse(id==='terms'?L.acceptCurrentTerms:legal.acceptTermsRequired)
    ui.role='owner'
    if(id==='signup'){
      if(text('category')==='other'&&/medical|doctor|clinic|dentist|health/i.test(text('other')))return refuse(legal.nonMedicalNote.replace('{product}','Hora.biz'))
      resetWorkspace()
      studio.name=text('name');studio.zone=text('zone');studio.mode=text('mode');studio.category=text('category');studio.manual=false
      places[0].zone=studio.zone
      ui.scene='empty'
    }
    ui.auth=null;switchScope('onsite');navigate('Calendar',true)
  }else if(id==='businessForm'){
    const lang=text('lang'),langs=d.getAll('langs')
    if(!langs.includes(lang))return refuse(L.enableTheDefaultLanguageFirst)
    if(text('zone')!==studio.zone&&bookings.some(b=>!here(b)&&!started(b)&&outstanding(b)))return refuse(L.moveOrCancelUpcomingOnlineAndAt)
    Object.assign(studio,{name:text('name'),zone:text('zone'),lang,langs,manual:!d.has('auto'),selfMove:d.has('selfMove')})
    saved(L.businessSettingsSaved)
  }else if(id==='accountForm'){
    accountNames[ui.role]=text('name');saved(L.nameSaved)
  }else if(id==='templateForm'){
    const value=text('message')
    if(!value||/[<>{}]|https?:|www\./i.test(value.replace(/\{(business|date|time|zone)\}/g,'')))return refuse(L.usePlainTextAndTheFourBooking)
    studio.templates[text('lang')+text('kind')]=value;saved(L.templateSaved)
  }else if(id==='eraseForm'){
    if(bookings.some(outstanding)||cases.some(k=>k.state!==L.erased))return refuse(L.resolveOutstandingBookingsAndPrivacyRequestsBefore)
    if(!d.has('identity')||!d.has('scope'))return refuse(L.verifyTheOwnerAndConfirmTheScope)
    resetWorkspace()
    ui.auth='erased';saved(L.businessErased)
  }else if(id==='addressForm'){
    const slug=text('slug')
    if(slug===web.slug)return saved(L.addressUnchanged)
    if(web.cooldown)return refuse(L.waitSevenDaysBeforeChangingThisAddress)
    if(slug&&(!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)||['api','robots','sitemap','manage','stop-emails','dpa','my','privacy','terms',web.base].includes(slug)))return refuse(L.thisAddressIsUnavailableUseLowercaseLetters)
    web.slug=slug;web.cooldown=true;saved(L.addressSaved)
  }else if(id==='pageForm'){
    if(!ui.tab||ui.tab==='texts'){
      const about={}
      for(const k of studio.langs){
        const name=text('title-'+k),short=text('short-'+k),long=text('long-'+k)
        if(!name&&!short&&!long&&k!==studio.lang)continue
        if(!name||!short||/[<>]/.test(name+short+long))return refuse(L.includeANameAndShortDescriptionIn)
        about[k]={name,short,long}
      }
      if(text('phone')&&!validPhone(text('phone'))||text('website')&&!/^https:\/\/[^#@ ]+$/i.test(text('website')))return refuse(L.checkThePhoneAndHTTPSWebsiteAddress)
      Object.assign(web,{title:about[studio.lang].name,about,email:text('email'),website:text('website'),phone:text('phone')})
    }else if(ui.tab==='photos'){
      if(web.photos.length-d.getAll('remove').length+d.getAll('upload').filter(f=>f.name).length>20)return refuse(L.chooseUpTo20Photos)
      if(!attachPhoto(web,d,true))return
    }else if(ui.tab==='layout'){
      Object.assign(web,{gallery:d.has('gallery'),servicePhotos:d.has('servicePhotos'),captions:d.has('captions')})
    }else if(ui.tab==='selection')for(const key of ['services','staff','locations'])web[key]=ids(d,key)
    saved(L.pageSaved)
  }
}
