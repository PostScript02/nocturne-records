/* ==========================================================================
   NOCTURNE RECORDS — APPLICATION LOGIC (ES6+, Vanilla JS)
   Версия с полной двусторонней локализацией (RU / EN):
1. [I18N]     Единый словарь I18N = { ru, en } и функции t() / locText()
                 вместо одностороннего MutationObserver.
2. [I18N]     Локализованы все статические элементы index.html (data-i18n*)
                 и все динамические данные: пластинки/треки Hero, товары,
                 SVG-обложки, полки, отзывы, 12 городов/районов/улиц,
                 корзина, форма заказа, валидация, тосты и aria-label.
3. [I18N]     Мгновенное переключение RU ↔ EN без перезагрузки страницы,
                 без остановки аудио и без потери состояния форм/корзины.
4. [НОВОЕ]    Web Audio API-движок (AudioEngine) с синтезом по жанрам:
                 4 переключаемые пластинки с треками в Hero + отрывки
                 в каталоге (строго один активный поток одновременно).
5. [ИЗМЕНЕНО] Цельный стилизованный курсор с мгновенным откликом (без lerp).
6. [ИЗМЕНЕНО] В ленте коллекций удалён перехват wheel — вертикальный
                 скролл страницы работает всегда.

   Разделы:
1.  Словарь локализации I18N (ru / en) и хелперы перевода
2.  Константы и локализованные данные (Hero, каталог, коллекции, отзывы, адреса)
3.  Генератор SVG-обложек
4.  Состояние приложения и вспомогательные функции
5.  Музыкальный движок на Web Audio API (без внешних аудиофайлов)
6.  Мгновенный цельный курсор
7.  Хедер и навигация
8.  Hero-проигрыватель с переключением пластинок и треков
9.  Каталог, фильтр (FLIP), сортировка, 3D-наклон и прослушивание
10. Горизонтальная лента коллекций (drag / кнопки / свайп, без wheel)
11. Анимации при скролле и параллакс «О бренде»
12. Отзывы
13. Корзина и форма оформления заказа (с каскадным адресом)
14. Формы контактов и подписки с валидацией
15. Применение языка и инициализация приложения
   ========================================================================== */

'use strict';

/* --------------------------------------------------------------------------
1. [I18N] СЛОВАРЬ ЛОКАЛИЗАЦИИ (RU / EN) И ХЕЛПЕРЫ ПЕРЕВОДА
   -------------------------------------------------------------------------- */

const LANG_KEY = 'nocturne_lang';

const I18N = {
  ru: {
    // <head> и мета
    'meta.title': 'NOCTURNE Records — Редкий винил для позднего вечера',
    'meta.description':
      'NOCTURNE Records — небольшая лавка и личная полка редкого винила: первые прессы, японские издания с obi и тихие тиражи для тех, кто слушает альбомы до конца.',

    // Навигация и шапка
    'nav.logoAria': 'NOCTURNE Records — на главную',
    'nav.mainAria': 'Основная навигация',
    'nav.catalog': 'Каталог',
    'nav.collections': 'Полки',
    'nav.about': 'О нас',
    'nav.reviews': 'Отзывы',
    'nav.contacts': 'Связаться',
    'header.cart': 'Корзина',
    'header.cartAria': 'Открыть корзину',
    'header.burgerAria': 'Открыть меню',
    'lang.switchAria': 'Переключить язык на английский',

    // Жанры и бейджи
    'genre.all': 'Все',
    'genre.jazz': 'Джаз',
    'genre.rock': 'Рок',
    'genre.electronic': 'Электроника',
    'genre.soul': 'Соул',
    'badge.rare': 'Редкость',
    'badge.limited': 'Тираж',

    // Hero
    'hero.eyebrow': '<span class="eyebrow__dot"></span>Частная полка · Прессы 1963–1994',
    'hero.title': 'Пластинки, которые<br /><em>хочется</em> дослушать',
    'hero.lead':
      'Первые тиражи, японские издания с&nbsp;родной obi-лентой и&nbsp;переиздания без лишнего глянца. Для тех вечеров, когда телефон уходит экраном вниз, а&nbsp;в&nbsp;комнате остаётся только лампа и&nbsp;ровный шорох дорожки.',
    'hero.ctaCatalog': 'Полистать каталог',
    'hero.ctaCollections': 'Заглянуть на полки',
    'hero.stat1Value': '180 г',
    'hero.stat1Label': 'плотная тихая масса',
    'hero.stat2Value': 'VG+ / NM',
    'hero.stat2Label': 'слушаем каждый диск лично',
    'hero.stat3Value': 'Без лишнего',
    'hero.stat3Label': 'только то, что взяли бы себе',
    'hero.turntableAria': 'Включить или поставить на паузу текущую пластинку',
    'hero.clickToListen': 'Нажми, чтобы послушать',
    'hero.deckAria': 'Выбор пластинки и трека',
    'hero.playAria': 'Включить отрывок',
    'hero.pauseAria': 'Поставить на паузу',
    'hero.listen': 'Слушать',
    'hero.pause': 'Пауза',
    'hero.prevRecordAria': 'Предыдущая пластинка',
    'hero.dotsAria': 'Переключение пластинок',
    'hero.dotAria': 'Пластинка {index}: {title}',
    'hero.nextRecordAria': 'Следующая пластинка',
    'hero.trackListAria': 'Треки текущей пластинки',
    'hero.soundNote':
      'Звук выключен, пока не нажмёшь Play. Отрывки синтезированы прямо в браузере (Web Audio API).',
    'hero.scroll': 'Ниже',
    'hero.albumMeta': '{genre} · {year} · {rpm} об/мин',
    'hero.labelBottom': 'СТОРОНА А · {genre} · {catalogNo}',
    'hero.tagSpinning': 'В эфире · {rpm} об/мин',
    'hero.tagPaused': 'На паузе · {rpm} об/мин',
    'hero.tagReady': 'Готова · {rpm} об/мин',

    // Каталог
    'catalog.kicker': '01 / Свежий завоз',
    'catalog.title': 'Что сейчас <em>на полке</em>',
    'catalog.desc':
      'Двенадцать пластинок из последней поездки. Каждую помыли, поставили на иглу от&nbsp;начала до&nbsp;конца и&nbsp;переложили в&nbsp;свежий антистатический пакет. Жми «Слушать» на любой карточке, чтобы поймать настроение.',
    'catalog.filterAria': 'Фильтр по жанру',
    'catalog.sortLabel': 'Порядок',
    'catalog.sortAria': 'Сортировать каталог',
    'catalog.sortFeatured': 'Как расставили мы',
    'catalog.sortPriceAsc': 'Сначала подешевле',
    'catalog.sortPriceDesc': 'Сначала самые редкие',
    'catalog.sortYearAsc': 'Сначала старые записи',
    'catalog.sortYearDesc': 'Сначала поздние годы',
    'catalog.resultCount': 'В подборке {count} {unit}',
    'catalog.hint': 'Поводи мышкой по обложке — она слегка наклонится',
    'catalog.previewAria': 'Послушать отрывок {title}',
    'catalog.addBtn': 'В корзину',
    'catalog.addedBtn': 'В корзине ✓',
    'svg.coverAria': 'Обложка {title}',

    // Полки (коллекции)
    'collections.kicker': '02 / Собраны по настроению',
    'collections.title': 'Тематические <em>полки</em>',
    'collections.navAria': 'Управление лентой коллекций',
    'collections.prevAria': 'Предыдущие полки',
    'collections.nextAria': 'Следующие полки',
    'collections.trackAria': 'Горизонтальная лента полок',
    'collections.caption':
      'Тяни ленту мышью, жми стрелки или листай пальцем — вертикальная прокрутка страницы работает как обычно',
    'collections.shelfLabel': 'Полка {index}',
    'collections.cta': 'Посмотреть пластинки',

    // О бренде
    'about.kicker': '03 / Кто мы вообще',
    'about.manifesto':
      '<span>«Не&nbsp;магазин,</span><span>а&nbsp;чьи-то любимые</span><span><em>пластинки</em>.»</span>',
    'about.sign': '— Начали в&nbsp;маленькой комнате с&nbsp;усилителем и&nbsp;двумя полками, 2021',
    'about.text1':
      'NOCTURNE вырос из обычной привычки: искать по&nbsp;барахолкам и&nbsp;небольшим европейским лавкам пластинки, которые не стыдно поставить друзьям в&nbsp;два часа ночи. Без витрин с&nbsp;сотнями случайных дисков, где&nbsp;нужное теряется за&nbsp;десятком шумных обложек.',
    'about.text2':
      'Пару раз в&nbsp;месяц мы перебираем частные коробки из&nbsp;Европы и&nbsp;Японии и&nbsp;оставляем совсем немного: старые моно-прессы, редкие двойники на&nbsp;45 оборотов и&nbsp;честные переиздания с&nbsp;аналоговой ленты. Если пластинка скучная или шуршит больше, чем&nbsp;поёт — она просто не попадает на&nbsp;сайт.',
    'about.text3':
      'Перед отправкой каждый диск проходит мойку и&nbsp;нормальное живое прослушивание. Внутри короба лежит короткая записка с&nbsp;реальным состоянием винила и&nbsp;конверта, а&nbsp;сам угол коробки усилен так, чтобы доехал даже через половину страны.',
    'about.metric1Label': 'дисков уже уехало в&nbsp;новые фонотеки',
    'about.metric2Label': 'города и&nbsp;страны, куда доезжали наши короба',
    'about.metric3Label': 'случайных релизов ради количества',

    // Отзывы
    'reviews.kicker': '04 / Из переписок',
    'reviews.title': 'Что пишут <em>после распаковки</em>',
    'reviews.desc':
      'Несколько строк от тех, кто уже ставил наши пластинки дома — вечером, без фона и&nbsp;спешки.',

    // Контакты и подписка
    'contacts.kicker': '05 / Найти конкретный диск',
    'contacts.title': 'Ищешь что-то <em>редкое?</em>',
    'contacts.lead':
      'Черкни название альбома или просто расскажи, что хочется послушать — поищем по&nbsp;знакомым архивам, снимем живое фото конверта при&nbsp;лампе и&nbsp;подскажем, стоит&nbsp;ли гоняться именно за&nbsp;этим прессом.',
    'contacts.nameLabel': 'Как зовут',
    'contacts.namePlaceholder': 'Лёша',
    'contacts.emailLabel': 'Почта для ответа',
    'contacts.emailPlaceholder': 'you@domain.com',
    'contacts.messageLabel': 'Что ищешь',
    'contacts.messagePlaceholder':
      'Например: японский пресс Miles Davis, год не важен, лишь бы конверт был живой...',
    'contacts.submit': 'Написать нам',
    'contacts.statusSuccess': 'Письмо у нас — заглянем в архив и ответим сегодня вечером.',

    'newsletter.kicker': 'Письмо раз в две недели',
    'newsletter.title': 'Новые поступления по пятницам',
    'newsletter.text':
      'Прилетает в&nbsp;22:00 — короткий список свежих пластинок до&nbsp;того, как&nbsp;они появятся на&nbsp;витрине. Без лишнего шума и&nbsp;скидочных баннеров.',
    'newsletter.emailPlaceholder': 'Твоя почта',
    'newsletter.emailAria': 'Email для подписки на новые поступления',
    'newsletter.submit': 'Подписаться',
    'newsletter.statusSuccess': 'Готово — следующее письмо прилетит в пятницу в 22:00.',

    'studio.emailLabel': 'Почта',
    'studio.visitLabel': 'Заглянуть послушать',
    'studio.visitValue': 'Москва, ул. Покровка, 28 · ср–вс, 14:00–23:00',
    'studio.telegramLabel': 'Telegram',

    // Футер
    'footer.tagline': 'Не магазин, а любимая полка. Редкий винил, который хочется крутить ночами.',
    'footer.navAria': 'Навигация в подвале',
    'footer.socialsAria': 'Социальные сети',
    'footer.releasesAria': 'Полка релизов',
    'footer.copyright': 'NOCTURNE Records. Портфолио-проект.',
    'footer.note': 'Сделано вручную · HTML / CSS / ES6+',

    // Корзина
    'cart.title': 'Стопка на вынос',
    'cart.closeAria': 'Закрыть корзину',
    'cart.shippingFreeEmpty': 'Бесплатно привезём заказы от {amount}',
    'cart.shippingPickup': 'Самовывоз из комнаты прослушивания — бесплатно',
    'cart.shippingQualified': 'Доставка за наш счёт — заказ уже набрал нужную сумму ✓',
    'cart.shippingRemaining': 'Ещё {amount} — и доставка будет бесплатной',
    'cart.emptyTitle': 'Пока пусто',
    'cart.emptyDesc':
      'Выбирай пластинки в каталоге — всё сохранится здесь, даже если закроешь вкладку.',
    'cart.remove': 'Убрать',
    'cart.removeAria': 'Убрать {title}',
    'cart.decAria': 'Уменьшить количество',
    'cart.incAria': 'Увеличить количество',
    'cart.shippingLabel': 'Доставка',
    'cart.shippingFree': 'Бесплатно',
    'cart.totalLabel': 'Итого',
    'cart.checkoutBtn': 'Оформить заказ',
    'cart.clearBtn': 'Убрать всё из корзины',

    // Оформление заказа
    'checkout.closeAria': 'Закрыть окно оформления',
    'checkout.kicker': 'Почти готово',
    'checkout.title': 'Оформление <em>заказа</em>',
    'checkout.demoNote':
      'Демо-режим для портфолио: деньги никуда не списываются, письма не уходят.',
    'checkout.step1': '1. Кому отдадим короб',
    'checkout.nameLabel': 'ФИО',
    'checkout.namePlaceholder': 'Дмитрий Волков',
    'checkout.phoneLabel': 'Телефон',
    'checkout.phonePlaceholder': '+7 (999) 123-45-67',
    'checkout.emailLabel': 'Эл. почта',
    'checkout.emailPlaceholder': 'dmitry@domain.com',
    'checkout.step2': '2. Как доставить',
    'checkout.deliveryCourier': 'Курьером',
    'checkout.deliveryCourierLong': 'Курьером до двери',
    'checkout.deliveryCourierDesc': '650 ₽ · от 15 000 ₽ бесплатно',
    'checkout.deliveryPickup': 'Самовывоз',
    'checkout.deliveryPickupLong': 'Самовывоз из комнаты прослушивания',
    'checkout.deliveryPickupDesc': 'Бесплатно · Покровка, 28',
    'checkout.deliveryPost': 'Почтой',
    'checkout.deliveryPostLong': 'Почтой в жёстком архивном коробе',
    'checkout.deliveryPostDesc': '450 ₽ · жёсткий короб',
    'checkout.pickupNote':
      '<strong>Ждём в комнате прослушивания:</strong> Москва, ул. Покровка, 28 (ср–вс, 14:00–23:00). Перед приездом можно спокойно прогнать пластинки на нашем вертаке.',
    'checkout.pickupAddress':
      'Москва, ул. Покровка, 28 (комната прослушивания, ср–вс 14:00–23:00)',
    'checkout.step3': '3. Куда везти',
    'checkout.cityLabel': 'Город',
    'checkout.cityPlaceholder': 'Выберите город',
    'checkout.districtLabel': 'Район',
    'checkout.districtWaitCity': 'Сначала выберите город',
    'checkout.districtPlaceholder': 'Выберите район',
    'checkout.streetLabel': 'Улица',
    'checkout.streetWaitDistrict': 'Сначала выберите район',
    'checkout.streetPlaceholder': 'Выберите улицу',
    'checkout.houseLabel': 'Дом',
    'checkout.housePlaceholder': '14 к. 2',
    'checkout.apartmentLabel': 'Квартира',
    'checkout.postalLabel': 'Индекс',
    'checkout.postalOptional': 'Необязательно',
    'checkout.postalPostHint': 'Желательно для отделения почты (6 цифр)',
    'checkout.step4': '4. Оплата и пара слов курьеру',
    'checkout.paymentCard': 'Картой онлайн',
    'checkout.paymentCardDesc': 'Сразу закрепим пластинки за тобой',
    'checkout.paymentCash': 'При получении',
    'checkout.paymentCashDesc': 'Картой или наличными курьеру',
    'checkout.commentLabel': 'Комментарий курьеру',
    'checkout.commentPlaceholder':
      'Код домофона, удобное окно вечером или просьба не звонить в дверь...',
    'checkout.submit': 'Подтвердить заказ',
    'checkout.submitting': 'Откладываем пластинки...',
    'checkout.summaryShipping': 'Доставка ({method})',
    'checkout.summaryTotal': 'Итого к оплате',

    // Подтверждение заказа
    'checkout.successKicker': 'Всё зафиксировали',
    'checkout.successTitle': 'Пластинки <em>отложены</em>',
    'checkout.successThanks': 'Спасибо,',
    'checkout.successOrderNumLabel': 'Номер заказа —',
    'checkout.successCopyLabel': 'Копия улетела бы на',
    'checkout.successDemoTail': '(демо-заглушка).',
    'checkout.detailDelivery': 'Доставка:',
    'checkout.detailAddress': 'Куда:',
    'checkout.detailPayment': 'Оплата:',
    'checkout.detailComment': 'Комментарий:',
    'checkout.successDone': 'Вернуться к пластинкам',
    'addr.districtSuffix': '{district} р-н',
    'addr.housePrefix': 'д. {house}',
    'addr.aptPrefix': 'кв. {apartment}',

    // Тосты
    'toast.audioUnsupported': 'Браузер не поддерживает Web Audio API.',
    'toast.preview': 'Отрывок: «{title}»',
    'toast.shelfOpened': 'Открыта полка «{title}»',
    'toast.addedToCart': 'Добавили «{title}»',
    'toast.cartCleared': 'Корзину очистили',
    'toast.checkFields': 'Проверь отмеченные поля в форме',
    'toast.orderAccepted': 'Заказ {orderNum} принят',
    'toast.contactSent': 'Запрос отправлен',
    'toast.subscribed': 'Добавили в список рассылки',

    // Ошибки валидации
    'error.orderName': 'Напиши, пожалуйста, имя и фамилию.',
    'error.orderPhone': 'Похоже, в номере ошибка. Пример: +7 (999) 123-45-67.',
    'error.orderEmail': 'Проверь почту — туда улетит номер заказа.',
    'error.deliveryMethod': 'Выбери, как тебе удобнее забрать заказ.',
    'error.paymentMethod': 'Отметь способ оплаты.',
    'error.orderCity': 'Выбери город, иначе непонятно, куда везти.',
    'error.orderDistrict': 'Выбери район для этого города.',
    'error.orderDistrictNeedCity': 'Сначала укажи город.',
    'error.orderStreet': 'Выбери улицу из списка этого района.',
    'error.orderStreetNeedDistrict': 'Сначала выбери район.',
    'error.orderHouse': 'Укажи номер дома.',
    'error.orderPostal': 'Индекс — это ровно 6 цифр.',
    'error.contactName': 'Как к тебе обращаться? Хватит и имени.',
    'error.contactEmail': 'Проверь почту — кажется, в адресе опечатка.',
    'error.contactMessage': 'Напиши пару слов о пластинке или вопросе.',
    'error.newsletterEmail': 'Проверь, точно ли правильно написан email.',
  },

  en: {
    // <head> and meta
    'meta.title': 'NOCTURNE Records — Rare Vinyl for Late Evenings',
    'meta.description':
      'NOCTURNE Records — a small shop and personal shelf of rare vinyl: first pressings, Japanese editions with obi, and quiet runs for those who listen to albums all the way through.',

    // Navigation and header
    'nav.logoAria': 'NOCTURNE Records — home',
    'nav.mainAria': 'Main navigation',
    'nav.catalog': 'Catalog',
    'nav.collections': 'Shelves',
    'nav.about': 'About',
    'nav.reviews': 'Reviews',
    'nav.contacts': 'Contact',
    'header.cart': 'Cart',
    'header.cartAria': 'Open cart',
    'header.burgerAria': 'Open menu',
    'lang.switchAria': 'Switch language to Russian',

    // Genres and badges
    'genre.all': 'All',
    'genre.jazz': 'Jazz',
    'genre.rock': 'Rock',
    'genre.electronic': 'Electronic',
    'genre.soul': 'Soul',
    'badge.rare': 'Rare',
    'badge.limited': 'Limited',

    // Hero
    'hero.eyebrow': '<span class="eyebrow__dot"></span>Private shelf · Pressings 1963–1994',
    'hero.title': 'Records you<br /><em>actually</em> finish',
    'hero.lead':
      'First pressings, Japanese editions with original obi strips, and honest reissues without the gloss. For evenings when the phone stays face-down and only a warm lamp and steady groove fill the room.',
    'hero.ctaCatalog': 'Browse catalog',
    'hero.ctaCollections': 'Explore shelves',
    'hero.stat1Value': '180 g',
    'hero.stat1Label': 'heavyweight quiet vinyl',
    'hero.stat2Value': 'VG+ / NM',
    'hero.stat2Label': 'every disc play-graded by us',
    'hero.stat3Value': 'No filler',
    'hero.stat3Label': 'only what we’d keep ourselves',
    'hero.turntableAria': 'Play or pause current record',
    'hero.clickToListen': 'Click to listen',
    'hero.deckAria': 'Record and track selector',
    'hero.playAria': 'Play preview',
    'hero.pauseAria': 'Pause preview',
    'hero.listen': 'Listen',
    'hero.pause': 'Pause',
    'hero.prevRecordAria': 'Previous record',
    'hero.dotsAria': 'Switch records',
    'hero.dotAria': 'Record {index}: {title}',
    'hero.nextRecordAria': 'Next record',
    'hero.trackListAria': 'Current record tracks',
    'hero.soundNote':
      'Sound stays muted until you hit Play. Previews are synthesized right in your browser (Web Audio API).',
    'hero.scroll': 'Scroll',
    'hero.albumMeta': '{genre} · {year} · {rpm} RPM',
    'hero.labelBottom': 'SIDE A · {genre} · {catalogNo}',
    'hero.tagSpinning': 'Now spinning · {rpm} RPM',
    'hero.tagPaused': 'Paused · {rpm} RPM',
    'hero.tagReady': 'Ready · {rpm} RPM',

    // Catalog
    'catalog.kicker': '01 / Fresh drop',
    'catalog.title': 'What’s on <em>the shelf</em>',
    'catalog.desc':
      'Twelve records from our latest crate dig. Each one cleaned, play-tested start to finish, and slipped into a fresh anti-static sleeve. Hit “Listen” on any card to catch the mood.',
    'catalog.filterAria': 'Filter by genre',
    'catalog.sortLabel': 'Sort by',
    'catalog.sortAria': 'Sort catalog',
    'catalog.sortFeatured': 'Staff order',
    'catalog.sortPriceAsc': 'Price: low to high',
    'catalog.sortPriceDesc': 'Rarest first',
    'catalog.sortYearAsc': 'Oldest pressings',
    'catalog.sortYearDesc': 'Later years first',
    'catalog.resultCount': '{count} {unit} on display',
    'catalog.hint': 'Hover over a sleeve — it tilts softly toward you',
    'catalog.previewAria': 'Listen to preview of {title}',
    'catalog.addBtn': 'Add to cart',
    'catalog.addedBtn': 'In cart ✓',
    'svg.coverAria': 'Cover of {title}',

    // Shelves (collections)
    'collections.kicker': '02 / Grouped by mood',
    'collections.title': 'Curated <em>shelves</em>',
    'collections.navAria': 'Shelf carousel controls',
    'collections.prevAria': 'Previous shelves',
    'collections.nextAria': 'Next shelves',
    'collections.trackAria': 'Horizontal shelf strip',
    'collections.caption':
      'Drag the strip, tap the arrows, or swipe — normal page scrolling works just as expected',
    'collections.shelfLabel': 'Shelf {index}',
    'collections.cta': 'View records',

    // About
    'about.kicker': '03 / Who we are',
    'about.manifesto':
      '<span>“Not a store,</span><span>just someone’s favorite</span><span><em>records</em>.”</span>',
    'about.sign': '— Started in a small room with one amp and two shelves, 2021',
    'about.text1':
      'NOCTURNE grew out of a simple habit: hunting flea markets and tiny European shops for records you’d genuinely want to spin for friends at two in the morning. No crowded walls of random discs where the good stuff gets buried under loud sleeves.',
    'about.text2':
      'A couple of times a month we sort through private crates from Europe and Japan and keep only a handful: vintage mono pressings, rare 45-RPM doubles, and honest all-analog reissues. If a record drags or crackles louder than it sings, it never makes the site.',
    'about.text3':
      'Before shipping, every disc gets washed and listened to properly. Inside each mailer sits a short handwritten note with real vinyl and sleeve grading, with reinforced corners built to survive half a continent.',
    'about.metric1Label': 'records already spun in new homes',
    'about.metric2Label': 'cities and countries our mailers reached',
    'about.metric3Label': 'random titles stocked just for filler',

    // Reviews
    'reviews.kicker': '04 / From our inbox',
    'reviews.title': 'Notes <em>after unboxing</em>',
    'reviews.desc':
      'A few lines from folks who’ve already put our pressings on at home — late evening, no background noise, no rush.',

    // Contacts and newsletter
    'contacts.kicker': '05 / Track down a specific disc',
    'contacts.title': 'Hunting something <em>rare?</em>',
    'contacts.lead':
      'Drop an album title or tell us what you’re in the mood for — we’ll dig through trusted archives, snap a warm lamp-lit photo of the sleeve, and honestly tell you whether that exact pressing is worth chasing.',
    'contacts.nameLabel': 'Your name',
    'contacts.namePlaceholder': 'Alex',
    'contacts.emailLabel': 'Reply email',
    'contacts.emailPlaceholder': 'you@domain.com',
    'contacts.messageLabel': 'What are you looking for?',
    'contacts.messagePlaceholder':
      'Example: a Japanese Miles Davis pressing — year doesn’t matter, just a clean jacket...',
    'contacts.submit': 'Send note',
    'contacts.statusSuccess':
      'Got your note — we’ll check the archive and reply this evening.',

    'newsletter.kicker': 'Every other week',
    'newsletter.title': 'Friday arrivals',
    'newsletter.text':
      'Drops at 10 PM — a short list of fresh arrivals before they hit the main shelf. Zero noise and no discount banners.',
    'newsletter.emailPlaceholder': 'Your email',
    'newsletter.emailAria': 'Email for new arrivals newsletter',
    'newsletter.submit': 'Subscribe',
    'newsletter.statusSuccess': 'You’re in — the next drop lands Friday at 10 PM.',

    'studio.emailLabel': 'Email',
    'studio.visitLabel': 'Drop by & listen',
    'studio.visitValue': 'Moscow, Pokrovka St, 28 · Wed–Sun, 2 PM–11 PM',
    'studio.telegramLabel': 'Telegram',

    // Footer
    'footer.tagline':
      'Not a store, just a favorite shelf. Rare vinyl meant to be spun after dark.',
    'footer.navAria': 'Footer navigation',
    'footer.socialsAria': 'Social links',
    'footer.releasesAria': 'Releases shelf',
    'footer.copyright': 'NOCTURNE Records. Portfolio project.',
    'footer.note': 'Handcrafted · HTML / CSS / ES6+',

    // Cart
    'cart.title': 'Crate to go',
    'cart.closeAria': 'Close cart',
    'cart.shippingFreeEmpty': 'Free shipping on orders over {amount}',
    'cart.shippingPickup': 'Pickup from the listening room — free',
    'cart.shippingQualified': 'Free shipping — your order qualifies ✓',
    'cart.shippingRemaining': '{amount} away from free shipping',
    'cart.emptyTitle': 'Nothing here yet',
    'cart.emptyDesc':
      'Pick records from the catalog — everything stays saved here even if you close the tab.',
    'cart.remove': 'Remove',
    'cart.removeAria': 'Remove {title}',
    'cart.decAria': 'Decrease quantity',
    'cart.incAria': 'Increase quantity',
    'cart.shippingLabel': 'Shipping',
    'cart.shippingFree': 'Free',
    'cart.totalLabel': 'Total',
    'cart.checkoutBtn': 'Checkout',
    'cart.clearBtn': 'Empty crate',

    // Checkout
    'checkout.closeAria': 'Close checkout',
    'checkout.kicker': 'Almost there',
    'checkout.title': 'Order <em>checkout</em>',
    'checkout.demoNote': 'Portfolio demo mode: no real charges, no emails sent.',
    'checkout.step1': '1. Recipient details',
    'checkout.nameLabel': 'Full name',
    'checkout.namePlaceholder': 'Dmitry Volkov',
    'checkout.phoneLabel': 'Phone',
    'checkout.phonePlaceholder': '+7 (999) 123-45-67',
    'checkout.emailLabel': 'Email',
    'checkout.emailPlaceholder': 'dmitry@domain.com',
    'checkout.step2': '2. Delivery method',
    'checkout.deliveryCourier': 'Courier',
    'checkout.deliveryCourierLong': 'Courier to your door',
    'checkout.deliveryCourierDesc': '650 ₽ · free over 15 000 ₽',
    'checkout.deliveryPickup': 'Pickup',
    'checkout.deliveryPickupLong': 'Pickup from listening room',
    'checkout.deliveryPickupDesc': 'Free · Pokrovka St, 28',
    'checkout.deliveryPost': 'Post',
    'checkout.deliveryPostLong': 'Post in a rigid archival mailer',
    'checkout.deliveryPostDesc': '450 ₽ · rigid mailer',
    'checkout.pickupNote':
      '<strong>See you in the listening room:</strong> Moscow, Pokrovka St, 28 (Wed–Sun, 2 PM–11 PM). You’re welcome to spin the records on our turntable before taking them home.',
    'checkout.pickupAddress':
      'Moscow, Pokrovka St, 28 (listening room, Wed–Sun 2 PM–11 PM)',
    'checkout.step3': '3. Shipping address',
    'checkout.cityLabel': 'City',
    'checkout.cityPlaceholder': 'Select city',
    'checkout.districtLabel': 'District',
    'checkout.districtWaitCity': 'Select city first',
    'checkout.districtPlaceholder': 'Select district',
    'checkout.streetLabel': 'Street',
    'checkout.streetWaitDistrict': 'Select district first',
    'checkout.streetPlaceholder': 'Select street',
    'checkout.houseLabel': 'House / Bldg',
    'checkout.housePlaceholder': '14 bldg 2',
    'checkout.apartmentLabel': 'Apartment',
    'checkout.postalLabel': 'Postal code',
    'checkout.postalOptional': 'Optional',
    'checkout.postalPostHint': 'Recommended for post office (6 digits)',
    'checkout.step4': '4. Payment & courier note',
    'checkout.paymentCard': 'Card online',
    'checkout.paymentCardDesc': 'Reserves your records immediately',
    'checkout.paymentCash': 'On delivery',
    'checkout.paymentCashDesc': 'Card or cash to the courier',
    'checkout.commentLabel': 'Note for courier',
    'checkout.commentPlaceholder':
      'Intercom code, evening window, or please don’t ring the bell...',
    'checkout.submit': 'Place order',
    'checkout.submitting': 'Reserving your records...',
    'checkout.summaryShipping': 'Shipping ({method})',
    'checkout.summaryTotal': 'Total due',

    // Order confirmation
    'checkout.successKicker': 'All locked in',
    'checkout.successTitle': 'Records <em>reserved</em>',
    'checkout.successThanks': 'Thanks,',
    'checkout.successOrderNumLabel': 'Order number —',
    'checkout.successCopyLabel': 'A copy would be sent to',
    'checkout.successDemoTail': '(demo placeholder).',
    'checkout.detailDelivery': 'Delivery:',
    'checkout.detailAddress': 'Address:',
    'checkout.detailPayment': 'Payment:',
    'checkout.detailComment': 'Note:',
    'checkout.successDone': 'Back to records',
    'addr.districtSuffix': '{district} dist.',
    'addr.housePrefix': 'bldg {house}',
    'addr.aptPrefix': 'apt. {apartment}',

    // Toasts
    'toast.audioUnsupported': 'Your browser doesn’t support Web Audio API.',
    'toast.preview': 'Preview: “{title}”',
    'toast.shelfOpened': 'Opened shelf “{title}”',
    'toast.addedToCart': 'Added “{title}”',
    'toast.cartCleared': 'Crate cleared',
    'toast.checkFields': 'Please check the highlighted fields',
    'toast.orderAccepted': 'Order {orderNum} placed',
    'toast.contactSent': 'Request sent',
    'toast.subscribed': 'Added to the mailing list',

    // Validation errors
    'error.orderName': 'Please enter your first and last name.',
    'error.orderPhone': 'Looks like a typo in the phone number. Example: +7 (999) 123-45-67.',
    'error.orderEmail': 'Check your email — that’s where the order number goes.',
    'error.deliveryMethod': 'Choose how you’d like to receive your order.',
    'error.paymentMethod': 'Select a payment method.',
    'error.orderCity': 'Select a city so we know where to ship.',
    'error.orderDistrict': 'Select a district for this city.',
    'error.orderDistrictNeedCity': 'Select a city first.',
    'error.orderStreet': 'Select a street from this district’s list.',
    'error.orderStreetNeedDistrict': 'Select a district first.',
    'error.orderHouse': 'Enter a house / building number.',
    'error.orderPostal': 'Postal code must be exactly 6 digits.',
    'error.contactName': 'What should we call you? A first name is plenty.',
    'error.contactEmail': 'Double-check your email — looks like a typo.',
    'error.contactMessage': 'Write a couple of words about the record or question.',
    'error.newsletterEmail': 'Make sure your email is typed correctly.',
  },
};

