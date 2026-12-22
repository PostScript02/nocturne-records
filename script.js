/* ==========================================================================
   NOCTURNE RECORDS — APPLICATION LOGIC (ES6+, Vanilla JS)
   Версия с доработками:
1. [НОВОЕ]    Справочник доставки (12 городов → районы → улицы), радио
                 способа доставки/оплаты и обновлённая валидация заказа.
2. [НОВОЕ]    Web Audio API-движок (AudioEngine) с синтезом по жанрам:
                 4 переключаемые пластинки с треками в Hero + отрывки
                 в каталоге (строго один активный поток одновременно).
3. [ИЗМЕНЕНО] Цельный стилизованный курсор с мгновенным откликом (без lerp).
4. [ИЗМЕНЕНО] В ленте коллекций удалён перехват wheel — вертикальный
                 скролл страницы работает всегда.
5. [ИЗМЕНЕНО] Все тексты переписаны живым человеческим языком.
6. [ИСПРАВЛ.] Полный перевод RU / EN всех статических и динамических надписей
                 (включая города/районы/улицы, тосты, валидацию, aria-label,
                 статусы доставки и детали заказа), фикс heroNowTag,
                 closeMenu и кэша MutationObserver.

   Разделы:
1.  Константы, данные (Hero, каталог, коллекции, отзывы, адреса)
2.  Генератор SVG-обложек
3.  Состояние приложения и вспомогательные функции
4.  Музыкальный движок на Web Audio API (без внешних аудиофайлов)
5.  Мгновенный цельный курсор
6.  Хедер и навигация
7.  Hero-проигрыватель с переключением пластинок и треков
8.  Каталог, фильтр (FLIP), сортировка, 3D-наклон и прослушивание
9.  Горизонтальная лента коллекций (drag / кнопки / свайп, без wheel)
10. Анимации при скролле и параллакс «О бренде»
11. Отзывы
12. Корзина и форма оформления заказа (как в сервисах доставки)
13. Формы контактов и подписки с валидацией
   ========================================================================== */

'use strict';

/* --------------------------------------------------------------------------
1. КОНСТАНТЫ И ДАННЫЕ
   -------------------------------------------------------------------------- */

const FREE_SHIPPING_THRESHOLD = 15000;
const COURIER_SHIPPING_COST = 650; // [ИЗМЕНЕНО] разные тарифы доставки
const POST_SHIPPING_COST = 450;
const STORAGE_KEY = 'nocturne_records_cart_v2';

// [НОВОЕ] Справочник городов → районов → улиц (12 городов, зависит каскадом)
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

const DELIVERY_META = {
  courier: { label: 'Курьером до двери', short: 'Курьером' },
  pickup: { label: 'Самовывоз из комнаты прослушивания', short: 'Самовывоз' },
  post: { label: 'Почтой в жёстком архивном коробе', short: 'Почтой' },
};

const PAYMENT_META = {
  card: 'Картой онлайн',
  cash: 'При получении',
};

const PICKUP_ADDRESS = 'Москва, ул. Покровка, 28 (комната прослушивания, ср–вс 14:00–23:00)';

