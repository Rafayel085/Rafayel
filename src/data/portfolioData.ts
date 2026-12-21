export type Lang = 'hy' | 'en' | 'ru';

export interface LocalizedWork {
  shortLabel: string;
  streetLabel: string;
  metaLeft: string;
  metaRight: string;
  surfaceNote: string;
  specs: string[];
  title: string;
  story: string[];
}

export interface WorkItem {
  id: number;
  img: string;
  category: 'mural' | 'drawing';
  year: '2026' | '2024' | '2023';
  surfaceKind: 'sidewalk' | null;
  hy: LocalizedWork;
  en: LocalizedWork;
  ru: LocalizedWork;
}

export interface LocalizedSpot {
  shortLabel: string;
  streetLabel: string;
  badge: string;
  meta: string;
  title: string;
  desc: string;
  extra: string;
}

export interface SpotItem {
  id: string;
  coords: [number, number]; // [lat, lng]
  img: string;
  hy: LocalizedSpot;
  en: LocalizedSpot;
  ru: LocalizedSpot;
}

export const CONTACT = {
  email: 'rafayelatayan2@gmail.com',
  waPhone: '37494225484',
  tgUser: 'rafayel_008',
  instagramUrl: 'https://www.instagram.com/rafayel_008?dmpr=bnNxa2NtbXF1cjdo&utm_source=qr',
  facebookUrl: 'https://www.facebook.com/share/1EEx1AXEKo/?mibextid=wwXIfr',
  siteUrl: 'https://atayanart.com',
};

export const PAYMENT_DETAILS = {
  recipientName: 'Rafayel Atayan',
  idramId: '276385421',
  paypalId: 'LXPCSFPZCFPHC',
  ameriaAmd: '1570064816658100',
  ameriaUsd: '1570048676420301',
};

export const BIRTH_DATE = {
  year: 2008,
  month: 9,
  day: 16,
};

export const PIN_COORDS: Record<number, [number, number]> = {
  2: [39.15206, 46.15538],
  4: [39.15116, 46.15742],
  1: [39.15022, 46.15806],
  6: [39.150397, 46.157604],
  5: [39.14872, 46.16164],
};

export const MAP_PIN_ORDER = [2, 4, 1, 6, 5];