// [I18N] Переводы названий 12 городов, районов и улиц (value остаётся каноническим RU-ключом)
const LOCATION_EN = {
  // Города
  'Москва': 'Moscow',
  'Санкт-Петербург': 'Saint Petersburg',
  'Казань': 'Kazan',
  'Екатеринбург': 'Yekaterinburg',
  'Новосибирск': 'Novosibirsk',
  'Нижний Новгород': 'Nizhny Novgorod',
  'Краснодар': 'Krasnodar',
  'Ростов-на-Дону': 'Rostov-on-Don',
  'Самара': 'Samara',
  'Воронеж': 'Voronezh',
  'Пермь': 'Perm',
  'Калининград': 'Kaliningrad',

  // Районы
  'ЦАО': 'CAO',
  'ЗАО': 'ZAO',
  'САО': 'SAO',
  'Центральный': 'Central',
  'Петроградский': 'Petrogradsky',
  'Василеостровский': 'Vasileostrovsky',
  'Вахитовский': 'Vakhitovsky',
  'Ново-Савиновский': 'Novo-Savinovsky',
  'Советский': 'Sovetsky',
  'Ленинский': 'Leninsky',
  'Кировский': 'Kirovsky',
  'Верх-Исетский': 'Verkh-Isetsky',
  'Железнодорожный': 'Zheleznodorozhny',
  'Нижегородский': 'Nizhegorodsky',
  'Канавинский': 'Kanavinsky',
  'Западный': 'Zapadny',
  'Прикубанский': 'Prikubansky',
  'Октябрьский': 'Oktyabrsky',
  'Самарский': 'Samarsky',
  'Коминтерновский': 'Kominternovsky',
  'Свердловский': 'Sverdlovsky',
  'Дзержинский': 'Dzerzhinsky',
  'Ленинградский': 'Leningradsky',
  'Московский': 'Moskovsky',

  // Улицы
  'ул. Покровка': 'Pokrovka St',
  'ул. Маросейка': 'Maroseyka St',
  'ул. Пятницкая': 'Pyatnitskaya St',
  'ул. Большая Никитская': 'Bolshaya Nikitskaya St',
  'ул. Мясницкая': 'Myasnitskaya St',
  'Кутузовский пр-т': 'Kutuzovsky Ave',
  'Мичуринский пр-т': 'Michurinsky Ave',
  'ул. Удальцова': 'Udaltsova St',
  'Можайское ш.': 'Mozhayskoye Hwy',
  'Ленинградский пр-т': 'Leningradsky Ave',
  'ул. Часовая': 'Chasovaya St',
  'ул. Алабяна': 'Alabyana St',
  'ул. Куусинена': 'Kuusinena St',
  'Невский пр-т': 'Nevsky Ave',
  'ул. Рубинштейна': 'Rubinshteina St',
  'Литейный пр-т': 'Liteyny Ave',
  'ул. Некрасова': 'Nekrasova St',
  'ул. Восстания': 'Vosstaniya St',
  'Каменноостровский пр-т': 'Kamennoostrovsky Ave',
  'Большой пр-т П.С.': 'Bolshoy Ave P.S.',
  'ул. Куйбышева': 'Kuybysheva St',
  'ул. Льва Толстого': 'Lva Tolstogo St',
  'Большой пр-т В.О.': 'Bolshoy Ave V.O.',
  'Средний пр-т В.О.': 'Sredny Ave V.O.',
  '6-я линия В.О.': '6th Line V.O.',
  'ул. Кораблестроителей': 'Korablestroiteley St',
  'ул. Баумана': 'Baumana St',
  'ул. Пушкина': 'Pushkina St',
  'ул. Профсоюзная': 'Profsoyuznaya St',
  'ул. Кремлёвская': 'Kremlyovskaya St',
  'пр-т Ямашева': 'Yamasheva Ave',
  'ул. Чистопольская': 'Chistopolskaya St',
  'ул. Амирхана': 'Amirkhana St',
  'ул. Четаева': 'Chetayeva St',
  'ул. Николая Ершова': 'Nikolaya Ershova St',
  'пр-т Победы': 'Pobedy Ave',
  'ул. Академика Арбузова': 'Akademika Arbuzova St',
  'ул. Гвардейская': 'Gvardeyskaya St',
  'пр-т Ленина': 'Lenina Ave',
  'ул. Малышева': 'Malysheva St',
  'ул. 8 Марта': '8 Marta St',
  'ул. Вайнера': 'Vaynera St',
  'ул. Мира': 'Mira St',
  'ул. Первомайская': 'Pervomayskaya St',
  'ул. Восточная': 'Vostochnaya St',
  'ул. Гагарина': 'Gagarina St',
  'ул. Татищева': 'Tatishcheva St',
  'ул. Репина': 'Repina St',
  'ул. Токарей': 'Tokarey St',
  'ул. Крылова': 'Krylova St',
  'Красный пр-т': 'Krasny Ave',
  'ул. Ленина': 'Lenina St',
  'ул. Советская': 'Sovetskaya St',
  'ул. Орджоникидзе': 'Ordzhonikidze St',
  'Вокзальная магистраль': 'Vokzalnaya Magistral',
  'ул. Челюскинцев': 'Chelyuskintsev St',
  'ул. Революции': 'Revolyutsii St',
  'ул. Дмитрия Шамшурина': 'Dmitriya Shamshurina St',
  'Морской пр-т': 'Morskoy Ave',
  'ул. Ильича': 'Ilyicha St',
  'ул. Пирогова': 'Pirogova St',
  'ул. Демакова': 'Demakova St',
  'ул. Большая Покровская': 'Bolshaya Pokrovskaya St',
  'ул. Рождественская': 'Rozhdestvenskaya St',
  'ул. Минина': 'Minina St',
  'ул. Максима Горького': 'Maksima Gorkogo St',
  'пр-т Гагарина': 'Gagarina Ave',
  'ул. Белинского': 'Belinskogo St',
  'ул. Ванеева': 'Vaneyeva St',
  'ул. Невзоровых': 'Nevzorovykh St',
  'Московское ш.': 'Moskovskoye Hwy',
  'ул. Чкалова': 'Chkalova St',
  'ул. Октябрьской Революции': 'Oktyabrskoy Revolyutsii St',
  'ул. Красная': 'Krasnaya St',
  'ул. Северная': 'Severnaya St',
  'ул. Карасунская': 'Karasunskaya St',
  'ул. Кубанская Набережная': 'Kubanskaya Naberezhnaya St',
  'ул. Тургенева': 'Turgeneva St',
  'ул. Калинина': 'Kalinina St',
  'ул. Московская': 'Moskovskaya St',
  'ул. 40-летия Победы': '40-letiya Pobedy St',
  'ул. Российская': 'Rossiyskaya St',
  'ул. Зиповская': 'Zipovskaya St',
  'ул. Большая Садовая': 'Bolshaya Sadovaya St',
  'ул. Пушкинская': 'Pushkinskaya St',
  'Ворошиловский пр-т': 'Voroshilovsky Ave',
  'ул. Социалистическая': 'Sotsialisticheskaya St',
  'Будённовский пр-т': 'Budyonnovsky Ave',
  'ул. Красноармейская': 'Krasnoarmeyskaya St',
  'ул. Темерницкая': 'Temernitskaya St',
  'пер. Халтуринский': 'Khalturinsky Ln',
  'пр-т Михаила Нагибина': 'Mikhaila Nagibina Ave',
  'ул. Шеболдаева': 'Sheboldayeva St',
  'ул. Ларина': 'Larina St',
  'ул. Самарская': 'Samarskaya St',
  'ул. Молодогвардейская': 'Molodogvardeyskaya St',
  'ул. Полевая': 'Polevaya St',
  'ул. Галактионовская': 'Galaktionovskaya St',
  'ул. Ново-Садовая': 'Novo-Sadovaya St',
  'ул. Мичурина': 'Michurina St',
  'ул. Ленинградская': 'Leningradskaya St',
  'ул. Венцека': 'Ventseka St',
  'ул. Фрунзе': 'Frunze St',
  'пр-т Революции': 'Revolyutsii Ave',
  'ул. Карла Маркса': 'Karla Marksa St',
  'ул. Никитинская': 'Nikitinskaya St',
  'ул. Кольцовская': 'Koltsovskaya St',
  'ул. Кирова': 'Kirova St',
  'ул. 20-летия Октября': '20-letiya Oktyabrya St',
  'ул. Свободы': 'Svobody St',
  'Московский пр-т': 'Moskovsky Ave',
  'ул. Плехановская': 'Plekhanovskaya St',
  'бул. Победы': 'Pobedy Blvd',
  'ул. Хользунова': 'Kholzunova St',
  'ул. Сибирская': 'Sibirskaya St',
  'Комсомольский пр-т': 'Komsomolsky Ave',
  'ул. Монастырская': 'Monastyrskaya St',
  'ул. Героев Хасана': 'Geroyev Khasana St',
  'ул. Петропавловская': 'Petropavlovskaya St',
  'ул. Екатерининская': 'Ekaterininskaya St',
  'ул. Плеханова': 'Plekhanova St',
  'ул. Подлесная': 'Podlesnaya St',
  'пр-т Мира': 'Mira Ave',
  'ул. Леонова': 'Leonova St',
  'ул. Комсомольская': 'Komsomolskaya St',
  'Ленинский пр-т': 'Leninsky Ave',
  'ул. Черняховского': 'Chernyakhovskogo St',
  'ул. Горького': 'Gorkogo St',
  'ул. Пролетарская': 'Proletarskaya St',
  'ул. Киевская': 'Kiyevskaya St',
  'ул. Багратиона': 'Bagrationa St',
  'ул. Судостроительная': 'Sudostroitelnaya St',
};

function getSavedLanguage() {
  try {
    return localStorage.getItem(LANG_KEY) === 'en' ? 'en' : 'ru';
  } catch {
    return 'ru';
  }
}

/* --------------------------------------------------------------------------
2. КОНСТАНТЫ И ДАННЫЕ (С ПАРАМИ RU / EN)
   -------------------------------------------------------------------------- */