// [НОВОЕ] 4 переключаемые пластинки для Hero-проигрывателя (у каждой по 3 трека)
const HERO_RECORDS = [
  {
    id: 'hero-jazz',
    catalogNo: 'NCT-001',
    title: 'Velvet Fog in Tokyo',
    artist: 'Kenji Takahashi Quartet',
    genreLabel: 'Jazz',
    year: 1967,
    rpm: '33⅓',
    motif: 'eclipse',
    palette: ['#18161E', '#F5A623', '#6E1F2A', '#E6DEC8'],
    labelGradient: 'radial-gradient(circle at 35% 30%, #ffcb6b 0%, #f5a623 48%, #a64a22 92%, #6e1f2a 100%)',
    glowAmber: 'rgba(245, 166, 35, 0.24)',
    glowBurgundy: 'rgba(110, 31, 42, 0.36)',
    tracks: [
      {
        title: 'Shinjuku Rain',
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
        title: 'Last Tram Home',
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
        title: 'Lamp at 2 AM',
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
    title: 'Crimson Horizon',
    artist: 'The Glass Sundials',
    genreLabel: 'Rock',
    year: 1971,
    rpm: '33⅓',
    motif: 'prism',
    palette: ['#220E14', '#D94E3B', '#F5A623', '#F4E4D0'],
    labelGradient: 'radial-gradient(circle at 35% 30%, #f59c6b 0%, #d94e3b 50%, #6e1f2a 94%, #2d0d13 100%)',
    glowAmber: 'rgba(217, 78, 59, 0.25)',
    glowBurgundy: 'rgba(130, 26, 40, 0.42)',
    tracks: [
      {
        title: 'Red Dust Waltz',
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
        title: 'Mirror Over Brighton',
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
        title: 'Glass Corridor',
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
    title: 'Sub-Zero Telemetry',
    artist: 'Mono Grid',
    genreLabel: 'Electronic',
    year: 1994,
    rpm: '45',
    motif: 'bars',
    palette: ['#0F1016', '#72C2D9', '#384D70', '#EDEDED'],
    labelGradient: 'radial-gradient(circle at 35% 30%, #9ce0f2 0%, #4d9cb5 48%, #21344d 94%, #0d1320 100%)',
    glowAmber: 'rgba(114, 194, 217, 0.22)',
    glowBurgundy: 'rgba(56, 77, 112, 0.42)',
    tracks: [
      {
        title: 'Signal 04',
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
        title: 'Autobahn Dusk',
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
        title: 'Polar Drift',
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
    title: 'Rain on Lenox Avenue',
    artist: 'Marla Hayes',
    genreLabel: 'Soul',
    year: 1970,
    rpm: '33⅓',
    motif: 'sunburst',
    palette: ['#231510', '#F5A623', '#6E1F2A', '#F5E8D5'],
    labelGradient: 'radial-gradient(circle at 35% 30%, #ffe09e 0%, #f09e38 48%, #8f3b2e 92%, #47161e 100%)',
    glowAmber: 'rgba(240, 158, 56, 0.25)',
    glowBurgundy: 'rgba(143, 59, 46, 0.38)',
    tracks: [
      {
        title: 'Porch Light Blues',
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
        title: 'Warm Coat, Cold Cab',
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
        title: 'Sunday Morning Coffee',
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

// [ИЗМЕНЕНО] Живые описания + аудиопрофили (30–38 сек.) для каждой пластинки каталога
const PRODUCTS = [
  {
    id: 'nct-001',
    catalogNo: 'NCT-001',
    title: 'Velvet Fog in Tokyo',
    artist: 'Kenji Takahashi Quartet',
    genre: 'jazz',
    genreLabel: 'Jazz',
    year: 1967,
    price: 9400,
    rarity: 'Rare',
    spec: 'Япония · 1-й пресс с obi · моно',
    note: 'Как пустой бар в Синдзюку около двух ночи.',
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
    title: 'Midnight on Basin Street',
    artist: 'Miles Calder Quintet',
    genre: 'jazz',
    genreLabel: 'Jazz',
    year: 1963,
    price: 7800,
    rarity: 'Limited',
    spec: '180 г · моно · разворот · /500',
    note: 'Труба близко, щётки по малому — будто сидишь в зале.',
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
    title: 'Amber Room Sessions',
    artist: 'Elena Kovács Trio',
    genre: 'jazz',
    genreLabel: 'Jazz',
    year: 1972,
    price: 6900,
    rarity: 'Rare',
    spec: 'С ленты · VG+ / конверт NM',
    note: 'Мягкий рояль и много воздуха между аккордами.',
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
    title: 'Crimson Horizon',
    artist: 'The Glass Sundials',
    genre: 'rock',
    genreLabel: 'Rock',
    year: 1971,
    price: 8200,
    rarity: 'Rare',
    spec: 'UK-оригинал · психоделический рок',
    note: 'Тёплый фузз, тягучий орган и семь минут без суеты.',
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
    title: 'Static Over Lisbon',
    artist: 'Red Cedar Archive',
    genre: 'rock',
    genreLabel: 'Rock',
    year: 1976,
    price: 5900,
    rarity: 'Limited',
    spec: '180 г · бордовый винил · /300',
    note: 'Шероховатый гитарный альбом для поздней трассы.',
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
    title: 'Echoes of the Observatory',
    artist: 'Solar Minor',
    genre: 'rock',
    genreLabel: 'Rock',
    year: 1973,
    price: 7400,
    rarity: 'Rare',
    spec: 'Разворот · номерной тираж с фольгой',
    note: 'Космические паузы, ревер и бас на самом дне.',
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
    title: 'Night Train to Düsseldorf',
    artist: 'K. Halvorsen',
    genre: 'electronic',
    genreLabel: 'Electronic',
    year: 1981,
    price: 6500,
    rarity: 'Limited',
    spec: 'Дымчатый винил · тираж 300',
    note: 'Ровный стук драм-машины, будто смотришь на фонари из окна.',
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
    title: 'Sub-Zero Telemetry',
    artist: 'Mono Grid',
    genre: 'electronic',
    genreLabel: 'Electronic',
    year: 1994,
    price: 10200,
    rarity: 'Rare',
    spec: '2LP · нарезка на 45 оборотов',
    note: 'Плотное холодное техно с неожиданно тёплым низом.',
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
    title: 'Warm Oscillators Vol. IV',
    artist: 'Nora Lind',
    genre: 'electronic',
    genreLabel: 'Electronic',
    year: 1986,
    price: 5400,
    rarity: 'Limited',
    spec: 'Мастер с ленты · /750',
    note: 'Аналоговые синты дышат почти как живой хор.',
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
    title: 'Rain on Lenox Avenue',
    artist: 'Marla Hayes',
    genre: 'soul',
    genreLabel: 'Soul',
    year: 1970,
    price: 8600,
    rarity: 'Rare',
    spec: 'Родной конверт · состояние EX+',
    note: 'Голос, от которого сразу хочется приглушить свет.',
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
    title: 'Golden Hour Confessions',
    artist: 'Devon Brooks & The Brass',
    genre: 'soul',
    genreLabel: 'Soul',
    year: 1974,
    price: 6200,
    rarity: 'Limited',
    spec: 'Янтарный сплэттер · 180 г',
    note: 'Духовые, ленивый грув и бас, который ведёт за собой.',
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
    title: 'After the Last Dance',
    artist: 'Sylvia Mercer',
    genre: 'soul',
    genreLabel: 'Soul',
    year: 1978,
    price: 5800,
    rarity: 'Rare',
    spec: 'Японское переиздание · вкладыш внутри',
    note: 'Вечерняя пластинка под бокал красного и долгий разговор.',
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

// [ИЗМЕНЕНО] Живые описания коллекций без канцелярита
const COLLECTIONS = [
  {
    id: 'late-night-jazz',
    index: '01',
    title: 'Late Night Jazz',
    desc: 'Саксофон без спешки, мягкий контрабас и записи из тесных клубов, где свет гасили раньше, чем заканчивался сет.',
    count: '3 пластинки',
    targetGenre: 'jazz',
    gradient: 'radial-gradient(circle at 75% 22%, rgba(245, 166, 35, 0.55) 0%, rgba(110, 31, 42, 0.45) 42%, #111014 82%)',
  },
  {
    id: '70s-psychedelic',
    index: '02',
    title: '70s Psychedelic',
    desc: 'Тёплый фузз, плёночное эхо и разворотные конверты, которые приятно рассматривать прямо пока крутится диск.',
    count: '3 пластинки',
    targetGenre: 'rock',
    gradient: 'radial-gradient(circle at 28% 30%, rgba(217, 78, 59, 0.58) 0%, rgba(110, 31, 42, 0.52) 45%, #120E12 85%)',
  },
  {
    id: 'electronic-pioneers',
    index: '03',
    title: 'Electronic Pioneers',
    desc: 'Ранние синты, ровный ночной пульс и тяжёлые сорокапятки, которые до сих пор звучат свежее половины новых релизов.',
    count: '3 пластинки',
    targetGenre: 'electronic',
    gradient: 'radial-gradient(circle at 80% 35%, rgba(255, 184, 77, 0.42) 0%, rgba(39, 64, 77, 0.65) 48%, #0B0E13 86%)',
  },
  {
    id: 'velvet-soul-vault',
    index: '04',
    title: 'Velvet Soul Vault',
    desc: 'Бархатный вокал, живая медь и та самая хрипотца семидесятых, которую не вытащишь ни из одного стриминга.',
    count: '3 пластинки',
    targetGenre: 'soul',
    gradient: 'radial-gradient(circle at 25% 25%, rgba(245, 166, 35, 0.52) 0%, rgba(140, 59, 43, 0.5) 44%, #150F12 85%)',
  },
  {
    id: 'japanese-first-press',
    index: '05',
    title: 'Японские прессы',
    desc: 'Безупречно тихая масса, аккуратные вкладыши и родные obi-ленты — всё то, за чем коллекционеры обычно охотятся месяцами.',
    count: 'Личный отбор',
    targetGenre: 'all',
    gradient: 'radial-gradient(circle at 70% 25%, rgba(235, 194, 130, 0.36) 0%, rgba(110, 31, 42, 0.55) 46%, #0D0D10 88%)',
  },
];

// [ИЗМЕНЕНО] Отзывы, написанные как от реальных людей
const REVIEWS = [
  {
    text: 'Забрал Velvet Fog in Tokyo — на паузах вообще тишина. Упаковали так, будто внутри хрустальная люстра, а не конверт с пластинкой.',
    name: 'Андрей К.',
    city: 'Санкт-Петербург',
    setup: 'Technics SL-1200GR',
  },
  {
    text: 'Редкий случай, когда оценка VG+ на деле ближе к NM. Обычно ждёшь подвоха, а тут поставила — и просто просидела весь вечер у колонок.',
    name: 'Мария Л.',
    city: 'Москва',
    setup: 'Rega Planar 3',
  },
  {
    text: 'Пятничная рассылка — единственная, от которой я не отписываюсь. Поймал тут два двойника на 45 оборотов, за которыми гонялся полгода.',
    name: 'Игорь С.',
    city: 'Екатеринбург',
    setup: 'Pro-Ject Debut Carbon',
  },
  {
    text: 'Хорошо, что нет сотен случайных дисков. Открываешь каталог — и реально хочется утащить половину, потому что всё подобрано со вкусом.',
    name: 'Нина В.',
    city: 'Казань',
    setup: 'Thorens TD 160',
  },
];

/* --------------------------------------------------------------------------
2. ГЕНЕРАТОР УНИКАЛЬНЫХ SVG-ОБЛОЖЕК (100% OFFLINE)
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
  const uid = `${item.id}-${Math.random().toString(36).slice(2, 6)}`; // [ИЗМЕНЕНО] уникальные gradient ID для Hero + каталога + корзины
  const shortTitle = item.title.toUpperCase();
  const shortArtist = item.artist.toUpperCase();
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
    <svg viewBox="0 0 300 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Обложка ${escapeSvgText(item.title)}">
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
3. СОСТОЯНИЕ ПРИЛОЖЕНИЯ И ХЕЛПЕРЫ
   -------------------------------------------------------------------------- */

const state = {
  genre: 'all',
  sort: 'featured',
  cart: loadCartFromStorage(),
  deliveryMethod: 'courier', // [НОВОЕ]
  paymentMethod: 'card',     // [НОВОЕ]
  heroRecordIndex: 0,        // [НОВОЕ]
  heroTrackIndex: 0,         // [НОВОЕ]
};

const cardElementMap = new Map();
const formatPrice = (num) => `${new Intl.NumberFormat('ru-RU').format(num)} ₽`;

function formatTime(seconds) {
  const safe = Math.max(0, Math.floor(seconds || 0));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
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

// [ИЗМЕНЕНО] Учёт выбранного способа доставки в расчёте итога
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

function pluralizeRecords(n) {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return 'пластинка';
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'пластинки';
  return 'пластинок';
}

/* --------------------------------------------------------------------------
4. [НОВОЕ] МУЗЫКАЛЬНЫЙ ДВИЖОК НА WEB AUDIO API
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
        data[i] = (Math.random() * 2 - 1) * 0.9; // мягкий виниловый щелчок
      } else if (r > 0.985) {
        data[i] = (Math.random() * 2 - 1) * 0.14;
      } else {
        data[i] = (Math.random() * 2 - 1) * 0.025; // ровный тёплый шум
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

    // Щётка / хэт / мягкий снэр из фильтрованного шума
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
    const t = Math.max(this.ctx.currentTime + 0.01, this.ctx.currentTime + 0.03 + swingOffset);

    const bar = Math.floor(step / 8);
    const beatInBar = step % 8;
    const chord = p.chords[bar % p.chords.length];
    const bassMidi = p.bass[bar % p.bass.length];
    const leadNote = p.lead[beatInBar % p.lead.length];

    // Подложка аккордов по жанру
    if (p.style === 'jazz') {
      if (beatInBar === 0 || beatInBar === 5) {
        chord.forEach((m) => {
          this.playTone({
            target,
            freq: midiToHz(m),
            type: 'triangle',
            start: t,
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
          start: t,
          dur: eighthSec * 2.2,
          gainPeak: 0.11,
          cutoff: 420,
          attack: 0.012,
        });
      }
      if (beatInBar % 2 === 0 || beatInBar === 3 || beatInBar === 7) {
        this.playPercussion({ target, kind: 'brush', start: t });
      }
      if (leadNote) {
        this.playTone({
          target,
          freq: midiToHz(leadNote),
          type: 'sine',
          start: t,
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
            start: t,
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
          start: t,
          dur: eighthSec * 1.4,
          gainPeak: 0.068,
          cutoff: 380,
          attack: 0.008,
        });
      }
      if (beatInBar === 0 || beatInBar === 4) this.playPercussion({ target, kind: 'kick', start: t });
      if (beatInBar === 2 || beatInBar === 6) this.playPercussion({ target, kind: 'snare', start: t });
      this.playPercussion({ target, kind: 'hat', start: t });
      if (leadNote) {
        this.playTone({
          target,
          freq: midiToHz(leadNote),
          type: 'triangle',
          start: t,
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
            start: t,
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
        start: t,
        dur: eighthSec * 0.8,
        gainPeak: 0.044,
        cutoff: 520,
        attack: 0.006,
      });
      if (beatInBar % 2 === 0) this.playPercussion({ target, kind: 'kick', start: t });
      if (beatInBar % 2 === 1) this.playPercussion({ target, kind: 'hat', start: t });
      if (leadNote) {
        this.playTone({
          target,
          freq: midiToHz(leadNote),
          type: 'triangle',
          start: t,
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
            start: t,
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
          start: t,
          dur: eighthSec * 1.8,
          gainPeak: 0.115,
          cutoff: 440,
          attack: 0.012,
        });
      }
      if (beatInBar === 0 || beatInBar === 5) this.playPercussion({ target, kind: 'kick', start: t });
      if (beatInBar === 2 || beatInBar === 6) this.playPercussion({ target, kind: 'snare', start: t });
      if (beatInBar % 2 === 0) this.playPercussion({ target, kind: 'hat', start: t });
      if (leadNote) {
        this.playTone({
          target,
          freq: midiToHz(leadNote),
          type: 'triangle',
          start: t,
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

    // Останавливаем любой предыдущий поток, чтобы не было наложения звука
    this.stop(true);

    const ctx = this.ensureContext();
    if (!ctx) {
      callbacks.onError?.('Браузер не поддерживает Web Audio API.');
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
5. [ИЗМЕНЕНО] МГНОВЕННЫЙ ЦЕЛЬНЫЙ КУРСОР (БЕЗ ИНЕРЦИИ И ОТСТАВАНИЯ)
   -------------------------------------------------------------------------- */

function initCustomCursor() {
  if (!window.matchMedia('(pointer: fine)').matches) return;

  const cursor = document.getElementById('vinylCursor');
  if (!cursor) return;

  // [УДАЛЕНО] Старая пара dot + ring с requestAnimationFrame lerp удалена.
  const interactiveSelector = 'a, button, select, [role="button"], .collection-card, .radio-card, .track-btn, .hero-dot';
  const textInputSelector = 'input[type="text"], input[type="email"], input[type="tel"], input[type="search"], textarea';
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
6. ХЕДЕР И НАВИГАЦИЯ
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
7. [ИЗМЕНЕНО] HERO-ПРОИГРЫВАТЕЛЬ: 4 ПЛАСТИНКИ, ТРЕКИ И PLAY/PAUSE
   По умолчанию звук выключен; запускается только по клику.
   -------------------------------------------------------------------------- */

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
      nowTagEl.textContent = `В эфире · ${rec.rpm} RPM`;
    } else if (audioEngine.activeKey === key && audioEngine.isPaused) {
      nowTagEl.textContent = `На паузе · ${rec.rpm} RPM`;
    } else {
      nowTagEl.textContent = `Готова · ${rec.rpm} RPM`;
    }
  };

  const setSpinUI = (playing) => {
    wrapper.classList.toggle('is-spinning', playing);
    turntable.classList.toggle('is-spinning', playing);
    turntable.setAttribute('aria-pressed', String(playing));
    if (playBtn) {
      playBtn.classList.toggle('is-playing', playing);
      playBtn.setAttribute('aria-pressed', String(playing));
      playBtn.setAttribute('aria-label', playing ? 'Поставить на паузу' : 'Включить отрывок');
    }
    if (playLabel) playLabel.textContent = playing ? 'Пауза' : 'Слушать';
    if (hintEl) hintEl.textContent = playing ? 'Пауза' : 'Нажми, чтобы послушать';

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
          aria-label="Пластинка ${i + 1}: ${escapeHtml(rec.title)}"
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
            <span class="track-btn__title">${escapeHtml(tr.title)}</span>
            <span class="track-btn__dur">${formatTime(tr.duration)}</span>
          </button>`
      )
      .join('');
  };

  const renderCurrentRecord = () => {
    const rec = HERO_RECORDS[state.heroRecordIndex];
    const track = rec.tracks[state.heroTrackIndex];

    if (labelEl) labelEl.style.background = rec.labelGradient;
    if (labelTopText) labelTopText.textContent = rec.title.toUpperCase().slice(0, 22);
    if (labelBottomText) labelBottomText.textContent = `SIDE A · ${rec.genreLabel.toUpperCase()} · ${rec.catalogNo}`;
    if (rpmEl) rpmEl.textContent = rec.rpm;

    if (glowAmber) {
      glowAmber.style.background = `radial-gradient(circle, ${rec.glowAmber}, transparent 70%)`;
    }
    if (glowBurgundy) {
      glowBurgundy.style.background = `radial-gradient(circle, ${rec.glowBurgundy}, transparent 72%)`;
    }

    if (coverPreview) coverPreview.innerHTML = generateCoverSVG(rec);
    if (titleEl) titleEl.textContent = rec.title;
    if (artistEl) artistEl.textContent = rec.artist;
    if (metaEl) metaEl.textContent = `${rec.genreLabel} · ${rec.year} · ${rec.rpm} RPM`;
    if (indexEl) indexEl.textContent = `0${state.heroRecordIndex + 1} / 0${HERO_RECORDS.length}`;
    if (nowTrackEl) nowTrackEl.textContent = `${rec.artist} — ${track.title}`;
    updateNowTag();

    renderDots();
    renderTracks();
    resetProgressUI(audioEngine.activeKey === getHeroAudioKey() ? audioEngine.getElapsed() : 0);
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
          // После окончания отрывка плавно переходим к следующему треку пластинки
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

  // Лёгкий 3D-отклик проигрывателя на курсор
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

  // Начальный рендер (звук выключен по умолчанию)
  renderCurrentRecord();
  setSpinUI(false);
}

/* --------------------------------------------------------------------------
8. КАТАЛОГ, ФИЛЬТР (FLIP), СОРТИРОВКА, 3D-НАКЛОН И ПРОСЛУШИВАНИЕ ОТРЫВКОВ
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
  if (label) label.textContent = 'Слушать';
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
        if (label) label.textContent = 'Пауза';
        showToast(`Отрывок: «${product.title}»`);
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

function createProductCard(product) {
  const card = document.createElement('article');
  card.className = 'product-card';
  card.dataset.id = product.id;

  const badgeClass = product.rarity === 'Rare' ? 'badge--rare' : 'badge--limited';
  const coverMarkup = generateCoverSVG(product);

  // [ИЗМЕНЕНО] Добавлен блок прослушивания отрывка (кнопка + волна + прогресс + таймер)
  card.innerHTML = `
    <div class="product-card__inner">
      <div class="product-card__glare" aria-hidden="true"></div>

      <div class="product-card__media">
        <div class="product-card__vinyl-peek" style="--label-color:${product.palette[1]}" aria-hidden="true"></div>
        <div class="product-card__cover">
          ${coverMarkup}
          <div class="product-card__badges">
            <span class="badge ${badgeClass}">${product.rarity === 'Rare' ? 'Редкость' : 'Тираж'}</span>
            <span class="badge badge--cat">${escapeHtml(product.catalogNo)}</span>
          </div>
        </div>
      </div>

      <div class="product-card__body">
        <div class="product-card__top-meta">
          <span>${escapeHtml(product.genreLabel)}</span>
          <span class="product-card__year">${product.year}</span>
        </div>
        <h3 class="product-card__title">${escapeHtml(product.title)}</h3>
        <p class="product-card__artist">${escapeHtml(product.artist)}</p>
        <p class="product-card__spec">${escapeHtml(product.spec)}</p>
        <p class="product-card__note">${escapeHtml(product.note)}</p>

        <div class="product-card__preview">
          <button
            class="btn-preview"
            type="button"
            data-preview-id="${product.id}"
            aria-pressed="false"
            aria-label="Послушать отрывок ${escapeHtml(product.title)}"
          >
            <span class="btn-preview__icon">${PREVIEW_PLAY_ICON}</span>
            <span class="btn-preview__label">Слушать</span>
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
            <span>В корзину</span>
          </button>
        </div>
      </div>
    </div>
  `;

  // 3D-наклон при наведении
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

  // Прослушивание отрывка
  const previewBtn = card.querySelector('.btn-preview');
  previewBtn?.addEventListener('click', () => {
    toggleCatalogPreview(product, card);
  });

  // Добавление в корзину + анимация полёта обложки
  const addBtn = card.querySelector('.btn-add');
  addBtn?.addEventListener('click', () => {
    const coverEl = card.querySelector('.product-card__cover');
    addToCart(product.id, coverEl);

    addBtn.classList.add('is-added');
    const span = addBtn.querySelector('span');
    if (span) span.textContent = 'В корзине ✓';
    window.setTimeout(() => {
      addBtn.classList.remove('is-added');
      if (span) span.textContent = 'В корзину';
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

function renderCatalog(animate = true) {
  const grid = document.getElementById('catalogGrid');
  const resultEl = document.getElementById('catalogResultCount');
  if (!grid) return;

  const firstRects = new Map();
  if (animate) {
    Array.from(grid.children).forEach((el) => {
      firstRects.set(el.dataset.id, el.getBoundingClientRect());
    });
  }

  const orderedProducts = getFilteredSortedProducts();

  // Если сейчас играет карточка, которая скрывается фильтром — мягко останавливаем отрывок
  if (audioEngine.activeKey?.startsWith('catalog:')) {
    const playingId = audioEngine.activeKey.replace('catalog:', '');
    if (!orderedProducts.some((p) => p.id === playingId)) {
      audioEngine.stop();
    }
  }

  if (resultEl) {
    resultEl.textContent = `В подборке ${orderedProducts.length} ${pluralizeRecords(orderedProducts.length)}`;
  }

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
9. [ИЗМЕНЕНО] КОЛЛЕКЦИИ: ТОЛЬКО DRAG / КНОПКИ / СВАЙП (БЕЗ ПЕРЕХВАТА WHEEL)
   -------------------------------------------------------------------------- */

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
        <span>Полка ${col.index}</span>
        <span class="collection-card__count">${escapeHtml(col.count)}</span>
      </div>
      <div class="collection-card__bottom">
        <h3 class="collection-card__title">${escapeHtml(col.title)}</h3>
        <p class="collection-card__desc">${escapeHtml(col.desc)}</p>
        <span class="collection-card__cta">
          Посмотреть пластинки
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
      showToast(`Открыта полка «${col.title}»`);
    });

    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        setGenreFilter(col.targetGenre, true);
        showToast(`Открыта полка «${col.title}»`);
      }
    });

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

  // Кнопки-стрелки
  const scrollStep = () => Math.min(420, track.clientWidth * 0.85);
  prevBtn?.addEventListener('click', () => track.scrollBy({ left: -scrollStep(), behavior: 'smooth' }));
  nextBtn?.addEventListener('click', () => track.scrollBy({ left: scrollStep(), behavior: 'smooth' }));

  // Стрелки клавиатуры при фокусе на ленте
  track.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      track.scrollBy({ left: scrollStep(), behavior: 'smooth' });
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      track.scrollBy({ left: -scrollStep(), behavior: 'smooth' });
    }
  });

  // Drag-to-scroll мышью (на тач-экранах работает нативный свайп)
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

  // [УДАЛЕНО] Перехватчик wheel-события убран: страница всегда спокойно листается вверх/вниз.
}

/* --------------------------------------------------------------------------
10. SCROLL-АНИМАЦИИ (IntersectionObserver) И ПАРАЛЛАКС «О БРЕНДЕ»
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
11. ОТЗЫВЫ
   -------------------------------------------------------------------------- */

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
        <p class="review-card__text">${escapeHtml(item.text)}</p>
      </div>
      <footer class="review-card__author">
        <div>
          <div class="review-card__name">${escapeHtml(item.name)}</div>
          <div class="review-card__city">${escapeHtml(item.city)}</div>
        </div>
        <div class="review-card__setup">${escapeHtml(item.setup)}</div>
      </footer>
    `;
    grid.appendChild(card);
  });
}

/* --------------------------------------------------------------------------
12. КОРЗИНА И [ИЗМЕНЕНО] ФОРМА ОФОРМЛЕНИЯ ЗАКАЗА С КАСКАДНЫМ АДРЕСОМ
   -------------------------------------------------------------------------- */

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
  if (product) showToast(`Добавили «${product.title}»`);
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
      shippingText.textContent = `Бесплатно привезём заказы от ${formatPrice(FREE_SHIPPING_THRESHOLD)}`;
    } else if (state.deliveryMethod === 'pickup') {
      shippingText.textContent = 'Самовывоз из комнаты прослушивания — бесплатно';
    } else if (subtotal >= FREE_SHIPPING_THRESHOLD) {
      shippingText.textContent = 'Доставка за наш счёт — заказ уже набрал нужную сумму ✓';
    } else {
      shippingText.textContent = `Ещё ${formatPrice(FREE_SHIPPING_THRESHOLD - subtotal)} — и доставка будет бесплатной`;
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
        <p class="cart-empty__title">Пока пусто</p>
        <p class="cart-empty__desc">Выбирай пластинки в каталоге — всё сохранится здесь, даже если закроешь вкладку.</p>
      </div>
    `;
    footer.classList.add('is-hidden');
    return;
  }

  footer.classList.remove('is-hidden');
  body.innerHTML = entries
    .map(
      ({ product, qty }) => `
        <div class="cart-item" data-id="${product.id}">
          <div class="cart-item__cover">${generateCoverSVG(product)}</div>
          <div class="cart-item__info">
            <div class="cart-item__head">
              <div class="cart-item__title">${escapeHtml(product.title)}</div>
              <button class="cart-item__remove" type="button" data-action="remove" data-id="${product.id}" aria-label="Убрать ${escapeHtml(product.title)}">
                Убрать
              </button>
            </div>
            <div class="cart-item__artist">${escapeHtml(product.artist)} · ${product.year}</div>
            <div class="cart-item__bottom">
              <div class="qty-control">
                <button class="qty-btn" type="button" data-action="dec" data-id="${product.id}" aria-label="Уменьшить количество">−</button>
                <span class="qty-value">${qty}</span>
                <button class="qty-btn" type="button" data-action="inc" data-id="${product.id}" aria-label="Увеличить количество">+</button>
              </div>
              <span class="cart-item__price">${formatPrice(product.price * qty)}</span>
            </div>
          </div>
        </div>
      `
    )
    .join('');

  const costEl = document.getElementById('cartShippingCost');
  const totalEl = document.getElementById('cartTotalPrice');
  if (costEl) costEl.textContent = shipping === 0 ? 'Бесплатно' : formatPrice(shipping);
  if (totalEl) totalEl.textContent = formatPrice(total);
}

// [НОВОЕ] Помощники для каскадных списков «Город → Район → Улица»
function fillSelect(selectEl, items, placeholder, disabled = false) {
  if (!selectEl) return;
  selectEl.innerHTML = '';

  const firstOpt = document.createElement('option');
  firstOpt.value = '';
  firstOpt.textContent = placeholder;
  selectEl.appendChild(firstOpt);

  items.forEach((value) => {
    const opt = document.createElement('option');
    opt.value = value;
    opt.textContent = value;
    selectEl.appendChild(opt);
  });

  selectEl.value = '';
  selectEl.disabled = disabled;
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
    fillSelect(citySelect, Object.keys(DELIVERY_LOCATIONS), 'Выберите город', false);
    fillSelect(districtSelect, [], 'Сначала выберите город', true);
    fillSelect(streetSelect, [], 'Сначала выберите район', true);
  };

  resetAddressSelects();

  citySelect?.addEventListener('change', () => {
    clearFieldError('orderCity');
    clearFieldError('orderDistrict');
    clearFieldError('orderStreet');

    const city = citySelect.value;
    if (city && DELIVERY_LOCATIONS[city]) {
      fillSelect(districtSelect, Object.keys(DELIVERY_LOCATIONS[city]), 'Выберите район', false);
      fillSelect(streetSelect, [], 'Сначала выберите район', true);
    } else {
      fillSelect(districtSelect, [], 'Сначала выберите город', true);
      fillSelect(streetSelect, [], 'Сначала выберите район', true);
    }
  });

  districtSelect?.addEventListener('change', () => {
    clearFieldError('orderDistrict');
    clearFieldError('orderStreet');

    const city = citySelect?.value || '';
    const district = districtSelect.value;
    const streets = DELIVERY_LOCATIONS[city]?.[district];

    if (Array.isArray(streets) && streets.length > 0) {
      fillSelect(streetSelect, streets, 'Выберите улицу', false);
    } else {
      fillSelect(streetSelect, [], 'Сначала выберите район', true);
    }
  });

  streetSelect?.addEventListener('change', () => clearFieldError('orderStreet'));

  // Мягкое форматирование российского номера на blur (не мешает вводу и Backspace)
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
    const deliveryLabel = DELIVERY_META[state.deliveryMethod]?.short || '';

    const lines = entries
      .map(
        ({ product, qty }) => `
          <div class="checkout-summary__line">
            <span>${escapeHtml(product.title)} × ${qty}</span>
            <span>${formatPrice(product.price * qty)}</span>
          </div>`
      )
      .join('');

    checkoutSummary.innerHTML = `
      ${lines}
      <div class="checkout-summary__line">
        <span>Доставка (${escapeHtml(deliveryLabel)})</span>
        <span>${shipping === 0 ? 'Бесплатно' : formatPrice(shipping)}</span>
      </div>
      <div class="checkout-summary__total">
        <span>Итого к оплате</span>
        <span>${formatPrice(total)}</span>
      </div>`;
  };

  const syncDeliveryUI = () => {
    const isPickup = state.deliveryMethod === 'pickup';
    if (addressWrap) addressWrap.hidden = isPickup;
    if (pickupNote) pickupNote.hidden = !isPickup;
    if (postalHint) {
      postalHint.textContent = state.deliveryMethod === 'post'
        ? 'Желательно для отделения почты (6 цифр)'
        : 'Необязательно';
    }
    if (isPickup) {
      clearFormErrors(['orderCity', 'orderDistrict', 'orderStreet', 'orderHouse', 'orderPostal']);
    }
    renderCheckoutSummary();
    renderCart();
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

    // Синхронизируем радиокнопки с состоянием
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
    showToast('Корзину очистили');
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
      setFieldError('orderName', 'Напиши, пожалуйста, имя и фамилию.');
      valid = false;
    }

    if (!isValidPhone(phone)) {
      setFieldError('orderPhone', 'Похоже, в номере ошибка. Пример: +7 (999) 123-45-67.');
      valid = false;
    }

    if (!isValidEmail(email)) {
      setFieldError('orderEmail', 'Проверь почту — туда улетит номер заказа.');
      valid = false;
    }

    if (!deliveryChecked || !DELIVERY_META[deliveryChecked]) {
      setFieldError('deliveryMethod', 'Выбери, как тебе удобнее забрать заказ.');
      valid = false;
    }

    if (!paymentChecked || !PAYMENT_META[paymentChecked]) {
      setFieldError('paymentMethod', 'Отметь способ оплаты.');
      valid = false;
    }

    // Проверка каскадного адреса (для курьера и почты)
    if (deliveryChecked && deliveryChecked !== 'pickup') {
      if (!city || !DELIVERY_LOCATIONS[city]) {
        setFieldError('orderCity', 'Выбери город, иначе непонятно, куда везти.');
        valid = false;
      }

      if (!district || !DELIVERY_LOCATIONS[city]?.[district]) {
        setFieldError('orderDistrict', city ? 'Выбери район для этого города.' : 'Сначала укажи город.');
        valid = false;
      }

      const allowedStreets = DELIVERY_LOCATIONS[city]?.[district] || [];
      if (!street || !allowedStreets.includes(street)) {
        setFieldError('orderStreet', district ? 'Выбери улицу из списка этого района.' : 'Сначала выбери район.');
        valid = false;
      }

      if (house.length < 1) {
        setFieldError('orderHouse', 'Укажи номер дома.');
        valid = false;
      }

      if (postal && !/^\d{6}$/.test(postal)) {
        setFieldError('orderPostal', 'Индекс — это ровно 6 цифр.');
        valid = false;
      }
    }

    if (!valid) {
      showToast('Проверь отмеченные поля в форме');
      return;
    }

    if (checkoutSubmit) checkoutSubmit.disabled = true;
    if (checkoutSubmitText) checkoutSubmitText.textContent = 'Откладываем пластинки...';

    window.setTimeout(() => {
      const orderNum = `#NCT-${Math.floor(1000 + Math.random() * 9000)}`;
      const deliveryTitle = DELIVERY_META[deliveryChecked].label;
      const paymentTitle = PAYMENT_META[paymentChecked];
      const addressLine = deliveryChecked === 'pickup'
        ? PICKUP_ADDRESS
        : [
            postal || null,
            city,
            `${district} р-н`,
            street,
            `д. ${house}`,
            apartment ? `кв. ${apartment}` : null,
          ]
            .filter(Boolean)
            .join(', ');

      const nameEl = document.getElementById('successCustomerName');
      const emailEl = document.getElementById('successCustomerEmail');
      const numEl = document.getElementById('successOrderNumber');
      const detailsEl = document.getElementById('successOrderDetails');

      if (nameEl) nameEl.textContent = name;
      if (emailEl) emailEl.textContent = email;
      if (numEl) numEl.textContent = orderNum;
      if (detailsEl) {
        detailsEl.innerHTML = `
          <div><strong>Доставка:</strong> ${escapeHtml(deliveryTitle)}</div>
          <div><strong>Куда:</strong> ${escapeHtml(addressLine)}</div>
          <div><strong>Оплата:</strong> ${escapeHtml(paymentTitle)}</div>
          ${comment ? `<div><strong>Комментарий:</strong> ${escapeHtml(comment)}</div>` : ''}
        `;
      }

      if (checkoutFormView) checkoutFormView.hidden = true;
      if (checkoutSuccessView) checkoutSuccessView.hidden = false;

      checkoutForm.reset();
      state.deliveryMethod = 'courier';
      state.paymentMethod = 'card';
      resetAddressSelects();
      syncDeliveryUI();

      if (checkoutSubmit) checkoutSubmit.disabled = false;
      if (checkoutSubmitText) checkoutSubmitText.textContent = 'Подтвердить заказ';

      clearCart();
      showToast(`Заказ ${orderNum} принят`);
    }, 750);
  });

  renderCart();
}

/* --------------------------------------------------------------------------
13. ВАЛИДАЦИЯ ФОРМ (КОНТАКТЫ И ПОДПИСКА)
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

function setFieldError(inputId, message) {
  const input = document.getElementById(inputId);
  const errorEl = document.getElementById(`${inputId}Error`);
  input?.classList.add('is-invalid');
  if (errorEl) errorEl.textContent = message;
}

function clearFieldError(inputId) {
  const input = document.getElementById(inputId);
  const errorEl = document.getElementById(`${inputId}Error`);
  input?.classList.remove('is-invalid');
  if (errorEl) errorEl.textContent = '';
}

function clearFormErrors(ids) {
  ids.forEach(clearFieldError);
}

function initForms() {
  const contactForm = document.getElementById('contactForm');
  const contactStatus = document.getElementById('contactStatus');

  ['contactName', 'contactEmail', 'contactMessage'].forEach((id) => {
    document.getElementById(id)?.addEventListener('input', () => {
      clearFieldError(id);
      if (contactStatus) contactStatus.textContent = '';
    });
  });

  contactForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('contactName')?.value.trim() || '';
    const email = document.getElementById('contactEmail')?.value.trim() || '';
    const message = document.getElementById('contactMessage')?.value.trim() || '';

    let valid = true;
    if (name.length < 2) {
      setFieldError('contactName', 'Как к тебе обращаться? Хватит и имени.');
      valid = false;
    }
    if (!isValidEmail(email)) {
      setFieldError('contactEmail', 'Проверь почту — кажется, в адресе опечатка.');
      valid = false;
    }
    if (message.length < 8) {
      setFieldError('contactMessage', 'Напиши пару слов о пластинке или вопросе.');
      valid = false;
    }

    if (!valid) {
      if (contactStatus) contactStatus.textContent = '';
      return;
    }

    if (contactStatus) {
      contactStatus.classList.remove('is-error');
      contactStatus.textContent = 'Письмо у нас — заглянем в архив и ответим сегодня вечером.';
    }
    contactForm.reset();
    showToast('Запрос отправлен');
  });

  const newsletterForm = document.getElementById('newsletterForm');
  const newsletterInput = document.getElementById('newsletterEmail');
  const newsletterError = document.getElementById('newsletterError');
  const newsletterStatus = document.getElementById('newsletterStatus');

  newsletterInput?.addEventListener('input', () => {
    newsletterInput.classList.remove('is-invalid');
    if (newsletterError) newsletterError.textContent = '';
    if (newsletterStatus) newsletterStatus.textContent = '';
  });

  newsletterForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = newsletterInput?.value.trim() || '';

    if (!isValidEmail(email)) {
      newsletterInput?.classList.add('is-invalid');
      if (newsletterError) newsletterError.textContent = 'Проверь, точно ли правильно написан email.';
      if (newsletterStatus) newsletterStatus.textContent = '';
      return;
    }

    if (newsletterStatus) {
      newsletterStatus.classList.remove('is-error');
      newsletterStatus.textContent = 'Готово — следующее письмо прилетит в пятницу в 22:00.';
    }
    newsletterForm.reset();
    showToast('Добавили в список рассылки');
  });
}

/* --------------------------------------------------------------------------
   ЗАПУСК ПРИЛОЖЕНИЯ
   -------------------------------------------------------------------------- */

document.addEventListener('DOMContentLoaded', () => {
  const yearEl = document.getElementById('currentYear');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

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

/* ==========================================================================
   ПЕРЕКЛЮЧЕНИЕ ЯЗЫКОВ RU / EN (автономный модуль, полный перевод)
   ========================================================================== */
(() => {
  const LANG_KEY = 'nocturne_lang';
  const toggleBtn = document.getElementById('langToggle');
  if (!toggleBtn) return;

  const langOpts = toggleBtn.querySelectorAll('[data-lang-opt]');
  const metaDesc = document.querySelector('meta[name="description"]');
  const RU_TITLE = document.title;
  const EN_TITLE = 'NOCTURNE Records — Rare Vinyl for Late Evenings';
  const RU_DESC = metaDesc ? metaDesc.getAttribute('content') : '';
  const EN_DESC =
    'NOCTURNE Records — a small shop and personal shelf of rare vinyl: first pressings, Japanese editions with obi, and quiet runs for those who listen to albums all the way through.';

  // Блоки со вложенными <em>, <br>, <strong> — переводим целиком с сохранением разметки
  const HTML_MAP = {
    '.hero .eyebrow': '<span class="eyebrow__dot"></span>Private shelf · Pressings 1963–1994',
    '.hero__title': 'Records you<br /><em>actually</em> finish',
    '#catalog .section-title': 'What’s on <em>the shelf</em>',
    '#collections .section-title': 'Curated <em>shelves</em>',
    '.about__manifesto': '<span>“Not a store,</span><span>just someone’s favorite</span><span><em>records</em>.”</span>',
    '#reviews .section-title': 'Notes <em>after unboxing</em>',
    '.contacts__title': 'Hunting something <em>rare?</em>',
    '#checkoutTitle': 'Order <em>checkout</em>',
    '#pickupInfoNote':
      '<strong>See you in the listening room:</strong> Moscow, Pokrovka St, 28 (Wed–Sun, 2 PM–11 PM). You’re welcome to spin the records on our turntable before taking them home.',
    '#checkoutSuccessView .modal__title': 'Records <em>reserved</em>',
  };

  // Точные фразы (сохраняются пробелы по краям и неразрывные пробелы)
  const TEXT_MAP = {
    // Карточки каталога
    'Япония · 1-й пресс с obi · моно': 'Japan · 1st pressing w/ obi · mono',
    'Как пустой бар в Синдзюку около двух ночи.':
      'Like an empty Shinjuku bar around two in the morning.',
    '180 г · моно · разворот · /500': '180 g · mono · gatefold · /500',
    'Труба близко, щётки по малому — будто сидишь в зале.':
      'Close-mic trumpet, snare brushes — feels like sitting in the room.',
    'UK-оригинал · психоделический рок': 'UK original · psychedelic rock',
    'Тёплый фузз, тягучий орган и семь минут без суеты.':
      'Warm fuzz, syrupy organ, and seven unhurried minutes.',
    'Дымчатый винил · тираж 300': 'Smoky vinyl · edition of 300',
    'Ровный стук драм-машины, будто смотришь на фонари из окна.':
      'Steady drum-machine pulse, like watching streetlights pass by the window.',
    '2LP · нарезка на 45 оборотов': '2LP · cut at 45 RPM',
    'Плотное холодное техно с неожиданно тёплым низом.':
      'Tight, cold techno with an unexpectedly warm low end.',
    'С ленты · VG+ / конверт NM': 'From tape · VG+ / sleeve NM',
    'Мягкий рояль и много воздуха между аккордами.':
      'Soft piano with plenty of air between the chords.',
    'Разворот · номерной тираж с фольгой': 'Gatefold · numbered foil edition',
    'Космические паузы, ревер и бас на самом дне.':
      'Spaced-out pauses, reverb, and bass resting right at the bottom.',
    'Родной конверт · состояние EX+': 'Original sleeve · graded EX+',
    'Голос, от которого сразу хочется приглушить свет.':
      'A voice that immediately makes you dim the lights.',
    '180 г · бордовый винил · /300': '180 g · burgundy vinyl · /300',
    'Шероховатый гитарный альбом для поздней трассы.':
      'A gritty guitar record built for late-night highways.',
    'Янтарный сплэттер · 180 г': 'Amber splatter · 180 g',
    'Духовые, ленивый грув и бас, который ведёт за собой.':
      'Brass, a laid-back groove, and a bassline that pulls you in.',
    'Мастер с ленты · /750': 'Tape master · /750',
    'Аналоговые синты дышат почти как живой хор.':
      'Analog synths breathing almost like a live choir.',
    'Японское переиздание · вкладыш внутри': 'Japanese reissue · insert included',
    'Вечерняя пластинка под бокал красного и долгий разговор.':
      'An evening record for a glass of red and a long conversation.',

    // Полки (коллекции)
    'Японские прессы': 'Japanese Pressings',
    'Личный отбор': 'Personal pick',
    'Безупречно тихая масса, аккуратные вкладыши и родные obi-ленты — всё то, за чем коллекционеры обычно охотятся месяцами.':
      'Dead-quiet vinyl, crisp inserts, and original obi strips — everything collectors usually spend months hunting down.',
    'Саксофон без спешки, мягкий контрабас и записи из тесных клубов, где свет гасили раньше, чем заканчивался сет.':
      'Unhurried sax, soft double bass, and recordings from cramped clubs where the lights went out before the set ended.',
    'Тёплый фузз, плёночное эхо и разворотные конверты, которые приятно рассматривать прямо пока крутится диск.':
      'Warm fuzz, tape echo, and gatefold sleeves made for flipping through while the disc spins.',
    'Ранние синты, ровный ночной пульс и тяжёлые сорокапятки, которые до сих пор звучат свежее половины новых релизов.':
      'Early synths, steady midnight pulse, and heavy 45s that still sound fresher than half of today’s releases.',
    'Бархатный вокал, живая медь и та самая хрипотца семидесятых, которую не вытащишь ни из одного стриминга.':
      'Velvet vocals, live brass, and that seventies grit no streaming platform can pull off.',

    // Отзывы
    'Забрал Velvet Fog in Tokyo — на паузах вообще тишина. Упаковали так, будто внутри хрустальная люстра, а не конверт с пластинкой.':
      'Picked up Velvet Fog in Tokyo — dead silent between tracks. Packed as if it were a crystal chandelier, not a vinyl sleeve.',
    'Редкий случай, когда оценка VG+ на деле ближе к NM. Обычно ждёшь подвоха, а тут поставила — и просто просидела весь вечер у колонок.':
      'Rare case where a VG+ grade actually plays closer to NM. You usually expect a catch, but I dropped the needle and stayed by the speakers all evening.',
    'Пятничная рассылка — единственная, от которой я не отписываюсь. Поймал тут два двойника на 45 оборотов, за которыми гонялся полгода.':
      'The Friday drop email is the only one I never unsubscribe from. Snagged two 45-RPM doubles here that I’d been hunting for six months.',
    'Хорошо, что нет сотен случайных дисков. Открываешь каталог — и реально хочется утащить половину, потому что всё подобрано со вкусом.':
      'Love that there aren’t hundreds of random discs. You open the catalog and genuinely want to grab half of it because everything is picked with taste.',
    'Андрей К.': 'Andrey K.',
    'Мария Л.': 'Maria L.',
    'Игорь С.': 'Igor S.',
    'Нина В.': 'Nina V.',

    // Навигация и шапка
    'Все': 'All',
    'Каталог': 'Catalog',
    'Полки': 'Shelves',
    'О нас': 'About',
    'Отзывы': 'Reviews',
    'Связаться': 'Contact',
    'Корзина': 'Cart',

    // Hero
    'Первые тиражи, японские издания с родной obi-лентой и переиздания без лишнего глянца. Для тех вечеров, когда телефон уходит экраном вниз, а в комнате остаётся только лампа и ровный шорох дорожки.':
      'First pressings, Japanese editions with original obi strips, and honest reissues without the gloss. For evenings when the phone stays face-down and only a warm lamp and steady groove fill the room.',
    'Полистать каталог': 'Browse catalog',
    'Заглянуть на полки': 'Explore shelves',
    '180 г': '180 g',
    'плотная тихая масса': 'heavyweight quiet vinyl',
    'слушаем каждый диск лично': 'every disc play-graded by us',
    'Без лишнего': 'No filler',
    'только то, что взяли бы себе': 'only what we’d keep ourselves',
    'Нажми, чтобы послушать': 'Click to listen',
    'Слушать': 'Listen',
    'Пауза': 'Pause',
    'Стоп': 'Stop',
    'Звук выключен, пока не нажмёшь Play. Отрывки синтезированы прямо в браузере (Web Audio API).':
      'Sound stays muted until you hit Play. Previews are synthesized right in your browser (Web Audio API).',
    'Ниже': 'Scroll',

    // Каталог
    '01 / Свежий завоз': '01 / Fresh drop',
    'Двенадцать пластинок из последней поездки. Каждую помыли, поставили на иглу от начала до конца и переложили в свежий антистатический пакет. Жми «Слушать» на любой карточке, чтобы поймать настроение.':
      'Twelve records from our latest crate dig. Each one cleaned, play-tested start to finish, and slipped into a fresh anti-static sleeve. Hit “Listen” on any card to catch the mood.',
    'Порядок': 'Sort by',
    'Как расставили мы': 'Staff order',
    'Сначала подешевле': 'Price: low to high',
    'Сначала самые редкие': 'Rarest first',
    'Сначала старые записи': 'Oldest pressings',
    'Сначала поздние годы': 'Later years first',
    'Поводи мышкой по обложке — она слегка наклонится': 'Hover over a sleeve — it tilts softly toward you',
    'В корзину': 'Add',
    'Добавлено': 'Added',
    'В корзине': 'In cart',
    'В корзине ✓': 'In cart ✓',

    // Коллекции
    '02 / Собраны по настроению': '02 / Grouped by mood',
    'Тяни ленту мышью, жми стрелки или листай пальцем — вертикальная прокрутка страницы работает как обычно':
      'Drag the strip, tap the arrows, or swipe — normal page scrolling works just as expected',

    // О нас
    '03 / Кто мы вообще': '03 / Who we are',
    '— Начали в маленькой комнате с усилителем и двумя полками, 2021':
      '— Started in a small room with one amp and two shelves, 2021',
    'NOCTURNE вырос из обычной привычки: искать по барахолкам и небольшим европейским лавкам пластинки, которые не стыдно поставить друзьям в два часа ночи. Без витрин с сотнями случайных дисков, где нужное теряется за десятком шумных обложек.':
      'NOCTURNE grew out of a simple habit: hunting flea markets and tiny European shops for records you’d genuinely want to spin for friends at two in the morning. No crowded walls of random discs where the good stuff gets buried under loud sleeves.',
    'Пару раз в месяц мы перебираем частные коробки из Европы и Японии и оставляем совсем немного: старые моно-прессы, редкие двойники на 45 оборотов и честные переиздания с аналоговой ленты. Если пластинка скучная или шуршит больше, чем поёт — она просто не попадает на сайт.':
      'A couple of times a month we sort through private crates from Europe and Japan and keep only a handful: vintage mono pressings, rare 45-RPM doubles, and honest all-analog reissues. If a record drags or crackles louder than it sings, it never makes the site.',
    'Перед отправкой каждый диск проходит мойку и нормальное живое прослушивание. Внутри короба лежит короткая записка с реальным состоянием винила и конверта, а сам угол коробки усилен так, чтобы доехал даже через половину страны.':
      'Before shipping, every disc gets washed and listened to properly. Inside each mailer sits a short handwritten note with real vinyl and sleeve grading, with reinforced corners built to survive half a continent.',
    'дисков уже уехало в новые фонотеки': 'records already spun in new homes',
    'города и страны, куда доезжали наши короба': 'cities and countries our mailers reached',
    'случайных релизов ради количества': 'random titles stocked just for filler',

    // Отзывы
    '04 / Из переписок': '04 / From our inbox',
    'Несколько строк от тех, кто уже ставил наши пластинки дома — вечером, без фона и спешки.':
      'A few lines from folks who’ve already put our pressings on at home — late evening, no background noise, no rush.',

    // Контакты и подписка
    '05 / Найти конкретный диск': '05 / Track down a specific disc',
    'Черкни название альбома или просто расскажи, что хочется послушать — поищем по знакомым архивам, снимем живое фото конверта при лампе и подскажем, стоит ли гоняться именно за этим прессом.':
      'Drop an album title or tell us what you’re in the mood for — we’ll dig through trusted archives, snap a warm lamp-lit photo of the sleeve, and honestly tell you whether that exact pressing is worth chasing.',
    'Как зовут': 'Your name',
    'Почта для ответа': 'Reply email',
    'Что ищешь': 'What are you looking for?',
    'Написать нам': 'Send note',
    'Письмо раз в две недели': 'Every other week',
    'Новые поступления по пятницам': 'Friday arrivals',
    'Прилетает в 22:00 — короткий список свежих пластинок до того, как они появятся на витрине. Без лишнего шума и скидочных баннеров.':
      'Drops at 10 PM — a short list of fresh arrivals before they hit the main shelf. Zero noise and no discount banners.',
    'Подписаться': 'Subscribe',
    'Почта': 'Email',
    'Заглянуть послушать': 'Drop by & listen',
    'Москва, ул. Покровка, 28 · ср–вс, 14:00–23:00': 'Moscow, Pokrovka St, 28 · Wed–Sun, 2 PM–11 PM',
    'Москва, ул. Покровка, 28 (комната прослушивания, ср–вс 14:00–23:00)':
      'Moscow, Pokrovka St, 28 (listening room, Wed–Sun, 2 PM–11 PM)',

    // Футер
    'Не магазин, а любимая полка. Редкий винил, который хочется крутить ночами.':
      'Not a store, just a favorite shelf. Rare vinyl meant to be spun after dark.',
    'NOCTURNE Records. Портфолио-проект.': 'NOCTURNE Records. Portfolio project.',
    'Сделано вручную · HTML / CSS / ES6+': 'Handcrafted · HTML / CSS / ES6+',

    // Корзина и оформление заказа
    'Стопка на вынос': 'Crate to go',
    'Пока пусто': 'Nothing here yet',
    'Выбирай пластинки в каталоге — всё сохранится здесь, даже если закроешь вкладку.':
      'Pick records from the catalog — everything stays saved here even if you close the tab.',
    'Самовывоз из комнаты прослушивания — бесплатно':
      'Pickup from the listening room — free',
    'Доставка за наш счёт — заказ уже набрал нужную сумму ✓':
      'Free shipping — your order qualifies ✓',
    'Доставка': 'Shipping',
    'Итого': 'Total',
    'Итого к оплате': 'Total due',
    'Оформить заказ': 'Checkout',
    'Убрать всё из корзины': 'Empty crate',
    'Удалить': 'Remove',
    'Убрать': 'Remove',
    'Бесплатно': 'Free',
    'Корзина пуста': 'Your crate is empty',
    'Почти готово': 'Almost there',
    'Демо-режим для портфолио: деньги никуда не списываются, письма не уходят.':
      'Portfolio demo mode: no real charges, no emails sent.',
    '1. Кому отдадим короб': '1. Recipient details',
    'ФИО': 'Full name',
    'Телефон': 'Phone',
    '2. Как доставить': '2. Delivery method',
    'Курьером': 'Courier',
    'Курьером до двери': 'Courier to your door',
    '650 ₽ · от 15 000 ₽ бесплатно': '650 ₽ · free over 15 000 ₽',
    'Самовывоз': 'Pickup',
    'Самовывоз из комнаты прослушивания': 'Pickup from listening room',
    'Бесплатно · Покровка, 28': 'Free · Pokrovka St, 28',
    'Почтой': 'Post',
    'Почтой в жёстком архивном коробе': 'Post in a rigid archival mailer',
    '450 ₽ · жёсткий короб': '450 ₽ · rigid mailer',
    '3. Куда везти': '3. Shipping address',
    'Город': 'City',
    'Выберите город': 'Select city',
    'Район': 'District',
    'Сначала выберите город': 'Select city first',
    'Выберите район': 'Select district',
    'Улица': 'Street',
    'Сначала выберите район': 'Select district first',
    'Выберите улицу': 'Select street',
    'Дом': 'House / Bldg',
    'Квартира': 'Apartment',
    'Индекс': 'Postal code',
    'Необязательно': 'Optional',
    'Желательно для отделения почты (6 цифр)': 'Recommended for post office (6 digits)',
    '4. Оплата и пара слов курьеру': '4. Payment & courier note',
    'Картой онлайн': 'Card online',
    'Сразу закрепим пластинки за тобой': 'Reserves your records immediately',
    'При получении': 'On delivery',
    'Картой или наличными курьеру': 'Card or cash to the courier',
    'Комментарий курьеру': 'Note for courier',
    'Откладываем пластинки...': 'Reserving your records...',
    'Подтвердить заказ': 'Place order',
    'Всё зафиксировали': 'All locked in',
    'Спасибо,': 'Thanks,',
    '. Номер заказа —': '. Order number —',
    '. Копия улетела бы на': '. A copy would be sent to',
    '(демо-заглушка).': '(demo placeholder).',
    'Доставка:': 'Delivery:',
    'Куда:': 'Address:',
    'Оплата:': 'Payment:',
    'Комментарий:': 'Note:',
    'Вернуться к пластинкам': 'Back to records',

    // Тосты, валидация и статусы форм
    'Браузер не поддерживает Web Audio API.': 'Your browser doesn’t support Web Audio API.',
    'Корзину очистили': 'Crate cleared',
    'Проверь отмеченные поля в форме': 'Please check the highlighted fields',
    'Запрос отправлен': 'Request sent',
    'Добавили в список рассылки': 'Added to the mailing list',
    'Напиши, пожалуйста, имя и фамилию.': 'Please enter your first and last name.',
    'Похоже, в номере ошибка. Пример: +7 (999) 123-45-67.':
      'Looks like a typo in the phone number. Example: +7 (999) 123-45-67.',
    'Проверь почту — туда улетит номер заказа.': 'Check your email — that’s where the order number goes.',
    'Выбери, как тебе удобнее забрать заказ.': 'Choose how you’d like to receive your order.',
    'Отметь способ оплаты.': 'Select a payment method.',
    'Выбери город, иначе непонятно, куда везти.': 'Select a city so we know where to ship.',
    'Выбери район для этого города.': 'Select a district for this city.',
    'Сначала укажи город.': 'Select a city first.',
    'Выбери улицу из списка этого района.': 'Select a street from this district’s list.',
    'Сначала выбери район.': 'Select a district first.',
    'Укажи номер дома.': 'Enter a house / building number.',
    'Индекс — это ровно 6 цифр.': 'Postal code must be exactly 6 digits.',
    'Как к тебе обращаться? Хватит и имени.': 'What should we call you? A first name is plenty.',
    'Проверь почту — кажется, в адресе опечатка.': 'Double-check your email — looks like a typo.',
    'Напиши пару слов о пластинке или вопросе.': 'Write a couple of words about the record or question.',
    'Письмо у нас — заглянем в архив и ответим сегодня вечером.':
      'Got your note — we’ll check the archive and reply this evening.',
    'Проверь, точно ли правильно написан email.': 'Make sure your email is typed correctly.',
    'Готово — следующее письмо прилетит в пятницу в 22:00.':
      'You’re in — the next drop lands Friday at 10 PM.',

    // Города (12)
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

  const ATTR_MAP = {
    'NOCTURNE Records — на главную': 'NOCTURNE Records — home',
    'Основная навигация': 'Main navigation',
    'Открыть корзину': 'Open cart',
    'Открыть меню': 'Open menu',
    'Включить или поставить на паузу текущую пластинку': 'Play or pause current record',
    'Выбор пластинки и трека': 'Record and track selector',
    'Включить отрывок': 'Play preview',
    'Поставить на паузу': 'Pause preview',
    'Предыдущая пластинка': 'Previous record',
    'Переключение пластинок': 'Switch records',
    'Следующая пластинка': 'Next record',
    'Треки текущей пластинки': 'Current record tracks',
    'Фильтр по жанру': 'Filter by genre',
    'Сортировать каталог': 'Sort catalog',
    'Управление лентой коллекций': 'Shelf carousel controls',
    'Предыдущие полки': 'Previous shelves',
    'Следующие полки': 'Next shelves',
    'Горизонтальная лента полок': 'Horizontal shelf strip',
    'Лёша': 'Alex',
    'Например: японский пресс Miles Davis, год не важен, лишь бы конверт был живой...':
      'Example: a Japanese Miles Davis pressing — year doesn’t matter, just a clean jacket...',
    'Твоя почта': 'Your email',
    'Email для подписки на новые поступления': 'Email for new arrivals newsletter',
    'Навигация в подвале': 'Footer navigation',
    'Социальные сети': 'Social links',
    'Полка релизов': 'Releases shelf',
    'Закрыть корзину': 'Close cart',
    'Закрыть окно оформления': 'Close checkout',
    'Уменьшить количество': 'Decrease quantity',
    'Увеличить количество': 'Increase quantity',
    'Дмитрий Волков': 'Dmitry Volkov',
    '14 к. 2': '14 bldg 2',
    'Код домофона, удобное окно вечером или просьба не звонить в дверь...':
      'Intercom code, evening window, or please don’t ring the bell...',
  };

  const ATTR_REGEX_RULES = [
    [/^Обложка (.+)$/, 'Cover of $1'],
    [/^Пластинка (\d+): (.+)$/, 'Record $1: $2'],
    [/^Послушать отрывок (.+)$/, 'Listen to preview of $1'],
    [/^Убрать (.+)$/, 'Remove $1'],
  ];

  const DELIVERY_SHORT_MAP = {
    'Курьером': 'Courier',
    'Самовывоз': 'Pickup',
    'Почтой': 'Post',
  };

  const REGEX_RULES = [
    [/^полка\s+(\d+)$/i, 'Shelf $1'],
    [/^посмотреть пластинки(\s*→)?$/i, (_, arrow) => `View records${arrow || ''}`],
    [/^тираж$/i, 'Limited'],
    [/^редкость$/i, 'Rare'],
    [/^В подборке (\d+) (?:пластинка|пластинки|пластинок)$/, (_, n) => `${n} ${n === '1' ? 'record' : 'records'} on display`],
    [/^(\d+) (?:пластинка|пластинки|пластинок)$/, (_, n) => `${n} ${n === '1' ? 'record' : 'records'}`],
    [/^В эфире · (.+)$/, 'Now spinning · $1'],
    [/^На паузе · (.+)$/, 'Paused · $1'],
    [/^Готова · (.+)$/, 'Ready · $1'],
    [/^Бесплатно привезём заказы от ([\d\s\u00A0]+₽)$/, 'Free shipping on orders over $1'],
    [/^Ещё ([\d\s\u00A0]+₽) — и доставка будет бесплатной$/, '$1 away from free shipping'],
    [/^(?:До бесплатной доставки осталось|Осталось до бесплатной доставки:?)\s*([\d\s\u00A0]+₽)$/, '$1 away from free shipping'],
    [/^Осталось ([\d\s\u00A0]+₽) до бесплатной доставки$/, '$1 away from free shipping'],
    [/^Доставка \((Курьером|Самовывоз|Почтой)\)$/, (_, m) => `Shipping (${DELIVERY_SHORT_MAP[m] || m})`],
    [/^Подтвердить заказ · ([\d\s\u00A0]+₽)$/, 'Place order · $1'],
    [/^Отрывок: «(.+)»$/, 'Preview: “$1”'],
    [/^Добавили «(.+)»$/, 'Added “$1”'],
    [/^Открыта полка «(.+)»$/, (_, title) => `Opened shelf “${TEXT_MAP[title] || title}”`],
    [/^Заказ (#NCT-\d+) принят$/, 'Order $1 placed'],
  ];

  const origHTML = new Map();
  const lockedEls = new Set();
  const origText = new WeakMap();
  const origAttrs = new WeakMap();
  let currentLang = 'ru';
  let isTranslating = false;

  const norm = (str) => str.replace(/[\s\u00A0]+/g, ' ').trim();

  function translateAddressLine(key) {
    if (!key.includes(' р-н, ') || !key.includes('д. ')) return null;
    const parts = key.split(', ').map((part) => {
      if (Object.prototype.hasOwnProperty.call(TEXT_MAP, part)) {
        return TEXT_MAP[part];
      }
      const distMatch = part.match(/^(.+) р-н$/);
      if (distMatch) {
        const dName = distMatch[1];
        return `${TEXT_MAP[dName] || dName} dist.`;
      }
      const houseMatch = part.match(/^д\.\s*(.+)$/);
      if (houseMatch) {
        return `bldg ${houseMatch[1].replace(/\s+к\.\s+/g, ' unit ')}`;
      }
      const aptMatch = part.match(/^кв\.\s*(.+)$/);
      if (aptMatch) {
        return `apt. ${aptMatch[1]}`;
      }
      return part;
    });
    return parts.join(', ');
  }

  function translateString(raw) {
    const lead = raw.match(/^\s*/)[0];
    const trail = raw.match(/\s*$/)[0];
    const key = norm(raw);
    if (!key) return null;

    if (Object.prototype.hasOwnProperty.call(TEXT_MAP, key)) {
      return `${lead}${TEXT_MAP[key]}${trail}`;
    }

    for (const [re, replacement] of REGEX_RULES) {
      if (re.test(key)) {
        return `${lead}${key.replace(re, replacement)}${trail}`;
      }
    }

    const translatedAddress = translateAddressLine(key);
    if (translatedAddress !== null) {
      return `${lead}${translatedAddress}${trail}`;
    }

    return null;
  }

  function translateAttrValue(raw) {
    const key = norm(raw || '');
    if (!key) return null;

    if (Object.prototype.hasOwnProperty.call(ATTR_MAP, key)) {
      return ATTR_MAP[key];
    }

    for (const [re, replacement] of ATTR_REGEX_RULES) {
      if (re.test(key)) {
        return key.replace(re, replacement);
      }
    }

    return null;
  }

  function isInsideLocked(node) {
    let cur = node.nodeType === 1 ? node : node.parentElement;
    while (cur) {
      if (lockedEls.has(cur)) return true;
      cur = cur.parentElement;
    }
    return false;
  }

  function processTextNode(node, lang) {
    if (!node || node.nodeType !== 3) return;
    const parent = node.parentElement;
    if (!parent || parent.tagName === 'SCRIPT' || parent.tagName === 'STYLE') return;
    if (parent.closest && parent.closest('#langToggle')) return;
    if (isInsideLocked(node)) return;

    if (lang === 'en') {
      const source = origText.has(node) ? origText.get(node) : node.nodeValue;
      const translated = translateString(source);
      if (translated !== null) {
        if (!origText.has(node)) origText.set(node, source);
        if (node.nodeValue !== translated) node.nodeValue = translated;
      }
    } else if (origText.has(node)) {
      const original = origText.get(node);
      if (node.nodeValue !== original) node.nodeValue = original;
    }
  }

  function processAttrs(el, lang) {
    if (!el || el.nodeType !== 1 || el.id === 'langToggle') return;
    const attrs = ['placeholder', 'aria-label', 'title'];
    let saved = origAttrs.get(el);

    attrs.forEach((attr) => {
      if (!el.hasAttribute(attr)) return;
      if (lang === 'en') {
        const val = saved && attr in saved ? saved[attr] : el.getAttribute(attr);
        const translated = translateAttrValue(val);
        if (translated !== null) {
          if (!saved) {
            saved = {};
            origAttrs.set(el, saved);
          }
          if (!(attr in saved)) saved[attr] = val;
          if (el.getAttribute(attr) !== translated) el.setAttribute(attr, translated);
        }
      } else if (saved && attr in saved) {
        if (el.getAttribute(attr) !== saved[attr]) el.setAttribute(attr, saved[attr]);
      }
    });
  }

  function walkSubtree(root, lang) {
    if (!root) return;
    if (root.nodeType === 3) {
      processTextNode(root, lang);
      return;
    }
    if (root.nodeType !== 1) return;

    processAttrs(root, lang);
    root.querySelectorAll('[placeholder], [aria-label], [title]').forEach((el) => processAttrs(el, lang));

    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) processTextNode(node, lang);
  }

  function updateToggleUI(lang) {
    langOpts.forEach((opt) => {
      opt.classList.toggle('is-active', opt.dataset.langOpt === lang);
    });
    toggleBtn.setAttribute(
      'aria-label',
      lang === 'en' ? 'Switch language to Russian' : 'Переключить язык на английский'
    );
  }

  function applyLanguage(lang) {
    currentLang = lang === 'en' ? 'en' : 'ru';
    isTranslating = true;

    try {
      document.documentElement.lang = currentLang;
      document.title = currentLang === 'en' ? EN_TITLE : RU_TITLE;
      if (metaDesc) metaDesc.setAttribute('content', currentLang === 'en' ? EN_DESC : RU_DESC);

      Object.keys(HTML_MAP).forEach((selector) => {
        const el = document.querySelector(selector);
        if (!el) return;
        if (!origHTML.has(selector)) origHTML.set(selector, el.innerHTML);
        lockedEls.add(el);
        const nextHTML = currentLang === 'en' ? HTML_MAP[selector] : origHTML.get(selector);
        if (el.innerHTML !== nextHTML) el.innerHTML = nextHTML;
      });

      walkSubtree(document.body, currentLang);
      updateToggleUI(currentLang);
      try {
        localStorage.setItem(LANG_KEY, currentLang);
      } catch (_) {}
      document.dispatchEvent(new CustomEvent('nocturne:langchange', { detail: { lang: currentLang } }));
    } finally {
      isTranslating = false;
    }
  }

  // Подхватываем динамические обновления текста и атрибутов из script.js
  const observer = new MutationObserver((mutations) => {
    if (isTranslating || currentLang !== 'en') return;
    isTranslating = true;
    try {
      mutations.forEach((m) => {
        if (m.type === 'characterData') {
          const parent = m.target.parentElement;
          if (!parent || parent.tagName === 'SCRIPT' || parent.tagName === 'STYLE') return;
          if (parent.closest && parent.closest('#langToggle')) return;
          if (isInsideLocked(m.target)) return;

          const val = m.target.nodeValue;
          if (translateString(val) !== null) {
            origText.set(m.target, val);
            processTextNode(m.target, 'en');
          } else {
            // Сбрасываем устаревший русский текст, чтобы при возврате на RU не откатился старый
            origText.delete(m.target);
          }
        } else if (m.type === 'attributes') {
          if (m.target.id === 'langToggle') return;
          const val = m.target.getAttribute(m.attributeName);
          if (translateAttrValue(val) !== null) {
            let saved = origAttrs.get(m.target);
            if (!saved) {
              saved = {};
              origAttrs.set(m.target, saved);
            }
            saved[m.attributeName] = val;
            processAttrs(m.target, 'en');
          } else {
            const saved = origAttrs.get(m.target);
            if (saved && m.attributeName in saved) {
              delete saved[m.attributeName];
            }
          }
        } else if (m.type === 'childList') {
          m.addedNodes.forEach((n) => walkSubtree(n, 'en'));
        }
      });
    } finally {
      isTranslating = false;
    }
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true,
    characterData: true,
    attributes: true,
    attributeFilter: ['placeholder', 'aria-label', 'title'],
  });

  toggleBtn.addEventListener('click', () => {
    applyLanguage(currentLang === 'ru' ? 'en' : 'ru');
  });

  let savedLang = 'ru';
  try {
    savedLang = localStorage.getItem(LANG_KEY) === 'en' ? 'en' : 'ru';
  } catch (_) {}
  if (savedLang === 'en') {
    applyLanguage('en');
  } else {
    updateToggleUI('ru');
  }
})();