export const WORKS: WorkItem[] = [
  {
    id: 1,
    img: 'images/1.jpg',
    category: 'mural',
    year: '2026',
    surfaceKind: 'sidewalk',
    hy: {
      shortLabel: 'Գարեգին Նժդեհ',
      streetLabel: 'Աբովյան փողոց',
      metaLeft: 'Օգոստոս 2026',
      metaRight: 'Քաջարան · Աբովյան փողոց',
      surfaceNote: 'Հարթ պատ · Մշակութային/պատմական թեմա · Միայնակ',
      specs: ['Ջրային և բալոնչիկներ', 'Հարթ պատ', 'Քաջարան'],
      title: 'Գարեգին Նժդեհ — Հայոց պատմությանն ու ժառանգությանը նվիրված հուշանկար',
      story: [
        'Այս մեծածավալ որմնանկարը նվիրված է Գարեգին Նժդեհին՝ հայոց պատմության ամենահարգված և ազդեցիկ գործիչներից մեկին։',
        'Այս աշխատանքը ստեղծել եմ 2026 թվականի օգոստոսին՝ 17 տարեկան հասակում, ամբողջությամբ միայնակ։',
        'Ինձ համար այս որմնանկարը պարզապես պատի նկար չէ։ Այն իմ անձնական գեղարվեստական խոնարհումն է հայոց պատմությանը, ազգային ինքնությանը, մշակութային ժառանգությանը և հայ ժողովրդի ոգուն։',
      ],
    },
    en: {
      shortLabel: 'Garegin Nzhdeh',
      streetLabel: 'Abovyan St',
      metaLeft: 'August 2026',
      metaRight: 'Kajaran · Abovyan St',
      surfaceNote: 'Flat Wall · Cultural/Historical · Solo Execution',
      specs: ['Water-Based & Spray', 'Flat Wall', 'Kajaran'],
      title: 'Garegin Nzhdeh — Tribute to Armenian History & Heritage',
      story: [
        'This large-scale mural is dedicated to Garegin Nzhdeh, executed solo in August 2026 at age 17 on Abovyan Street in Kajaran.',
        'For me, it is a personal artistic tribute to Armenian history, cultural identity, and enduring spirit.',
      ],
    },
    ru: {
      shortLabel: 'Гарегин Нжде',
      streetLabel: 'ул. Абовяна',
      metaLeft: 'Август 2026',
      metaRight: 'Каджаран · ул. Абовяна',
      surfaceNote: 'Ровная стена · Культурно-историческая тема · В одиночку',
      specs: ['Водные и баллончики', 'Ровная стена', 'Каджаран'],
      title: 'Гарегин Нжде — мурал, посвящённый истории и наследию Армении',
      story: [
        'Масштабный мурал, созданный мной в одиночку в августе 2026 года в возрасте 17 лет на улице Абовяна в Каджаране.',
        'Для меня это личный художественный поклон армянской истории, культуре и национальному духу.',
      ],
    },
  },
  {
    id: 2,
    img: 'images/2.jpg',
    category: 'mural',
    year: '2024',
    surfaceKind: 'sidewalk',
    hy: {
      shortLabel: '400 քմ որմնանկար',
      streetLabel: 'Շահումյան փողոց',
      metaLeft: 'Հոկտեմբեր – Դեկտեմբեր 2024',
      metaRight: 'Քաջարան · Շահումյան փողոց · 400 քմ',
      surfaceNote: 'Հարթ պատ · ~400 քմ / 100 մ · Նկարահանված սկզբից մինչև վերջ',
      specs: ['~400 քմ · 100 մ', 'Ջրային և բալոնչիկներ', 'Շահումյան փողոց'],
      title: 'Մեծածավալ որմնանկար — Նվիրում, համառություն և արվեստ',
      story: [
        'Այս մեծածավալ աշխատանքը սկսել եմ 2024 թվականի հոկտեմբերին՝ 16 տարեկան հասակում, և ավարտել նույն տարվա դեկտեմբերի վերջին։',
        'Մոտ 400 քառակուսի մետր մակերեսով և 100 մետր երկարությամբ այս աշխատանքը գտնվում է Շահումյան փողոցում։',
      ],
    },
    en: {
      shortLabel: '400m² Botanical Mural',
      streetLabel: 'Shahumyan St',
      metaLeft: 'Oct – Dec 2024',
      metaRight: 'Kajaran · Shahumyan St · 400m²',
      surfaceNote: 'Flat Wall · ~400m² / 100m · Filmed Start to Finish',
      specs: ['~400m² · 100m', 'Water-Based & Spray', 'Shahumyan St'],
      title: 'Large-Scale Botanical Mural — Dedication, Persistence & Art',
      story: [
        'Created solo on Shahumyan Street from October to December 2024 at age 16 (~400m² / 100m long).',
        'The entire process was documented from bare wall to final brushstroke.',
      ],
    },
    ru: {
      shortLabel: 'Мурал 400 м²',
      streetLabel: 'ул. Шаумяна',
      metaLeft: 'Октябрь – Декабрь 2024',
      metaRight: 'Каджаран · ул. Шаумяна · 400 м²',
      surfaceNote: 'Ровная стена · ~400 м² / 100 м · Съёмка от начала до конца',
      specs: ['~400 м² · 100 м', 'Водные и баллончики', 'ул. Шаумяна'],
      title: 'Масштабный мурал — преданность, упорство и искусство',
      story: [
        'Работа на улице Шаумяна, начатая в октябре 2024 года в возрасте 16 лет и завершённая в декабре (~400 м² / 100 м).',
      ],
    },
  },
  {
    id: 3,
    img: 'images/3.jpg',
    category: 'mural',
    year: '2026',
    surfaceKind: 'sidewalk',
    hy: {
      shortLabel: 'Տաթևի վանք',
      streetLabel: 'Սյունիք',
      metaLeft: '2026',
      metaRight: 'Սյունիք · Որմնանկար',
      surfaceNote: 'Մշակութային ժառանգություն · Ջրային և բալոնչիկներ',
      specs: ['Գունավոր որմնանկար', 'Մշակույթ և բնություն', 'Սյունիք'],
      title: 'Տաթևի վանք — Սյունիքի հոգևոր և բնական ժառանգությունը',
      story: [
        'Այս գունավոր որմնանկարում պատկերված է Սյունիքի մարզի խորհրդանիշներից մեկը՝ պատմական Տաթևի վանքը՝ լեռների ու բնության միջավայրում։',
      ],
    },
    en: {
      shortLabel: 'Tatev Monastery',
      streetLabel: 'Syunik',
      metaLeft: '2026',
      metaRight: 'Syunik · Mural',
      surfaceNote: 'Cultural Heritage · Water-Based & Spray',
      specs: ['Full-Color Mural', 'Culture & Nature', 'Syunik'],
      title: 'Tatev Monastery — Architectural & Natural Heritage of Syunik',
      story: ['Full-color mural depicting historic Tatev Monastery framed by the mountains of Syunik.'],
    },
    ru: {
      shortLabel: 'Татевский монастырь',
      streetLabel: 'Сюник',
      metaLeft: '2026',
      metaRight: 'Сюник · Мурал',
      surfaceNote: 'Культурное наследие · Водные и баллончики',
      specs: ['Цветной мурал', 'Культура и природа', 'Сюник'],
      title: 'Татевский монастырь — духовное и природное наследие Сюника',
      story: ['Цветной мурал с изображением исторического Татевского монастыря среди гор Сюника.'],
    },
  },
  {
    id: 4,
    img: 'images/4.jpg',
    category: 'mural',
    year: '2023',
    surfaceKind: 'sidewalk',
    hy: {
      shortLabel: 'Հայ հերոսներ',
      streetLabel: 'Լեռնագործների փողոց',
      metaLeft: 'Ապրիլ 2023',
      metaRight: 'Լեռնագործների փողոց',
      surfaceNote: 'Հարթ պատ · Առաջին աշխատանք · Քաջարան',
      specs: ['Առաջին որմնանկար', 'Հերոսական շարք', 'Լեռնագործների փողոց'],
      title: 'Հայ հերոսներ — Իմ ստեղծագործական ուղու սկիզբը',
      story: [
        '2023 թվականի ապրիլին՝ 14 տարեկան հասակում, Լեռնագործների փողոցում առաջին անգամ սկսեցի նկարել պատերի վրա։',
      ],
    },
    en: {
      shortLabel: 'Armenian Heroes',
      streetLabel: 'Lernagortsneri St',
      metaLeft: 'April 2023',
      metaRight: 'Lernagortsneri St',
      surfaceNote: 'Flat Wall · First Mural · Kajaran',
      specs: ['First Mural', 'Heroic Series', 'Lernagortsneri St'],
      title: 'Armenian Heroes — The Beginning of My Mural Journey',
      story: ['In April 2023 at age 14, I painted my first wall mural on Lernagortsneri Street in Kajaran.'],
    },
    ru: {
      shortLabel: 'Армянские герои',
      streetLabel: 'ул. Лернагорцнери',
      metaLeft: 'Апрель 2023',
      metaRight: 'ул. Лернагорцнери',
      surfaceNote: 'Ровная стена · Первая работа · Каджаран',
      specs: ['Первый мурал', 'Серия героев', 'ул. Лернагорцнери'],
      title: 'Армянские герои — начало моего творческого пути',
      story: ['В апреле 2023 года в 14 лет на улице Лернагорцнери я начал рисовать свои первые работы на стенах.'],
    },
  },
  {
    id: 5,
    img: 'images/5.jpg',
    category: 'mural',
    year: '2023',
    surfaceKind: 'sidewalk',
    hy: {
      shortLabel: 'Զորավար Անդրանիկ',
      streetLabel: 'Գայի փողոց',
      metaLeft: '2023',
      metaRight: 'Քաջարան · Գայի փողոց',
      surfaceNote: 'Հարթ պատ · Պատմական կերպար · Քաջարան',
      specs: ['Մոնոխրոմ դիմանկար', 'Պատմական կերպար', 'Գայի փողոց'],
      title: 'Զորավար Անդրանիկ — Հարգանք ազգային հերոսին',
      story: [
        '2023 թվականին՝ 14 տարեկան հասակում, Քաջարանի Գայի փողոցում ստեղծել եմ Զորավար Անդրանիկի մեծածավալ դիմանկարը։',
      ],
    },
    en: {
      shortLabel: 'General Andranik',
      streetLabel: 'Gayi St',
      metaLeft: '2023',
      metaRight: 'Kajaran · Gayi St',
      surfaceNote: 'Flat Wall · Historical Figure · Kajaran',
      specs: ['Monochrome Portrait', 'Historical Figure', 'Gayi St'],
      title: 'General Andranik — Monumental Portrait',
      story: ['Created on Gayi Street in Kajaran in 2023 at age 14.'],
    },
    ru: {
      shortLabel: 'Генерал Андраник',
      streetLabel: 'ул. Гая',
      metaLeft: '2023',
      metaRight: 'Каджаран · ул. Гая',
      surfaceNote: 'Ровная стена · Исторический образ · Каджаран',
      specs: ['Монохромный портрет', 'Исторический образ', 'ул. Гая'],
      title: 'Генерал Андраник — дань уважения национальному герою',
      story: ['Создан на улице Гая в Каджаране в 2023 году в 14 лет.'],
    },
  },
  {
    id: 6,
    img: 'images/6.jpg',
    category: 'mural',
    year: '2023',
    surfaceKind: 'sidewalk',
    hy: {
      shortLabel: 'Աղջկա դիմանկար',
      streetLabel: 'Աբովյան փողոց',
      metaLeft: 'Օգոստոս 2023',
      metaRight: 'Քաջարան · Աբովյան փողոց',
      surfaceNote: 'Հարթ պատ · Գունային դիմանկար · Քաջարան',
      specs: ['Գունավոր ներկեր', 'Դիմանկար պատի վրա', 'Աբովյան փողոց'],
      title: 'Աղջկա դիմանկար — Իմ առաջին քայլերը գույների աշխարհում',
      story: [
        'Այս աշխատանքը ստեղծել եմ 2023 թվականի օգոստոսին՝ 14 տարեկան հասակում, Քաջարանի Աբովյան փողոցում։',
      ],
    },
    en: {
      shortLabel: "Girl's Portrait",
      streetLabel: 'Abovyan St',
      metaLeft: 'August 2023',
      metaRight: 'Kajaran · Abovyan St',
      surfaceNote: 'Flat Wall · Color Portrait · Kajaran',
      specs: ['Color Palette', 'Wall Portrait', 'Abovyan St'],
      title: "Girl's Portrait — First Steps into the World of Color",
      story: ['Created in August 2023 at age 14 on Abovyan Street in Kajaran.'],
    },
    ru: {
      shortLabel: 'Портрет девушки',
      streetLabel: 'ул. Абовяна',
      metaLeft: 'Август 2023',
      metaRight: 'Каджаран · ул. Абовяна',
      surfaceNote: 'Ровная стена · Цветной портрет · Каджаран',
      specs: ['Цветная палитра', 'Портрет на стене', 'ул. Абовяна'],
      title: 'Портрет девушки — мои первые шаги в мире красок',
      story: ['Создана в августе 2023 года в 14 лет на улице Абовяна в Каджаране.'],
    },
  },
  {
    id: 7,
    img: 'images/7.jpg',
    category: 'drawing',
    year: '2026',
    surfaceKind: null,
    hy: {
      shortLabel: 'Շառլ Ազնավուր',
      streetLabel: 'Թղթի վրա',
      metaLeft: 'Օգոստոս 2026',
      metaRight: 'Թղթի վրա · Սև լայներ · 2 օր',
      surfaceNote: 'Գրաֆիկա թղթի վրա · Stippling',
      specs: ['Սև լայներ (Stippling)', 'Թղթի վրա', '2 օր'],
      title: 'Շառլ Ազնավուր — Կետային գրաֆիկա (Stippling)',
      story: [
        'Հանրահայտ շանսոնյե Շառլ Ազնավուրի դիմանկարը ստեղծել եմ 2026 թվականի օգոստոսին՝ 2 օրում, կետային գրաֆիկայի տեխնիկայով։',
      ],
    },
    en: {
      shortLabel: 'Charles Aznavour',
      streetLabel: 'On Paper',
      metaLeft: 'August 2026',
      metaRight: 'Black Liner on Paper · 2 Days',
      surfaceNote: 'On Paper · Stippling',
      specs: ['Black Liner (Stippling)', 'On Paper', '2 Days'],
      title: 'Charles Aznavour — Stippling Portrait',
      story: ['Created in August 2026 in 2 days using hand-dotted stippling technique on paper.'],
    },
    ru: {
      shortLabel: 'Шарль Азнавур',
      streetLabel: 'На бумаге',
      metaLeft: 'Август 2026',
      metaRight: 'Бумага · Чёрный линер · 2 дня',
      surfaceNote: 'На бумаге · Stippling',
      specs: ['Чёрный линер (Stippling)', 'На бумаге', '2 дня'],
      title: 'Шарль Азнавур — точечная графика (Stippling)',
      story: ['Портрет Шарля Азнавура выполнен в августе 2026 года за 2 дня в технике stippling.'],
    },
  },
];