const FREE_SHIPPING_THRESHOLD = 15000;
const COURIER_SHIPPING_COST = 650;
const POST_SHIPPING_COST = 450;
const STORAGE_KEY = 'nocturne_records_cart_v2';

// Справочник городов → районов → улиц (12 городов, зависит каскадом)
const DELIVERY_LOCATIONS = {
  'Москва': {
    'ЦАО': ['ул. Покровка', 'ул. Маросейка', 'ул. Пятницкая', 'ул. Большая Никитская', 'ул. Мясницкая'],
    'ЗАО': ['Кутузовский пр-т', 'Мичуринский пр-т', 'ул. Удальцова', 'Можайское ш.'],
    'САО': ['Ленинградский пр-т', 'ул. Часовая', 'ул. Алабяна', 'ул. Куусинена'],
  },
  'Санкт-Петербург': {
    'Центральный': ['Невский пр-т', 'ул. Рубинштейна', 'Литейный пр-т', 'ул. Некрасова', 'ул. Восстания'],
    'Петроградский': ['Каменноостровский пр-т', 'Большой пр-т П.С.', 'ул. Куйбышева', 'ул. Льва Толстого'],
    'Василеостровский': ['Большой пр-т В.О.', 'Средний пр-т В.О.', '6-я линия В.О.', 'ул. Кораблестроителей'],
  },
  'Казань': {
    'Вахитовский': ['ул. Баумана', 'ул. Пушкина', 'ул. Профсоюзная', 'ул. Кремлёвская'],
    'Ново-Савиновский': ['пр-т Ямашева', 'ул. Чистопольская', 'ул. Амирхана', 'ул. Четаева'],
    'Советский': ['ул. Николая Ершова', 'пр-т Победы', 'ул. Академика Арбузова', 'ул. Гвардейская'],
  },
  'Екатеринбург': {
    'Ленинский': ['пр-т Ленина', 'ул. Малышева', 'ул. 8 Марта', 'ул. Вайнера'],
    'Кировский': ['ул. Мира', 'ул. Первомайская', 'ул. Восточная', 'ул. Гагарина'],
    'Верх-Исетский': ['ул. Татищева', 'ул. Репина', 'ул. Токарей', 'ул. Крылова'],
  },
  'Новосибирск': {
    'Центральный': ['Красный пр-т', 'ул. Ленина', 'ул. Советская', 'ул. Орджоникидзе'],
    'Железнодорожный': ['Вокзальная магистраль', 'ул. Челюскинцев', 'ул. Революции', 'ул. Дмитрия Шамшурина'],
    'Советский': ['Морской пр-т', 'ул. Ильича', 'ул. Пирогова', 'ул. Демакова'],
  },
  'Нижний Новгород': {
    'Нижегородский': ['ул. Большая Покровская', 'ул. Рождественская', 'ул. Минина', 'ул. Максима Горького'],
    'Советский': ['пр-т Гагарина', 'ул. Белинского', 'ул. Ванеева', 'ул. Невзоровых'],
    'Канавинский': ['ул. Советская', 'Московское ш.', 'ул. Чкалова', 'ул. Октябрьской Революции'],
  },
  'Краснодар': {
    'Центральный': ['ул. Красная', 'ул. Северная', 'ул. Карасунская', 'ул. Мира'],
    'Западный': ['ул. Кубанская Набережная', 'ул. Тургенева', 'ул. Гагарина', 'ул. Калинина'],
    'Прикубанский': ['ул. Московская', 'ул. 40-летия Победы', 'ул. Российская', 'ул. Зиповская'],
  },
  'Ростов-на-Дону': {
    'Кировский': ['ул. Большая Садовая', 'ул. Пушкинская', 'Ворошиловский пр-т', 'ул. Социалистическая'],
    'Ленинский': ['Будённовский пр-т', 'ул. Красноармейская', 'ул. Темерницкая', 'пер. Халтуринский'],
    'Октябрьский': ['пр-т Михаила Нагибина', 'ул. Ленина', 'ул. Шеболдаева', 'ул. Ларина'],
  },
  'Самара': {
    'Ленинский': ['ул. Самарская', 'ул. Молодогвардейская', 'ул. Полевая', 'ул. Галактионовская'],
    'Октябрьский': ['пр-т Ленина', 'ул. Ново-Садовая', 'ул. Мичурина', 'ул. Челюскинцев'],
    'Самарский': ['ул. Куйбышева', 'ул. Ленинградская', 'ул. Венцека', 'ул. Фрунзе'],
  },
  'Воронеж': {
    'Центральный': ['пр-т Революции', 'ул. Карла Маркса', 'ул. Никитинская', 'ул. Кольцовская'],
    'Ленинский': ['ул. Кирова', 'ул. 20-летия Октября', 'ул. Пушкинская', 'ул. Свободы'],
    'Коминтерновский': ['Московский пр-т', 'ул. Плехановская', 'бул. Победы', 'ул. Хользунова'],
  },
  'Пермь': {
    'Ленинский': ['ул. Ленина', 'ул. Сибирская', 'Комсомольский пр-т', 'ул. Монастырская'],
    'Свердловский': ['ул. Куйбышева', 'ул. Революции', 'ул. Белинского', 'ул. Героев Хасана'],
    'Дзержинский': ['ул. Петропавловская', 'ул. Екатерининская', 'ул. Плеханова', 'ул. Подлесная'],
  },
  'Калининград': {
    'Центральный': ['пр-т Мира', 'ул. Карла Маркса', 'ул. Леонова', 'ул. Комсомольская'],
    'Ленинградский': ['Ленинский пр-т', 'ул. Черняховского', 'ул. Горького', 'ул. Пролетарская'],
    'Московский': ['Московский пр-т', 'ул. Киевская', 'ул. Багратиона', 'ул. Судостроительная'],
  },
};

// [I18N] Способы доставки и оплаты привязаны к ключам словаря
const DELIVERY_META = {
  courier: { labelKey: 'checkout.deliveryCourierLong', shortKey: 'checkout.deliveryCourier' },
  pickup: { labelKey: 'checkout.deliveryPickupLong', shortKey: 'checkout.deliveryPickup' },
  post: { labelKey: 'checkout.deliveryPostLong', shortKey: 'checkout.deliveryPost' },
};

const PAYMENT_META = {
  card: 'checkout.paymentCard',
  cash: 'checkout.paymentCash',
};

// [I18N] 4 переключаемые пластинки для Hero-проигрывателя — все названия, артисты и треки на RU и EN
const HERO_RECORDS = [
  {
    id: 'hero-jazz',
    catalogNo: 'NCT-001',
    title: { ru: 'Бархатный туман в Токио', en: 'Velvet Fog in Tokyo' },
    artist: { ru: 'Квартет Кэндзи Такахаси', en: 'Kenji Takahashi Quartet' },
    genre: 'jazz',
    year: 1967,
    rpm: '33⅓',
    motif: 'eclipse',
    palette: ['#18161E', '#F5A623', '#6E1F2A', '#E6DEC8'],
    labelGradient:
      'radial-gradient(circle at 35% 30%, #ffcb6b 0%, #f5a623 48%, #a64a22 92%, #6e1f2a 100%)',
    glowAmber: 'rgba(245, 166, 35, 0.24)',
    glowBurgundy: 'rgba(110, 31, 42, 0.36)',
    tracks: [
      {
        title: { ru: 'Дождь в Синдзюку', en: 'Shinjuku Rain' },
        duration: 34,
        audio: {
          style: 'jazz',
          bpm: 78,
          chords: [
            [50, 53, 57, 60, 64],
            [55, 59, 62, 65, 69],
            [48, 52, 55, 59, 62],
            [57, 60, 64, 67, 71],
          ],
          bass: [38, 43, 36, 45],
          lead: [72, 74, null, 76, 71, null, 69, 67],
          crackle: 0.015,
        },
      },
      {
        title: { ru: 'Последний трамвай домой', en: 'Last Tram Home' },
        duration: 36,
        audio: {
          style: 'jazz',
          bpm: 84,
          chords: [
            [53, 57, 60, 64, 67],
            [52, 55, 59, 62, 65],
            [50, 53, 57, 60, 64],
            [48, 52, 55, 59, 62],
          ],
          bass: [41, 40, 38, 36],
          lead: [76, null, 74, 72, null, 69, 71, 67],
          crackle: 0.014,
        },
      },
      {
        title: { ru: 'Лампа в два ночи', en: 'Lamp at 2 AM' },
        duration: 32,
        audio: {
          style: 'jazz',
          bpm: 68,
          chords: [
            [46, 50, 53, 57, 60],
            [50, 53, 57, 60, 64],
            [55, 58, 62, 65, 69],
            [48, 52, 55, 58, 62],
          ],
          bass: [34, 38, 43, 36],
          lead: [69, null, 72, null, 74, 70, null, 67],
          crackle: 0.018,
        },
      },
    ],
  },
  {
    id: 'hero-rock',
    catalogNo: 'NCT-004',
    title: { ru: 'Багровый горизонт', en: 'Crimson Horizon' },
    artist: { ru: 'Стеклянные солнечные часы', en: 'The Glass Sundials' },
    genre: 'rock',
    year: 1971,
    rpm: '33⅓',
    motif: 'prism',
    palette: ['#220E14', '#D94E3B', '#F5A623', '#F4E4D0'],
    labelGradient:
      'radial-gradient(circle at 35% 30%, #f59c6b 0%, #d94e3b 50%, #6e1f2a 94%, #2d0d13 100%)',
    glowAmber: 'rgba(217, 78, 59, 0.25)',
    glowBurgundy: 'rgba(130, 26, 40, 0.42)',
    tracks: [
      {
        title: { ru: 'Вальс красной пыли', en: 'Red Dust Waltz' },
        duration: 35,
        audio: {
          style: 'rock',
          bpm: 96,
          chords: [
            [45, 52, 57, 60, 64],
            [43, 50, 55, 59, 62],
            [41, 48, 53, 57, 60],
            [40, 47, 52, 55, 62],
          ],
          bass: [33, 31, 29, 28],
          lead: [69, 72, 74, 72, 71, 67, 69, null],
          crackle: 0.018,
        },
      },
      {
        title: { ru: 'Зеркало над Брайтоном', en: 'Mirror Over Brighton' },
        duration: 33,
        audio: {
          style: 'rock',
          bpm: 102,
          chords: [
            [50, 57, 62, 65, 69],
            [48, 55, 60, 64, 67],
            [46, 53, 58, 62, 65],
            [45, 52, 57, 61, 64],
          ],
          bass: [38, 36, 34, 33],
          lead: [74, null, 72, 69, 70, 69, 67, 65],
          crackle: 0.016,
        },
      },
      {
        title: { ru: 'Стеклянный коридор', en: 'Glass Corridor' },
        duration: 37,
        audio: {
          style: 'rock',
          bpm: 88,
          chords: [
            [40, 47, 52, 55, 59],
            [43, 50, 55, 59, 62],
            [45, 52, 57, 60, 64],
            [47, 54, 59, 62, 66],
          ],
          bass: [28, 31, 33, 35],
          lead: [67, 71, null, 74, 72, 71, 69, null],
          crackle: 0.019,
        },
      },
    ],
  },
  {
    id: 'hero-electronic',
    catalogNo: 'NCT-008',
    title: { ru: 'Поднулевая телеметрия', en: 'Sub-Zero Telemetry' },
    artist: { ru: 'Моно Сетка', en: 'Mono Grid' },
    genre: 'electronic',
    year: 1994,
    rpm: '45',
    motif: 'bars',
    palette: ['#0F1016', '#72C2D9', '#384D70', '#EDEDED'],
    labelGradient:
      'radial-gradient(circle at 35% 30%, #9ce0f2 0%, #4d9cb5 48%, #21344d 94%, #0d1320 100%)',
    glowAmber: 'rgba(114, 194, 217, 0.22)',
    glowBurgundy: 'rgba(56, 77, 112, 0.42)',
    tracks: [
      {
        title: { ru: 'Сигнал 04', en: 'Signal 04' },
        duration: 36,
        audio: {
          style: 'electronic',
          bpm: 112,
          chords: [
            [48, 55, 60, 63, 67],
            [44, 51, 56, 60, 63],
            [41, 48, 53, 56, 60],
            [43, 50, 55, 58, 62],
          ],
          bass: [36, 32, 29, 31],
          lead: [72, 75, 79, 75, 74, 70, 67, 70],
          crackle: 0.008,
        },
      },
      {
        title: { ru: 'Сумерки на автобане', en: 'Autobahn Dusk' },
        duration: 38,
        audio: {
          style: 'electronic',
          bpm: 118,
          chords: [
            [45, 52, 57, 60, 64],
            [41, 48, 53, 57, 60],
            [48, 55, 60, 64, 67],
            [43, 50, 55, 59, 62],
          ],
          bass: [33, 29, 36, 31],
          lead: [69, 72, 76, 72, 74, 71, 67, 71],
          crackle: 0.006,
        },
      },
      {
        title: { ru: 'Полярный дрейф', en: 'Polar Drift' },
        duration: 34,
        audio: {
          style: 'electronic',
          bpm: 98,
          chords: [
            [50, 57, 62, 65, 69],
            [46, 53, 58, 62, 65],
            [48, 55, 60, 64, 67],
            [45, 52, 57, 60, 64],
          ],
          bass: [38, 34, 36, 33],
          lead: [74, null, 77, 74, 72, null, 69, 72],
          crackle: 0.007,
        },
      },
    ],
  },
  {
    id: 'hero-soul',
    catalogNo: 'NCT-010',
    title: { ru: 'Дождь на Ленокс-авеню', en: 'Rain on Lenox Avenue' },
    artist: { ru: 'Марла Хейс', en: 'Marla Hayes' },
    genre: 'soul',
    year: 1970,
    rpm: '33⅓',
    motif: 'sunburst',
    palette: ['#231510', '#F5A623', '#6E1F2A', '#F5E8D5'],
    labelGradient:
      'radial-gradient(circle at 35% 30%, #ffe09e 0%, #f09e38 48%, #8f3b2e 92%, #47161e 100%)',
    glowAmber: 'rgba(240, 158, 56, 0.25)',
    glowBurgundy: 'rgba(143, 59, 46, 0.38)',
    tracks: [
      {
        title: { ru: 'Блюз крыльца', en: 'Porch Light Blues' },
        duration: 35,
        audio: {
          style: 'soul',
          bpm: 82,
          chords: [
            [53, 57, 60, 64, 67],
            [52, 55, 59, 62, 67],
            [50, 53, 57, 60, 64],
            [48, 52, 55, 59, 62],
          ],
          bass: [41, 40, 38, 36],
          lead: [72, 74, 76, null, 72, 69, 67, null],
          crackle: 0.015,
        },
      },
      {
        title: { ru: 'Тёплое пальто, холодное такси', en: 'Warm Coat, Cold Cab' },
        duration: 33,
        audio: {
          style: 'soul',
          bpm: 76,
          chords: [
            [55, 58, 62, 65, 69],
            [53, 57, 60, 64, 67],
            [51, 55, 58, 62, 65],
            [50, 53, 57, 60, 64],
          ],
          bass: [43, 41, 39, 38],
          lead: [74, null, 72, 70, 69, 67, 65, null],
          crackle: 0.016,
        },
      },
      {
        title: { ru: 'Воскресный утренний кофе', en: 'Sunday Morning Coffee' },
        duration: 36,
        audio: {
          style: 'soul',
          bpm: 90,
          chords: [
            [48, 52, 55, 59, 62],
            [50, 53, 57, 60, 64],
            [52, 55, 59, 62, 67],
            [53, 57, 60, 64, 67],
          ],
          bass: [36, 38, 40, 41],
          lead: [67, 71, 74, 76, null, 74, 72, 69],
          crackle: 0.013,
        },
      },
    ],
  },
];

