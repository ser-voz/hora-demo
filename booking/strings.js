'use strict'
// The three reviewed demo translations are independent of the page markup.
const languages={en:'English',uk:'Українська',ru:'Русский'}
let lang=Object.hasOwn(languages,new URLSearchParams(location.search).get('lang'))?new URLSearchParams(location.search).get('lang'):'en'
const localized=values=>values[Object.keys(languages).indexOf(lang)]
const studio={
  name:'Juniper Studio', phone:'+1 512 555 0108', email:'hello@example.com',
  site:'juniper.example.com', url:'https://hora.biz/juniper-studio', branches:['East 6th','South Congress']
}
// Optional public address labels from the two branches in the admin demo.
const branchAddresses=['608 E 6th St, Austin, TX 78701','1412 S Congress Ave, Austin, TX 78704']
const people=[
  ['Maya Chen','maya',['Creative director','Креативна директорка','Креативный директор'],540,1080],
  ['Jordan Ellis','jordan',['Hair stylist','Стиліст','Стилист'],540,1020],
  ['Ella Brooks','ella',['Colorist','Колористка','Колорист'],570,1080],
  ['Sam Ortiz','sam',['Hair stylist','Стиліст','Стилист'],540,1140],
  ['Lily Hart','grace',['Beauty specialist','Бʼюті-майстриня','Бьюти-мастер'],600,1140],
  ['Priya Nair','priya',['Hair stylist','Стилістка','Стилист'],540,1080],
].map(([name,file,role,start,end],id)=>({id,name,file,role,start,end,place:id===5?1:0}))
const groups=[
  ['Haircuts','Стрижки','Стрижки'],['Color','Фарбування','Окрашивание'],['Styling','Укладки','Укладки'],
  ['Treatments','Догляд','Уход'],['Brows & lashes','Брови та вії','Брови и ресницы']
]
const services=[
  [['Cut & blow dry','Стрижка й укладка','Стрижка и укладка'],0,60,85,[0,1,2,3,5]],
  [['Men’s haircut','Чоловіча стрижка','Мужская стрижка'],0,45,55,[0,1,3,5]],
  [['Full highlights','Мелірування','Мелирование'],1,120,220,[0,2,3,5]],
  [['Root touch-up','Фарбування коренів','Окрашивание корней'],1,90,110,[0,1,2,5]],
  [['Blowout','Укладка феном','Укладка феном'],2,60,65,[0,1,2,3,5]],
  [['Gloss & tone','Блиск і тонування','Блеск и тонирование'],3,60,75,[0,1,2,3,5]],
  [['Balayage','Балаяж','Балаяж'],1,150,245,[0,2,3,5]],
  [['Deep conditioning','Глибоке відновлення','Глубокое восстановление'],3,60,80,[0,1,2,3,5]],
  [['Bridal styling','Весільна зачіска','Свадебная причёска'],2,90,165,[0,2,3,5],'home'],
  [['Lash lift & tint','Ламінування й фарбування вій','Ламинирование и окрашивание ресниц'],4,75,95,[4]],
  [['Brow lamination','Ламінування брів','Ламинирование бровей'],4,60,85,[4]],
  [['Brow shaping','Корекція брів','Коррекция бровей'],4,30,40,[4]],
  [['Signature facial','Авторський догляд для обличчя','Авторский уход за лицом'],3,90,125,[4]],
  [['Silk press','Шовкове вирівнювання','Шёлковое выпрямление'],2,90,105,[1,2,3,5]],
  [['Fringe trim','Стрижка чубчика','Стрижка чёлки'],0,30,35,[0,1,2,3,5],'online'],
  [['Express facial','Експрес-догляд для обличчя','Экспресс-уход за лицом'],3,45,65,[4]]
].map(([name,group,minutes,price,staff,extra],id)=>({id,name,group,minutes,price,staff,extra}))
// A separate prototype fixture with eight branches. Missing portraits use initials.
const largeDemo=new URLSearchParams(location.search).get('large')!=='0'
if(largeDemo){
  studio.branches.push('Hyde Park','Westlake','Mueller','East Riverside','The Domain','Barton Hills')
  const extra=[
    ['Mia Reed','Nora Park','Tessa Lane','Ari Scott','Harper Kim','Lou Grant','Inez Young','Robin Carter','Amara Brooks','Cam Bell','Jules Ray','Sasha Hill','Alex Morgan','Ava Davis','Emery Hall'],
    ['Liv Gray','Jade Rose','Blair King'],
    ['Dylan Cruz','Sky Patel','Taylor Lin'],
    ['Kai Shaw','Max Jordan','Rowan Pike'],
    ['Rae Lewis','Casey Fox','Riley James'],
    ['Sage West','Quinn Lê','Noah Lima'],
    ['Jo Moore','Drew Rice','June Bell'],
    ['Isla Khan','Ellis Wood','Dana Blake']
  ]
  extra.forEach((names,place)=>names.forEach((name,index)=>{
    const id=people.length
    const model=people[[1,2,4][index%3]]
    people.push({...model,id,place,name,file:null})
    services.filter(a=>a.staff.includes(model.id)).forEach(a=>a.staff.push(id))
  }))
}
const studioImages='gallery/'
// Service IDs link a sample to the same approved image in the gallery (P42).
const photos=[
  ['gallery/balayage.webp',['Caramel balayage','Карамельний балаяж','Карамельный балаяж'],6],
  [studioImages+'hero.webp',['Reception at Juniper Studio','Рецепція Juniper Studio','Ресепшен Juniper Studio']],
  ['gallery/bridal.webp',['Bridal styling · Low bun','Весільна зачіска · Низький пучок','Свадебная укладка · Низкий пучок'],8],
  [studioImages+'lounge.webp',['The lounge','Зона відпочинку','Зона отдыха']],
  [studioImages+'consultation.webp',['Consultation room','Кімната для консультацій','Комната консультаций']],
  ['gallery/copper.webp',['Copper blowout','Мідна укладка','Медная укладка'],4],
  ['gallery/bob.webp',['Sleek bob','Гладке каре','Гладкое каре'],0],
  ['gallery/blonde.webp',['Champagne highlights','Мелірування шампань','Мелирование шампань'],2],
  ['gallery/studio-wide.webp',['Inside Juniper Studio','Інтер’єр Juniper Studio','Интерьер Juniper Studio']],
  ['gallery/juniper-cover.webp',['Chestnut waves in the afternoon sun','Каштанові хвилі на сонці','Каштановые волны на солнце']]
]
// Same catalog in every study. In C each interior is paired with a detail.
const coverAlbums={split:[0,1,3,4],panorama:[8,0,1,3,4],album:[1,0,8,2,4,5],cover:[9,8,1,3,4],overview:[1,8,0,3,4],cards:[1,8,0,3,4]}
const layoutName=(name,fallback='split')=>Object.hasOwn(coverAlbums,name)?name:fallback
const copy={
  openAdmin:['Open admin demo','Відкрити демо адмінки','Открыть демо админки'],
  sampleOnly:['Demo only. Use sample contact details.','Демо. Вкажіть вигадані контакти.','Демо. Укажите вымышленные контакты.'],
  compare:['Compare designs','Порівняти варіанти','Сравнить варианты'],
  split:['Split','Дві колонки','Две колонки'],panorama:['Panorama','Панорама','Панорама'],
  album:['Gallery','Галерея','Галерея'],
  cover:['Cover','Обкладинка','Обложка'],
  overview:['Profile','Профіль','Профиль'],
  cards:['Cards','Картки','Карточки'],
  sampleBusiness:['Example business','Приклад бізнесу','Пример бизнеса'],
  salon:['Hair salon','Салон','Салон'],fitness:['Fitness','Фітнес','Фитнес'],
  meetTeam:['Meet the team','Наші майстри','Наши мастера'],
  desktopView:['Desktop','Комп’ютер','Компьютер'],phoneView:['Phone','Телефон','Телефон'],
  lightView:['Light','Світла','Светлая'],darkView:['Dark','Темна','Тёмная'],
  portfolio:['Portfolio','Портфоліо','Портфолио'],
  selectMany:['Select all that apply.','Можна вибрати кілька варіантів.','Можно выбрать несколько вариантов.'],
  largeTeam:['Large team · 8 locations','Велика команда · 8 локацій','Большая команда · 8 локаций'],
  smallTeam:['Small team · 2 locations','Мала команда · 2 локації','Маленькая команда · 2 локации'],
  findPerson:['Search by name or specialty','Ім’я або спеціалізація','Имя или специализация'],
  findPlace:['Search locations','Знайти локацію','Найти филиал'],
  showTeam:['View all specialists','Усі майстри','Все мастера'],
  placeCount:['locations','локацій','филиалов'],
  placeCountFew:['locations','локації','филиала'],
  placeCountOne:['location','локація','филиал'],
  noMatch:['No matches. Try a different name.','Збігів немає. Спробуйте інший запит.','Совпадений нет. Попробуйте другой запрос.'],
  reselect:['Your specialist doesn’t work here. We switched to Anyone.','Ваш майстер тут не працює. Обрано будь-якого майстра.','Ваш мастер здесь не работает. Выбран любой свободный мастер.'],
  intro:['Haircuts, color and styling in Austin, TX.','Стрижки, фарбування й укладки в Остіні, Техас.','Стрижки, окрашивание и укладки в Остине, Техас.'],
  aboutText:['A neighborhood studio for lived-in color, precision cuts and everyday hair care.','Студія поруч із домом. Природні відтінки, точні стрижки та щоденний догляд за волоссям.','Студия рядом с домом. Естественные оттенки, точные стрижки и повседневный уход за волосами.'],
  services:['Services','Послуги','Услуги'],team:['Team','Команда','Команда'],about:['About','Про нас','О нас'],
  hours:['Opening hours','Години роботи','Часы работы'],contacts:['Contact','Контакти','Контакты'],locations:['Locations','Локації','Локации'],
  share:['Share','Поділитися','Поделиться'],copyLink:['Copy link','Скопіювати посилання','Скопировать ссылку'],copied:['Link copied','Посилання скопійовано','Ссылка скопирована'],
  allPhotos:['See all photos','Усі фото','Все фото'],photos:['Photos','Фото','Фото'],language:['Language','Мова','Язык'],
  prev:['Previous','Назад','Назад'],next:['Next','Далі','Дальше'],close:['Close','Закрити','Закрыть'],back:['Back','Назад','Назад'],
  open:['Open now','Відчинено','Открыто'],closes:['Closes at {time}','До {time}','До {time}'],closed:['Closed','Зачинено','Закрыто'],
  location:['Location','Локація','Локация'],
  bookNow:['Book now','Записатися','Записаться'],book:['Book','Записатися','Записаться'],request:['Send request','Надіслати запит','Отправить заявку'],
  manual:['The studio will confirm your request.','Студія підтвердить ваш запит.','Студия подтвердит вашу заявку.'],
  auto:['Instant confirmation','Миттєве підтвердження','Мгновенное подтверждение'],
  serviceTitle:['Choose services','Оберіть послуги','Выберите услуги'],proTitle:['Choose a specialist','Оберіть майстра','Выберите мастера'],
  timeTitle:['Choose a time','Оберіть час','Выберите время'],detailsTitle:['Your details','Ваші дані','Ваши данные'],
  specialist:['Specialist','Майстер','Мастер'],time:['Time','Час','Время'],details:['Details','Дані','Данные'],
  any:['Anyone','Будь-який майстер','Любой мастер'],widest:['See all available times','Усі доступні години','Все доступные часы'],
  change:['Change','Змінити','Изменить'],add:['Add','Додати','Добавить'],remove:['Remove','Прибрати','Убрать'],
  where:['Where would you like your appointment?','Де вам зручно?','Где вам удобно?'],home:['At your address','За вашою адресою','По вашему адресу'],online:['Online','Онлайн','Онлайн'],
  limitFive:['Up to five services per visit.','До п’яти послуг за візит.','До пяти услуг за визит.'],
  oneOnline:['Online appointments are booked separately.','Онлайн-візити оформлюються окремо.','Онлайн-визиты оформляются отдельно.'],
  notHere:['These services aren’t all available here.','Тут доступні не всі вибрані послуги.','Здесь доступны не все выбранные услуги.'],
  visit:['Your visit','Ваш візит','Ваш визит'],total:['Total','Разом','Итого'],continue:['Continue','Продовжити','Продолжить'],
  hr:['hr','год','ч'],min:['min','хв','мин'],empty:['Select a service to get started.','Спершу оберіть послугу.','Сначала выберите услугу.'],
  calendar:['Calendar','Календар','Календарь'],zone:['Time zone','Часовий пояс','Часовой пояс'],today:['Today','Сьогодні','Сегодня'],
  morning:['Morning','Ранок','Утро'],afternoon:['Afternoon','День','День'],evening:['Evening','Вечір','Вечер'],
  noTimes:['No times available on this day','На цей день немає вільного часу','На этот день нет свободного времени'],
  findNext:['Next available day','Наступний вільний день','Ближайший свободный день'],
  taken:['Someone just booked this time. Choose another time.','Цей час щойно зайняли. Оберіть інший.','Это время только что заняли. Выберите другое.'],
  required:['Enter your full name.','Введіть ім’я та прізвище.','Введите имя и фамилию.'],name:['Full name','Ім’я та прізвище','Имя и фамилия'],
  phone:['Phone number','Телефон','Телефон'],prefix:['Country code','Код країни','Код страны'],email:['Email','Електронна пошта','Электронная почта'],
  badPhone:['Check your phone number and country code.','Перевірте номер телефону й код країни.','Проверьте номер телефона и код страны.'],
  badEmail:['Check your email address.','Перевірте адресу пошти.','Проверьте адрес почты.'],
  optional:['optional','необов’язково','необязательно'],remember:['Remember me on this device','Запам’ятати мене на цьому пристрої','Запомнить меня на этом устройстве'],
  storage:['This browser couldn’t save your details.','Браузер не зміг зберегти ваші дані.','Браузер не смог сохранить ваши данные.'],
  policy:['Cancellation policy','Правила скасування','Правила отмены'],
  policyCopy:['You can cancel online up to 24 hours before your visit. After that, contact the studio.','Можна скасувати онлайн щонайменше за 24 години до візиту. Пізніше зверніться до студії.','Отменить запись онлайн можно за 24 часа до визита или раньше. Позже свяжитесь со студией.'],
  pendingCopy:['You can cancel a pending request until the studio responds.','Запит можна скасувати до відповіді студії.','Заявку можно отменить, пока студия не ответила.'],
  onlineCopy:['After confirmation, the meeting link will be on your booking page and in your email if you add one.','Після підтвердження посилання на зустріч буде на сторінці запису та в листі, якщо ви вкажете пошту.','После подтверждения ссылка на встречу появится на странице записи и в письме, если укажете почту.'],
  address:['Service address','Адреса візиту','Адрес визита'],street:['Street address','Вулиця й будинок','Улица и дом'],apt:['Apt. or unit','Квартира','Квартира'],
  city:['City','Місто','Город'],state:['State','Штат','Штат'],zip:['ZIP code','Індекс','Индекс'],notes:['Access notes','Як потрапити','Как попасть'],
  badAddress:['Check the US address and 5-digit ZIP code.','Перевірте адресу у США та індекс із 5 цифр.','Проверьте адрес в США и индекс из 5 цифр.'],
  sent:['Request sent','Запит надіслано','Заявка отправлена'],booked:['You are booked','Вас записано','Вы записаны'],manage:['Manage booking','Керувати записом','Управление записью'],
  deadline:['Your time is on hold until {date}. {business} still needs to confirm your visit.','Час зарезервовано до {date}. Очікуйте на підтвердження від {business}.','Время зарезервировано до {date}. Дождитесь подтверждения от {business}.'],
  confirmed:['Confirmed','Підтверджено','Подтверждено'],pending:['Awaiting confirmation','Очікує підтвердження','Ждёт подтверждения'],
  another:['Book another appointment','Записатися ще','Записаться ещё'],business:['Back to studio','До студії','К студии'],
  reschedule:['Reschedule','Перенести','Перенести'],move:['Confirm new time','Підтвердити новий час','Подтвердить новое время'],
  moved:['Visit rescheduled','Візит перенесено','Визит перенесён'],oldTime:['Current time','Поточний час','Текущее время'],newTime:['New time','Новий час','Новое время'],
  cancel:['Cancel booking','Скасувати запис','Отменить запись'],cancelQuestion:['Cancel this visit?','Скасувати цей візит?','Отменить этот визит?'],
  keep:['Keep booking','Залишити запис','Оставить запись'],cancelled:['Booking cancelled','Запис скасовано','Запись отменена'],
  cancelInfo:['This will release the time for all services in this visit.','Час усіх послуг цього візиту звільниться.','Время всех услуг этого визита освободится.'],
  locked:['Contact the studio to reschedule this visit.','Щоб перенести візит, зверніться до студії.','Чтобы перенести визит, свяжитесь со студией.'],
  cutoff:['Contact the studio to make changes to this visit.','Для змін зверніться до студії.','Для изменений свяжитесь со студией.'],
  join:['Join meeting','Приєднатися до зустрічі','Войти во встречу'],
  hidden:['Page not found','Сторінку не знайдено','Страница не найдена'],checkLink:['Check the link and try again.','Перевірте посилання та спробуйте ще раз.','Проверьте ссылку и попробуйте снова.'],
  unavailable:['Online booking is unavailable right now. Contact the studio to book.','Онлайн-запис зараз недоступний. Зверніться до студії.','Онлайн-запись сейчас недоступна. Свяжитесь со студией.'],
  edit:['Edit','Змінити','Изменить'],preview:['Demo','Демо','Демо'],mode:['Confirmation','Підтвердження','Подтверждение'],ask:['Manual','Вручну','Вручную'],instant:['Automatic','Автоматично','Автоматически'],
  demoManage:['Email link · confirmed visit','З листа · підтверджений візит','Из письма · подтверждённый визит'],
  demoLocked:['Reschedule by studio only','Переносить лише студія','Переносит только студия'],
  demoStop:['Email link · stop emails','З листа · відписатися','Из письма · отписаться'],
  demoNoTimes:['Day without times','День без вільних годин','День без свободного времени'],
  demoTaken:['Time taken on submit','Час зайняли під час запису','Время заняли при отправке'],
  demoHidden:['Hidden or unpublished','Прихована або не опублікована','Скрыта или не опубликована'],
  demoLimit:['Monthly limit reached','Місячний ліміт вичерпано','Месячный лимит исчерпан'],
  reset:['Restart demo','Почати спочатку','Начать сначала']
}
// A second example for the same layouts. Keep the scheduling and booking fixtures intact.
const fitnessDemo=new URLSearchParams(location.search).get('business')==='fitness'
if(fitnessDemo){
  Object.assign(studio,{
    name:'Northline Pilates & Strength Training Studio',site:'northline.example.com',
    email:'hello@northline.example.com',url:'https://hora.biz/northline'
  })
  copy.intro=['Private training in Austin, TX.','Персональні тренування в Остіні, Техас.','Персональные тренировки в Остине, Техас.']
  copy.aboutText=['One-on-one Pilates, strength and mobility sessions. We provide all equipment.',
    'Індивідуальні заняття з пілатесу, сили та рухливості. Усе обладнання є у студії.',
    'Персональные занятия по пилатесу, силе и подвижности. Всё оборудование есть в студии.']
  const coach=['Personal trainer','Персональний тренер','Персональный тренер']
  const instructor=['Pilates instructor','Інструктор з пілатесу','Инструктор по пилатесу']
  people.forEach(person=>person.role=person.id%2?coach:instructor)
  groups.splice(0,groups.length,['Pilates','Пілатес','Пилатес'],['Strength','Силові','Силовые'],
    ['Mobility','Рухливість','Подвижность'],['Mat work','На килимку','На коврике'],['Coaching','Коучинг','Коучинг'])
  const sessions=[
    ['Reformer Pilates','Пілатес на реформері','Пилатес на реформере'],
    ['Pilates fundamentals','Основи пілатесу','Основы пилатеса'],
    ['Full-body strength','Силове тренування','Силовая тренировка'],
    ['Strength assessment','Оцінка сили','Оценка силы'],
    ['Guided stretching','Розтяжка з тренером','Растяжка с тренером'],
    ['Core stability','Стабілізація корпусу','Стабилизация корпуса'],
    ['Personal training','Персональне тренування','Персональная тренировка'],
    ['Mat Pilates','Пілатес на килимку','Пилатес на коврике'],
    ['Mobility at home','Рухливість вдома','Подвижность дома'],
    ['Goal setting','Постановка цілей','Постановка целей'],
    ['Training plan','План тренувань','План тренировок'],
    ['Progress review','Огляд прогресу','Обзор прогресса'],
    ['Balance and control','Баланс і контроль','Баланс и контроль'],
    ['Upper body mobility','Рухливість плечей','Подвижность плеч'],
    ['Pilates check-in','Консультація з пілатесу','Консультация по пилатесу'],
    ['Mat fundamentals','Базові вправи','Базовые упражнения']
  ]
  services.forEach(service=>service.name=sessions[service.id])
  photos[1][1]=['Northline reception','Рецепція Northline','Ресепшен Northline']
  const floor=photos.push(['gallery/northline.webp',['Reformer studio','Зал з реформерами','Зал с реформерами']])-1
  for(const key of Object.keys(coverAlbums))coverAlbums[key]=[floor,1,3,4]
}
// Approved English v1 wording also used for uk / ru until legal supplies translations.
const legal={
  phoneNote:'{business} may contact you about this booking by phone, text or messenger apps.',
  apps:'How should {business} reach you? (optional)',
  consent:'I agree to receive texts from {business} at this number about this booking, including reminders and changes. Message and data rates may apply. I can book without agreeing. To stop texts, reply STOP or contact {business} at {businessPhoneOrEmail}.',
  rememberNote:'Your name, phone and email are saved on this device for up to 180 days for future bookings on {product}.',
  rememberApps:'Your name, phone, email and preferred contact apps are saved on this device for up to 180 days for future bookings on {product}.',
  rememberAddress:'Your name, phone, email and service address are saved on this device for up to 180 days for future bookings on {product}.',
  rememberBoth:'Your name, phone, email, service address and preferred contact apps are saved on this device for up to 180 days for future bookings on {product}.',
  clear:'Not you? Clear', cleared:'Saved details cleared from this device. Your booking is not affected.',
  access:"Gate code, parking, which door. Please don't include health information.",
  submit:'By selecting {action}, you agree to the {terms} and acknowledge the {privacy}.',
  privacy:'Privacy Policy',terms:'Terms',
  stopTitle:'Stop appointment emails?',
  stopBody:'This address will stop getting booking confirmations, changes and reminders from every business on {product}. Businesses can still call you, or text you if you agreed.',
  stop:'Stop emails',stopped:'Done. Appointment emails to this address are stopped. To book or change a visit, contact the business directly.'
}
const channels=[
  {label:'Text',glyph:'message'},
  {label:'WhatsApp',glyph:'delivered'},
  {label:'Telegram',glyph:'send'},
  {label:'Viber',glyph:'voice'}
]
const t=(key,args={})=>{
  const value=Object.hasOwn(legal,key)?legal[key]:localized(copy[key])
  const fields={business:studio.name,businessPhoneOrEmail:studio.phone,product:'Hora.biz',...args}
  return value.replace(/\{(\w+)\}/g,(_,field)=>fields[field])
}