export const KAJARAN_SPOTS: SpotItem[] = [
  {
    id: 'S1',
    coords: [39.15158, 46.15632],
    img: 'images/before.jpg',
    hy: {
      shortLabel: 'Հարթ պատ · Կենտրոն',
      streetLabel: 'Շահումյան / կենտրոն',
      badge: 'ՊԱՏ S1',
      meta: 'Հարթ պատ · Հասանելի տարածք',
      title: 'Հարթ պատ Քաջարանում — Մշակույթ կամ հանքարդյունաբերություն',
      desc: 'Հարմար հարթ պատ Քաջարանում՝ ջրային ու բալոնչիկների ներկերով աշխատելու և սկզբից մինչև վերջ նկարահանելու համար։',
      extra: 'Տեսակը՝ Հարթ պատ · Կատարում՝ Միայնակ · Հովանավորություն՝ Կազմակերպություն',
    },
    en: {
      shortLabel: 'Flat Wall · Center',
      streetLabel: 'Shahumyan / Center',
      badge: 'WALL S1',
      meta: 'Flat Wall · Potential Spot',
      title: 'Kajaran Flat Wall — Culture or Mining Theme',
      desc: 'Suitable flat wall in Kajaran for water-based & spray work with start-to-finish filming.',
      extra: 'Type: Flat Wall · Solo · Open to Organization Sponsorship',
    },
    ru: {
      shortLabel: 'Ровная стена · Центр',
      streetLabel: 'Шаумяна / центр',
      badge: 'СТЕНА S1',
      meta: 'Ровная стена · Точка для проекта',
      title: 'Ровная стена в Каджаране — культура или горное дело',
      desc: 'Подходящая ровная стена в Каджаране для водных и аэрозольных красок со съёмкой от начала до конца.',
      extra: 'Тип: Ровная стена · В одиночку · Спонсорство организации',
    },
  },
  {
    id: 'S2',
    coords: [39.14965, 46.15925],
    img: 'images/before.jpg',
    hy: {
      shortLabel: 'Ավտոտնակների շարք · Գայի',
      streetLabel: 'Գայի փողոց · Ավտոտնակներ',
      badge: 'ԱՎՏՈՏՆԱԿ S2',
      meta: 'Ավտոտնակ (համաձայնությամբ) · Քաջարան',
      title: 'Ավտոտնակների պատեր — Անհատական կամ հովանավորվող նկարազարդում',
      desc: 'Քաջարանի ավտոտնակների մակերեսներ (սեփականատիրոջ համաձայնությամբ)՝ տեղական թեմատիկայով կամ էսքիզով։',
      extra: 'Տեսակը՝ Ավտոտնակ · Կատարում՝ Միայնակ · Տեսանկարահանում՝ Instagram & YouTube',
    },
    en: {
      shortLabel: 'Garages Row · Gayi St',
      streetLabel: 'Gayi St · Garages',
      badge: 'GARAGE S2',
      meta: 'Garage (With Permission) · Kajaran',
      title: 'Garage Walls — Custom or Sponsored Artwork',
      desc: 'Kajaran garage surfaces (with owner permission) for local themes or municipality/sponsor designs.',
      extra: 'Type: Garage · Solo · Filmed for Instagram & YouTube',
    },
    ru: {
      shortLabel: 'Ряд гаражей · ул. Гая',
      streetLabel: 'ул. Гая · Гаражи',
      badge: 'ГАРАЖ S2',
      meta: 'Гараж (по согласованию) · Каджаран',
      title: 'Стены гаражей — индивидуальная или спонсорская роспись',
      desc: 'Гаражи в Каджаране (по согласованию с владельцем) под местную тематику или эскиз.',
      extra: 'Тип: Гараж · В одиночку · Съёмка для Instagram и YouTube',
    },
  },
];