// [I18N] Все 12 товаров каталога — локализованы title, artist, spec, note
const PRODUCTS = [
  {
    id: 'nct-001',
    catalogNo: 'NCT-001',
    title: { ru: 'Бархатный туман в Токио', en: 'Velvet Fog in Tokyo' },
    artist: { ru: 'Квартет Кэндзи Такахаси', en: 'Kenji Takahashi Quartet' },
    genre: 'jazz',
    year: 1967,
    price: 9400,
    rarity: 'Rare',
    spec: {
      ru: 'Япония · 1-й пресс с obi · моно',
      en: 'Japan · 1st pressing w/ obi · mono',
    },
    note: {
      ru: 'Как пустой бар в Синдзюку около двух ночи.',
      en: 'Like an empty Shinjuku bar around two in the morning.',
    },
    featuredOrder: 1,
    motif: 'eclipse',
    palette: ['#18161E', '#F5A623', '#6E1F2A', '#E6DEC8'],
    previewDuration: 34,
    audio: {
      style: 'jazz',
      bpm: 78,
      chords: [
        [50, 53, 57, 60, 64],
        [55, 59, 62, 65, 69],
        [48, 52, 55, 59, 62],
        [57, 60, 64, 67, 71],
      ],
      bass: [38, 43, 36, 45],
      lead: [72, 74, null, 76, 71, null, 69, 67],
      crackle: 0.015,
    },
  },
  {
    id: 'nct-002',
    catalogNo: 'NCT-002',
    title: { ru: 'Полночь на Бейсин-стрит', en: 'Midnight on Basin Street' },
    artist: { ru: 'Квинтет Майлза Колдера', en: 'Miles Calder Quintet' },
    genre: 'jazz',
    year: 1963,
    price: 7800,
    rarity: 'Limited',
    spec: {
      ru: '180 г · моно · разворот · /500',
      en: '180 g · mono · gatefold · /500',
    },
    note: {
      ru: 'Труба близко, щётки по малому — будто сидишь в зале.',
      en: 'Close-mic trumpet, snare brushes — feels like sitting in the room.',
    },
    featuredOrder: 2,
    motif: 'stripes',
    palette: ['#0E1B2A', '#FFB84D', '#1F4B6E', '#F2E9D8'],
    previewDuration: 32,
    audio: {
      style: 'jazz',
      bpm: 88,
      chords: [
        [48, 51, 55, 58, 62],
        [53, 56, 60, 63, 67],
        [51, 55, 58, 62, 65],
        [55, 58, 62, 65, 69],
      ],
      bass: [36, 41, 39, 43],
      lead: [70, 72, 75, null, 74, 70, 67, null],
      crackle: 0.014,
    },
  },
  {
    id: 'nct-003',
    catalogNo: 'NCT-003',
    title: { ru: 'Янтарные сессии', en: 'Amber Room Sessions' },
    artist: { ru: 'Трио Элены Ковач', en: 'Elena Kovács Trio' },
    genre: 'jazz',
    year: 1972,
    price: 6900,
    rarity: 'Rare',
    spec: {
      ru: 'С ленты · VG+ / конверт NM',
      en: 'From tape · VG+ / sleeve NM',
    },
    note: {
      ru: 'Мягкий рояль и много воздуха между аккордами.',
      en: 'Soft piano with plenty of air between the chords.',
    },
    featuredOrder: 6,
    motif: 'arches',
    palette: ['#241714', '#E59A38', '#7A2D28', '#EFE2CB'],
    previewDuration: 36,
    audio: {
      style: 'jazz',
      bpm: 72,
      chords: [
        [53, 57, 60, 64, 67],
        [50, 53, 57, 60, 64],
        [55, 59, 62, 65, 69],
        [48, 52, 55, 59, 62],
      ],
      bass: [41, 38, 43, 36],
      lead: [69, null, 72, 74, null, 71, 69, 67],
      crackle: 0.017,
    },
  },
  {
    id: 'nct-004',
    catalogNo: 'NCT-004',
    title: { ru: 'Багровый горизонт', en: 'Crimson Horizon' },
    artist: { ru: 'Стеклянные солнечные часы', en: 'The Glass Sundials' },
    genre: 'rock',
    year: 1971,
    price: 8200,
    rarity: 'Rare',
    spec: {
      ru: 'UK-оригинал · психоделический рок',
      en: 'UK original · psychedelic rock',
    },
    note: {
      ru: 'Тёплый фузз, тягучий орган и семь минут без суеты.',
      en: 'Warm fuzz, syrupy organ, and seven unhurried minutes.',
    },
    featuredOrder: 3,
    motif: 'prism',
    palette: ['#220E14', '#D94E3B', '#F5A623', '#F4E4D0'],
    previewDuration: 35,
    audio: {
      style: 'rock',
      bpm: 96,
      chords: [
        [45, 52, 57, 60, 64],
        [43, 50, 55, 59, 62],
        [41, 48, 53, 57, 60],
        [40, 47, 52, 55, 62],
      ],
      bass: [33, 31, 29, 28],
      lead: [69, 72, 74, 72, 71, 67, 69, null],
      crackle: 0.018,
    },
  },
  {
    id: 'nct-005',
    catalogNo: 'NCT-005',
    title: { ru: 'Помехи над Лиссабоном', en: 'Static Over Lisbon' },
    artist: { ru: 'Архив Красного Кедра', en: 'Red Cedar Archive' },
    genre: 'rock',
    year: 1976,
    price: 5900,
    rarity: 'Limited',
    spec: {
      ru: '180 г · бордовый винил · /300',
      en: '180 g · burgundy vinyl · /300',
    },
    note: {
      ru: 'Шероховатый гитарный альбом для поздней трассы.',
      en: 'A gritty guitar record built for late-night highways.',
    },
    featuredOrder: 9,
    motif: 'waves',
    palette: ['#1A1216', '#8B2635', '#F0B24A', '#EAE2D7'],
    previewDuration: 33,
    audio: {
      style: 'rock',
      bpm: 104,
      chords: [
        [47, 54, 59, 62, 66],
        [45, 52, 57, 60, 64],
        [43, 50, 55, 59, 62],
        [42, 49, 54, 57, 61],
      ],
      bass: [35, 33, 31, 30],
      lead: [71, 74, 71, 69, 67, 69, 71, null],
      crackle: 0.015,
    },
  },
  {
    id: 'nct-006',
    catalogNo: 'NCT-006',
    title: { ru: 'Эхо обсерватории', en: 'Echoes of the Observatory' },
    artist: { ru: 'Солар Минор', en: 'Solar Minor' },
    genre: 'rock',
    year: 1973,
    price: 7400,
    rarity: 'Rare',
    spec: {
      ru: 'Разворот · номерной тираж с фольгой',
      en: 'Gatefold · numbered foil edition',
    },
    note: {
      ru: 'Космические паузы, ревер и бас на самом дне.',
      en: 'Spaced-out pauses, reverb, and bass resting right at the bottom.',
    },
    featuredOrder: 7,
    motif: 'orbit',
    palette: ['#11151B', '#E8A44A', '#3D4C5C', '#EFECE4'],
    previewDuration: 37,
    audio: {
      style: 'rock',
      bpm: 84,
      chords: [
        [40, 47, 52, 55, 59],
        [43, 50, 55, 59, 62],
        [45, 52, 57, 60, 64],
        [47, 54, 59, 62, 66],
      ],
      bass: [28, 31, 33, 35],
      lead: [67, 71, null, 74, 72, 71, 69, null],
      crackle: 0.019,
    },
  },
  {
    id: 'nct-007',
    catalogNo: 'NCT-007',
    title: { ru: 'Поезд в Дюссельдорф', en: 'Night Train to Düsseldorf' },
    artist: { ru: 'К. Халворсен', en: 'K. Halvorsen' },
    genre: 'electronic',
    year: 1981,
    price: 6500,
    rarity: 'Limited',
    spec: {
      ru: 'Дымчатый винил · тираж 300',
      en: 'Smoky vinyl · edition of 300',
    },
    note: {
      ru: 'Ровный стук драм-машины, будто смотришь на фонари из окна.',
      en: 'Steady drum-machine pulse, like watching streetlights pass by the window.',
    },
    featuredOrder: 4,
    motif: 'grid',
    palette: ['#0B0F14', '#F5A623', '#27404D', '#D9E2E6'],
    previewDuration: 34,
    audio: {
      style: 'electronic',
      bpm: 118,
      chords: [
        [45, 52, 57, 60, 64],
        [41, 48, 53, 57, 60],
        [48, 55, 60, 64, 67],
        [43, 50, 55, 59, 62],
      ],
      bass: [33, 29, 36, 31],
      lead: [69, 72, 76, 72, 74, 71, 67, 71],
      crackle: 0.007,
    },
  },
  {
    id: 'nct-008',
    catalogNo: 'NCT-008',
    title: { ru: 'Поднулевая телеметрия', en: 'Sub-Zero Telemetry' },
    artist: { ru: 'Моно Сетка', en: 'Mono Grid' },
    genre: 'electronic',
    year: 1994,
    price: 10200,
    rarity: 'Rare',
    spec: {
      ru: '2LP · нарезка на 45 оборотов',
      en: '2LP · cut at 45 RPM',
    },
    note: {
      ru: 'Плотное холодное техно с неожиданно тёплым низом.',
      en: 'Tight, cold techno with an unexpectedly warm low end.',
    },
    featuredOrder: 5,
    motif: 'bars',
    palette: ['#0F1016', '#FFB84D', '#4A2032', '#EDEDED'],
    previewDuration: 36,
    audio: {
      style: 'electronic',
      bpm: 112,
      chords: [
        [48, 55, 60, 63, 67],
        [44, 51, 56, 60, 63],
        [41, 48, 53, 56, 60],
        [43, 50, 55, 58, 62],
      ],
      bass: [36, 32, 29, 31],
      lead: [72, 75, 79, 75, 74, 70, 67, 70],
      crackle: 0.008,
    },
  },
  {
    id: 'nct-009',
    catalogNo: 'NCT-009',
    title: { ru: 'Тёплые осцилляторы IV', en: 'Warm Oscillators Vol. IV' },
    artist: { ru: 'Нора Линд', en: 'Nora Lind' },
    genre: 'electronic',
    year: 1986,
    price: 5400,
    rarity: 'Limited',
    spec: {
      ru: 'Мастер с ленты · /750',
      en: 'Tape master · /750',
    },
    note: {
      ru: 'Аналоговые синты дышат почти как живой хор.',
      en: 'Analog synths breathing almost like a live choir.',
    },
    featuredOrder: 11,
    motif: 'pulse',
    palette: ['#141118', '#F28F3B', '#58355E', '#F2EAE4'],
    previewDuration: 38,
    audio: {
      style: 'electronic',
      bpm: 94,
      chords: [
        [50, 57, 62, 65, 69],
        [46, 53, 58, 62, 65],
        [48, 55, 60, 64, 67],
        [45, 52, 57, 60, 64],
      ],
      bass: [38, 34, 36, 33],
      lead: [74, null, 77, 74, 72, null, 69, 72],
      crackle: 0.007,
    },
  },
  {
    id: 'nct-010',
    catalogNo: 'NCT-010',
    title: { ru: 'Дождь на Ленокс-авеню', en: 'Rain on Lenox Avenue' },
    artist: { ru: 'Марла Хейс', en: 'Marla Hayes' },
    genre: 'soul',
    year: 1970,
    price: 8600,
    rarity: 'Rare',
    spec: {
      ru: 'Родной конверт · состояние EX+',
      en: 'Original sleeve · graded EX+',
    },
    note: {
      ru: 'Голос, от которого сразу хочется приглушить свет.',
      en: 'A voice that immediately makes you dim the lights.',
    },
    featuredOrder: 8,
    motif: 'sunburst',
    palette: ['#231510', '#F5A623', '#6E1F2A', '#F5E8D5'],
    previewDuration: 35,
    audio: {
      style: 'soul',
      bpm: 82,
      chords: [
        [53, 57, 60, 64, 67],
        [52, 55, 59, 62, 67],
        [50, 53, 57, 60, 64],
        [48, 52, 55, 59, 62],
      ],
      bass: [41, 40, 38, 36],
      lead: [72, 74, 76, null, 72, 69, 67, null],
      crackle: 0.015,
    },
  },
  {
    id: 'nct-011',
    catalogNo: 'NCT-011',
    title: { ru: 'Золотой час исповедей', en: 'Golden Hour Confessions' },
    artist: { ru: 'Девон Брукс и духовые', en: 'Devon Brooks & The Brass' },
    genre: 'soul',
    year: 1974,
    price: 6200,
    rarity: 'Limited',
    spec: {
      ru: 'Янтарный сплэттер · 180 г',
      en: 'Amber splatter · 180 g',
    },
    note: {
      ru: 'Духовые, ленивый грув и бас, который ведёт за собой.',
      en: 'Brass, a laid-back groove, and a bassline that pulls you in.',
    },
    featuredOrder: 10,
    motif: 'checker',
    palette: ['#1E1612', '#FFB84D', '#8C3B2B', '#F4EBDC'],
    previewDuration: 33,
    audio: {
      style: 'soul',
      bpm: 92,
      chords: [
        [48, 52, 55, 59, 62],
        [50, 53, 57, 60, 64],
        [52, 55, 59, 62, 67],
        [53, 57, 60, 64, 67],
      ],
      bass: [36, 38, 40, 41],
      lead: [67, 71, 74, 76, null, 74, 72, 69],
      crackle: 0.013,
    },
  },
  {
    id: 'nct-012',
    catalogNo: 'NCT-012',
    title: { ru: 'После последнего танца', en: 'After the Last Dance' },
    artist: { ru: 'Сильвия Мерсер', en: 'Sylvia Mercer' },
    genre: 'soul',
    year: 1978,
    price: 5800,
    rarity: 'Rare',
    spec: {
      ru: 'Японское переиздание · вкладыш внутри',
      en: 'Japanese reissue · insert included',
    },
    note: {
      ru: 'Вечерняя пластинка под бокал красного и долгий разговор.',
      en: 'An evening record for a glass of red and a long conversation.',
    },
    featuredOrder: 12,
    motif: 'rings',
    palette: ['#1D1217', '#E59B3A', '#6E1F2A', '#F0E4DD'],
    previewDuration: 34,
    audio: {
      style: 'soul',
      bpm: 76,
      chords: [
        [55, 58, 62, 65, 69],
        [53, 57, 60, 64, 67],
        [51, 55, 58, 62, 65],
        [50, 53, 57, 60, 64],
      ],
      bass: [43, 41, 39, 38],
      lead: [74, null, 72, 70, 69, 67, 65, null],
      crackle: 0.016,
    },
  },
];

// [I18N] Все 5 полок (коллекций) на RU и EN
const COLLECTIONS = [
  {
    id: 'late-night-jazz',
    index: '01',
    title: { ru: 'Ночной джаз', en: 'Late Night Jazz' },
    desc: {
      ru: 'Саксофон без спешки, мягкий контрабас и записи из тесных клубов, где свет гасили раньше, чем заканчивался сет.',
      en: 'Unhurried sax, soft double bass, and recordings from cramped clubs where the lights went out before the set ended.',
    },
    count: { ru: '3 пластинки', en: '3 records' },
    targetGenre: 'jazz',
    gradient:
      'radial-gradient(circle at 75% 22%, rgba(245, 166, 35, 0.55) 0%, rgba(110, 31, 42, 0.45) 42%, #111014 82%)',
  },
  {
    id: '70s-psychedelic',
    index: '02',
    title: { ru: 'Психоделика 70-х', en: '70s Psychedelic' },
    desc: {
      ru: 'Тёплый фузз, плёночное эхо и разворотные конверты, которые приятно рассматривать прямо пока крутится диск.',
      en: 'Warm fuzz, tape echo, and gatefold sleeves made for flipping through while the disc spins.',
    },
    count: { ru: '3 пластинки', en: '3 records' },
    targetGenre: 'rock',
    gradient:
      'radial-gradient(circle at 28% 30%, rgba(217, 78, 59, 0.58) 0%, rgba(110, 31, 42, 0.52) 45%, #120E12 85%)',
  },
  {
    id: 'electronic-pioneers',
    index: '03',
    title: { ru: 'Пионеры электроники', en: 'Electronic Pioneers' },
    desc: {
      ru: 'Ранние синты, ровный ночной пульс и тяжёлые сорокапятки, которые до сих пор звучат свежее половины новых релизов.',
      en: 'Early synths, steady midnight pulse, and heavy 45s that still sound fresher than half of today’s releases.',
    },
    count: { ru: '3 пластинки', en: '3 records' },
    targetGenre: 'electronic',
    gradient:
      'radial-gradient(circle at 80% 35%, rgba(255, 184, 77, 0.42) 0%, rgba(39, 64, 77, 0.65) 48%, #0B0E13 86%)',
  },
  {
    id: 'velvet-soul-vault',
    index: '04',
    title: { ru: 'Бархатный соул', en: 'Velvet Soul Vault' },
    desc: {
      ru: 'Бархатный вокал, живая медь и та самая хрипотца семидесятых, которую не вытащишь ни из одного стриминга.',
      en: 'Velvet vocals, live brass, and that seventies grit no streaming platform can pull off.',
    },
    count: { ru: '3 пластинки', en: '3 records' },
    targetGenre: 'soul',
    gradient:
      'radial-gradient(circle at 25% 25%, rgba(245, 166, 35, 0.52) 0%, rgba(140, 59, 43, 0.5) 44%, #150F12 85%)',
  },
  {
    id: 'japanese-first-press',
    index: '05',
    title: { ru: 'Японские прессы', en: 'Japanese Pressings' },
    desc: {
      ru: 'Безупречно тихая масса, аккуратные вкладыши и родные obi-ленты — всё то, за чем коллекционеры обычно охотятся месяцами.',
      en: 'Dead-quiet vinyl, crisp inserts, and original obi strips — everything collectors usually spend months hunting down.',
    },
    count: { ru: 'Личный отбор', en: 'Personal pick' },
    targetGenre: 'all',
    gradient:
      'radial-gradient(circle at 70% 25%, rgba(235, 194, 130, 0.36) 0%, rgba(110, 31, 42, 0.55) 46%, #0D0D10 88%)',
  },
];

// [I18N] Все 4 отзыва на RU и EN
const REVIEWS = [
  {
    text: {
      ru: 'Забрал «Бархатный туман в Токио» — на паузах вообще тишина. Упаковали так, будто внутри хрустальная люстра, а не конверт с пластинкой.',
      en: 'Picked up Velvet Fog in Tokyo — dead silent between tracks. Packed as if it were a crystal chandelier, not a vinyl sleeve.',
    },
    name: { ru: 'Андрей К.', en: 'Andrey K.' },
    cityKey: 'Санкт-Петербург',
    setup: 'Technics SL-1200GR',
  },
  {
    text: {
      ru: 'Редкий случай, когда оценка VG+ на деле ближе к NM. Обычно ждёшь подвоха, а тут поставила — и просто просидела весь вечер у колонок.',
      en: 'Rare case where a VG+ grade actually plays closer to NM. You usually expect a catch, but I dropped the needle and stayed by the speakers all evening.',
    },
    name: { ru: 'Мария Л.', en: 'Maria L.' },
    cityKey: 'Москва',
    setup: 'Rega Planar 3',
  },
  {
    text: {
      ru: 'Пятничная рассылка — единственная, от которой я не отписываюсь. Поймал тут два двойника на 45 оборотов, за которыми гонялся полгода.',
      en: 'The Friday drop email is the only one I never unsubscribe from. Snagged two 45-RPM doubles here that I’d been hunting for six months.',
    },
    name: { ru: 'Игорь С.', en: 'Igor S.' },
    cityKey: 'Екатеринбург',
    setup: 'Pro-Ject Debut Carbon',
  },
  {
    text: {
      ru: 'Хорошо, что нет сотен случайных дисков. Открываешь каталог — и реально хочется утащить половину, потому что всё подобрано со вкусом.',
      en: 'Love that there aren’t hundreds of random discs. You open the catalog and genuinely want to grab half of it because everything is picked with taste.',
    },
    name: { ru: 'Нина В.', en: 'Nina V.' },
    cityKey: 'Казань',
    setup: 'Thorens TD 160',
  },
];

/* --------------------------------------------------------------------------
3. ГЕНЕРАТОР УНИКАЛЬНЫХ SVG-ОБЛОЖЕК (100% OFFLINE)
   -------------------------------------------------------------------------- */

function escapeSvgText(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function generateCoverSVG(item) {
  const [bg, c1, c2, ink] = item.palette;
  const uid = `${item.id}-${Math.random().toString(36).slice(2, 6)}`;
  const localizedTitle = locText(item.title);
  const localizedArtist = locText(item.artist);
  const shortTitle = localizedTitle.toUpperCase();
  const shortArtist = localizedArtist.toUpperCase();
  let artwork = '';

  switch (item.motif) {
    case 'eclipse':
      artwork = `
        <rect width="300" height="300" fill="${bg}"/>
        <circle cx="150" cy="140" r="96" fill="url(#g-${uid})"/>
        <circle cx="176" cy="126" r="68" fill="${bg}"/>
        <line x1="28" y1="218" x2="272" y2="218" stroke="${c1}" stroke-width="1" opacity="0.6"/>
        <circle cx="150" cy="140" r="108" fill="none" stroke="${ink}" stroke-opacity="0.14" stroke-dasharray="3 5"/>`;
      break;
    case 'stripes':
      artwork = `
        <rect width="300" height="300" fill="${bg}"/>
        <rect x="26" y="54" width="26" height="156" fill="${c1}"/>
        <rect x="64" y="84" width="44" height="126" fill="${c2}"/>
        <rect x="120" y="54" width="18" height="156" fill="${ink}" opacity="0.88"/>
        <rect x="152" y="106" width="122" height="104" fill="url(#g-${uid})" opacity="0.9"/>
        <line x1="26" y1="218" x2="274" y2="218" stroke="${ink}" stroke-opacity="0.22"/>`;
      break;
    case 'arches':
      artwork = `
        <rect width="300" height="300" fill="${bg}"/>
        <path d="M52 214 A98 98 0 0 1 248 214 Z" fill="${c2}" opacity="0.86"/>
        <path d="M84 214 A66 66 0 0 1 216 214 Z" fill="${c1}" opacity="0.88"/>
        <path d="M116 214 A34 34 0 0 1 184 214 Z" fill="${bg}"/>
        <circle cx="150" cy="96" r="14" fill="${ink}"/>`;
      break;
    case 'prism':
      artwork = `
        <rect width="300" height="300" fill="${bg}"/>
        <polygon points="150,48 258,208 42,208" fill="none" stroke="${c1}" stroke-width="2"/>
        <polygon points="150,76 232,200 68,200" fill="url(#g-${uid})" opacity="0.85"/>
        <polygon points="150,112 204,192 96,192" fill="${bg}" opacity="0.72"/>
        <line x1="0" y1="150" x2="300" y2="112" stroke="${ink}" stroke-opacity="0.35" stroke-width="1.2"/>`;
      break;
    case 'waves':
      artwork = `
        <rect width="300" height="300" fill="${bg}"/>
        <path d="M0 100 Q75 60 150 100 T300 100 V300 H0 Z" fill="${c2}" opacity="0.82"/>
        <path d="M0 140 Q75 180 150 140 T300 140 V300 H0 Z" fill="${c1}" opacity="0.52"/>
        <path d="M0 178 Q75 148 150 178 T300 178 V300 H0 Z" fill="${bg}"/>
        <circle cx="222" cy="76" r="24" fill="${c1}"/>`;
      break;
    case 'orbit':
      artwork = `
        <rect width="300" height="300" fill="${bg}"/>
        <ellipse cx="150" cy="136" rx="110" ry="38" transform="rotate(-18 150 136)" fill="none" stroke="${c1}" stroke-width="1.5" opacity="0.85"/>
        <ellipse cx="150" cy="136" rx="88" ry="26" transform="rotate(22 150 136)" fill="none" stroke="${ink}" stroke-width="1" opacity="0.36"/>
        <circle cx="150" cy="136" r="42" fill="url(#g-${uid})"/>
        <circle cx="236" cy="108" r="8" fill="${ink}"/>`;
      break;
    case 'grid':
      artwork = `
        <rect width="300" height="300" fill="${bg}"/>
        <g stroke="${c2}" stroke-width="1" opacity="0.8">
          <path d="M30 70H270M30 105H270M30 140H270M30 175H270M30 210H270"/>
          <path d="M60 40V220M105 40V220M150 40V220M195 40V220M240 40V220"/>
        </g>
        <rect x="105" y="70" width="90" height="90" fill="url(#g-${uid})" opacity="0.88"/>
        <circle cx="150" cy="115" r="22" fill="${bg}"/>
        <rect x="195" y="160" width="45" height="50" fill="${ink}" opacity="0.82"/>`;
      break;
    case 'bars':
      artwork = `
        <rect width="300" height="300" fill="${bg}"/>
        <g fill="${c1}">
          <rect x="40" y="142" width="10" height="68" opacity="0.45"/>
          <rect x="60" y="96" width="10" height="114" opacity="0.72"/>
          <rect x="80" y="64" width="10" height="146"/>
          <rect x="100" y="114" width="10" height="96" opacity="0.62"/>
          <rect x="120" y="82" width="10" height="128" opacity="0.88"/>
          <rect x="140" y="54" width="10" height="156"/>
          <rect x="160" y="102" width="10" height="108" opacity="0.75"/>
          <rect x="180" y="128" width="10" height="82" opacity="0.5"/>
          <rect x="200" y="78" width="10" height="132" opacity="0.9"/>
          <rect x="220" y="118" width="10" height="92" opacity="0.64"/>
          <rect x="240" y="148" width="10" height="62" opacity="0.42"/>
        </g>
        <rect x="40" y="180" width="210" height="30" fill="${c2}" opacity="0.48"/>`;
      break;
    case 'pulse':
      artwork = `
        <rect width="300" height="300" fill="${bg}"/>
        <circle cx="150" cy="134" r="96" fill="none" stroke="${c2}" stroke-width="18" opacity="0.55"/>
        <circle cx="150" cy="134" r="64" fill="none" stroke="${c1}" stroke-width="8" opacity="0.85"/>
        <polyline points="28,134 94,134 114,82 142,184 166,104 188,150 206,134 272,134" fill="none" stroke="${ink}" stroke-width="2.2" stroke-linejoin="round"/>`;
      break;
    case 'sunburst':
      artwork = `
        <rect width="300" height="300" fill="${bg}"/>
        <g opacity="0.78">
          <polygon points="150,214 20,62 68,42" fill="${c2}"/>
          <polygon points="150,214 96,36 146,32" fill="${c1}"/>
          <polygon points="150,214 176,34 226,48" fill="${c2}"/>
          <polygon points="150,214 246,66 286,112" fill="${c1}" opacity="0.65"/>
        </g>
        <circle cx="150" cy="214" r="56" fill="url(#g-${uid})"/>
        <rect y="214" width="300" height="86" fill="${bg}"/>`;
      break;
    case 'checker':
      artwork = `
        <rect width="300" height="300" fill="${bg}"/>
        <rect x="44" y="54" width="68" height="68" fill="${c1}"/>
        <rect x="112" y="122" width="68" height="68" fill="${c2}"/>
        <rect x="180" y="54" width="68" height="68" fill="${ink}" opacity="0.85"/>
        <rect x="180" y="122" width="68" height="68" fill="${c1}" opacity="0.55"/>
        <circle cx="78" cy="156" r="32" fill="${ink}" opacity="0.24"/>
        <line x1="44" y1="208" x2="248" y2="208" stroke="${c1}" stroke-width="1.2"/>`;
      break;
    default:
      artwork = `
        <rect width="300" height="300" fill="${bg}"/>
        <circle cx="150" cy="134" r="90" fill="none" stroke="${c2}" stroke-width="20" opacity="0.68"/>
        <circle cx="150" cy="134" r="58" fill="none" stroke="${c1}" stroke-width="2.5"/>
        <circle cx="150" cy="134" r="30" fill="url(#g-${uid})"/>
        <circle cx="150" cy="134" r="7" fill="${bg}"/>`;
  }

  return `
    <svg viewBox="0 0 300 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${escapeSvgText(t('svg.coverAria', { title: localizedTitle }))}">
      <defs>
        <linearGradient id="g-${uid}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${c1}"/>
          <stop offset="100%" stop-color="${c2}"/>
        </linearGradient>
      </defs>
      ${artwork}
      <rect x="0" y="218" width="300" height="82" fill="rgba(10,10,12,0.78)"/>
      <text x="18" y="246" fill="${ink}" font-family="Playfair Display, Georgia, serif" font-size="14" letter-spacing="0.4">${escapeSvgText(shortTitle.slice(0, 24))}</text>
      <text x="18" y="268" fill="${c1}" font-family="Inter, sans-serif" font-size="9.5" letter-spacing="1.6">${escapeSvgText(shortArtist.slice(0, 28))}</text>
      <text x="18" y="285" fill="${ink}" fill-opacity="0.48" font-family="Inter, sans-serif" font-size="8.2" letter-spacing="1.8">${escapeSvgText(item.catalogNo)} · ${item.year}</text>
    </svg>`;
}

/* --------------------------------------------------------------------------
4. СОСТОЯНИЕ ПРИЛОЖЕНИЯ И ХЕЛПЕРЫ
   -------------------------------------------------------------------------- */

const state = {
  lang: getSavedLanguage(),
  genre: 'all',
  sort: 'featured',
  cart: loadCartFromStorage(),
  deliveryMethod: 'courier',
  paymentMethod: 'card',
  heroRecordIndex: 0,
  heroTrackIndex: 0,
  isSubmittingOrder: false,
  fieldErrors: new Map(), // [I18N] Храним ключи ошибок, чтобы переводить их при смене языка
  contactStatusKey: null,
  newsletterStatusKey: null,
  lastOrderData: null, // [I18N] Данные последнего заказа для перевода сводки успеха
};

// [I18N] Функции перевода
function t(key, vars = null) {
  const dict = I18N[state.lang] || I18N.ru;
  let template = Object.prototype.hasOwnProperty.call(dict, key)
    ? dict[key]
    : (Object.prototype.hasOwnProperty.call(I18N.ru, key) ? I18N.ru[key] : key);

  if (vars) {
    Object.entries(vars).forEach(([k, v]) => {
      template = template.replace(new RegExp(`\\{${k}\\}`, 'g'), String(v));
    });
  }
  return template;
}

function locText(pair) {
  if (typeof pair === 'string') return pair;
  if (!pair || typeof pair !== 'object') return '';
  return pair[state.lang] || pair.ru || pair.en || '';
}

function getLocationLabel(canonicalRu) {
  if (!canonicalRu) return '';
  if (state.lang === 'en') {
    return LOCATION_EN[canonicalRu] || canonicalRu;
  }
  return canonicalRu;
}

function getGenreLabel(genre) {
  return t(`genre.${genre}`);
}

const cardElementMap = new Map();
const formatPrice = (num) => `${new Intl.NumberFormat('ru-RU').format(num)} ₽`;

function formatTime(seconds) {
  const safe = Math.max(0, Math.floor(seconds || 0));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

function pluralizeRecords(n) {
  if (state.lang === 'en') {
    return n === 1 ? 'record' : 'records';
  }
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return 'пластинка';
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'пластинки';
  return 'пластинок';
}

function loadCartFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return {};

    const validIds = new Set(PRODUCTS.map((p) => p.id));
    const cleaned = {};
    Object.entries(parsed).forEach(([id, qty]) => {
      if (validIds.has(id) && Number.isInteger(qty) && qty > 0) {
        cleaned[id] = qty;
      }
    });
    return cleaned;
  } catch {
    return {};
  }
}

function saveCartToStorage() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.cart));
  } catch {
    /* ignore storage quota / private mode errors */
  }
}

function getCartEntries() {
  return Object.entries(state.cart)
    .map(([id, qty]) => {
      const product = PRODUCTS.find((p) => p.id === id);
      return product ? { product, qty } : null;
    })
    .filter(Boolean);
}

function calculateShippingCost(subtotal, count, method = state.deliveryMethod) {
  if (count === 0) return 0;
  if (method === 'pickup') return 0;
  if (subtotal >= FREE_SHIPPING_THRESHOLD) return 0;
  return method === 'post' ? POST_SHIPPING_COST : COURIER_SHIPPING_COST;
}

function getCartTotals() {
  const entries = getCartEntries();
  const count = entries.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = entries.reduce((sum, item) => sum + item.product.price * item.qty, 0);
  const shipping = calculateShippingCost(subtotal, count, state.deliveryMethod);
  return { entries, count, subtotal, shipping, total: subtotal + shipping };
}

function showToast(message) {
  const container = document.getElementById('toastContainer');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = 'toast';

  const dot = document.createElement('span');
  dot.className = 'toast__dot';
  const text = document.createElement('span');
  text.textContent = message;

  toast.append(dot, text);
  container.appendChild(toast);

  requestAnimationFrame(() => toast.classList.add('is-show'));

  window.setTimeout(() => {
    toast.classList.remove('is-show');
    window.setTimeout(() => toast.remove(), 380);
  }, 2800);
}

/* --------------------------------------------------------------------------
5. МУЗЫКАЛЬНЫЙ ДВИЖОК НА WEB AUDIO API
   Синтезирует тёплые отрывки в стиле Jazz / Rock / Electronic / Soul
   с лёгким виниловым треском. Гарантирует, что одновременно играет один поток.
   -------------------------------------------------------------------------- */

const midiToHz = (midi) => 440 * Math.pow(2, (midi - 69) / 12);

class VinylAudioEngine {
  constructor() {
    this.ctx = null;
    this.compressor = null;
    this.noiseBuffer = null;

    this.sessionGain = null;
    this.crackleSource = null;
    this.stepTimer = null;
    this.progressTimer = null;

    this.activeKey = null;
    this.isPlaying = false;
    this.isPaused = false;

    this.currentProfile = null;
    this.currentDuration = 34;
    this.currentCallbacks = null;
    this.stepIndex = 0;

    this.startedAtMs = 0;
    this.elapsedBeforePause = 0;
  }

  ensureContext() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.compressor = this.ctx.createDynamicsCompressor();
      this.compressor.threshold.value = -16;
      this.compressor.knee.value = 18;
      this.compressor.ratio.value = 4;
      this.compressor.attack.value = 0.01;
      this.compressor.release.value = 0.25;
      this.compressor.connect(this.ctx.destination);
      this.noiseBuffer = this.buildNoiseBuffer(2.5);
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  buildNoiseBuffer(seconds) {
    const sampleRate = this.ctx.sampleRate;
    const length = Math.floor(sampleRate * seconds);
    const buffer = this.ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < length; i += 1) {
      const r = Math.random();
      if (r > 0.9985) {
        data[i] = (Math.random() * 2 - 1) * 0.9;
      } else if (r > 0.985) {
        data[i] = (Math.random() * 2 - 1) * 0.14;
      } else {
        data[i] = (Math.random() * 2 - 1) * 0.025;
      }
    }
    return buffer;
  }

  startCrackle(targetGain, level = 0.014) {
    if (!this.noiseBuffer || !level) return null;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1800;
    filter.Q.value = 0.7;

    const gain = this.ctx.createGain();
    gain.gain.value = level;

    src.connect(filter);
    filter.connect(gain);
    gain.connect(targetGain);
    src.start();
    return src;
  }

  playTone({ target, freq, type = 'sine', start, dur, gainPeak = 0.08, cutoff = null, attack = 0.015 }) {
    const osc = this.ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0001, start);
    env.gain.linearRampToValueAtTime(gainPeak, start + attack);
    env.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    if (cutoff) {
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(cutoff, start);
      filter.Q.value = 1.2;
      osc.connect(filter);
      filter.connect(env);
    } else {
      osc.connect(env);
    }

    env.connect(target);
    osc.start(start);
    osc.stop(start + dur + 0.06);
  }

  playPercussion({ target, kind, start }) {
    if (kind === 'kick') {
      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(118, start);
      osc.frequency.exponentialRampToValueAtTime(42, start + 0.14);
      env.gain.setValueAtTime(0.22, start);
      env.gain.exponentialRampToValueAtTime(0.0001, start + 0.24);
      osc.connect(env);
      env.connect(target);
      osc.start(start);
      osc.stop(start + 0.28);
      return;
    }

    if (!this.noiseBuffer) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    const env = this.ctx.createGain();

    if (kind === 'brush' || kind === 'hat') {
      filter.type = 'highpass';
      filter.frequency.value = kind === 'hat' ? 5200 : 3200;
      const peak = kind === 'hat' ? 0.055 : 0.04;
      const dur = kind === 'hat' ? 0.075 : 0.14;
      env.gain.setValueAtTime(peak, start);
      env.gain.exponentialRampToValueAtTime(0.0001, start + dur);
      src.connect(filter);
      filter.connect(env);
      env.connect(target);
      src.start(start, Math.random() * 1.2, dur + 0.04);
    } else if (kind === 'snare') {
      filter.type = 'bandpass';
      filter.frequency.value = 1750;
      filter.Q.value = 0.8;
      env.gain.setValueAtTime(0.11, start);
      env.gain.exponentialRampToValueAtTime(0.0001, start + 0.16);
      src.connect(filter);
      filter.connect(env);
      env.connect(target);
      src.start(start, Math.random() * 1.1, 0.2);
    }
  }

  scheduleStep(step, target) {
    if (!this.isPlaying || !this.ctx || !this.currentProfile) return;

    const p = this.currentProfile;
    const eighthSec = 60 / p.bpm / 2;
    const swingOffset = p.style === 'jazz' && step % 2 === 1 ? eighthSec * 0.26 : 0;
    const t0 = Math.max(this.ctx.currentTime + 0.01, this.ctx.currentTime + 0.03 + swingOffset);

    const bar = Math.floor(step / 8);
    const beatInBar = step % 8;
    const chord = p.chords[bar % p.chords.length];
    const bassMidi = p.bass[bar % p.bass.length];
    const leadNote = p.lead[beatInBar % p.lead.length];

    if (p.style === 'jazz') {
      if (beatInBar === 0 || beatInBar === 5) {
        chord.forEach((m) => {
          this.playTone({
            target,
            freq: midiToHz(m),
            type: 'triangle',
            start: t0,
            dur: eighthSec * 4.2,
            gainPeak: 0.032,
            cutoff: 1350,
            attack: 0.03,
          });
        });
      }
      if (beatInBar === 0 || beatInBar === 4) {
        const b = beatInBar === 4 ? bassMidi + 7 : bassMidi;
        this.playTone({
          target,
          freq: midiToHz(b),
          type: 'triangle',
          start: t0,
          dur: eighthSec * 2.2,
          gainPeak: 0.11,
          cutoff: 420,
          attack: 0.012,
        });
      }
      if (beatInBar % 2 === 0 || beatInBar === 3 || beatInBar === 7) {
        this.playPercussion({ target, kind: 'brush', start: t0 });
      }
      if (leadNote) {
        this.playTone({
          target,
          freq: midiToHz(leadNote),
          type: 'sine',
          start: t0,
          dur: eighthSec * 2.4,
          gainPeak: 0.042,
          attack: 0.025,
        });
      }
    } else if (p.style === 'rock') {
      if (beatInBar === 0 || beatInBar === 4) {
        chord.slice(0, 4).forEach((m) => {
          this.playTone({
            target,
            freq: midiToHz(m),
            type: 'sawtooth',
            start: t0,
            dur: eighthSec * 3.8,
            gainPeak: 0.024,
            cutoff: 980,
            attack: 0.02,
          });
        });
      }
      if (beatInBar === 0 || beatInBar === 2 || beatInBar === 4 || beatInBar === 6) {
        const offset = beatInBar === 6 ? 7 : 0;
        this.playTone({
          target,
          freq: midiToHz(bassMidi + offset),
          type: 'sawtooth',
          start: t0,
          dur: eighthSec * 1.4,
          gainPeak: 0.068,
          cutoff: 380,
          attack: 0.008,
        });
      }
      if (beatInBar === 0 || beatInBar === 4) this.playPercussion({ target, kind: 'kick', start: t0 });
      if (beatInBar === 2 || beatInBar === 6) this.playPercussion({ target, kind: 'snare', start: t0 });
      this.playPercussion({ target, kind: 'hat', start: t0 });
      if (leadNote) {
        this.playTone({
          target,
          freq: midiToHz(leadNote),
          type: 'triangle',
          start: t0,
          dur: eighthSec * 1.65,
          gainPeak: 0.036,
          cutoff: 1900,
          attack: 0.015,
        });
      }
    } else if (p.style === 'electronic') {
      if (beatInBar === 0) {
        chord.forEach((m) => {
          this.playTone({
            target,
            freq: midiToHz(m),
            type: 'sawtooth',
            start: t0,
            dur: eighthSec * 7.6,
            gainPeak: 0.017,
            cutoff: 820,
            attack: 0.16,
          });
        });
      }
      const octave = beatInBar % 2 === 1 ? 12 : 0;
      this.playTone({
        target,
        freq: midiToHz(bassMidi + octave),
        type: 'square',
        start: t0,
        dur: eighthSec * 0.8,
        gainPeak: 0.044,
        cutoff: 520,
        attack: 0.006,
      });
      if (beatInBar % 2 === 0) this.playPercussion({ target, kind: 'kick', start: t0 });
      if (beatInBar % 2 === 1) this.playPercussion({ target, kind: 'hat', start: t0 });
      if (leadNote) {
        this.playTone({
          target,
          freq: midiToHz(leadNote),
          type: 'triangle',
          start: t0,
          dur: eighthSec * 0.9,
          gainPeak: 0.03,
          cutoff: 2400,
          attack: 0.008,
        });
      }
    } else {
      // Soul
      if (beatInBar === 0 || beatInBar === 3 || beatInBar === 6) {
        chord.forEach((m) => {
          this.playTone({
            target,
            freq: midiToHz(m),
            type: 'sine',
            start: t0,
            dur: eighthSec * 3.1,
            gainPeak: 0.032,
            attack: 0.025,
          });
        });
      }
      if (beatInBar === 0 || beatInBar === 3 || beatInBar === 5) {
        const b = beatInBar === 5 ? bassMidi + 5 : bassMidi;
        this.playTone({
          target,
          freq: midiToHz(b),
          type: 'triangle',
          start: t0,
          dur: eighthSec * 1.8,
          gainPeak: 0.115,
          cutoff: 440,
          attack: 0.012,
        });
      }
      if (beatInBar === 0 || beatInBar === 5) this.playPercussion({ target, kind: 'kick', start: t0 });
      if (beatInBar === 2 || beatInBar === 6) this.playPercussion({ target, kind: 'snare', start: t0 });
      if (beatInBar % 2 === 0) this.playPercussion({ target, kind: 'hat', start: t0 });
      if (leadNote) {
        this.playTone({
          target,
          freq: midiToHz(leadNote),
          type: 'triangle',
          start: t0,
          dur: eighthSec * 2.1,
          gainPeak: 0.034,
          cutoff: 1600,
          attack: 0.03,
        });
      }
    }
  }

  getElapsed() {
    if (!this.isPlaying) return this.elapsedBeforePause;
    return this.elapsedBeforePause + (performance.now() - this.startedAtMs) / 1000;
  }

  play({ key, profile, duration = 34, startOffset = 0, callbacks = {} }) {
    const isSameResume = this.activeKey === key && this.isPaused && startOffset === 0;
    const resumeAt = isSameResume ? this.elapsedBeforePause : startOffset;

    this.stop(true);

    const ctx = this.ensureContext();
    if (!ctx) {
      callbacks.onError?.(t('toast.audioUnsupported'));
      return false;
    }

    this.activeKey = key;
    this.currentProfile = profile;
    this.currentDuration = duration;
    this.currentCallbacks = callbacks;
    this.elapsedBeforePause = Math.max(0, Math.min(resumeAt, duration));
    this.startedAtMs = performance.now();
    this.isPlaying = true;
    this.isPaused = false;

    const sessionGain = ctx.createGain();
    const now = ctx.currentTime;
    sessionGain.gain.setValueAtTime(0.0001, now);
    sessionGain.gain.linearRampToValueAtTime(0.88, now + 0.14);
    sessionGain.connect(this.compressor);
    this.sessionGain = sessionGain;

    this.crackleSource = this.startCrackle(sessionGain, profile.crackle ?? 0.014);

    const stepMs = (60 / profile.bpm / 2) * 1000;
    this.stepIndex = Math.floor((this.elapsedBeforePause * 1000) / stepMs);

    this.scheduleStep(this.stepIndex, sessionGain);
    this.stepIndex += 1;

    this.stepTimer = window.setInterval(() => {
      if (!this.isPlaying) return;
      this.scheduleStep(this.stepIndex, sessionGain);
      this.stepIndex += 1;
    }, stepMs);

    callbacks.onStart?.(this.elapsedBeforePause, duration);

    this.progressTimer = window.setInterval(() => {
      if (!this.isPlaying) return;
      const elapsed = this.getElapsed();
      if (elapsed >= duration) {
        this.finishTrack();
        return;
      }
      callbacks.onProgress?.(elapsed, duration);
    }, 100);

    return true;
  }

  pause() {
    if (!this.isPlaying) return;
    this.elapsedBeforePause = Math.min(this.getElapsed(), this.currentDuration);
    const cb = this.currentCallbacks;
    this.teardownAudio();
    this.isPlaying = false;
    this.isPaused = true;
    cb?.onPause?.(this.elapsedBeforePause, this.currentDuration);
  }

  finishTrack() {
    const cb = this.currentCallbacks;
    const dur = this.currentDuration;
    this.teardownAudio();
    this.isPlaying = false;
    this.isPaused = false;
    this.elapsedBeforePause = 0;
    this.activeKey = null;
    this.currentCallbacks = null;
    cb?.onEnd?.(dur);
  }

  stop(silentSwitch = false) {
    const cb = this.currentCallbacks;
    const hadSession = this.isPlaying || this.isPaused || Boolean(this.activeKey);
    this.teardownAudio();
    this.isPlaying = false;
    this.isPaused = false;
    this.elapsedBeforePause = 0;
    this.activeKey = null;
    this.currentCallbacks = null;
    if (hadSession && (!silentSwitch || cb)) {
      cb?.onStop?.();
    }
  }

  teardownAudio() {
    if (this.stepTimer) {
      window.clearInterval(this.stepTimer);
      this.stepTimer = null;
    }
    if (this.progressTimer) {
      window.clearInterval(this.progressTimer);
      this.progressTimer = null;
    }
    if (this.crackleSource) {
      const oldNoise = this.crackleSource;
      this.crackleSource = null;
      try {
        oldNoise.stop();
        oldNoise.disconnect();
      } catch {
        /* ignore already stopped source */
      }
    }
    if (this.sessionGain && this.ctx) {
      const oldGain = this.sessionGain;
      this.sessionGain = null;
      const now = this.ctx.currentTime;
      try {
        oldGain.gain.cancelScheduledValues(now);
        oldGain.gain.setValueAtTime(Math.max(oldGain.gain.value, 0.0001), now);
        oldGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
        window.setTimeout(() => {
          try { oldGain.disconnect(); } catch { /* ignore */ }
        }, 120);
      } catch {
        /* ignore */
      }
    }
  }
}

const audioEngine = new VinylAudioEngine();

/* --------------------------------------------------------------------------
6. МГНОВЕННЫЙ ЦЕЛЬНЫЙ КУРСОР (БЕЗ ИНЕРЦИИ И ОТСТАВАНИЯ)
   -------------------------------------------------------------------------- */

function initCustomCursor() {
  if (!window.matchMedia('(pointer: fine)').matches) return;

  const cursor = document.getElementById('vinylCursor');
  if (!cursor) return;

  const interactiveSelector =
    'a, button, select, [role="button"], .collection-card, .radio-card, .track-btn, .hero-dot';
  const textInputSelector =
    'input[type="text"], input[type="email"], input[type="tel"], input[type="search"], textarea';
  let activated = false;

  const moveCursor = (e) => {
    cursor.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;

    if (!activated) {
      activated = true;
      document.body.classList.add('has-custom-cursor');
      cursor.classList.add('is-visible');
    }
  };

  window.addEventListener('pointermove', moveCursor, { passive: true });

  document.addEventListener('mouseleave', () => {
    cursor.classList.remove('is-visible');
  });

  document.addEventListener('mouseenter', () => {
    if (activated) cursor.classList.add('is-visible');
  });

  document.addEventListener('pointerover', (e) => {
    const isText = Boolean(e.target.closest(textInputSelector));
    cursor.classList.toggle('is-text-field', isText);
    cursor.classList.toggle('is-hover', !isText && Boolean(e.target.closest(interactiveSelector)));
  });

  window.addEventListener('pointerdown', () => cursor.classList.add('is-pressed'));
  window.addEventListener('pointerup', () => cursor.classList.remove('is-pressed'));
}

/* --------------------------------------------------------------------------
7. ХЕДЕР И НАВИГАЦИЯ
   -------------------------------------------------------------------------- */