export const UI_TEXT = {
  hy: {
    navWorks: 'Աշխատանքներ',
    navBA: 'Առաջ և Հետո',
    navMap: 'Քարտեզ',
    navCalc: 'Գնացուցակ',
    navProcess: 'Ընթացք',
    navCta: 'Կապ',
    heroTag: 'Նկարիչ · Մուրալիստ · Սթրիթ արտիստ',
    heroTitle: 'Արվեստ, որը վերափոխում է միջավայրն ու շունչ տալիս տարածությանը։',
    heroDesc:
      'Ստեղծում եմ մեծածավալ որմնանկարներ պատերի վրա և դիմանկարներ՝ սև մատիտով ու կետային գրաֆիկայով (stippling)։ Աշխատում եմ Հայաստանում և բաց եմ միջազգային համագործակցության համար՝ համադրելով հայկական մշակույթը, գույնն ու ժամանակակից գեղարվեստական մոտեցումը։',
    heroBtn1: 'Դիտել աշխատանքները',
    heroBtnCalc: 'Հաշվիչ և գնացուցակ',
    flipHint: 'Սեղմեք՝ շրջելու',
    backMeta: '17 տարեկան · Օգոստոս 2026',
    backQuote: '«Գարեգին Նժդեհ — իմ անձնական խոնարհումը հայոց պատմությանը, ինքնությանն ու ոգուն։»',
    backBtn: 'Կապ հաստատել',
    stat1Title: 'Ամբողջը՝ միայնակ',
    stat1: 'Լայնամասշտաբ որմնանկարներից մինչև սև մատիտով և կետային գրաֆիկայով դիմանկարներ',
    stat2Title: '2023–2026',
    stat2: 'Որմնանկարներ, դիմանկարներ և շարունակական լուսանկարային ու վիդեո արխիվ',
    stat3Title: 'Հայաստան · Աշխարհով մեկ',
    stat3: 'Ցանկացած հարթ պատ՝ մշակութային, դիմանկարային և անհատական թեմաներով',
    worksHeading: 'Ընտրված աշխատանքներ',
    fAll: 'Բոլորը',
    fMural: 'Որմնանկարներ',
    fDrawing: 'Թղթի վրա',
    yAll: 'Բոլոր տարիները',
    emptyFilter: 'Այս ֆիլտրով աշխատանքներ չկան։',
    readMore: 'Կարդալ ամբողջ պատմությունը',
    worksCtaText: 'Ունե՞ս պատ կամ դիմանկարի գաղափար։',
    worksCtaPrice: 'Տեսնել գնացուցակը',
    worksCtaContact: 'Գրել հիմա',
    baHeading: 'Առաջ և Հետո',
    baSub: 'Քաշեք սահիչը աջ ու ձախ՝ տեսնելու համար, թե ինչպես է պատը վերածվում արվեստի։',
    baBefore: 'Առաջ',
    baAfter: 'Հետո',
    mapHeading: 'Քաջարանի որմնանկարների քարտեզ',
    mapSub: 'Սեղմեք ցանկացած կետի վրա՝ աշխատանքի լուսանկարն ու հասցեն դիտելու կամ երթուղին քարտեզի վրա գծելու համար։',
    mapCityLabel: 'Քաջարան · Շահումյան, Լեռնագործների, Աբովյան և Գայի փողոցներ',
    legMural: 'Որմնանկար',
    legSpots: 'Հասանելի պատեր',
    legGps: 'Իմ տեղը',
    legRoute: 'Երթուղի',
    myLocation: 'Իմ տեղը',
    gpsLoading: 'Որոշվում է...',
    walkMode: 'Քայլք',
    driveMode: 'Մեքենա',
    searchPlaceholder: 'Որոնել որմնանկար կամ փողոց...',
    noSpotsFound: 'Կետ չի գտնվել',
    buildRoute: 'Երթուղի',
    tourRoute: 'Ամբողջ շրջագայությունը',
    clearRoute: 'Մաքրել',
    overviewMap: 'Ընդհանուր տեսք',
    layerAll: 'Բոլոր կետերը',
    layerMurals: 'Որմնանկարներ',
    layerSpots: 'Պատեր և ավտոտնակներ',
    toggleLines: 'Կապող գծեր',
    modeDark: 'Մութ',
    modeLight: 'Լույս',
    modeSat: 'Արբանյակ',
    mapOpenStory: 'Կարդալ պատմությունը',
    mapGmaps: 'Google Maps',
    mapCopyLink: 'Պատճենել հղումը',
    mapOrderSimilar: 'Առաջարկել պատ / Նման աշխատանք',
    mapLoadError: 'Քարտեզը հնարավոր չեղավ բեռնել։ Ստուգեք ինտերնետը և թարմացրեք էջը։',
    calcHeading: 'Մակերեսի հաշվիչ և գնացուցակ',
    calcSub: 'Մուտքագրեք պատի չափսերը՝ քառակուսի մետրն ու մոտավոր արժեքը տեսնելու համար, կամ ընտրեք դիմանկարի ձևաչափը։',
    lblCalcW: 'Լայնություն (մ)',
    lblCalcH: 'Բարձրություն (մ)',
    lblCalcS: 'Մակերեսի տեսակ',
    lblCalcD: 'Բարդության մակարդակ',
    optSurfWall: 'Ցանկացած հարթ պատ',
    optSurfGarage: 'Ավտոտնակ (համաձայնությամբ)',
    optSurfPanel: 'Հարթ մակերես (ջրային և բալոն)',
    optDetBasic: 'Բազային գրաֆիկա / զարդանախշ',
    optDetMed: 'Միջին մանրամասնություն / մշակույթ կամ հանք',
    optDetHigh: 'Բարձր ռեալիզմ / դիմանկար',
    calcToForm: 'Փոխանցել հաշվարկը կապի ձևին',
    priceGuideTitle: 'Կողմնորոշիչ գնացուցակ',
    priceGuideSub: 'Սեղմեք ցանկացած տարբերակի վրա՝ այն կապի ձև տեղափոխելու համար։',
    pgMuralTitle: 'Որմնանկարներ (1 քմ-ի արժեքը)',
    pgPortraitTitle: 'Դիմանկարներ թղթի վրա (Սև մատիտ և Stippling)',
    priceFootnote: 'Վերջնական արժեքը ճշտվում է մակերեսի վիճակը, տեխնիկան ու նյութերի ծախսը գնահատելուց հետո։',
    materialsHeading: 'Նյութեր և տեխնիկա',
    materialsSub: 'Ջրային ներկերի և ընտրված բալոնչիկների համադրություն պատերին, ինչպես նաև սև մատիտ ու stippling թղթի վրա։',
    processHeading: 'Ընթացք և նյութեր',
    processSub: 'Ամբողջ ընթացքը նկարահանվում է սկզբից մինչև վերջ՝ Instagram-ում և YouTube-ում հրապարակելու համար։',
    videoBadge: 'Տեսանյութ · Սկզբից մինչև վերջ',
    videoTitle: 'Շահումյան փողոցի 100-մետրանոց որմնանկարը',
    videoDesc: 'Քաջարանի Շահումյան փողոցում իրականացված մոտ 400 քմ-անոց բուսական որմնանկարն ամբողջությամբ՝ աշխատանքային փայտամածներով և փողոցի ամբողջ երկայնքով։',
    videoError: 'Տեսանյութի ֆայլը (images/mural.mp4) այս պահին բացակայում է։',
    videoCta: 'Հարցնել նախագծի մասին',
    faqHeading: 'Հաճախ տրվող հարցեր',
    faqSub: 'Կարճ պատասխաններ աշխատանքների, մակերեսների և կապի վերաբերյալ։',
    contactTitle: 'Կապ և հովանավորություն',
    contactDesc: 'Հասանելի եմ որմնանկարների, սև մատիտով կամ կետային գրաֆիկայով դիմանկարների, ինչպես նաև հովանավորության ու համագործակցության հարցերի համար։',
    toggleSponsor: 'Հովանավորության ձևանմուշ',
    sponsorPanelTitle: 'Գործնական առաջարկի ձևանմուշ',
    lblSpOrg: 'Կազմակերպության անունը',
    spOrgPlaceholder: 'Օր․՝ Համայնք / Կազմակերպություն / Հիմնադրամ',
    lblSpTheme: 'Հետաքրքրող թեման',
    lblSpZone: 'Պատի / տարածքի հատվածը',
    optSpThemeCulture: 'Հայկական մշակույթ և ժառանգություն',
    optSpThemeMining: 'Տեղական արտադրություն և արդյունաբերություն',
    optSpThemeUrban: 'Քաղաքային միջավայր և բարեկարգում',
    optSpThemeMunicipal: 'Համայնքային էսքիզ / նախագիծ',
    optSpZoneSidewalk: 'Հանրային և տեսանելի պատեր',
    optSpZoneGarages: 'Ավտոտնակներ (համաձայնությամբ)',
    optSpZoneBoth: 'Բոլոր հասանելի պատերը',
    zcmcExample: 'Լրացնել օրինակով',
    applySponsor: 'Տեղադրել նամակում',
    copyText: 'Պատճենել տեքստը',
    copied: 'Պատճենվեց',
    sponsorPreviewLabel: 'Նամակի նախադիտում',
    quickStepHint: 'Ընտրեք ուղղությունը մեկ սեղմումով',
    lblName: 'Անուն',
    phName: 'Օր․՝ Արամ',
    lblContact: 'Էլ․ փոստ կամ սոցցանց',
    phContact: 'name@example.com / @instagram',
    lblCity: 'Քաղաք / Երկիր',
    phCity: 'Երևան, Մոսկվա, Փարիզ...',
    lblType: 'Թեմա',
    lblMsg: 'Կարճ նկարագրություն',
    phMsg: 'Գրեք պատի կամ աշխատանքի մասին հակիրճ տեղեկություն...',
    optMural: 'Որմնանկար / Պատի նկարազարդում',
    optPortrait: 'Դիմանկար (Սև մատիտ / Stippling)',
    optSponsor: 'Հովանավորություն / Համագործակցություն',
    optGeneral: 'Այլ հարց',
    submitBtn: 'Ուղարկել հաղորդագրությունը',
    copyMsgBtn: 'Պատճենել տեքստը',
    openingMail: 'Բացվում է էլ․ փոստի ծրագիրը...',
    emailBtn: 'Էլ․ փոստ',
    copySiteLink: 'Պատճենել կայքի հղումը',
    lbPrev: 'Նախորդը',
    lbMap: 'Ցույց տալ քարտեզում',
    lbNext: 'Հաջորդը',
    musicOn: 'Երաժշտություն',
    musicOff: 'Անջատված',
    gpsErrorHttp: 'GPS-ը հասանելի է միայն HTTPS հղումով։',
    gpsErrorDenied: 'Գտնվելու վայրն արգելված է բրաուզերի կարգավորումներում։',
    gpsErrorGeneric: 'GPS-ը հասանելի չէ։',
    approx: 'մոտավոր',
    unitArea: 'քմ',
    unitCurr: '֏',
    fromLabel: 'Սկիզբը՝',
    fromGps: 'Իմ տեղը (GPS)',
  },
  en: {
    navWorks: 'Works',
    navBA: 'Before & After',
    navMap: 'Map',
    navCalc: 'Pricing',
    navProcess: 'Process',
    navCta: 'Contact',
    heroTag: 'Painter · Muralist · Street Artist',
    heroTitle: 'Art that transforms spaces and brings architecture to life.',
    heroDesc:
      'I create large-scale wall murals and hand-drawn portraits in black pencil and stippling. Based in Armenia and open to commissions worldwide—blending cultural heritage, color, and contemporary craft.',
    heroBtn1: 'Explore Works',
    heroBtnCalc: 'Calculator & Pricing',
    flipHint: 'Click to flip',
    backMeta: 'Age 17 · August 2026',
    backQuote: '"Garegin Nzhdeh — a personal artistic tribute to Armenian history, identity, and spirit."',
    backBtn: 'Get in Touch',
    stat1Title: 'Solo Execution',
    stat1: 'Monumental exterior murals plus black pencil & stippling portraits on paper',
    stat2Title: '2023–2026',
    stat2: 'Murals, portraits & start-to-finish documentation',
    stat3Title: 'Armenia · Worldwide',
    stat3: 'Interior or exterior flat walls — custom & cultural themes',
    worksHeading: 'Selected Works',
    fAll: 'All Works',
    fMural: 'Murals',
    fDrawing: 'On Paper',
    yAll: 'All Years',
    emptyFilter: 'No works match the selected filter.',
    readMore: 'Read full story',
    worksCtaText: 'Have a wall or portrait idea?',
    worksCtaPrice: 'View Price Guide',
    worksCtaContact: 'Message Now',
    baHeading: 'Before & After',
    baSub: 'Drag the divider left and right to see how a plain wall transforms into art.',
    baBefore: 'Before',
    baAfter: 'After',
    mapHeading: 'Kajaran Mural Map',
    mapSub: 'Select any pin to view artwork details, coordinates, or draw a clean walking or driving route on the map.',
    mapCityLabel: 'Kajaran · Shahumyan, Lernagortsneri, Abovyan & Gayi Streets',
    legMural: 'Mural',
    legSpots: 'Open Walls',
    legGps: 'My Location',
    legRoute: 'Route',
    myLocation: 'My Location',
    gpsLoading: 'Locating...',
    walkMode: 'Walk',
    driveMode: 'Drive',
    searchPlaceholder: 'Search mural or street...',
    noSpotsFound: 'No locations found',
    buildRoute: 'Route',
    tourRoute: 'Full Tour',
    clearRoute: 'Clear',
    overviewMap: 'Full View',
    layerAll: 'All Points',
    layerMurals: 'Murals Only',
    layerSpots: 'Walls & Garages',
    toggleLines: 'Link Lines',
    modeDark: 'Dark',
    modeLight: 'Light',
    modeSat: 'Satellite',
    mapOpenStory: 'Read full story',
    mapGmaps: 'Google Maps',
    mapCopyLink: 'Copy Link',
    mapOrderSimilar: 'Suggest Spot / Similar Work',
    mapLoadError: 'Could not load the map. Please check your connection and refresh.',
    calcHeading: 'Surface Area Estimator & Price Guide',
    calcSub: 'Enter wall dimensions to estimate area and approximate cost, or select a portrait format on paper.',
    lblCalcW: 'Width (m)',
    lblCalcH: 'Height (m)',
    lblCalcS: 'Surface Type',
    lblCalcD: 'Detail Level',
    optSurfWall: 'Any flat wall',
    optSurfGarage: 'Garage (with owner permission)',
    optSurfPanel: 'Smooth surface (water & spray)',
    optDetBasic: 'Basic graphics / ornament',
    optDetMed: 'Medium detail / culture or mining',
    optDetHigh: 'High realism / portrait',
    calcToForm: 'Send Estimate to Form',
    priceGuideTitle: 'Indicative Price Guide',
    priceGuideSub: 'Tap any tier to insert it directly into the contact form.',
    pgMuralTitle: 'Murals (Per m²)',
    pgPortraitTitle: 'Portraits on Paper (Black Pencil & Stippling)',
    priceFootnote: 'Final quote depends on surface condition, technique, and material requirements.',
    materialsHeading: 'Materials & Technique',
    materialsSub: 'Water-based paints combined with selected spray cans on walls, plus black pencil and stippling on paper.',
    processHeading: 'Process & Documentation',
    processSub: 'Every project is filmed from start to finish for Instagram and YouTube.',
    videoBadge: 'Video · Start to Finish',
    videoTitle: '100-Meter Shahumyan Street Mural',
    videoDesc: 'A full street-level walkthrough of the ~400m² botanical mural in Kajaran with scaffolding on site during the painting process.',
    videoError: 'The video file (images/mural.mp4) is currently unavailable.',
    videoCta: 'Ask About a Project',
    faqHeading: 'Frequently Asked Questions',
    faqSub: 'Quick answers on works, surfaces, and getting in touch.',
    contactTitle: 'Contact & Sponsorship',
    contactDesc: 'Available for murals, black pencil or stippling portraits, and sponsorship or partnership inquiries.',
    toggleSponsor: 'Sponsorship Template',
    sponsorPanelTitle: 'Formal Proposal Template',
    lblSpOrg: 'Organization Name',
    spOrgPlaceholder: 'e.g. Municipality / Company / Foundation',
    lblSpTheme: 'Topic of Interest',
    lblSpZone: 'Wall / Area Section',
    optSpThemeCulture: 'Armenian Culture & Heritage',
    optSpThemeMining: 'Industry & Craft',
    optSpThemeUrban: 'Urban Environment & Beautification',
    optSpThemeMunicipal: 'Community Design / Project',
    optSpZoneSidewalk: 'Public & Visible Walls',
    optSpZoneGarages: 'Garages (With Permission)',
    optSpZoneBoth: 'All Available Walls',
    zcmcExample: 'Fill Example',
    applySponsor: 'Insert into Message',
    copyText: 'Copy Text',
    copied: 'Copied',
    sponsorPreviewLabel: 'Letter Preview',
    quickStepHint: 'Select a category to get started',
    lblName: 'Name',
    phName: 'e.g. Aram',
    lblContact: 'Email or Social Handle',
    phContact: 'name@example.com / @instagram',
    lblCity: 'City / Country',
    phCity: 'Yerevan, Paris, Los Angeles...',
    lblType: 'Topic',
    lblMsg: 'Short Description',
    phMsg: 'Briefly describe the wall, dimensions, or artwork idea...',
    optMural: 'Mural / Wall Painting',
    optPortrait: 'Portrait (Black Pencil / Stippling)',
    optSponsor: 'Sponsorship / Collaboration',
    optGeneral: 'General Inquiry',
    submitBtn: 'Send Message',
    copyMsgBtn: 'Copy Message',
    openingMail: 'Opening your email client...',
    emailBtn: 'Email',
    copySiteLink: 'Copy Page Link',
    lbPrev: 'Previous',
    lbMap: 'Show on Map',
    lbNext: 'Next',
    musicOn: 'Music On',
    musicOff: 'Music Off',
    gpsErrorHttp: 'GPS requires HTTPS on mobile browsers.',
    gpsErrorDenied: 'Location permission denied in browser settings.',
    gpsErrorGeneric: 'GPS is unavailable.',
    approx: 'approx.',
    unitArea: 'm²',
    unitCurr: 'AMD',
    fromLabel: 'From:',
    fromGps: 'My Location (GPS)',
  },
  ru: {
    navWorks: 'Работы',
    navBA: 'До и После',
    navMap: 'Карта',
    navCalc: 'Цены',
    navProcess: 'Процесс',
    navCta: 'Контакт',
    heroTag: 'Художник · Муралист · Стрит-арт',
    heroTitle: 'Искусство, которое преображает пространство и наполняет его смыслом.',
    heroDesc:
      'Создаю масштабные муралы на стенах и портреты чёрным карандашом и в технике точечной графики (stippling). Работаю в Армении и открыт к проектам по всему миру.',
    heroBtn1: 'Смотреть работы',
    heroBtnCalc: 'Калькулятор и цены',
    flipHint: 'Нажми, чтобы перевернуть',
    backMeta: '17 лет · Август 2026',
    backQuote: '«Гарегин Нжде — мой личный художественный поклон истории и духу Армении.»',
    backBtn: 'Связаться',
    stat1Title: 'Всё — в одиночку',
    stat1: 'От масштабных муралов до портретов чёрным карандашом и stippling',
    stat2Title: '2023–2026',
    stat2: 'Муралы, портреты и полная фото- и видеосъёмка',
    stat3Title: 'Армения · Весь мир',
    stat3: 'Любая ровная стена — культурные и индивидуальные темы',
    worksHeading: 'Избранные работы',
    fAll: 'Все работы',
    fMural: 'Муралы',
    fDrawing: 'На бумаге',
    yAll: 'Все годы',
    emptyFilter: 'Нет работ по выбранному фильтру.',
    readMore: 'Читать всю историю',
    worksCtaText: 'Есть стена или идея для портрета?',
    worksCtaPrice: 'Смотреть прайс',
    worksCtaContact: 'Написать сейчас',
    baHeading: 'До и После',
    baSub: 'Двигайте ползунок влево и вправо, чтобы увидеть преображение стены.',
    baBefore: 'До',
    baAfter: 'После',
    mapHeading: 'Карта муралов Каджарана',
    mapSub: 'Нажмите на любую точку, чтобы посмотреть фото, адрес или построить маршрут по карте.',
    mapCityLabel: 'Каджаран · ул. Шаумяна, Лернагорцнери, Абовяна и Гая',
    legMural: 'Мурал',
    legSpots: 'Доступные стены',
    legGps: 'Моё место',
    legRoute: 'Маршрут',
    myLocation: 'Моё место',
    gpsLoading: 'Поиск...',
    walkMode: 'Пешком',
    driveMode: 'Авто',
    searchPlaceholder: 'Поиск мурала или улицы...',
    noSpotsFound: 'Ничего не найдено',
    buildRoute: 'Маршрут',
    tourRoute: 'Весь маршрут',
    clearRoute: 'Очистить',
    overviewMap: 'Общий вид',
    layerAll: 'Все точки',
    layerMurals: 'Муралы',
    layerSpots: 'Стены и гаражи',
    toggleLines: 'Линии связей',
    modeDark: 'Тёмная',
    modeLight: 'Светлая',
    modeSat: 'Спутник',
    mapOpenStory: 'Читать историю',
    mapGmaps: 'Google Maps',
    mapCopyLink: 'Копировать ссылку',
    mapOrderSimilar: 'Предложить стену / Похожий мурал',
    mapLoadError: 'Не удалось загрузить карту. Проверьте подключение и обновите страницу.',
    calcHeading: 'Калькулятор площади и прайс-лист',
    calcSub: 'Укажите размеры стены для расчёта площади и ориентировочной стоимости или выберите формат портрета на бумаге.',
    lblCalcW: 'Ширина (м)',
    lblCalcH: 'Высота (м)',
    lblCalcS: 'Тип поверхности',
    lblCalcD: 'Уровень сложности',
    optSurfWall: 'Любая ровная стена',
    optSurfGarage: 'Гараж (по согласованию с владельцем)',
    optSurfPanel: 'Ровная поверхность (водные и баллоны)',
    optDetBasic: 'Базовая графика / орнамент',
    optDetMed: 'Средняя детализация / культура или горное дело',
    optDetHigh: 'Высокий реализм / портрет',
    calcToForm: 'Передать расчёт в форму',
    priceGuideTitle: 'Ориентировочный прайс-лист',
    priceGuideSub: 'Нажмите на любой вариант, чтобы перенести его в форму заявки.',
    pgMuralTitle: 'Муралы (стоимость за 1 м²)',
    pgPortraitTitle: 'Портреты на бумаге (Чёрный карандаш и Stippling)',
    priceFootnote: 'Итоговая стоимость уточняется после оценки состояния стены, сложности рисунка и расхода красок.',
    materialsHeading: 'Материалы и техника',
    materialsSub: 'Сочетание водных красок и выбранных баллончиков на стенах, а также чёрный карандаш и stippling на бумаге.',
    processHeading: 'Процесс и материалы',
    processSub: 'Весь процесс снимается от начала до конца для Instagram и YouTube.',
    videoBadge: 'Видео · От начала до конца',
    videoTitle: '100-метровый мурал на улице Шаумяна',
    videoDesc: 'Полный обзор ~400 м² ботанического мурала в Каджаране со строительными лесами и по всей длине улицы.',
    videoError: 'Файл видео (images/mural.mp4) сейчас недоступен.',
    videoCta: 'Обсудить проект',
    faqHeading: 'Частые вопросы',
    faqSub: 'Краткие ответы о работах, поверхностях и способах связи.',
    contactTitle: 'Контакты и спонсорство',
    contactDesc: 'Открыт для муралов, портретов чёрным карандашом или в точечной графике, а также предложений о спонсорстве и сотрудничестве.',
    toggleSponsor: 'Шаблон для спонсоров',
    sponsorPanelTitle: 'Шаблон делового предложения',
    lblSpOrg: 'Название организации',
    spOrgPlaceholder: 'Например: Община / Компания / Фонд',
    lblSpTheme: 'Интересующая тема',
    lblSpZone: 'Участок стены / территории',
    optSpThemeCulture: 'Армянская культура и наследие',
    optSpThemeMining: 'Промышленность и ремесло',
    optSpThemeUrban: 'Городская среда и благоустройство',
    optSpThemeMunicipal: 'Эскиз / проект для общины',
    optSpZoneSidewalk: 'Видимые общественные стены',
    optSpZoneGarages: 'Гаражи (по согласованию)',
    optSpZoneBoth: 'Все доступные стены',
    zcmcExample: 'Заполнить примером',
    applySponsor: 'Вставить в письмо',
    copyText: 'Копировать текст',
    copied: 'Скопировано',
    sponsorPreviewLabel: 'Предпросмотр письма',
    quickStepHint: 'Выберите направление одним нажатием',
    lblName: 'Имя',
    phName: 'Например: Арам',
    lblContact: 'Почта или соцсеть',
    phContact: 'name@example.com / @instagram',
    lblCity: 'Город / Страна',
    phCity: 'Ереван, Москва, Париж...',
    lblType: 'Тема',
    lblMsg: 'Краткое описание',
    phMsg: 'Напишите пару слов о стене, размере или идее...',
    optMural: 'Мурал / Роспись стены',
    optPortrait: 'Портрет (Чёрный карандаш / Stippling)',
    optSponsor: 'Спонсорство / Сотрудничество',
    optGeneral: 'Другой вопрос',
    submitBtn: 'Отправить сообщение',
    copyMsgBtn: 'Копировать текст',
    openingMail: 'Открываю почтовый клиент...',
    emailBtn: 'Эл. почта',
    copySiteLink: 'Копировать ссылку',
    lbPrev: 'Назад',
    lbMap: 'Показать на карте',
    lbNext: 'Далее',
    musicOn: 'Музыка вкл',
    musicOff: 'Музыка выкл',
    gpsErrorHttp: 'Для работы GPS на телефоне нужен HTTPS.',
    gpsErrorDenied: 'Доступ к геолокации запрещён в настройках браузера.',
    gpsErrorGeneric: 'GPS недоступен.',
    approx: 'ориентир.',
    unitArea: 'м²',
    unitCurr: '֏',
    fromLabel: 'От:',
    fromGps: 'Моё место (GPS)',
  },
} as const;

export const PRICING_DATA = {
  hy: {
    murals: [
      { title: 'Բազային գրաֆիկա', sub: 'Ջրային և բալոն', price: '12–15 հզ ֏/քմ', type: 'mural', msg: 'Որմնանկար (Բազային գրաֆիկա, ~12,000–15,000 ֏/քմ)՝ ' },
      { title: 'Մշակույթ / հանք', sub: 'Միջին մանրամասնություն', price: '15–20 հզ ֏/քմ', type: 'mural', msg: 'Որմնանկար (Մշակույթ / հանք, ~15,000–20,000 ֏/քմ)՝ ' },
      { title: 'Դիմանկար / ռեալիզմ', sub: 'Բարձր դետալացում', price: '20–25 հզ ֏/քմ', type: 'mural', msg: 'Որմնանկար (Դիմանկար / ռեալիզմ, ~20,000–25,000 ֏/քմ)՝ ' },
    ],
    portraits: [
      { title: 'A4 (21 × 30 սմ)', sub: 'Սև մատիտ / stippling', price: '25–35 հզ ֏', type: 'portrait', msg: 'Դիմանկար թղթի վրա — A4 (սև մատիտ / stippling, 25,000–35,000 ֏)՝ ' },
      { title: 'A3 (30 × 42 սմ)', sub: '1–2 դեմք', price: '40–60 հզ ֏', type: 'portrait', msg: 'Դիմանկար թղթի վրա — A3 (սև մատիտ / stippling, 40,000–60,000 ֏)՝ ' },
      { title: 'A2 (42 × 59 սմ)', sub: 'Մեծ ձևաչափ', price: '70 հզ+ ֏', type: 'portrait', msg: 'Դիմանկար թղթի վրա — A2 (սև մատիտ / stippling, 70,000+ ֏)՝ ' },
    ],
  },
  en: {
    murals: [
      { title: 'Basic Graphics', sub: 'Water & spray', price: '12–15k AMD/m²', type: 'mural', msg: 'Mural (Basic Graphics, ~12,000–15,000 AMD/m²) — ' },
      { title: 'Culture / Mining', sub: 'Medium detail', price: '15–20k AMD/m²', type: 'mural', msg: 'Mural (Culture / Mining, ~15,000–20,000 AMD/m²) — ' },
      { title: 'Portrait / Realism', sub: 'High detail', price: '20–25k AMD/m²', type: 'mural', msg: 'Mural (Portrait / Realism, ~20,000–25,000 AMD/m²) — ' },
    ],
    portraits: [
      { title: 'A4 (21 × 30 cm)', sub: 'Black pencil / stippling', price: '25–35k AMD', type: 'portrait', msg: 'Portrait on Paper — A4 (black pencil / stippling, 25,000–35,000 AMD) — ' },
      { title: 'A3 (30 × 42 cm)', sub: '1–2 people', price: '40–60k AMD', type: 'portrait', msg: 'Portrait on Paper — A3 (black pencil / stippling, 40,000–60,000 AMD) — ' },
      { title: 'A2 (42 × 59 cm)', sub: 'Large format', price: '70k+ AMD', type: 'portrait', msg: 'Portrait on Paper — A2 (black pencil / stippling, 70,000+ AMD) — ' },
    ],
  },
  ru: {
    murals: [
      { title: 'Базовая графика', sub: 'Водные и баллоны', price: '12–15 тыс ֏/м²', type: 'mural', msg: 'Мурал (Базовая графика, ~12,000–15,000 ֏/м²) — ' },
      { title: 'Культура / горное дело', sub: 'Средняя детализация', price: '15–20 тыс ֏/м²', type: 'mural', msg: 'Мурал (Культура / горное дело, ~15,000–20,000 ֏/м²) — ' },
      { title: 'Портрет / реализм', sub: 'Высокая детализация', price: '20–25 тыс ֏/м²', type: 'mural', msg: 'Мурал (Портрет / реализм, ~20,000–25,000 ֏/м²) — ' },
    ],
    portraits: [
      { title: 'A4 (21 × 30 см)', sub: 'Чёрный карандаш / stippling', price: '25–35 тыс ֏', type: 'portrait', msg: 'Портрет на бумаге — A4 (чёрный карандаш / stippling, 25,000–35,000 ֏) — ' },
      { title: 'A3 (30 × 42 см)', sub: '1–2 лица', price: '40–60 тыс ֏', type: 'portrait', msg: 'Портрет на бумаге — A3 (чёрный карандаш / stippling, 40,000–60,000 ֏) — ' },
      { title: 'A2 (42 × 59 см)', sub: 'Крупный формат', price: '70 тыс+ ֏', type: 'portrait', msg: 'Портрет на бумаге — A2 (чёрный карандаш / stippling, 70,000+ ֏) — ' },
    ],
  },
};