function initHeader() {
  const header = document.getElementById('header');
  const burger = document.getElementById('burgerBtn');
  const nav = document.getElementById('mainNav');
  if (!header || !burger || !nav) return;

  const navLinks = Array.from(nav.querySelectorAll('.nav__link'));

  const onScroll = () => {
    header.classList.toggle('is-scrolled', window.scrollY > 32);
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  const closeMenu = () => {
    burger.classList.remove('is-open');
    nav.classList.remove('is-open');
    burger.setAttribute('aria-expanded', 'false');
    const overlayOpen =
      document.getElementById('cartDrawer')?.classList.contains('is-open') ||
      document.getElementById('checkoutModal')?.classList.contains('is-open');
    if (!overlayOpen) {
      document.body.classList.remove('is-locked');
    }
  };

  burger.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('is-open');
    burger.classList.toggle('is-open', isOpen);
    burger.setAttribute('aria-expanded', String(isOpen));
    document.body.classList.toggle('is-locked', isOpen);
  });

  navLinks.forEach((link) => {
    link.addEventListener('click', closeMenu);
  });

  const sections = ['catalog', 'collections', 'about', 'contacts']
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  if ('IntersectionObserver' in window) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = `#${entry.target.id}`;
          navLinks.forEach((link) => {
            link.classList.toggle('is-active', link.getAttribute('href') === id);
          });
        });
      },
      { rootMargin: '-40% 0px -50% 0px' }
    );
    sections.forEach((sec) => navObserver.observe(sec));
  }
}

/* --------------------------------------------------------------------------
8. HERO-ПРОИГРЫВАТЕЛЬ: 4 ПЛАСТИНКИ, ТРЕКИ И PLAY/PAUSE
   [I18N] Все подписи, названия пластинок/треков и статусы берутся из словаря.
   -------------------------------------------------------------------------- */

let refreshHeroLocale = () => {};

function initHeroPlayer() {
  const hero = document.getElementById('hero');
  const wrapper = document.getElementById('turntableWrapper');
  const turntable = document.getElementById('turntable');
  const labelEl = document.getElementById('heroVinylLabel');
  const labelTopText = document.getElementById('heroLabelTopText');
  const labelBottomText = document.getElementById('heroLabelBottomText');
  const rpmEl = document.getElementById('heroVinylRpm');
  const hintEl = document.getElementById('heroVinylHint');

  const coverPreview = document.getElementById('heroCoverPreview');
  const titleEl = document.getElementById('heroAlbumTitle');
  const artistEl = document.getElementById('heroAlbumArtist');
  const metaEl = document.getElementById('heroAlbumMeta');
  const indexEl = document.getElementById('heroRecordIndex');

  const playBtn = document.getElementById('heroPlayBtn');
  const playLabel = document.getElementById('heroPlayLabel');
  const prevBtn = document.getElementById('heroPrevRecord');
  const nextBtn = document.getElementById('heroNextRecord');
  const dotsWrap = document.getElementById('heroDots');
  const trackListEl = document.getElementById('heroTrackList');

  const glowAmber = document.getElementById('heroGlowAmber');
  const glowBurgundy = document.getElementById('heroGlowBurgundy');
  const nowTrackEl = document.getElementById('heroCurrentTrack');
  const nowTagEl = document.getElementById('heroNowTag');
  const progressFill = document.getElementById('heroProgressFill');
  const timeCurrentEl = document.getElementById('heroTimeCurrent');
  const timeTotalEl = document.getElementById('heroTimeTotal');

  if (!wrapper || !turntable) return;

  const getHeroAudioKey = () => `hero:${state.heroRecordIndex}:${state.heroTrackIndex}`;

  const updateNowTag = () => {
    if (!nowTagEl) return;
    const rec = HERO_RECORDS[state.heroRecordIndex];
    const key = getHeroAudioKey();
    if (audioEngine.activeKey === key && audioEngine.isPlaying) {
      nowTagEl.textContent = t('hero.tagSpinning', { rpm: rec.rpm });
    } else if (audioEngine.activeKey === key && audioEngine.isPaused) {
      nowTagEl.textContent = t('hero.tagPaused', { rpm: rec.rpm });
    } else {
      nowTagEl.textContent = t('hero.tagReady', { rpm: rec.rpm });
    }
  };

  const setSpinUI = (playing) => {
    wrapper.classList.toggle('is-spinning', playing);
    turntable.classList.toggle('is-spinning', playing);
    turntable.setAttribute('aria-pressed', String(playing));
    if (playBtn) {
      playBtn.classList.toggle('is-playing', playing);
      playBtn.setAttribute('aria-pressed', String(playing));
      playBtn.setAttribute('aria-label', playing ? t('hero.pauseAria') : t('hero.playAria'));
    }
    if (playLabel) playLabel.textContent = playing ? t('hero.pause') : t('hero.listen');
    if (hintEl) hintEl.textContent = playing ? t('hero.pause') : t('hero.clickToListen');

    if (trackListEl) {
      trackListEl.querySelectorAll('.track-btn').forEach((btn, idx) => {
        btn.classList.toggle('is-active', idx === state.heroTrackIndex);
        btn.classList.toggle('is-playing', playing && idx === state.heroTrackIndex);
      });
    }
    updateNowTag();
  };

  const resetProgressUI = (elapsed = 0) => {
    const rec = HERO_RECORDS[state.heroRecordIndex];
    const track = rec.tracks[state.heroTrackIndex];
    const pct = track.duration > 0 ? (elapsed / track.duration) * 100 : 0;
    if (progressFill) progressFill.style.width = `${Math.min(100, pct).toFixed(2)}%`;
    if (timeCurrentEl) timeCurrentEl.textContent = formatTime(elapsed);
    if (timeTotalEl) timeTotalEl.textContent = formatTime(track.duration);
  };

  const renderDots = () => {
    if (!dotsWrap) return;
    dotsWrap.innerHTML = HERO_RECORDS.map(
      (rec, i) => `
        <button
          class="hero-dot ${i === state.heroRecordIndex ? 'is-active' : ''}"
          type="button"
          data-record-index="${i}"
          aria-label="${escapeHtml(t('hero.dotAria', { index: i + 1, title: locText(rec.title) }))}"
          aria-current="${i === state.heroRecordIndex ? 'true' : 'false'}"
        ></button>`
    ).join('');
  };

  const renderTracks = () => {
    if (!trackListEl) return;
    const rec = HERO_RECORDS[state.heroRecordIndex];
    const isHeroPlaying = audioEngine.isPlaying && audioEngine.activeKey === getHeroAudioKey();

    trackListEl.innerHTML = rec.tracks
      .map(
        (tr, idx) => `
          <button
            class="track-btn ${idx === state.heroTrackIndex ? 'is-active' : ''} ${isHeroPlaying && idx === state.heroTrackIndex ? 'is-playing' : ''}"
            type="button"
            data-track-index="${idx}"
          >
            <span class="track-btn__num">0${idx + 1}</span>
            <span class="track-btn__title">${escapeHtml(locText(tr.title))}</span>
            <span class="track-btn__dur">${formatTime(tr.duration)}</span>
          </button>`
      )
      .join('');
  };

  const renderCurrentRecord = () => {
    const rec = HERO_RECORDS[state.heroRecordIndex];
    const track = rec.tracks[state.heroTrackIndex];
    const recTitle = locText(rec.title);
    const recArtist = locText(rec.artist);
    const recGenre = getGenreLabel(rec.genre);

    if (labelEl) labelEl.style.background = rec.labelGradient;
    if (labelTopText) labelTopText.textContent = recTitle.toUpperCase().slice(0, 23);
    if (labelBottomText) {
      labelBottomText.textContent = t('hero.labelBottom', {
        genre: recGenre.toUpperCase(),
        catalogNo: rec.catalogNo,
      });
    }
    if (rpmEl) rpmEl.textContent = rec.rpm;

    if (glowAmber) {
      glowAmber.style.background = `radial-gradient(circle, ${rec.glowAmber}, transparent 70%)`;
    }
    if (glowBurgundy) {
      glowBurgundy.style.background = `radial-gradient(circle, ${rec.glowBurgundy}, transparent 72%)`;
    }

    if (coverPreview) coverPreview.innerHTML = generateCoverSVG(rec);
    if (titleEl) titleEl.textContent = recTitle;
    if (artistEl) artistEl.textContent = recArtist;
    if (metaEl) {
      metaEl.textContent = t('hero.albumMeta', {
        genre: recGenre,
        year: rec.year,
        rpm: rec.rpm,
      });
    }
    if (indexEl) indexEl.textContent = `0${state.heroRecordIndex + 1} / 0${HERO_RECORDS.length}`;
    if (nowTrackEl) nowTrackEl.textContent = `${recArtist} — ${locText(track.title)}`;

    renderDots();
    renderTracks();
    const isCurrentHero = audioEngine.activeKey === getHeroAudioKey();
    resetProgressUI(isCurrentHero ? audioEngine.getElapsed() : 0);
    setSpinUI(isCurrentHero && audioEngine.isPlaying);
  };

  // [I18N] Вызывается при смене языка, не прерывая воспроизведение
  refreshHeroLocale = () => {
    renderCurrentRecord();
  };

  const playHeroCurrent = () => {
    const rec = HERO_RECORDS[state.heroRecordIndex];
    const track = rec.tracks[state.heroTrackIndex];
    const key = getHeroAudioKey();

    audioEngine.play({
      key,
      profile: track.audio,
      duration: track.duration,
      startOffset: 0,
      callbacks: {
        onStart: (elapsed) => {
          setSpinUI(true);
          resetProgressUI(elapsed);
        },
        onProgress: (elapsed) => {
          resetProgressUI(elapsed);
        },
        onPause: (elapsed) => {
          setSpinUI(false);
          resetProgressUI(elapsed);
        },
        onStop: () => {
          setSpinUI(false);
          resetProgressUI(0);
        },
        onEnd: () => {
          if (state.heroTrackIndex < rec.tracks.length - 1) {
            state.heroTrackIndex += 1;
            renderCurrentRecord();
            playHeroCurrent();
          } else {
            setSpinUI(false);
            resetProgressUI(0);
          }
        },
        onError: (msg) => showToast(msg),
      },
    });
  };

  const toggleHeroPlay = () => {
    const key = getHeroAudioKey();
    if (audioEngine.activeKey === key && audioEngine.isPlaying) {
      audioEngine.pause();
    } else {
      playHeroCurrent();
    }
  };

  const switchRecord = (nextIndex) => {
    const total = HERO_RECORDS.length;
    const normalized = (nextIndex + total) % total;
    if (normalized === state.heroRecordIndex) return;

    const wasHeroPlaying = audioEngine.isPlaying && audioEngine.activeKey?.startsWith('hero:');
    if (audioEngine.activeKey?.startsWith('hero:')) {
      audioEngine.stop(true);
    }

    state.heroRecordIndex = normalized;
    state.heroTrackIndex = 0;
    renderCurrentRecord();

    if (wasHeroPlaying) {
      playHeroCurrent();
    } else {
      setSpinUI(false);
    }
  };

  turntable.addEventListener('click', toggleHeroPlay);
  turntable.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      toggleHeroPlay();
    }
  });

  playBtn?.addEventListener('click', toggleHeroPlay);
  prevBtn?.addEventListener('click', () => switchRecord(state.heroRecordIndex - 1));
  nextBtn?.addEventListener('click', () => switchRecord(state.heroRecordIndex + 1));

  dotsWrap?.addEventListener('click', (e) => {
    const dot = e.target.closest('[data-record-index]');
    if (!dot) return;
    switchRecord(Number(dot.dataset.recordIndex));
  });

  trackListEl?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-track-index]');
    if (!btn) return;
    const idx = Number(btn.dataset.trackIndex);

    if (idx === state.heroTrackIndex && audioEngine.activeKey === getHeroAudioKey()) {
      toggleHeroPlay();
      return;
    }
    state.heroTrackIndex = idx;
    renderCurrentRecord();
    playHeroCurrent();
  });

  if (hero && window.matchMedia('(pointer: fine)').matches) {
    hero.addEventListener('mousemove', (e) => {
      const rect = turntable.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const rx = ((e.clientY - cy) / window.innerHeight) * -12;
      const ry = ((e.clientX - cx) / window.innerWidth) * 12;
      turntable.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
    });

    hero.addEventListener('mouseleave', () => {
      turntable.style.transform = 'rotateX(0deg) rotateY(0deg)';
    });
  }

  renderCurrentRecord();
}

/* --------------------------------------------------------------------------
9. КАТАЛОГ, ФИЛЬТР (FLIP), СОРТИРОВКА, 3D-НАКЛОН И ПРОСЛУШИВАНИЕ ОТРЫВКОВ
   -------------------------------------------------------------------------- */

const PREVIEW_PLAY_ICON = `
  <svg viewBox="0 0 16 16" width="12" height="12" fill="currentColor" aria-hidden="true">
    <path d="M4 2.8l9 5.2-9 5.2V2.8z"/>
  </svg>`;

const PREVIEW_PAUSE_ICON = `
  <svg viewBox="0 0 16 16" width="12" height="12" fill="currentColor" aria-hidden="true">
    <rect x="3.5" y="2.8" width="3" height="10.4" rx="0.8"/>
    <rect x="9.5" y="2.8" width="3" height="10.4" rx="0.8"/>
  </svg>`;

function resetCardPreviewUI(card, duration) {
  if (!card) return;
  const btn = card.querySelector('.btn-preview');
  const icon = card.querySelector('.btn-preview__icon');
  const label = card.querySelector('.btn-preview__label');
  const fill = card.querySelector('.preview-meter__fill');
  const timeEl = card.querySelector('.preview-time');

  card.classList.remove('is-preview-playing');
  if (btn) {
    btn.classList.remove('is-playing');
    btn.setAttribute('aria-pressed', 'false');
  }
  if (icon) icon.innerHTML = PREVIEW_PLAY_ICON;
  if (label) label.textContent = t('hero.listen');
  if (fill) fill.style.width = '0%';
  if (timeEl) timeEl.textContent = formatTime(duration);
}

function toggleCatalogPreview(product, card) {
  const key = `catalog:${product.id}`;

  if (audioEngine.activeKey === key && audioEngine.isPlaying) {
    audioEngine.stop();
    return;
  }

  const btn = card.querySelector('.btn-preview');
  const icon = card.querySelector('.btn-preview__icon');
  const label = card.querySelector('.btn-preview__label');
  const fill = card.querySelector('.preview-meter__fill');
  const timeEl = card.querySelector('.preview-time');

  audioEngine.play({
    key,
    profile: product.audio,
    duration: product.previewDuration,
    callbacks: {
      onStart: () => {
        card.classList.add('is-preview-playing');
        btn?.classList.add('is-playing');
        btn?.setAttribute('aria-pressed', 'true');
        if (icon) icon.innerHTML = PREVIEW_PAUSE_ICON;
        if (label) label.textContent = t('hero.pause');
        showToast(t('toast.preview', { title: locText(product.title) }));
      },
      onProgress: (elapsed, duration) => {
        const pct = duration > 0 ? (elapsed / duration) * 100 : 0;
        if (fill) fill.style.width = `${Math.min(100, pct).toFixed(2)}%`;
        if (timeEl) timeEl.textContent = formatTime(elapsed);
      },
      onStop: () => resetCardPreviewUI(card, product.previewDuration),
      onEnd: () => resetCardPreviewUI(card, product.previewDuration),
      onError: (msg) => showToast(msg),
    },
  });
}

// [I18N] Обновляет все тексты и SVG-обложку карточки на месте без потери состояния
function updateProductCardLocale(card, product) {
  if (!card) return;
  const titleText = locText(product.title);
  const isPlaying = audioEngine.activeKey === `catalog:${product.id}` && audioEngine.isPlaying;

  const coverEl = card.querySelector('.product-card__cover');
  if (coverEl) {
    const badgeClass = product.rarity === 'Rare' ? 'badge--rare' : 'badge--limited';
    const badgeText = product.rarity === 'Rare' ? t('badge.rare') : t('badge.limited');
    coverEl.innerHTML = `
      ${generateCoverSVG(product)}
      <div class="product-card__badges">
        <span class="badge ${badgeClass}">${escapeHtml(badgeText)}</span>
        <span class="badge badge--cat">${escapeHtml(product.catalogNo)}</span>
      </div>`;
  }

  const genreEl = card.querySelector('.product-card__top-meta span:first-child');
  if (genreEl) genreEl.textContent = getGenreLabel(product.genre);

  const titleEl = card.querySelector('.product-card__title');
  if (titleEl) titleEl.textContent = titleText;

  const artistEl = card.querySelector('.product-card__artist');
  if (artistEl) artistEl.textContent = locText(product.artist);

  const specEl = card.querySelector('.product-card__spec');
  if (specEl) specEl.textContent = locText(product.spec);

  const noteEl = card.querySelector('.product-card__note');
  if (noteEl) noteEl.textContent = locText(product.note);

  const previewBtn = card.querySelector('.btn-preview');
  if (previewBtn) {
    previewBtn.setAttribute('aria-label', t('catalog.previewAria', { title: titleText }));
  }

  const previewLabel = card.querySelector('.btn-preview__label');
  if (previewLabel) previewLabel.textContent = isPlaying ? t('hero.pause') : t('hero.listen');

  const addBtn = card.querySelector('.btn-add');
  const addSpan = addBtn?.querySelector('span');
  if (addSpan) {
    addSpan.textContent = addBtn.dataset.addedState === 'true' ? t('catalog.addedBtn') : t('catalog.addBtn');
  }
}

function createProductCard(product) {
  const card = document.createElement('article');
  card.className = 'product-card';
  card.dataset.id = product.id;

  const badgeClass = product.rarity === 'Rare' ? 'badge--rare' : 'badge--limited';
  const badgeText = product.rarity === 'Rare' ? t('badge.rare') : t('badge.limited');
  const titleText = locText(product.title);

  card.innerHTML = `
    <div class="product-card__inner">
      <div class="product-card__glare" aria-hidden="true"></div>

      <div class="product-card__media">
        <div class="product-card__vinyl-peek" style="--label-color:${product.palette[1]}" aria-hidden="true"></div>
        <div class="product-card__cover">
          ${generateCoverSVG(product)}
          <div class="product-card__badges">
            <span class="badge ${badgeClass}">${escapeHtml(badgeText)}</span>
            <span class="badge badge--cat">${escapeHtml(product.catalogNo)}</span>
          </div>
        </div>
      </div>

      <div class="product-card__body">
        <div class="product-card__top-meta">
          <span>${escapeHtml(getGenreLabel(product.genre))}</span>
          <span class="product-card__year">${product.year}</span>
        </div>
        <h3 class="product-card__title">${escapeHtml(titleText)}</h3>
        <p class="product-card__artist">${escapeHtml(locText(product.artist))}</p>
        <p class="product-card__spec">${escapeHtml(locText(product.spec))}</p>
        <p class="product-card__note">${escapeHtml(locText(product.note))}</p>

        <div class="product-card__preview">
          <button
            class="btn-preview"
            type="button"
            data-preview-id="${product.id}"
            aria-pressed="false"
            aria-label="${escapeHtml(t('catalog.previewAria', { title: titleText }))}"
          >
            <span class="btn-preview__icon">${PREVIEW_PLAY_ICON}</span>
            <span class="btn-preview__label">${escapeHtml(t('hero.listen'))}</span>
          </button>

          <div class="preview-meter" aria-hidden="true">
            <div class="preview-meter__track">
              <div class="preview-meter__fill"></div>
            </div>
            <div class="preview-meter__meta">
              <span class="preview-wave">
                <span></span><span></span><span></span><span></span>
              </span>
              <span class="preview-time">${formatTime(product.previewDuration)}</span>
            </div>
          </div>
        </div>

        <div class="product-card__footer">
          <span class="product-card__price">${formatPrice(product.price)}</span>
          <button class="btn-add" type="button" data-add-id="${product.id}">
            <span>${escapeHtml(t('catalog.addBtn'))}</span>
          </button>
        </div>
      </div>
    </div>
  `;

  const inner = card.querySelector('.product-card__inner');
  if (window.matchMedia('(pointer: fine)').matches) {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const px = x / rect.width;
      const py = y / rect.height;
      const rotY = (px - 0.5) * 12;
      const rotX = (0.5 - py) * 12;

      inner.style.transform = `rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translateZ(6px)`;
      inner.style.setProperty('--gx', `${(px * 100).toFixed(1)}%`);
      inner.style.setProperty('--gy', `${(py * 100).toFixed(1)}%`);
    });

    card.addEventListener('mouseleave', () => {
      inner.style.transform = 'rotateX(0deg) rotateY(0deg) translateZ(0)';
    });
  }

  const previewBtn = card.querySelector('.btn-preview');
  previewBtn?.addEventListener('click', () => {
    toggleCatalogPreview(product, card);
  });

  const addBtn = card.querySelector('.btn-add');
  addBtn?.addEventListener('click', () => {
    const coverEl = card.querySelector('.product-card__cover');
    addToCart(product.id, coverEl);

    addBtn.classList.add('is-added');
    addBtn.dataset.addedState = 'true';
    const span = addBtn.querySelector('span');
    if (span) span.textContent = t('catalog.addedBtn');
    if (addBtn._addedTimer) window.clearTimeout(addBtn._addedTimer);
    addBtn._addedTimer = window.setTimeout(() => {
      addBtn.classList.remove('is-added');
      addBtn.dataset.addedState = 'false';
      if (span) span.textContent = t('catalog.addBtn');
    }, 1050);
  });

  return card;
}

function getFilteredSortedProducts() {
  const list = state.genre === 'all'
    ? [...PRODUCTS]
    : PRODUCTS.filter((p) => p.genre === state.genre);

  switch (state.sort) {
    case 'price-asc':
      list.sort((a, b) => a.price - b.price);
      break;
    case 'price-desc':
      list.sort((a, b) => b.price - a.price);
      break;
    case 'year-asc':
      list.sort((a, b) => a.year - b.year);
      break;
    case 'year-desc':
      list.sort((a, b) => b.year - a.year);
      break;
    default:
      list.sort((a, b) => a.featuredOrder - b.featuredOrder);
  }
  return list;
}

function updateGenreCounts() {
  const allEl = document.querySelector('[data-count="all"]');
  if (allEl) allEl.textContent = String(PRODUCTS.length);

  ['jazz', 'rock', 'electronic', 'soul'].forEach((genre) => {
    const el = document.querySelector(`[data-count="${genre}"]`);
    if (el) {
      el.textContent = String(PRODUCTS.filter((p) => p.genre === genre).length);
    }
  });
}

function updateCatalogResultCount(count = null) {
  const resultEl = document.getElementById('catalogResultCount');
  if (!resultEl) return;
  const n = count === null ? getFilteredSortedProducts().length : count;
  resultEl.textContent = t('catalog.resultCount', {
    count: n,
    unit: pluralizeRecords(n),
  });
}

function refreshCatalogLocale() {
  PRODUCTS.forEach((product) => {
    const card = cardElementMap.get(product.id);
    if (card) updateProductCardLocale(card, product);
  });
  updateCatalogResultCount();
}

function renderCatalog(animate = true) {
  const grid = document.getElementById('catalogGrid');
  if (!grid) return;

  const firstRects = new Map();
  if (animate) {
    Array.from(grid.children).forEach((el) => {
      firstRects.set(el.dataset.id, el.getBoundingClientRect());
    });
  }

  const orderedProducts = getFilteredSortedProducts();

  if (audioEngine.activeKey?.startsWith('catalog:')) {
    const playingId = audioEngine.activeKey.replace('catalog:', '');
    if (!orderedProducts.some((p) => p.id === playingId)) {
      audioEngine.stop();
    }
  }

  updateCatalogResultCount(orderedProducts.length);

  const fragment = document.createDocumentFragment();
  orderedProducts.forEach((product) => {
    let card = cardElementMap.get(product.id);
    if (!card) {
      card = createProductCard(product);
      cardElementMap.set(product.id, card);
    }
    if (card._flipTimer) {
      window.clearTimeout(card._flipTimer);
      card._flipTimer = null;
    }
    card.style.transition = '';
    card.style.transform = '';
    card.style.opacity = '';
    fragment.appendChild(card);
  });

  grid.innerHTML = '';
  grid.appendChild(fragment);

  if (!animate) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion) return;

  orderedProducts.forEach((product, idx) => {
    const card = cardElementMap.get(product.id);
    const first = firstRects.get(product.id);

    if (first) {
      const last = card.getBoundingClientRect();
      const dx = first.left - last.left;
      const dy = first.top - last.top;
      if (Math.abs(dx) > 1 || Math.abs(dy) > 1) {
        card.style.transition = 'none';
        card.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
        void card.offsetWidth;
        requestAnimationFrame(() => {
          card.style.transition = 'transform 520ms cubic-bezier(0.22, 1, 0.36, 1)';
          card.style.transform = 'translate3d(0, 0, 0)';
        });
        card._flipTimer = window.setTimeout(() => {
          card.style.transition = '';
          card.style.transform = '';
        }, 560);
      }
    } else {
      card.style.transition = 'none';
      card.style.opacity = '0';
      card.style.transform = 'translateY(18px) scale(0.96)';
      void card.offsetWidth;
      requestAnimationFrame(() => {
        const delay = Math.min(idx * 40, 220);
        card.style.transition = `opacity 420ms ease ${delay}ms, transform 460ms cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms`;
        card.style.opacity = '1';
        card.style.transform = 'translateY(0) scale(1)';
      });
      card._flipTimer = window.setTimeout(() => {
        card.style.transition = '';
        card.style.transform = '';
        card.style.opacity = '';
      }, 740);
    }
  });
}

function setGenreFilter(genre, shouldScroll = false) {
  state.genre = genre;
  const chips = document.querySelectorAll('#genreFilters .chip');
  chips.forEach((chip) => {
    const active = chip.dataset.genre === genre;
    chip.classList.toggle('is-active', active);
    chip.setAttribute('aria-selected', String(active));
  });
  renderCatalog(true);

  if (shouldScroll) {
    document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
  }
}

function initCatalog() {
  updateGenreCounts();
  renderCatalog(false);

  document.getElementById('genreFilters')?.addEventListener('click', (e) => {
    const chip = e.target.closest('.chip');
    if (!chip || chip.dataset.genre === state.genre) return;
    setGenreFilter(chip.dataset.genre, false);
  });

  document.getElementById('sortSelect')?.addEventListener('change', (e) => {
    state.sort = e.target.value;
    renderCatalog(true);
  });
}

/* --------------------------------------------------------------------------
10. КОЛЛЕКЦИИ: ТОЛЬКО DRAG / КНОПКИ / СВАЙП (БЕЗ ПЕРЕХВАТА WHEEL)
    [I18N] Обновление текста на месте, чтобы не сбрасывать .is-visible.
   -------------------------------------------------------------------------- */

const collectionCardMap = new Map();

function refreshCollectionsLocale() {
  COLLECTIONS.forEach((col) => {
    const card = collectionCardMap.get(col.id);
    if (!card) return;
    const shelfEl = card.querySelector('.collection-card__shelf');
    const countEl = card.querySelector('.collection-card__count');
    const titleEl = card.querySelector('.collection-card__title');
    const descEl = card.querySelector('.collection-card__desc');
    const ctaTextEl = card.querySelector('.collection-card__cta-text');

    if (shelfEl) shelfEl.textContent = t('collections.shelfLabel', { index: col.index });
    if (countEl) countEl.textContent = locText(col.count);
    if (titleEl) titleEl.textContent = locText(col.title);
    if (descEl) descEl.textContent = locText(col.desc);
    if (ctaTextEl) ctaTextEl.textContent = t('collections.cta');
  });
}

function initCollections() {
  const track = document.getElementById('collectionsTrack');
  const progressBar = document.getElementById('collectionsProgress');
  const prevBtn = document.getElementById('colPrev');
  const nextBtn = document.getElementById('colNext');
  if (!track) return;

  COLLECTIONS.forEach((col, i) => {
    const card = document.createElement('article');
    card.className = 'collection-card reveal';
    card.style.setProperty('--delay', `${i * 0.08}s`);
    card.setAttribute('role', 'button');
    card.setAttribute('tabindex', '0');

    card.innerHTML = `
      <div class="collection-card__bg" style="background: ${col.gradient};"></div>
      <div class="collection-card__overlay" aria-hidden="true"></div>
      <div class="collection-card__top">
        <span class="collection-card__shelf">${escapeHtml(t('collections.shelfLabel', { index: col.index }))}</span>
        <span class="collection-card__count">${escapeHtml(locText(col.count))}</span>
      </div>
      <div class="collection-card__bottom">
        <h3 class="collection-card__title">${escapeHtml(locText(col.title))}</h3>
        <p class="collection-card__desc">${escapeHtml(locText(col.desc))}</p>
        <span class="collection-card__cta">
          <span class="collection-card__cta-text">${escapeHtml(t('collections.cta'))}</span>
          <svg viewBox="0 0 20 20" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
            <path d="M4 10h12M11 5l5 5-5 5" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </span>
      </div>
    `;

    card.addEventListener('click', () => {
      if (card.dataset.dragged === 'true') {
        card.dataset.dragged = 'false';
        return;
      }
      setGenreFilter(col.targetGenre, true);
      showToast(t('toast.shelfOpened', { title: locText(col.title) }));
    });

    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        setGenreFilter(col.targetGenre, true);
        showToast(t('toast.shelfOpened', { title: locText(col.title) }));
      }
    });

    collectionCardMap.set(col.id, card);
    track.appendChild(card);
  });

  const cards = Array.from(track.querySelectorAll('.collection-card'));

  const updateProgressAndParallax = () => {
    if (!progressBar) return;
    const maxScroll = Math.max(track.scrollWidth - track.clientWidth, 1);
    const progress = track.scrollLeft / maxScroll;
    const widthPct = Math.max(20, (track.clientWidth / track.scrollWidth) * 100);
    progressBar.style.width = `${widthPct}%`;
    progressBar.style.transform = `translateX(${(progress * (100 - widthPct) * (100 / widthPct)).toFixed(2)}%)`;

    const center = track.getBoundingClientRect().left + track.clientWidth / 2;
    cards.forEach((card) => {
      const bg = card.querySelector('.collection-card__bg');
      if (!bg) return;
      const rect = card.getBoundingClientRect();
      const offset = ((rect.left + rect.width / 2 - center) / track.clientWidth) * 24;
      bg.style.transform = `translateX(${offset.toFixed(1)}px) scale(1.06)`;
    });
  };

  track.addEventListener('scroll', updateProgressAndParallax, { passive: true });
  window.addEventListener('resize', updateProgressAndParallax);
  updateProgressAndParallax();

  const scrollStep = () => Math.min(420, track.clientWidth * 0.85);
  prevBtn?.addEventListener('click', () => track.scrollBy({ left: -scrollStep(), behavior: 'smooth' }));
  nextBtn?.addEventListener('click', () => track.scrollBy({ left: scrollStep(), behavior: 'smooth' }));

  track.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      track.scrollBy({ left: scrollStep(), behavior: 'smooth' });
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      track.scrollBy({ left: -scrollStep(), behavior: 'smooth' });
    }
  });

  let isDown = false;
  let startX = 0;
  let startScrollLeft = 0;
  let movedDistance = 0;

  track.addEventListener('mousedown', (e) => {
    isDown = true;
    startX = e.pageX;
    startScrollLeft = track.scrollLeft;
    movedDistance = 0;
    track.classList.add('is-dragging');
  });

  window.addEventListener('mouseup', () => {
    if (!isDown) return;
    isDown = false;
    track.classList.remove('is-dragging');
    if (movedDistance > 6) {
      cards.forEach((c) => { c.dataset.dragged = 'true'; });
      window.setTimeout(() => {
        cards.forEach((c) => { c.dataset.dragged = 'false'; });
      }, 60);
    }
  });

  track.addEventListener('mousemove', (e) => {
    if (!isDown) return;
    const dx = e.pageX - startX;
    movedDistance = Math.abs(dx);
    if (movedDistance > 4) e.preventDefault();
    track.scrollLeft = startScrollLeft - dx * 1.25;
  });
}

/* --------------------------------------------------------------------------
11. SCROLL-АНИМАЦИИ (IntersectionObserver) И ПАРАЛЛАКС «О БРЕНДЕ»
   -------------------------------------------------------------------------- */

function initScrollEffects() {
  const revealTargets = document.querySelectorAll('.reveal, .reveal-lines');

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: '0px 0px -40px 0px' }
    );
    revealTargets.forEach((el) => observer.observe(el));
  } else {
    revealTargets.forEach((el) => el.classList.add('is-visible'));
  }

  const aboutSection = document.getElementById('about');
  const disc = document.getElementById('aboutParallaxDisc');
  if (!aboutSection || !disc) return;

  let ticking = false;
  const updateAboutParallax = () => {
    const rect = aboutSection.getBoundingClientRect();
    const viewH = window.innerHeight;
    if (rect.bottom > 0 && rect.top < viewH) {
      const progress = (viewH - rect.top) / (viewH + rect.height);
      const yShift = (progress - 0.5) * 90;
      const deg = progress * 48;
      disc.style.transform = `translateY(calc(-50% + ${yShift.toFixed(1)}px)) rotate(${deg.toFixed(1)}deg)`;
    }
    ticking = false;
  };

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(updateAboutParallax);
      ticking = true;
    }
  }, { passive: true });
  updateAboutParallax();
}

/* --------------------------------------------------------------------------
12. ОТЗЫВЫ
    [I18N] Обновление карточек на месте (сохраняется .is-visible).
   -------------------------------------------------------------------------- */

const reviewCards = [];

function refreshReviewsLocale() {
  reviewCards.forEach(({ card, item }) => {
    const textEl = card.querySelector('.review-card__text');
    const nameEl = card.querySelector('.review-card__name');
    const cityEl = card.querySelector('.review-card__city');
    if (textEl) textEl.textContent = locText(item.text);
    if (nameEl) nameEl.textContent = locText(item.name);
    if (cityEl) cityEl.textContent = getLocationLabel(item.cityKey);
  });
}

function initReviews() {
  const grid = document.getElementById('reviewsGrid');
  if (!grid) return;

  REVIEWS.forEach((item, index) => {
    const card = document.createElement('article');
    card.className = 'review-card reveal';
    card.style.setProperty('--delay', `${index * 0.08}s`);

    card.innerHTML = `
      <div>
        <div class="review-card__quote-mark" aria-hidden="true">“</div>
        <p class="review-card__text">${escapeHtml(locText(item.text))}</p>
      </div>
      <footer class="review-card__author">
        <div>
          <div class="review-card__name">${escapeHtml(locText(item.name))}</div>
          <div class="review-card__city">${escapeHtml(getLocationLabel(item.cityKey))}</div>
        </div>
        <div class="review-card__setup">${escapeHtml(item.setup)}</div>
      </footer>
    `;
    reviewCards.push({ card, item });
    grid.appendChild(card);
  });
}

/* --------------------------------------------------------------------------
13. КОРЗИНА И ФОРМА ОФОРМЛЕНИЯ ЗАКАЗА С КАСКАДНЫМ АДРЕСОМ
    [I18N] Все подписи корзины, опции городов/районов/улиц и детали заказа
           обновляются динамически при переключении языка.
   -------------------------------------------------------------------------- */

let refreshCheckoutLocale = () => {};