export const MATERIALS_DATA = {
  hy: [
    {
      num: '01',
      title: 'Աերոզոլային ներկեր',
      desc: 'Կիրառվում են դիմանկարների, գրադիենտների, հստակ ուրվագծերի և դինամիկ շերտերի համար՝ ըստ յուրաքանչյուր շարքի հատկության։',
      meta: 'MTN 94 · Montana Black · MTN Hardcore · Molotow Premium · Arton · Flame Blue · Flame Orange · Loop Colors',
    },
    {
      num: '02',
      title: 'Ջրային ներկեր',
      desc: 'Օգտագործվում են մեծ մակերեսների ֆոնային հարթությունների, հիմքի շերտերի և լայն գունային դաշտերի համար։',
      meta: 'Ջրային ներկեր · Ֆոնային շերտեր · Մեծ մակերեսներ',
    },
    {
      num: '03',
      title: 'Ցանկացած հարթ պատ և թուղթ',
      desc: 'Աշխատում եմ ցանկացած հարթ պատի վրա՝ ջրային և աերոզոլային ներկերով, ինչպես նաև սև մատիտով ու կետային գրաֆիկայով (stippling) թղթի վրա։',
      meta: 'Հարթ պատեր · Ավտոտնակներ · Սև մատիտ · Stippling',
    },
  ],
  en: [
    {
      num: '01',
      title: 'Spray Paints',
      desc: 'Used for portraits, gradients, crisp edges, and layered details depending on each line’s characteristics.',
      meta: 'MTN 94 · Montana Black · MTN Hardcore · Molotow Premium · Arton · Flame Blue · Flame Orange · Loop Colors',
    },
    {
      num: '02',
      title: 'Water-Based Paints',
      desc: 'Used for large background planes, undercoats, and broad color coverage.',
      meta: 'Water-Based Paints · Base Coats · Large Surfaces',
    },
    {
      num: '03',
      title: 'Flat Walls & Paper',
      desc: 'I work on any flat wall with water-based and spray paints, plus black pencil and stippling portraits on paper.',
      meta: 'Flat Walls · Garages · Black Pencil · Stippling',
    },
  ],
  ru: [
    {
      num: '01',
      title: 'Аэрозольные краски',
      desc: 'Применяются для портретов, градиентов, чётких линий и деталей в зависимости от свойств каждой линейки.',
      meta: 'MTN 94 · Montana Black · MTN Hardcore · Molotow Premium · Arton · Flame Blue · Flame Orange · Loop Colors',
    },
    {
      num: '02',
      title: 'Водные краски',
      desc: 'Используются для больших фоновых плоскостей, базовых слоёв и широких заливок.',
      meta: 'Водные краски · Базовые слои · Большие площади',
    },
    {
      num: '03',
      title: 'Ровные стены и бумага',
      desc: 'Работаю на любой ровной стене водными и аэрозольными красками, а также создаю портреты чёрным карандашом и stippling на бумаге.',
      meta: 'Ровные стены · Гаражи · Чёрный карандаш · Stippling',
    },
  ],
};

export const PROCESS_DATA = {
  hy: [
    {
      num: '01',
      title: 'Տեսանկարահանում սկզբից մինչև վերջ',
      desc: 'Ամեն աշխատանք նկարահանվում է սկզբից մինչև վերջ՝ Instagram-ում և YouTube-ում հրապարակելու համար։',
      meta: 'Instagram · YouTube · Սկզբից մինչև վերջ',
    },
    {
      num: '02',
      title: 'Ինքնուրույն կատարում',
      desc: 'Ամբողջ գործընթացը՝ մակերեսի պատրաստումից մինչև վերջնական մանրամասները, իրականացվում է միայնակ։',
      meta: 'Միայնակ · Հայաստան և աշխարհով մեկ',
    },
  ],
  en: [
    {
      num: '01',
      title: 'Start-to-Finish Filming',
      desc: 'Every work is filmed from start to finish for Instagram and YouTube.',
      meta: 'Instagram · YouTube · Full Documentation',
    },
    {
      num: '02',
      title: 'Solo Execution',
      desc: 'Carried out independently from surface preparation through final details.',
      meta: 'Solo · Armenia & Worldwide',
    },
  ],
  ru: [
    {
      num: '01',
      title: 'Съёмка от начала до конца',
      desc: 'Каждая работа снимается от начала до конца для публикации в Instagram и YouTube.',
      meta: 'Instagram · YouTube · Полная съёмка',
    },
    {
      num: '02',
      title: 'Выполнение в одиночку',
      desc: 'Весь процесс — от подготовки стены до финальных деталей — выполняется самостоятельно.',
      meta: 'В одиночку · Армения и мир',
    },
  ],
};

export const VIDEO_HIGHLIGHTS = {
  hy: [
    { step: '01. Տեսանկարահանում', title: 'Սկզբից մինչև վերջ', desc: 'Ամբողջ ընթացքը նկարահանվում է Instagram-ի և YouTube-ի համար։' },
    { step: '02. Նյութեր', title: 'Ջրային և բալոնչիկներ', desc: 'MTN 94, Montana Black, MTN Hardcore, Molotow Premium, Arton, Flame, Loop Colors։' },
  ],
  en: [
    { step: '01. Filming', title: 'Start to Finish', desc: 'Documented from bare wall to finished piece for Instagram and YouTube.' },
    { step: '02. Materials', title: 'Water-Based & Spray', desc: 'MTN 94, Montana Black, MTN Hardcore, Molotow Premium, Arton, Flame, Loop Colors.' },
  ],
  ru: [
    { step: '01. Съёмка', title: 'От начала до конца', desc: 'Весь процесс снимается для Instagram и YouTube.' },
    { step: '02. Материалы', title: 'Водные и аэрозоль', desc: 'MTN 94, Montana Black, MTN Hardcore, Molotow Premium, Arton, Flame, Loop Colors.' },
  ],
};

export const QUICK_TAGS = {
  hy: [
    { label: 'Պատի որմնանկար', sub: 'Ցանկացած հարթ պատ', type: 'mural', text: 'Պատի որմնանկար (տարածքը և չափսը)՝ ' },
    { label: 'Ավտոտնակ', sub: 'Համաձայնությամբ', type: 'mural', text: 'Ավտոտնակի նկարազարդում (չափսը և գտնվելու վայրը)՝ ' },
    { label: 'Դիմանկար թղթի վրա', sub: 'Սև մատիտ / Stippling', type: 'portrait', text: 'Դիմանկար թղթի վրա (սև մատիտ կամ stippling, ձևաչափը)՝ ' },
    { label: 'Հովանավորություն', sub: 'Կազմակերպություններ', type: 'sponsor', text: 'Հովանավորության / համագործակցության առաջարկ՝ ' },
  ],
  en: [
    { label: 'Wall Mural', sub: 'Any flat wall', type: 'mural', text: 'Wall mural (location & size) — ' },
    { label: 'Garage', sub: 'With permission', type: 'mural', text: 'Garage mural inquiry (size & address) — ' },
    { label: 'Portrait on Paper', sub: 'Black Pencil / Stippling', type: 'portrait', text: 'Portrait on paper (black pencil or stippling, format) — ' },
    { label: 'Sponsorship', sub: 'Organizations', type: 'sponsor', text: 'Sponsorship / collaboration inquiry — ' },
  ],
  ru: [
    { label: 'Мурал на стене', sub: 'Любая ровная стена', type: 'mural', text: 'Мурал на стене (адрес и размер) — ' },
    { label: 'Гараж', sub: 'По согласованию', type: 'mural', text: 'Роспись гаража (размер и локация) — ' },
    { label: 'Портрет на бумаге', sub: 'Чёрный карандаш / Stippling', type: 'portrait', text: 'Портрет на бумаге (чёрный карандаш или stippling, формат) — ' },
    { label: 'Спонсорство', sub: 'Организации', type: 'sponsor', text: 'Предложение о спонсорстве / сотрудничестве — ' },
  ],
};