function animateFlyToCart(sourceEl) {
  const targetBtn = document.getElementById('cartToggle');
  if (!sourceEl || !targetBtn) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion) {
    bumpCartIcon();
    return;
  }

  const startRect = sourceEl.getBoundingClientRect();
  const endRect = targetBtn.getBoundingClientRect();

  const clone = sourceEl.cloneNode(true);
  clone.classList.add('fly-clone');
  clone.style.left = `${startRect.left}px`;
  clone.style.top = `${startRect.top}px`;
  clone.style.width = `${startRect.width}px`;
  clone.style.height = `${startRect.height}px`;
  clone.style.transform = 'translate3d(0, 0, 0) scale(1) rotate(0deg)';
  clone.style.opacity = '1';
  document.body.appendChild(clone);

  const dx = endRect.left + endRect.width / 2 - (startRect.left + startRect.width / 2);
  const dy = endRect.top + endRect.height / 2 - (startRect.top + startRect.height / 2);

  void clone.offsetWidth;
  requestAnimationFrame(() => {
    clone.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(0.14) rotate(18deg)`;
    clone.style.opacity = '0.2';
  });

  window.setTimeout(() => {
    clone.remove();
    bumpCartIcon();
  }, 700);
}

function bumpCartIcon() {
  const cartBtn = document.getElementById('cartToggle');
  const countEl = document.getElementById('cartCount');
  if (!cartBtn || !countEl) return;

  cartBtn.classList.remove('is-bouncing');
  countEl.classList.remove('is-pop');
  void cartBtn.offsetWidth;
  cartBtn.classList.add('is-bouncing');
  countEl.classList.add('is-pop');
}

function addToCart(productId, coverEl = null) {
  state.cart[productId] = (state.cart[productId] || 0) + 1;
  saveCartToStorage();
  renderCart();

  const product = PRODUCTS.find((p) => p.id === productId);
  if (coverEl) {
    animateFlyToCart(coverEl);
  } else {
    bumpCartIcon();
  }
  if (product) showToast(t('toast.addedToCart', { title: locText(product.title) }));
}

function updateCartQuantity(productId, delta) {
  const next = (state.cart[productId] || 0) + delta;
  if (next <= 0) {
    delete state.cart[productId];
  } else {
    state.cart[productId] = next;
  }
  saveCartToStorage();
  renderCart();
}

function removeFromCart(productId) {
  delete state.cart[productId];
  saveCartToStorage();
  renderCart();
}

function clearCart() {
  state.cart = {};
  saveCartToStorage();
  renderCart();
}

function renderCart() {
  const { entries, count, subtotal, shipping, total } = getCartTotals();

  const countEl = document.getElementById('cartCount');
  const subtitleEl = document.getElementById('cartDrawerSubtitle');
  if (countEl) countEl.textContent = String(count);
  if (subtitleEl) subtitleEl.textContent = `${count} ${pluralizeRecords(count)}`;

  const shippingBar = document.getElementById('cartShippingFill');
  const shippingText = document.getElementById('cartShippingText');
  const pct = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);
  if (shippingBar) shippingBar.style.width = `${pct}%`;

  if (shippingText) {
    if (count === 0) {
      shippingText.textContent = t('cart.shippingFreeEmpty', {
        amount: formatPrice(FREE_SHIPPING_THRESHOLD),
      });
    } else if (state.deliveryMethod === 'pickup') {
      shippingText.textContent = t('cart.shippingPickup');
    } else if (subtotal >= FREE_SHIPPING_THRESHOLD) {
      shippingText.textContent = t('cart.shippingQualified');
    } else {
      shippingText.textContent = t('cart.shippingRemaining', {
        amount: formatPrice(FREE_SHIPPING_THRESHOLD - subtotal),
      });
    }
  }

  const body = document.getElementById('cartItems');
  const footer = document.getElementById('cartFooter');
  if (!body || !footer) return;

  if (count === 0) {
    body.innerHTML = `
      <div class="cart-empty">
        <svg viewBox="0 0 64 64" width="52" height="52" fill="none" aria-hidden="true">
          <circle cx="32" cy="32" r="28" stroke="#6E6C67" stroke-width="1.2" stroke-dasharray="4 4"/>
          <circle cx="32" cy="32" r="10" stroke="#F5A623" stroke-width="1.2"/>
          <circle cx="32" cy="32" r="2.5" fill="#F5A623"/>
        </svg>
        <p class="cart-empty__title">${escapeHtml(t('cart.emptyTitle'))}</p>
        <p class="cart-empty__desc">${escapeHtml(t('cart.emptyDesc'))}</p>
      </div>
    `;
    footer.classList.add('is-hidden');
    return;
  }

  footer.classList.remove('is-hidden');
  body.innerHTML = entries
    .map(({ product, qty }) => {
      const titleText = locText(product.title);
      return `
        <div class="cart-item" data-id="${product.id}">
          <div class="cart-item__cover">${generateCoverSVG(product)}</div>
          <div class="cart-item__info">
            <div class="cart-item__head">
              <div class="cart-item__title">${escapeHtml(titleText)}</div>
              <button class="cart-item__remove" type="button" data-action="remove" data-id="${product.id}" aria-label="${escapeHtml(t('cart.removeAria', { title: titleText }))}">
                ${escapeHtml(t('cart.remove'))}
              </button>
            </div>
            <div class="cart-item__artist">${escapeHtml(locText(product.artist))} · ${product.year}</div>
            <div class="cart-item__bottom">
              <div class="qty-control">
                <button class="qty-btn" type="button" data-action="dec" data-id="${product.id}" aria-label="${escapeHtml(t('cart.decAria'))}">−</button>
                <span class="qty-value">${qty}</span>
                <button class="qty-btn" type="button" data-action="inc" data-id="${product.id}" aria-label="${escapeHtml(t('cart.incAria'))}">+</button>
              </div>
              <span class="cart-item__price">${formatPrice(product.price * qty)}</span>
            </div>
          </div>
        </div>
      `;
    })
    .join('');

  const costEl = document.getElementById('cartShippingCost');
  const totalEl = document.getElementById('cartTotalPrice');
  if (costEl) costEl.textContent = shipping === 0 ? t('cart.shippingFree') : formatPrice(shipping);
  if (totalEl) totalEl.textContent = formatPrice(total);
}

// [I18N] Каскадные списки «Город → Район → Улица»: value всегда RU-ключ, textContent — текущий язык
function fillSelect(selectEl, items, placeholder, disabled = false, selectedValue = '') {
  if (!selectEl) return;
  selectEl.innerHTML = '';

  const firstOpt = document.createElement('option');
  firstOpt.value = '';
  firstOpt.textContent = placeholder;
  selectEl.appendChild(firstOpt);

  items.forEach((value) => {
    const opt = document.createElement('option');
    opt.value = value;
    opt.textContent = getLocationLabel(value);
    selectEl.appendChild(opt);
  });

  selectEl.value = items.includes(selectedValue) ? selectedValue : '';
  selectEl.disabled = disabled;
}

function renderSuccessOrderDetails() {
  const detailsEl = document.getElementById('successOrderDetails');
  if (!detailsEl || !state.lastOrderData) return;

  const { deliveryChecked, paymentChecked, city, district, street, house, apartment, postal, comment } =
    state.lastOrderData;

  const deliveryTitle = t(DELIVERY_META[deliveryChecked].labelKey);
  const paymentTitle = t(PAYMENT_META[paymentChecked]);
  const addressLine = deliveryChecked === 'pickup'
    ? t('checkout.pickupAddress')
    : [
        postal || null,
        getLocationLabel(city),
        t('addr.districtSuffix', { district: getLocationLabel(district) }),
        getLocationLabel(street),
        t('addr.housePrefix', { house }),
        apartment ? t('addr.aptPrefix', { apartment }) : null,
      ]
        .filter(Boolean)
        .join(', ');

  detailsEl.innerHTML = `
    <div><strong>${escapeHtml(t('checkout.detailDelivery'))}</strong> ${escapeHtml(deliveryTitle)}</div>
    <div><strong>${escapeHtml(t('checkout.detailAddress'))}</strong> ${escapeHtml(addressLine)}</div>
    <div><strong>${escapeHtml(t('checkout.detailPayment'))}</strong> ${escapeHtml(paymentTitle)}</div>
    ${comment ? `<div><strong>${escapeHtml(t('checkout.detailComment'))}</strong> ${escapeHtml(comment)}</div>` : ''}
  `;
}

function initCartAndCheckout() {
  const cartToggle = document.getElementById('cartToggle');
  const cartDrawer = document.getElementById('cartDrawer');
  const cartBackdrop = document.getElementById('cartBackdrop');
  const cartClose = document.getElementById('cartClose');
  const cartItems = document.getElementById('cartItems');
  const clearCartBtn = document.getElementById('clearCartBtn');

  const openCheckoutBtn = document.getElementById('openCheckoutBtn');
  const checkoutModal = document.getElementById('checkoutModal');
  const checkoutClose = document.getElementById('checkoutClose');
  const checkoutSummary = document.getElementById('checkoutSummary');
  const checkoutFormView = document.getElementById('checkoutFormView');
  const checkoutSuccessView = document.getElementById('checkoutSuccessView');
  const checkoutForm = document.getElementById('checkoutForm');
  const checkoutSubmit = document.getElementById('checkoutSubmit');
  const checkoutSubmitText = document.getElementById('checkoutSubmitText');
  const successDoneBtn = document.getElementById('successDoneBtn');

  const citySelect = document.getElementById('orderCity');
  const districtSelect = document.getElementById('orderDistrict');
  const streetSelect = document.getElementById('orderStreet');
  const phoneInput = document.getElementById('orderPhone');
  const addressWrap = document.getElementById('addressFieldsWrap');
  const pickupNote = document.getElementById('pickupInfoNote');
  const postalHint = document.getElementById('postalHint');

  const deliveryRadios = Array.from(document.querySelectorAll('input[name="deliveryMethod"]'));
  const paymentRadios = Array.from(document.querySelectorAll('input[name="paymentMethod"]'));

  const resetAddressSelects = () => {
    fillSelect(citySelect, Object.keys(DELIVERY_LOCATIONS), t('checkout.cityPlaceholder'), false);
    fillSelect(districtSelect, [], t('checkout.districtWaitCity'), true);
    fillSelect(streetSelect, [], t('checkout.streetWaitDistrict'), true);
  };

  // [I18N] Перестраивает подписи select-списков, сохраняя текущий выбор пользователя
  const refreshAddressSelectsLocale = () => {
    const selectedCity = citySelect?.value || '';
    const selectedDistrict = districtSelect?.value || '';
    const selectedStreet = streetSelect?.value || '';

    fillSelect(citySelect, Object.keys(DELIVERY_LOCATIONS), t('checkout.cityPlaceholder'), false, selectedCity);

    if (selectedCity && DELIVERY_LOCATIONS[selectedCity]) {
      const districts = Object.keys(DELIVERY_LOCATIONS[selectedCity]);
      fillSelect(
        districtSelect,
        districts,
        t('checkout.districtPlaceholder'),
        false,
        selectedDistrict
      );

      const streets = DELIVERY_LOCATIONS[selectedCity]?.[districtSelect.value];
      if (Array.isArray(streets) && streets.length > 0) {
        fillSelect(streetSelect, streets, t('checkout.streetPlaceholder'), false, selectedStreet);
      } else {
        fillSelect(streetSelect, [], t('checkout.streetWaitDistrict'), true);
      }
    } else {
      fillSelect(districtSelect, [], t('checkout.districtWaitCity'), true);
      fillSelect(streetSelect, [], t('checkout.streetWaitDistrict'), true);
    }
  };

  resetAddressSelects();

  citySelect?.addEventListener('change', () => {
    clearFieldError('orderCity');
    clearFieldError('orderDistrict');
    clearFieldError('orderStreet');

    const city = citySelect.value;
    if (city && DELIVERY_LOCATIONS[city]) {
      fillSelect(districtSelect, Object.keys(DELIVERY_LOCATIONS[city]), t('checkout.districtPlaceholder'), false);
      fillSelect(streetSelect, [], t('checkout.streetWaitDistrict'), true);
    } else {
      fillSelect(districtSelect, [], t('checkout.districtWaitCity'), true);
      fillSelect(streetSelect, [], t('checkout.streetWaitDistrict'), true);
    }
  });

  districtSelect?.addEventListener('change', () => {
    clearFieldError('orderDistrict');
    clearFieldError('orderStreet');

    const city = citySelect?.value || '';
    const district = districtSelect.value;
    const streets = DELIVERY_LOCATIONS[city]?.[district];

    if (Array.isArray(streets) && streets.length > 0) {
      fillSelect(streetSelect, streets, t('checkout.streetPlaceholder'), false);
    } else {
      fillSelect(streetSelect, [], t('checkout.streetWaitDistrict'), true);
    }
  });

  streetSelect?.addEventListener('change', () => clearFieldError('orderStreet'));

  phoneInput?.addEventListener('blur', () => {
    const digits = phoneInput.value.replace(/\D/g, '');
    if (digits.length === 11 && (digits.startsWith('7') || digits.startsWith('8'))) {
      const d = digits.slice(1);
      phoneInput.value = `+7 (${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6, 8)}-${d.slice(8, 10)}`;
    } else if (digits.length === 10 && digits.startsWith('9')) {
      phoneInput.value = `+7 (${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6, 8)}-${digits.slice(8, 10)}`;
    }
  });

  const renderCheckoutSummary = () => {
    if (!checkoutSummary) return;
    const { entries, shipping, total } = getCartTotals();
    const deliveryMeta = DELIVERY_META[state.deliveryMethod];
    const deliveryLabel = deliveryMeta ? t(deliveryMeta.shortKey) : '';

    const lines = entries
      .map(
        ({ product, qty }) => `
          <div class="checkout-summary__line">
            <span>${escapeHtml(locText(product.title))} × ${qty}</span>
            <span>${formatPrice(product.price * qty)}</span>
          </div>`
      )
      .join('');

    checkoutSummary.innerHTML = `
      ${lines}
      <div class="checkout-summary__line">
        <span>${escapeHtml(t('checkout.summaryShipping', { method: deliveryLabel }))}</span>
        <span>${shipping === 0 ? escapeHtml(t('cart.shippingFree')) : formatPrice(shipping)}</span>
      </div>
      <div class="checkout-summary__total">
        <span>${escapeHtml(t('checkout.summaryTotal'))}</span>
        <span>${formatPrice(total)}</span>
      </div>`;
  };

  const syncDeliveryUI = () => {
    const isPickup = state.deliveryMethod === 'pickup';
    if (addressWrap) addressWrap.hidden = isPickup;
    if (pickupNote) pickupNote.hidden = !isPickup;
    if (postalHint) {
      postalHint.textContent = state.deliveryMethod === 'post'
        ? t('checkout.postalPostHint')
        : t('checkout.postalOptional');
    }
    if (isPickup) {
      clearFormErrors(['orderCity', 'orderDistrict', 'orderStreet', 'orderHouse', 'orderPostal']);
    }
    renderCheckoutSummary();
    renderCart();
  };

  refreshCheckoutLocale = () => {
    refreshAddressSelectsLocale();
    if (postalHint) {
      postalHint.textContent = state.deliveryMethod === 'post'
        ? t('checkout.postalPostHint')
        : t('checkout.postalOptional');
    }
    if (checkoutSubmitText) {
      checkoutSubmitText.textContent = state.isSubmittingOrder
        ? t('checkout.submitting')
        : t('checkout.submit');
    }
    renderCheckoutSummary();
    renderSuccessOrderDetails();
  };

  deliveryRadios.forEach((radio) => {
    radio.addEventListener('change', () => {
      if (!radio.checked) return;
      state.deliveryMethod = radio.value;
      clearFieldError('deliveryMethod');
      syncDeliveryUI();
    });
  });

  paymentRadios.forEach((radio) => {
    radio.addEventListener('change', () => {
      if (!radio.checked) return;
      state.paymentMethod = radio.value;
      clearFieldError('paymentMethod');
    });
  });

  const openDrawer = () => {
    cartDrawer?.classList.add('is-open');
    cartBackdrop?.classList.add('is-open');
    cartDrawer?.setAttribute('aria-hidden', 'false');
    cartToggle?.setAttribute('aria-expanded', 'true');
    document.body.classList.add('is-locked');
  };

  const closeDrawer = () => {
    cartDrawer?.classList.remove('is-open');
    cartBackdrop?.classList.remove('is-open');
    cartDrawer?.setAttribute('aria-hidden', 'true');
    cartToggle?.setAttribute('aria-expanded', 'false');
    if (!checkoutModal?.classList.contains('is-open')) {
      document.body.classList.remove('is-locked');
    }
  };

  const openCheckout = () => {
    const { count } = getCartTotals();
    if (count === 0) return;

    closeDrawer();
    if (checkoutFormView) checkoutFormView.hidden = false;
    if (checkoutSuccessView) checkoutSuccessView.hidden = true;

    clearFormErrors([
      'orderName', 'orderPhone', 'orderEmail',
      'orderCity', 'orderDistrict', 'orderStreet',
      'orderHouse', 'orderPostal', 'deliveryMethod', 'paymentMethod',
    ]);

    const activeDelivery = deliveryRadios.find((r) => r.value === state.deliveryMethod);
    if (activeDelivery) activeDelivery.checked = true;
    const activePayment = paymentRadios.find((r) => r.value === state.paymentMethod);
    if (activePayment) activePayment.checked = true;

    syncDeliveryUI();

    checkoutModal?.classList.add('is-open');
    checkoutModal?.setAttribute('aria-hidden', 'false');
    document.body.classList.add('is-locked');
    window.setTimeout(() => document.getElementById('orderName')?.focus(), 180);
  };

  const closeCheckout = () => {
    checkoutModal?.classList.remove('is-open');
    checkoutModal?.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('is-locked');
  };

  cartToggle?.addEventListener('click', openDrawer);
  cartClose?.addEventListener('click', closeDrawer);
  cartBackdrop?.addEventListener('click', closeDrawer);

  cartItems?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const { action, id } = btn.dataset;
    if (action === 'inc') updateCartQuantity(id, 1);
    if (action === 'dec') updateCartQuantity(id, -1);
    if (action === 'remove') removeFromCart(id);
  });

  clearCartBtn?.addEventListener('click', () => {
    clearCart();
    showToast(t('toast.cartCleared'));
  });

  openCheckoutBtn?.addEventListener('click', openCheckout);
  checkoutClose?.addEventListener('click', closeCheckout);
  checkoutModal?.addEventListener('click', (e) => {
    if (e.target === checkoutModal) closeCheckout();
  });

  successDoneBtn?.addEventListener('click', () => {
    closeCheckout();
    document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (checkoutModal?.classList.contains('is-open')) closeCheckout();
    else if (cartDrawer?.classList.contains('is-open')) closeDrawer();
  });

  ['orderName', 'orderPhone', 'orderEmail', 'orderHouse', 'orderPostal'].forEach((id) => {
    document.getElementById(id)?.addEventListener('input', () => clearFieldError(id));
  });

  checkoutForm?.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = document.getElementById('orderName')?.value.trim() || '';
    const phone = document.getElementById('orderPhone')?.value.trim() || '';
    const email = document.getElementById('orderEmail')?.value.trim() || '';
    const city = citySelect?.value || '';
    const district = districtSelect?.value || '';
    const street = streetSelect?.value || '';
    const house = document.getElementById('orderHouse')?.value.trim() || '';
    const apartment = document.getElementById('orderApartment')?.value.trim() || '';
    const postal = document.getElementById('orderPostal')?.value.trim() || '';
    const comment = document.getElementById('orderComment')?.value.trim() || '';

    const deliveryChecked = deliveryRadios.find((r) => r.checked)?.value || '';
    const paymentChecked = paymentRadios.find((r) => r.checked)?.value || '';

    let valid = true;

    if (!isValidFullName(name)) {
      setFieldError('orderName', 'error.orderName');
      valid = false;
    }

    if (!isValidPhone(phone)) {
      setFieldError('orderPhone', 'error.orderPhone');
      valid = false;
    }

    if (!isValidEmail(email)) {
      setFieldError('orderEmail', 'error.orderEmail');
      valid = false;
    }

    if (!deliveryChecked || !DELIVERY_META[deliveryChecked]) {
      setFieldError('deliveryMethod', 'error.deliveryMethod');
      valid = false;
    }

    if (!paymentChecked || !PAYMENT_META[paymentChecked]) {
      setFieldError('paymentMethod', 'error.paymentMethod');
      valid = false;
    }

    if (deliveryChecked && deliveryChecked !== 'pickup') {
      if (!city || !DELIVERY_LOCATIONS[city]) {
        setFieldError('orderCity', 'error.orderCity');
        valid = false;
      }

      if (!district || !DELIVERY_LOCATIONS[city]?.[district]) {
        setFieldError('orderDistrict', city ? 'error.orderDistrict' : 'error.orderDistrictNeedCity');
        valid = false;
      }

      const allowedStreets = DELIVERY_LOCATIONS[city]?.[district] || [];
      if (!street || !allowedStreets.includes(street)) {
        setFieldError('orderStreet', district ? 'error.orderStreet' : 'error.orderStreetNeedDistrict');
        valid = false;
      }

      if (house.length < 1) {
        setFieldError('orderHouse', 'error.orderHouse');
        valid = false;
      }

      if (postal && !/^\d{6}$/.test(postal)) {
        setFieldError('orderPostal', 'error.orderPostal');
        valid = false;
      }
    }

    if (!valid) {
      showToast(t('toast.checkFields'));
      return;
    }

    state.isSubmittingOrder = true;
    if (checkoutSubmit) checkoutSubmit.disabled = true;
    if (checkoutSubmitText) checkoutSubmitText.textContent = t('checkout.submitting');

    window.setTimeout(() => {
      const orderNum = `#NCT-${Math.floor(1000 + Math.random() * 9000)}`;
      state.lastOrderData = {
        deliveryChecked,
        paymentChecked,
        city,
        district,
        street,
        house,
        apartment,
        postal,
        comment,
      };

      const nameEl = document.getElementById('successCustomerName');
      const emailEl = document.getElementById('successCustomerEmail');
      const numEl = document.getElementById('successOrderNumber');

      if (nameEl) nameEl.textContent = name;
      if (emailEl) emailEl.textContent = email;
      if (numEl) numEl.textContent = orderNum;
      renderSuccessOrderDetails();

      if (checkoutFormView) checkoutFormView.hidden = true;
      if (checkoutSuccessView) checkoutSuccessView.hidden = false;

      checkoutForm.reset();
      state.deliveryMethod = 'courier';
      state.paymentMethod = 'card';
      state.isSubmittingOrder = false;
      resetAddressSelects();
      syncDeliveryUI();

      if (checkoutSubmit) checkoutSubmit.disabled = false;
      if (checkoutSubmitText) checkoutSubmitText.textContent = t('checkout.submit');

      clearCart();
      showToast(t('toast.orderAccepted', { orderNum }));
    }, 750);
  });

  renderCart();
}

/* --------------------------------------------------------------------------
14. ВАЛИДАЦИЯ ФОРМ (КОНТАКТЫ И ПОДПИСКА)
    [I18N] Хранятся ключи ошибок/статусов для мгновенного перевода.
   -------------------------------------------------------------------------- */

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const FULL_NAME_REGEX = /^[А-Яа-яЁёA-Za-z-]+(?:\s+[А-Яа-яЁёA-Za-z-]+)+$/;

const isValidEmail = (email) => EMAIL_REGEX.test(email);
const isValidFullName = (name) => name.length >= 4 && FULL_NAME_REGEX.test(name);

function isValidPhone(phone) {
  if (!/^[+\d\s()\-]+$/.test(phone)) return false;
  const digits = phone.replace(/\D/g, '');
  if (digits.startsWith('7') || digits.startsWith('8')) {
    return digits.length === 11;
  }
  return digits.length >= 10 && digits.length <= 15;
}

function setFieldError(inputId, messageKey) {
  const input = document.getElementById(inputId);
  const errorEl = document.getElementById(`${inputId}Error`);
  state.fieldErrors.set(inputId, messageKey);
  input?.classList.add('is-invalid');
  if (errorEl) errorEl.textContent = t(messageKey);
}

function clearFieldError(inputId) {
  const input = document.getElementById(inputId);
  const errorEl = document.getElementById(`${inputId}Error`);
  state.fieldErrors.delete(inputId);
  input?.classList.remove('is-invalid');
  if (errorEl) errorEl.textContent = '';
}

function clearFormErrors(ids) {
  ids.forEach(clearFieldError);
}

function refreshValidationLocale() {
  state.fieldErrors.forEach((messageKey, inputId) => {
    const errorEl = document.getElementById(`${inputId}Error`);
    if (errorEl) errorEl.textContent = t(messageKey);
  });

  const contactStatus = document.getElementById('contactStatus');
  if (contactStatus && state.contactStatusKey) {
    contactStatus.textContent = t(state.contactStatusKey);
  }

  const newsletterStatus = document.getElementById('newsletterStatus');
  if (newsletterStatus && state.newsletterStatusKey) {
    newsletterStatus.textContent = t(state.newsletterStatusKey);
  }
}

function initForms() {
  const contactForm = document.getElementById('contactForm');
  const contactStatus = document.getElementById('contactStatus');

  ['contactName', 'contactEmail', 'contactMessage'].forEach((id) => {
    document.getElementById(id)?.addEventListener('input', () => {
      clearFieldError(id);
      if (contactStatus) {
        contactStatus.textContent = '';
        state.contactStatusKey = null;
      }
    });
  });

  contactForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('contactName')?.value.trim() || '';
    const email = document.getElementById('contactEmail')?.value.trim() || '';
    const message = document.getElementById('contactMessage')?.value.trim() || '';

    let valid = true;
    if (name.length < 2) {
      setFieldError('contactName', 'error.contactName');
      valid = false;
    }
    if (!isValidEmail(email)) {
      setFieldError('contactEmail', 'error.contactEmail');
      valid = false;
    }
    if (message.length < 8) {
      setFieldError('contactMessage', 'error.contactMessage');
      valid = false;
    }

    if (!valid) {
      if (contactStatus) contactStatus.textContent = '';
      state.contactStatusKey = null;
      return;
    }

    if (contactStatus) {
      contactStatus.classList.remove('is-error');
      state.contactStatusKey = 'contacts.statusSuccess';
      contactStatus.textContent = t(state.contactStatusKey);
    }
    contactForm.reset();
    showToast(t('toast.contactSent'));
  });

  const newsletterForm = document.getElementById('newsletterForm');
  const newsletterInput = document.getElementById('newsletterEmail');
  const newsletterStatus = document.getElementById('newsletterStatus');

  newsletterInput?.addEventListener('input', () => {
    clearFieldError('newsletterEmail');
    const newsletterError = document.getElementById('newsletterError');
    if (newsletterError) newsletterError.textContent = '';
    if (newsletterStatus) {
      newsletterStatus.textContent = '';
      state.newsletterStatusKey = null;
    }
  });

  newsletterForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = newsletterInput?.value.trim() || '';
    const newsletterError = document.getElementById('newsletterError');

    if (!isValidEmail(email)) {
      newsletterInput?.classList.add('is-invalid');
      state.fieldErrors.set('newsletter', 'error.newsletterEmail');
      if (newsletterError) newsletterError.textContent = t('error.newsletterEmail');
      if (newsletterStatus) newsletterStatus.textContent = '';
      state.newsletterStatusKey = null;
      return;
    }

    state.fieldErrors.delete('newsletter');
    newsletterInput?.classList.remove('is-invalid');
    if (newsletterError) newsletterError.textContent = '';

    if (newsletterStatus) {
      newsletterStatus.classList.remove('is-error');
      state.newsletterStatusKey = 'newsletter.statusSuccess';
      newsletterStatus.textContent = t(state.newsletterStatusKey);
    }
    newsletterForm.reset();
    showToast(t('toast.subscribed'));
  });
}

/* --------------------------------------------------------------------------
15. [I18N] ПРИМЕНЕНИЕ ЯЗЫКА И ЗАПУСК ПРИЛОЖЕНИЯ
   -------------------------------------------------------------------------- */

function updateLangToggleUI() {
  const toggleBtn = document.getElementById('langToggle');
  if (!toggleBtn) return;

  toggleBtn.querySelectorAll('[data-lang-opt]').forEach((opt) => {
    opt.classList.toggle('is-active', opt.dataset.langOpt === state.lang);
  });
  toggleBtn.setAttribute('aria-label', t('lang.switchAria'));
}

function applyStaticTranslations() {
  document.documentElement.lang = state.lang;
  document.title = t('meta.title');

  document.querySelectorAll('[data-i18n-content]').forEach((el) => {
    el.setAttribute('content', t(el.dataset.i18nContent));
  });

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    if (el.tagName === 'TITLE') return;
    el.textContent = t(el.dataset.i18n);
  });

  document.querySelectorAll('[data-i18n-html]').forEach((el) => {
    el.innerHTML = t(el.dataset.i18nHtml);
  });

  document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    el.setAttribute('placeholder', t(el.dataset.i18nPlaceholder));
  });

  document.querySelectorAll('[data-i18n-aria-label]').forEach((el) => {
    el.setAttribute('aria-label', t(el.dataset.i18nAriaLabel));
  });

  document.querySelectorAll('[data-i18n-title]').forEach((el) => {
    el.setAttribute('title', t(el.dataset.i18nTitle));
  });

  updateLangToggleUI();
}

function applyLanguage(lang, rerenderDynamic = true) {
  state.lang = lang === 'en' ? 'en' : 'ru';
  try {
    localStorage.setItem(LANG_KEY, state.lang);
  } catch {
    /* ignore storage errors */
  }

  applyStaticTranslations();

  if (rerenderDynamic) {
    refreshHeroLocale();
    refreshCatalogLocale();
    refreshCollectionsLocale();
    refreshReviewsLocale();
    renderCart();
    refreshCheckoutLocale();
    refreshValidationLocale();
  }

  document.dispatchEvent(new CustomEvent('nocturne:langchange', { detail: { lang: state.lang } }));
}

function initLanguageSwitcher() {
  const toggleBtn = document.getElementById('langToggle');
  toggleBtn?.addEventListener('click', () => {
    applyLanguage(state.lang === 'ru' ? 'en' : 'ru', true);
  });
}

document.addEventListener('DOMContentLoaded', () => {
  const yearEl = document.getElementById('currentYear');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // [I18N] Сначала применяем статический перевод для сохранённого языка,
  // чтобы все компоненты сразу инициализировались на нужном языке.
  applyStaticTranslations();
  initLanguageSwitcher();

  initCustomCursor();
  initHeader();
  initHeroPlayer();
  initCatalog();
  initCollections();
  initReviews();
  initCartAndCheckout();
  initForms();
  initScrollEffects();
});