export const FAQ_DATA = {
  hy: [
    {
      q: 'Ի՞նչ մակերեսների և նյութերի վրա ես աշխատում։',
      a: 'Աշխատում եմ ցանկացած հարթ պատի վրա՝ ջրային և աերոզոլային ներկերով, ինչպես նաև ստեղծում եմ դիմանկարներ թղթի վրա՝ սև մատիտով և կետային գրաֆիկայով (stippling)։',
    },
    {
      q: 'Ինչպե՞ս է հաշվարկվում որմնանկարի կամ դիմանկարի արժեքը։',
      a: 'Որմնանկարների արժեքը կողմնորոշիչ կազմում է 12,000–25,000 ֏/քմ՝ կախված մակերեսի վիճակից, նկարի բարդությունից ու նյութերի ծախսից։ Թղթի վրա դիմանկարները սկսվում են 25,000 ֏-ից (A4)։',
    },
    {
      q: 'Ի՞նչ ներկեր ես օգտագործում և արդյո՞ք ընթացքը նկարահանվում է։',
      a: 'Օգտագործում եմ ջրային ներկեր և աերոզոլային ներկեր (MTN 94, Montana Black, MTN Hardcore, Molotow Premium, Arton, Flame Blue, Flame Orange, Loop Colors)։ Ամեն աշխատանք նկարահանվում է սկզբից մինչև վերջ՝ Instagram-ում և YouTube-ում տեղադրելու համար։',
    },
    {
      q: 'Ինչպե՞ս օգտվել Քաջարանի որմնանկարների քարտեզից։',
      a: 'Սեղմեք ցանկացած համարակալված կետի վրա՝ աշխատանքի լուսանկարն ու հասցեն տեսնելու համար։ «Երթուղի» կոճակով կարող եք գծել քայլքի կամ մեքենայի երթուղին ձեր գտնվելու վայրից։',
    },
  ],
  en: [
    {
      q: 'What surfaces and techniques do you work with?',
      a: 'I work on any flat wall with water-based and spray paints, and create portraits on paper using black pencil and stippling.',
    },
    {
      q: 'How is pricing calculated?',
      a: 'Murals typically range from 12,000 to 25,000 AMD/m² depending on surface condition, detail level, and materials. Portraits on paper start at 25,000 AMD (A4).',
    },
    {
      q: 'What paints do you use and do you film the process?',
      a: 'I combine water-based paints with spray paints (MTN 94, Montana Black, MTN Hardcore, Molotow Premium, Arton, Flame Blue, Flame Orange, Loop Colors). Every piece is filmed from start to finish for Instagram and YouTube.',
    },
    {
      q: 'How do I use the Kajaran mural map?',
      a: 'Tap any numbered marker to view the artwork and street address, or press Route to trace a clean walking or driving line from your location.',
    },
  ],
  ru: [
    {
      q: 'На каких поверхностях и в каких техниках вы работаете?',
      a: 'Работаю на любой ровной стене водными и аэрозольными красками, а также создаю портреты на бумаге чёрным карандашом и в технике точечной графики (stippling).',
    },
    {
      q: 'Как рассчитывается стоимость мурала или портрета?',
      a: 'Ориентировочная стоимость муралов — 12,000–25,000 ֏/м² в зависимости от состояния стены, сложности рисунка и расхода красок. Портреты на бумаге начинаются от 25,000 ֏ (A4).',
    },
    {
      q: 'Какие краски вы используете и снимается ли процесс?',
      a: 'Сочетаю водные краски и аэрозольные краски (MTN 94, Montana Black, MTN Hardcore, Molotow Premium, Arton, Flame Blue, Flame Orange, Loop Colors). Каждая работа снимается от начала до конца для Instagram и YouTube.',
    },
    {
      q: 'Как пользоваться картой муралов Каджарана?',
      a: 'Нажмите на любую пронумерованную метку, чтобы посмотреть фото и адрес работы, или нажмите «Маршрут», чтобы построить путь пешком или на авто.',
    },
  ],
};

export const SPONSOR_EXAMPLE_NAME: Record<Lang, string> = {
  hy: '«Համագործակցության հիմնադրամ»',
  en: 'Partner Foundation',
  ru: 'Партнёрский фонд',
};

export function formatAMD(num: number): string {
  return Math.round(num).toLocaleString('en-US');
}

export function computeEstimate(areaNum: number, detailKey: string): { min: number; max: number } {
  const rates: Record<string, [number, number]> = {
    basic: [12000, 15000],
    medium: [15000, 20000],
    high: [20000, 25000],
  };
  const [rMin, rMax] = rates[detailKey] || rates.medium;
  const discount = areaNum >= 50 ? 0.88 : areaNum >= 20 ? 0.94 : 1;
  return {
    min: Math.round((areaNum * rMin * discount) / 1000) * 1000,
    max: Math.round((areaNum * rMax * discount) / 1000) * 1000,
  };
}

export function buildSponsorLetter(lang: Lang, org: string, theme: string, zone: string): string {
  const cleanOrg = org.trim();
  if (lang === 'en') {
    return `Dear management of ${cleanOrg || '[Organization Name]'},

My name is Rafayel Atayan, an Armenian painter and muralist working across Armenia and worldwide. Since 2023 (starting at age 14) I have created monumental murals, including a ~400 m² work, 100 m long, on Shahumyan Street in Syunik. My works and process videos are at atayanart.com.

I would like to propose a collaboration on a mural project on the theme "${theme}".

Key points:
- Location: ${zone} (with owner / community permission)
- Theme: ${theme} (sketch agreed in advance)
- Execution: solo, start to finish, water-based and spray paints
- Filming: Instagram and YouTube documentation (with sponsor credit by agreement)
- Indicative cost: 12,000–25,000 AMD per m² (e.g. a medium-detail 36 m² wall is roughly 540,000–720,000 AMD). Final price confirmed after inspecting the wall.

I would be glad to present the sketch and previous works at a meeting. Please let me know a convenient time.

Sincerely,
Rafayel Atayan
${CONTACT.email}`;
  }

  if (lang === 'ru') {
    return `Уважаемое руководство ${cleanOrg || '[Название организации]'},

Меня зовут Рафаэль Атаян, я армянский художник-муралист, работающий в Армении и по всему миру. С 2023 года (с 14 лет) я создаю монументальные муралы, в том числе работу площадью около 400 м² и длиной 100 м. Мои работы и видео процесса — на atayanart.com.

Предлагаю сотрудничество по проекту мурала на тему «${theme}».

Основные пункты:
- Место: ${zone} (с разрешения владельцев / общины)
- Тема: ${theme} (эскиз согласовывается заранее)
- Исполнение: самостоятельно, от начала до конца, водными красками и баллончиками
- Съёмка: для Instagram и YouTube с упоминанием спонсора (по согласованию)
- Ориентировочная стоимость: 12,000–25,000 ֏ за 1 м² (например, стена 36 м² средней детализации — около 540,000–720,000 ֏). Итоговая цена уточняется после осмотра стены.

Буду рад представить эскиз и прежние работы на встрече. Пожалуйста, сообщите удобное для Вас время.

С уважением,
Рафаел Атаян
${CONTACT.email}`;
  }

  return `Հարգելի՛ ${cleanOrg || '[Կազմակերպության անունը]'}-ի ղեկավարություն,

Իմ անունը Ռաֆայել Աթայան է։ Հայ նկարիչ-մուրալիստ եմ՝ հասանելի Հայաստանում և ամբողջ աշխարհում։ 2023 թվականից (14 տարեկանից) ստեղծել եմ մեծածավալ որմնանկարներ՝ այդ թվում մոտ 400 քմ մակերեսով և 100 մետր երկարությամբ աշխատանք։ Աշխատանքներս և ընթացքի տեսանյութերը՝ atayanart.com։

Առաջարկում եմ համագործակցություն «${theme}» թեմայով որմնանկարային նախագծի շուրջ։

Առաջարկի հիմնական կետերը՝
- Վայր՝ ${zone} (սեփականատիրոջ / համայնքի թույլտվությամբ)
- Թեմա՝ ${theme} (էսքիզը նախապես համաձայնեցվում է)
- Կատարում՝ ինքնուրույն, սկզբից մինչև վերջ՝ ջրային ներկերով և բալոնչիկներով
- Տեսանկարահանում՝ Instagram-ի և YouTube-ի համար՝ հովանավորի նշմամբ (համաձայնությամբ)
- Կողմնորոշիչ արժեք՝ 12,000–25,000 ֏ 1 քմ-ի համար (օրինակ՝ միջին մանրամասնության 36 քմ պատ՝ մոտ 540,000–720,000 ֏)։ Վերջնական գինը ճշտվում է պատը տեսնելուց հետո։

Սիրով կներկայացնեմ էսքիզն ու նախորդ աշխատանքներս հանդիպման ընթացքում։ Խնդրում եմ նշել Ձեզ հարմար ժամը։

Հարգանքով՝
Ռաֆայել Աթայան
${CONTACT.email}`;
}
