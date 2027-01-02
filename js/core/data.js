// Static trip data (La Casute-n Bucovina, 4-6 ian. 2027)

window.GUIDE_DATA = {
  accommodation: {
    name: 'La Căsuțe-n Bucovina',
    address: 'Strada Bahnă nr 13A, Gemenea, Suceava, România',
    phone: '+40744590069',
    phoneDisplay: '+40 744 590 069',
    lat: 47.4542395,
    lng: 25.7079593,
    mapsPin: 'https://www.google.com/maps/place//data=!4m2!3m1!1s0x4735a3dfc2139d5f:0xffc84c8e15395f99?entry=gemini&utm_source=gemini&utm_campaign=gem-default',
    wazeUrl: 'https://www.waze.com/ul?ll=47.4542395,25.7079593&q=La%20C%C4%83su%C8%9Be-n%20Bucovina%20Gemenea&navigate=yes'
  },

  borders: {
    sculeni: {
      id: 'sculeni',
      name: 'Vama Sculeni RO',
      shortName: 'Sculeni',
      badge: 'Recomandat',
      badgeIcon: 'star-fill',
      badgeClass: 'tag-green',
      km: '318 km',
      time: '~5h 40m',
      qualityLabel: 'Optimă',
      qualityScore: 5,
      steps: [
        {
          title: 'Chișinău → Ungheni',
          roads: [{ code: 'R1', type: 'md' }],
          note: 'Drum reabilitat, una dintre cele mai bune suprafețe din Moldova.',
          kind: 'start'
        },
        {
          title: 'Vama Sculeni RO',
          roads: [{ code: 'FRONTIERĂ', type: 'border' }],
          note: 'Verifică camerele live înainte să ieși din Chișinău (plecare ideală: 05:30–06:30).',
          kind: 'border'
        },
        {
          title: 'Iași → Târgu Frumos → Pașcani',
          roads: [{ code: 'DN28 / E583', type: 'ro' }, { code: 'DN28A', type: 'ro' }],
          note: 'Asfalt foarte bun. Atenție: Iași – Târgu Frumos se aglomerează în orele de vârf.',
          kind: 'normal'
        },
        {
          title: 'Fălticeni → Gura Humorului → Frasin',
          roads: [{ code: 'DN2 / E85', type: 'ro' }, { code: 'DN2E', type: 'ro' }, { code: 'DN17 / E58', type: 'ro' }],
          note: 'Drumuri europene cu deszăpezire prioritară. Pe E85 prudență la mașinile de pe acostament.',
          kind: 'normal'
        },
        {
          title: 'Frasin → Stulpicani → Gemenea',
          roads: [{ code: 'DJ177A', type: 'warn' }],
          note: 'Ultimii ~15 km — drum de munte asfaltat. Viteză redusă, posibil polei și denivelări spre Str. Bahnă.',
          kind: 'end'
        }
      ],
      warning: 'Pe DN2 (E85) circulă frecvent mașini pe acostamentul lat — păstrează prudență maximă la depășiri. Sună cazarea din Gura Humorului/Frasin!',
      mapsUrl: 'https://www.google.com/maps/dir/Chi%C8%99in%C4%83u,+Moldova/Vama+Sculeni+RO,+E583,+Sculeni,+Rom%C3%A2nia/La+C%C4%83su%C8%9Be-n+Bucovina,+Strada+Bahn%C4%83+nr+13A+Gemenea,+Suceava,+Rom%C3%A2nia/data=!4m24!4m23!1m5!1m1!19sChIJoWm3KDZ8yUARPN1JVzDW0Tc!2m2!1d28.8638102!2d47.0104529!1m5!1m1!19sChIJReAfN2Acy0ARfRfgotiMFoQ!2m2!1d27.609815599999997!2d47.3161456!1m5!1m1!19sChIJX50Twt-jNUcRmV85FY5MyP8!2m2!1d25.7079593!2d47.4542395!2m3!6e0!7e2!8j1799049600!3e0?entry=gemini&utm_source=gemini&utm_campaign=gem-default',
      wazeBorderUrl: 'https://www.waze.com/ul?ll=47.3161456,27.6098156&q=Vama%20Sculeni%20RO&navigate=yes'
    },
    albita: {
      id: 'albita',
      name: 'Vama Albița (Plan B)',
      shortName: 'Albița',
      badge: 'Rezerva #1',
      badgeIcon: 'shield',
      badgeClass: 'tag-amber',
      km: '324 km',
      time: '~5h 58m',
      qualityLabel: 'Foarte bună',
      qualityScore: 4,
      steps: [
        {
          title: 'Chișinău → Leușeni',
          roads: [{ code: 'M1', type: 'md' }],
          note: 'Drum bun, adaugă doar +6 km și ~18 min față de Sculeni.',
          kind: 'start'
        },
        {
          title: 'Vama Albița RO',
          roads: [{ code: 'FRONTIERĂ', type: 'border' }],
          note: 'Are mai multe benzi — adesea procesează mai rapid când Sculeni e aglomerat.',
          kind: 'border'
        },
        {
          title: 'Huși → Iași / Roman → Fălticeni',
          roads: [{ code: 'DN24B / E581', type: 'ro' }, { code: 'DN2 / E85', type: 'ro' }],
          note: 'Drumuri naționale/europene principale, bine întreținute iarna.',
          kind: 'normal'
        },
        {
          title: 'Fălticeni → Gura Humorului → Frasin',
          roads: [{ code: 'DN2E', type: 'ro' }, { code: 'DN17 / E58', type: 'ro' }],
          note: 'Intri pe același traseu principal spre Bucovina.',
          kind: 'normal'
        },
        {
          title: 'Frasin → Stulpicani → Gemenea',
          roads: [{ code: 'DJ177A', type: 'warn' }],
          note: 'Ultimii ~15 km — drum de munte, atenție la polei spre Str. Bahnă.',
          kind: 'end'
        }
      ],
      warning: 'Alege Albița dacă pe camerele live coada la Sculeni depășește 40–60 minute.',
      mapsUrl: 'https://www.google.com/maps/dir/Chi%C8%99in%C4%83u,+Moldova/Vama+Albi%C5%A3a,+E581,+Rom%C3%A2nia/La+C%C4%83su%C8%9Be-n+Bucovina,+Strada+Bahn%C4%83+nr+13A+Gemenea,+Suceava,+Rom%C3%A2nia/data=!4m24!4m23!1m5!1m1!19sChIJoWm3KDZ8yUARPN1JVzDW0Tc!2m2!1d28.8638102!2d47.0104529!1m5!1m1!19sChIJM2JwaJs9ykARJqaSrwMTo3E!2m2!1d28.1429078!2d46.7872257!1m5!1m1!19sChIJX50Twt-jNUcRmV85FY5MyP8!2m2!1d25.7079593!2d47.4542395!2m3!6e0!7e2!8j1799049600!3e0?entry=gemini&utm_source=gemini&utm_campaign=gem-default',
      wazeBorderUrl: 'https://www.waze.com/ul?ll=46.7872257,28.1429078&q=Vama%20Albi%C8%9Ba&navigate=yes'
    },
    costesti: {
      id: 'costesti',
      name: 'Costești – Stînca (Plan C)',
      shortName: 'Costești',
      badge: 'Doar urgență',
      badgeIcon: 'alert',
      badgeClass: 'tag-red',
      km: '375 km',
      time: '~6h 01m',
      qualityLabel: 'Sectoare uzate MD',
      qualityScore: 3,
      steps: [
        {
          title: 'Chișinău → Bălți → Costești',
          roads: [{ code: 'M5', type: 'md' }, { code: 'R7', type: 'warn' }],
          note: 'Adaugă ~57 km; după Bălți există porțiuni mai uzate — atenție pe jante mari.',
          kind: 'start'
        },
        {
          title: 'Vama Costești – Stînca',
          roads: [{ code: 'FRONTIERĂ', type: 'border' }],
          note: 'De folosit doar dacă Sculeni și Albița sunt blocate.',
          kind: 'border'
        },
        {
          title: 'Botoșani → Suceava → Gura Humorului',
          roads: [{ code: 'DN29D', type: 'ro' }, { code: 'DN29', type: 'ro' }, { code: 'DN17', type: 'ro' }],
          note: 'Pe partea română drumul Botoșani – Suceava – Gura Humorului este bun.',
          kind: 'normal'
        },
        {
          title: 'Frasin → Stulpicani → Gemenea',
          roads: [{ code: 'DJ177A', type: 'warn' }],
          note: 'Ultimii ~15 km — drum județean de munte, atenție la gheață/polei.',
          kind: 'end'
        }
      ],
      warning: 'Rezervă de urgență: drumul e mai lung cu ~57 km și are sectoare denivelate în nordul Moldovei.',
      mapsUrl: 'https://www.google.com/maps/dir/Chi%C8%99in%C4%83u,+Moldova/Postul+Vamal+Coste%C5%9Fti+-+St%C3%AEnca,+Coste%C5%9Fti,+Moldova/La+C%C4%83su%C8%9Be-n+Bucovina,+Strada+Bahn%C4%83+nr+13A+Gemenea,+Suceava,+Rom%C3%A2nia/data=!4m24!4m23!1m5!1m1!19sChIJoWm3KDZ8yUARPN1JVzDW0Tc!2m2!1d28.8638102!2d47.0104529!1m5!1m1!19sChIJXQkbdeSxNEcRzQsHe28RR-w!2m2!1d27.244415999999998!2d47.8490736!1m5!1m1!19sChIJX50Twt-jNUcRmV85FY5MyP8!2m2!1d25.7079593!2d47.4542395!2m3!6e0!7e2!8j1799049600!3e0?entry=gemini&utm_source=gemini&utm_campaign=gem-default',
      wazeBorderUrl: 'https://www.waze.com/ul?ll=47.8490736,27.244416&q=Vama%20Coste%C8%99ti%20St%C3%AEnca&navigate=yes'
    }
  },

  returnRoute: {
    km: '327 km',
    time: '~6h 00m',
    steps: [
      {
        title: 'Gemenea → Stulpicani → Frasin → Gura Humorului',
        roads: [{ code: 'DJ177A', type: 'warn' }, { code: 'DN17', type: 'ro' }],
        note: 'Coborâre de la cabană după check-out (~25 km până la Gura Humorului).',
        kind: 'start'
      },
      {
        title: 'Opțional: Salina Cacica',
        roads: [{ code: 'OCOL ~15 MIN', type: 'opt' }],
        note: 'Deschisă 09:00–17:00 inclusiv pe 6 ianuarie (durată vizită ~1–1,5h).',
        kind: 'optional'
      },
      {
        title: 'Fălticeni → Pașcani → Târgu Frumos',
        roads: [{ code: 'DN2E', type: 'ro' }, { code: 'DN2 / E85', type: 'ro' }, { code: 'DN28A', type: 'ro' }],
        note: 'Drumuri naționale bune, direcția Sud-Est spre Iași.',
        kind: 'normal'
      },
      {
        title: 'Opțional: Castelul Sturdza (Miclăușeni)',
        roads: [{ code: 'OCOL ~15 MIN', type: 'opt' }],
        note: 'La jumătatea drumului — parc liniștit și restaurant pentru prânz/cafea.',
        kind: 'optional'
      },
      {
        title: 'Iași — Palas Mall & Palatul Culturii',
        roads: [{ code: 'DN28 / E583', type: 'ro' }, { code: '0 OCOL', type: 'opt' }],
        note: 'Parcare subterană încălzită, masă caldă și plimbare înainte de frontieră.',
        kind: 'optional'
      },
      {
        title: 'Vama Sculeni RO → Chișinău',
        roads: [{ code: 'FRONTIERĂ', type: 'border' }, { code: 'R1', type: 'md' }],
        note: 'Din Iași mai sunt ~150 km (~2h 40m + vamă). Verifică traficul live din Iași!',
        kind: 'end'
      }
    ],
    mapsUrl: 'https://www.google.com/maps/dir/La+C%C4%83su%C8%9Be-n+Bucovina,+Strada+Bahn%C4%83+nr+13A+Gemenea,+Suceava,+Rom%C3%A2nia/Palas+Mall,+Strada+Palas+7A,+Ia%C8%99i,+Rom%C3%A2nia/Vama+Sculeni+RO,+E583,+Sculeni,+Rom%C3%A2nia/Chi%C8%99in%C4%83u,+Moldova/data=!4m30!4m29!1m5!1m1!19sChIJX50Twt-jNUcRmV85FY5MyP8!2m2!1d25.7079593!2d47.4542395!1m5!1m1!19sChIJHQ_1Kpz7ykARWkcWyvEUwOQ!2m2!1d27.589206299999997!2d47.156191199999995!1m5!1m1!19sChIJReAfN2Acy0ARfRfgotiMFoQ!2m2!1d27.609815599999997!2d47.3161456!1m5!1m1!19sChIJoWm3KDZ8yUARPN1JVzDW0Tc!2m2!1d28.8638102!2d47.0104529!2m3!6e0!7e2!8j1799233200!3e0?entry=gemini&utm_source=gemini&utm_campaign=gem-default',
    wazeChisinauUrl: 'https://www.waze.com/ul?ll=47.0104529,28.8638102&q=Chi%C8%99in%C4%83u&navigate=yes'
  },

  itinerary: {
    '1': {
      dayNum: 'Ziua 1',
      shortDate: '4 ian.',
      shortLabel: 'Drum & Sosire',
      fullTitle: 'Luni, 4 ianuarie — Drum & Relaxare',
      badge: 'Ziua 1 · Sosire',
      badgeClass: 'tag-green',
      steps: [
        {
          time: '05:30 – 06:30',
          title: 'Plecare din Chișinău',
          pill: { text: 'Sculeni / Albița', type: 'md' },
          note: 'Verifică camerele live din vamă înainte de plecare; ruta optimă prin Sculeni are 318 km.',
          kind: 'start'
        },
        {
          time: 'Prânz (~12:30)',
          title: 'Check-in La Căsuțe-n Bucovina',
          pill: { text: 'Gemenea, Str. Bahnă 13A', type: 'ro' },
          note: 'Sună gazda cu 1–2 ore înainte pentru confirmare și starea accesului pe ultimul sector.',
          kind: 'normal'
        },
        {
          time: 'După-amiază',
          title: 'Codrul Secular Slătioara',
          pill: { text: '7,5 km · ~13 min', type: 'opt' },
          note: 'Plimbare scurtă de dezmorțire în pădurea UNESCO sau relaxare direct la căsuță.',
          kind: 'end'
        }
      ],
      cta: { text: 'Vezi traseul dus & vămi live', icon: 'road', tab: 'route', dir: 'outbound' }
    },
    '2': {
      dayNum: 'Ziua 2',
      shortDate: '5 ian.',
      shortLabel: 'Bucovina',
      fullTitle: 'Marți, 5 ianuarie — Zi plină în Bucovina',
      badge: 'Ziua 2 · Explorare',
      badgeClass: 'tag-amber',
      variants: {
        A: {
          subtitle: 'Nord-Est · Gura Humorului & Pârtie',
          steps: [
            {
              time: 'Dimineața',
              title: 'Mănăstirea Voroneț',
              pill: { text: '25,8 km · 09:00–20:00', type: 'ro' },
              note: 'Celebrul albastru de Voroneț — drum asfaltat și ușor din Gemenea.',
              kind: 'start'
            },
            {
              time: 'Prânz',
              title: 'La Ceaune sau Casa Humor',
              pill: { text: 'Mâncare tradițională', type: 'warn' },
              note: 'Ciorbă rădăuțeană, tochitură la ceaun și papanași calzi, exact în zonă.',
              kind: 'normal'
            },
            {
              time: 'După-amiază',
              title: 'Telescaun Pârtia Șoimul & Parcul Ariniș',
              pill: { text: '26,6 km · 11:00–19:00', type: 'border' },
              note: 'Urcare panoramică cu telescaunul (superb pentru poze în doi!), săniuș și plimbare.',
              kind: 'normal'
            },
            {
              time: 'Opțional',
              title: 'Mănăstirea Humorului',
              pill: { text: '29,2 km · UNESCO', type: 'opt' },
              note: 'La 5 km după Gura Humorului — mai liniștită, cu turn de belvedere.',
              kind: 'optional'
            }
          ],
          cta: { text: 'Deschide locațiile din zonă', icon: 'pin', tab: 'places', filter: 'nearby' }
        },
        B: {
          subtitle: 'Nord-Vest · Romantic & Trenul Luminilor',
          steps: [
            {
              time: 'Dimineața',
              title: 'Muzeul Oului Vama',
              pill: { text: '21 km · până la 15:30', type: 'ro' },
              note: 'Peste 11.000 de ouă încondeiate din toată lumea — perfect dacă e frig afară.',
              kind: 'start'
            },
            {
              time: 'Prânz',
              title: 'Mănăstirea Moldovița',
              pill: { text: '35,7 km · 07:00–19:00', type: 'ro' },
              note: 'Bijuterie UNESCO din 1532, chiar pe drumul spre gara Mocăniței.',
              kind: 'normal'
            },
            {
              time: 'Ora 16:00',
              title: 'Mocănița Huțulca – Trenul Luminilor',
              pill: { text: '40,4 km · Bilete din timp', type: 'warn' },
              note: 'Tren iluminat festiv printre munți (25 dec. – 10 ian.), super romantic în doi!',
              kind: 'end'
            }
          ],
          cta: { text: 'Vezi detalii & bilete Mocănița', icon: 'train', tab: 'places', filter: 'nearby' }
        }
      },
      warning: 'Cetatea de Scaun a Sucevei (60,9 km) este ÎNCHISĂ pe 6–7 ianuarie 2027! Dacă vreți s-o vizitați, mergeți doar pe 5 ianuarie.'
    },
    '3': {
      dayNum: 'Ziua 3',
      shortDate: '6 ian.',
      shortLabel: 'Spre casă',
      fullTitle: 'Miercuri, 6 ianuarie — Check-out & Spre casă',
      badge: 'Ziua 3 · Boboteaza',
      badgeClass: 'tag-blue',
      steps: [
        {
          time: 'Dimineața',
          title: 'Check-out & Salina Cacica',
          pill: { text: '41,9 km · 09:00–17:00', type: 'ro' },
          note: 'Deschisă inclusiv pe 6 ian. (sau Mănăstirea Voroneț dacă n-ați ajuns pe 5 ian.).',
          kind: 'start'
        },
        {
          time: 'Prânz (Opțional)',
          title: 'Castelul Sturdza (Miclăușeni)',
          pill: { text: 'Ocol ~15 min', type: 'opt' },
          note: 'La jumătatea drumului — plimbare prin parc și cafea/prânz la restaurant.',
          kind: 'optional'
        },
        {
          time: 'După-amiază',
          title: 'Palas Mall & Palatul Culturii (Iași)',
          pill: { text: '0 ocol spre vamă', type: 'border' },
          note: 'Parcare subterană încălzită, masă caldă și plimbare printre luminițele de iarnă.',
          kind: 'normal'
        },
        {
          time: 'Seara',
          title: 'Vama Sculeni RO → Chișinău',
          pill: { text: '~150 km + vamă', type: 'md' },
          note: 'Verifică camerele live din Iași (în MD e Ajunul Crăciunului pe stil vechi!).',
          kind: 'end'
        }
      ],
      cta: { text: 'Vezi traseul complet spre casă', icon: 'home', tab: 'route', dir: 'return' }
    }
  },

  places: [
    {
      id: 'slatioara',
      category: 'nearby',
      icon: 'trees',
      name: 'Codrul Secular Slătioara',
      distance: '7,5 km · ~13 min',
      direction: 'Vest (com. Stulpicani, imediat lângă Gemenea)',
      description: 'Pădure seculară din patrimoniul UNESCO, la doi pași de cazare. Perfectă pentru o plimbare scurtă de dezmorțire în aer curat de munte în după-amiaza sosirii.',
      meta: 'Nota <strong>4,7 / 5</strong> · Acces liber în natură (încălțăminte de iarnă cu talpă aderentă).',
      tags: [{ text: 'Ziua 1 · Relaxare', cls: 'tag-green' }],
      mapsDir: 'https://www.google.com/maps/dir/La+C%C4%83su%C8%9Be-n+Bucovina,+Strada+Bahn%C4%83+nr+13A+Gemenea,+Suceava,+Rom%C3%A2nia/Codrul+Secular+Sl%C4%83tioara/data=!4m14!4m13!1m5!1m1!19sChIJX50Twt-jNUcRmV85FY5MyP8!2m2!1d25.7079593!2d47.4542395!1m5!1m1!19sChIJPRZsxyC9NUcRjU7M8juAW2o!2m2!1d25.6165587!2d47.4518808!3e0?entry=gemini&utm_source=gemini&utm_campaign=gem-default',
      mapsPin: 'https://www.google.com/maps/place//data=!4m2!3m1!1s0x4735bd20c76c163d:0x6a5b803bf2cc4e8d?entry=gemini&utm_source=gemini&utm_campaign=gem-default',
      lat: 47.4518808,
      lng: 25.6165587
    },
    {
      id: 'muzeul-oului',
      category: 'nearby',
      icon: 'landmark',
      name: 'Muzeul Oului Vama – Bucovina',
      distance: '21 km · ~28 min',
      direction: 'Nord-Vest (spre Vama / Câmpulung Moldovenesc)',
      description: 'Unul dintre cele mai spectaculoase muzee din Bucovina (peste 11.000 de ouă încondeiate din România și din lume). Excelent dacă e frig afară!',
      meta: 'Nota <strong>4,8 / 5</strong> · Program: <strong>Luni–Sâmbătă 09:00–15:30</strong>',
      tags: [{ text: 'Varianta B (NV)', cls: 'tag-purple' }],
      mapsDir: 'https://www.google.com/maps/dir/La+C%C4%83su%C8%9Be-n+Bucovina,+Strada+Bahn%C4%83+nr+13A+Gemenea,+Suceava,+Rom%C3%A2nia/Muzeul+Oului+Vama+-+Bucovina,+Str.+G%C4%83rii+20,+Vama,+Rom%C3%A2nia/data=!4m14!4m13!1m5!1m1!19sChIJX50Twt-jNUcRmV85FY5MyP8!2m2!1d25.7079593!2d47.4542395!1m5!1m1!19sChIJrd4ZgX6wNUcRtW88IFW-TII!2m2!1d25.6957265!2d47.566740499999995!3e0?entry=gemini&utm_source=gemini&utm_campaign=gem-default',
      mapsPin: 'https://www.google.com/maps/place//data=!4m2!3m1!1s0x4735b07e8119dead:0x824cbe55203c6fb5?entry=gemini&utm_source=gemini&utm_campaign=gem-default',
      lat: 47.5667405,
      lng: 25.6957265
    },
    {
      id: 'voronet',
      category: 'nearby',
      icon: 'landmark',
      name: 'Mănăstirea Voroneț',
      distance: '25,8 km · ~33 min',
      direction: 'Nord-Est (spre Gura Humorului — merge și pe 6 ian.)',
      description: 'Celebrul „albastru de Voroneț” și fresca Judecății de Apoi — simbolul Bucovinei. Drum asfaltat și ușor, foarte aproape de restaurantele bune și de Pârtia Șoimul.',
      meta: 'Nota <strong>4,6 / 5</strong> · Program: <strong>Zilnic 09:00–20:00</strong>',
      tags: [{ text: 'Varianta A (NE)', cls: 'tag-green' }, { text: 'UNESCO', cls: 'tag-blue' }],
      mapsDir: 'https://www.google.com/maps/dir/La+C%C4%83su%C8%9Be-n+Bucovina,+Strada+Bahn%C4%83+nr+13A+Gemenea,+Suceava,+Rom%C3%A2nia/M%C4%83n%C4%83stirea+Vorone%C8%9B,+Strada+Vorone%C8%9B+166,+Vorone%C8%9B,+Rom%C3%A2nia/data=!4m14!4m13!1m5!1m1!19sChIJX50Twt-jNUcRmV85FY5MyP8!2m2!1d25.7079593!2d47.4542395!1m5!1m1!19sChIJRc6bWRymNUcRXRiOHotl3TQ!2m2!1d25.864166599999997!2d47.5170715!3e0?entry=gemini&utm_source=gemini&utm_campaign=gem-default',
      mapsPin: 'https://www.google.com/maps/place//data=!4m2!3m1!1s0x4735a61c599bce45:0x34dd658b1e8e185d?entry=gemini&utm_source=gemini&utm_campaign=gem-default',
      lat: 47.5170715,
      lng: 25.8641666
    },
    {
      id: 'soimul',
      category: 'nearby',
      icon: 'snowflake',
      name: 'Telescaun – Pârtia Șoimul & Parcul Ariniș',
      distance: '26,6 km · ~37 min',
      direction: 'Nord-Est (Gura Humorului, lângă Voroneț)',
      description: 'Activitatea de iarnă #1 în zonă: urcare panoramică cu telescaunul (superb pentru poze în doi!), schi, săniuș, tubing și plimbare prin Parcul Ariniș la bază.',
      meta: 'Nota <strong>4,4 / 5</strong> · Telescaun: <strong>Luni–Joi 11:00–19:00</strong>',
      tags: [{ text: 'Varianta A (NE)', cls: 'tag-green' }, { text: 'Iarnă & Poze', cls: 'tag-blue', icon: 'snowflake' }],
      mapsDir: 'https://www.google.com/maps/dir/La+C%C4%83su%C8%9Be-n+Bucovina,+Strada+Bahn%C4%83+nr+13A+Gemenea,+Suceava,+Rom%C3%A2nia/Telescaun+-+P%C3%A2rtia+de+schi+%C8%98oimul,+Aleea+Piatra+Pinului+251,+Gura+Humorului,+Rom%C3%A2nia/data=!4m14!4m13!1m5!1m1!19sChIJX50Twt-jNUcRmV85FY5MyP8!2m2!1d25.7079593!2d47.4542395!1m5!1m1!19sChIJYZCDtcWoNUcRZSblFM4XHco!2m2!1d25.888982199999997!2d47.5420995!3e0?entry=gemini&utm_source=gemini&utm_campaign=gem-default',
      mapsPin: 'https://www.google.com/maps/place//data=!4m2!3m1!1s0x4735a8c508c61d43:0x580d4c2bfa7d7293?entry=gemini&utm_source=gemini&utm_campaign=gem-default',
      lat: 47.5420995,
      lng: 25.8889822
    },
    {
      id: 'humor',
      category: 'nearby',
      icon: 'landmark',
      name: 'Mănăstirea Humorului',
      distance: '29,2 km · ~39 min',
      direction: 'Nord-Est (la 5 km după Gura Humorului)',
      description: 'Mănăstire UNESCO din 1530, mai liniștită decât Voroneț, cu fresce calde în tonuri roșiatice și un turn de apărare din care poți admira satul de sus.',
      meta: 'Patrimoniu <strong>UNESCO</strong> · Atmosferă liniștită, ușor de combinat cu Gura Humorului.',
      tags: [{ text: 'Varianta A (NE)', cls: 'tag-green' }],
      mapsDir: 'https://www.google.com/maps/dir/La+C%C4%83su%C8%9Be-n+Bucovina,+Strada+Bahn%C4%83+nr+13A+Gemenea,+Suceava,+Rom%C3%A2nia/M%C4%83n%C4%83stirea+Humorului,+Rom%C3%A2nia/data=!4m14!4m13!1m5!1m1!19sChIJX50Twt-jNUcRmV85FY5MyP8!2m2!1d25.7079593!2d47.4542395!1m5!1m1!19sChIJ8TBnDGOuNUcRL5Qucz8lsSM!2m2!1d25.8588462!2d47.598404599999995!3e0?entry=gemini&utm_source=gemini&utm_campaign=gem-default',
      mapsPin: 'https://www.google.com/maps/place//data=!4m2!3m1!1s0x4735ae630c6730f1:0x23b1253f732e942f?entry=gemini&utm_source=gemini&utm_campaign=gem-default',
      lat: 47.5984046,
      lng: 25.8588462
    },
    {
      id: 'moldovita',
      category: 'nearby',
      icon: 'landmark',
      name: 'Mănăstirea Moldovița',
      distance: '35,7 km · ~44 min',
      direction: 'Nord-Vest (după Vama, pe drumul spre Mocăniță)',
      description: 'Bijuterie UNESCO din 1532 cu ziduri de cetate și fresce în galben-auriu. Se combină ideal cu Muzeul Oului Vama și Mocănița Huțulca — toate pe aceeași șosea!',
      meta: 'Nota <strong>4,8 / 5</strong> · Program: <strong>Zilnic 07:00–19:00</strong>',
      tags: [{ text: 'Varianta B (NV)', cls: 'tag-purple' }, { text: 'UNESCO', cls: 'tag-blue' }],
      mapsDir: 'https://www.google.com/maps/dir/La+C%C4%83su%C8%9Be-n+Bucovina,+Strada+Bahn%C4%83+nr+13A+Gemenea,+Suceava,+Rom%C3%A2nia/M%C4%83n%C4%83stirea+Moldovi%C8%9Ba,+Vatra+Moldovi%C8%9Bei,+Rom%C3%A2nia/data=!4m14!4m13!1m5!1m1!19sChIJX50Twt-jNUcRmV85FY5MyP8!2m2!1d25.7079593!2d47.4542395!1m5!1m1!19sChIJ7YCYAeHJNUcRnp5A8s37P80!2m2!1d25.5711749!2d47.6570555!3e0?entry=gemini&utm_source=gemini&utm_campaign=gem-default',
      mapsPin: 'https://www.google.com/maps/place//data=!4m2!3m1!1s0x4735c9e1019880ed:0xcd3ffbcdf2409e9e?entry=gemini&utm_source=gemini&utm_campaign=gem-default',
      lat: 47.6570555,
      lng: 25.5711749
    },
    {
      id: 'mocanita',
      category: 'nearby',
      icon: 'train',
      name: 'Mocănița Huțulca – Trenul Luminilor',
      distance: '40,4 km · ~50 min',
      direction: 'Nord-Vest (Moldovița, 5 km după Mănăstirea Moldovița)',
      description: 'Între 25 dec. 2026 – 10 ian. 2027 circulă programul special Trenul Luminilor — tren iluminat festiv printre munți, cu plecare la 16:00 din Moldovița și atmosferă de poveste.',
      meta: 'Nota <strong>4,3 / 5</strong> · Bilete din timp: <a href="https://mocanitamoldovita.ro" target="_blank" rel="noopener">mocanitamoldovita.ro</a>',
      highlight: true,
      tags: [
        { text: 'Trenul Luminilor (16:00)', cls: 'tag-amber', icon: 'sparkles' },
        { text: 'Super romantic', cls: 'tag-purple', icon: 'heart' }
      ],
      mapsDir: 'https://www.google.com/maps/dir/La+C%C4%83su%C8%9Be-n+Bucovina,+Strada+Bahn%C4%83+nr+13A+Gemenea,+Suceava,+Rom%C3%A2nia/Gara+Moc%C4%83ni%C8%9Ba+Hu%C8%9Bulca,+Moldovi%C8%9Ba,+Nr.+395,+Moldovi%C8%9Ba,+Rom%C3%A2nia/data=!4m14!4m13!1m5!1m1!19sChIJX50Twt-jNUcRmV85FY5MyP8!2m2!1d25.7079593!2d47.4542395!1m5!1m1!19sChIJ41GmQ9LLNUcR_KhI4uJQepM!2m2!1d25.5363525!2d47.6887878!3e0?entry=gemini&utm_source=gemini&utm_campaign=gem-default',
      mapsPin: 'https://www.google.com/maps/place//data=!4m2!3m1!1s0x4735cbd243a651e3:0x937a50e2e248a8fc?entry=gemini&utm_source=gemini&utm_campaign=gem-default',
      lat: 47.6887878,
      lng: 25.5363525
    },
    {
      id: 'cetatea-sucevei',
      category: 'nearby',
      icon: 'landmark',
      name: 'Cetatea de Scaun a Sucevei',
      distance: '60,9 km · ~1h 19m',
      direction: 'Est (spre Suceava)',
      description: 'Cetatea restaurată a lui Ștefan cel Mare, cu proiecții multimedia și panoramă asupra orașului. Nu o lăsa pe 6 ianuarie — de Bobotează și Sf. Ion este închisă!',
      meta: 'Nota <strong>4,7 / 5</strong> · Vizitabilă doar pe <strong>4–5 ian.</strong> (verifică pe muzeulbucovinei.ro).',
      warning: true,
      tags: [
        { text: 'ÎNCHISĂ pe 6–7 ian.!', cls: 'tag-red', icon: 'alert' },
        { text: 'Deschisă pe 5 ian.', cls: 'tag-green' }
      ],
      mapsDir: 'https://www.google.com/maps/dir/La+C%C4%83su%C8%9Be-n+Bucovina,+Strada+Bahn%C4%83+nr+13A+Gemenea,+Suceava,+Rom%C3%A2nia/Cetatea+de+Scaun+a+Sucevei,+Aleea+Cet%C4%83%C8%9Bii,+Suceava,+Rom%C3%A2nia/data=!4m14!4m13!1m5!1m1!19sChIJX50Twt-jNUcRmV85FY5MyP8!2m2!1d25.7079593!2d47.4542395!1m5!1m1!19sChIJgcwwbjj8NEcRnv3yh4NmX9w!2m2!1d26.270656499999998!2d47.645090599999996!3e0?entry=gemini&utm_source=gemini&utm_campaign=gem-default',
      mapsPin: 'https://www.google.com/maps/place//data=!4m2!3m1!1s0x4734fc386e30cc81:0xdc5f668387f2fd9e?entry=gemini&utm_source=gemini&utm_campaign=gem-default',
      lat: 47.6450906,
      lng: 26.2706565
    },
    {
      id: 'salina-cacica',
      category: 'home',
      icon: 'gem',
      name: 'Salina Cacica',
      distance: '41,9 km · ~56 min',
      direction: 'Est (imediat după Gura Humorului, spre casă)',
      description: 'Galerii săpate manual în sare, capelă subterană și lac salin (~10°C constant). Deschisă inclusiv pe 4, 5 și 6 ianuarie 2027 (închisă doar 1, 11, 18, 25 ian.).',
      meta: 'Program: <strong>09:00 – 17:00</strong> · Durată vizită: ~1 – 1,5 ore',
      tags: [
        { text: 'Deschisă 6 ian.', cls: 'tag-green', icon: 'check' },
        { text: 'Ocol ~15–20 min', cls: 'tag-blue' }
      ],
      mapsDir: 'https://www.google.com/maps/dir/La+C%C4%83su%C8%9Be-n+Bucovina,+Strada+Bahn%C4%83+nr+13A+Gemenea,+Suceava,+Rom%C3%A2nia/Salina+Cacica,+Cacica,+Rom%C3%A2nia/data=!4m14!4m13!1m5!1m1!19sChIJX50Twt-jNUcRmV85FY5MyP8!2m2!1d25.7079593!2d47.4542395!1m5!1m1!19sChIJPUQhO1SsNUcR6_1ciOc9PHE!2m2!1d25.8979902!2d47.6351228!3e0?entry=gemini&utm_source=gemini&utm_campaign=gem-default',
      mapsPin: 'https://www.google.com/maps/place//data=!4m2!3m1!1s0x4735ac543b21443d:0x713c3de7885cfdeb?entry=gemini&utm_source=gemini&utm_campaign=gem-default',
      lat: 47.6351228,
      lng: 25.8979902
    },
    {
      id: 'castelul-sturdza',
      category: 'home',
      icon: 'landmark',
      name: 'Castelul Sturdza – Parc & Restaurant (Miclăușeni)',
      distance: '134 km · ~2h 17m',
      direction: 'Sud-Est (lângă Târgu Frumos, la jumătatea drumului)',
      description: 'Castel neogotic de basm într-un parc dendrologic liniștit. Interiorul e în restaurare, dar parcul, mănăstirea și restaurantul sunt deschise — oprire romantică pentru poze & cafea.',
      meta: 'Nota <strong>4,5 / 5</strong> · Confirmă programul restaurantului pe 6 ian. înainte de oprire.',
      tags: [
        { text: 'Parc & Restaurant deschise', cls: 'tag-amber' },
        { text: 'Ocol ~15 min', cls: 'tag-blue' }
      ],
      mapsDir: 'https://www.google.com/maps/dir/La+C%C4%83su%C8%9Be-n+Bucovina,+Strada+Bahn%C4%83+nr+13A+Gemenea,+Suceava,+Rom%C3%A2nia/Castelul+Sturdza,+Sat,+Micl%C4%83u%C8%99eni,+Rom%C3%A2nia/data=!4m14!4m13!1m5!1m1!19sChIJX50Twt-jNUcRmV85FY5MyP8!2m2!1d25.7079593!2d47.4542395!1m5!1m1!19sChIJh1oEHfrHykARUIoHqoSYecs!2m2!1d26.9234925!2d47.0966896!3e0?entry=gemini&utm_source=gemini&utm_campaign=gem-default',
      mapsPin: 'https://www.google.com/maps/place//data=!4m2!3m1!1s0x40cac7fa1d045a87:0xcb799884aa078a50?entry=gemini&utm_source=gemini&utm_campaign=gem-default',
      lat: 47.0966896,
      lng: 26.9234925
    },
    {
      id: 'palas-iasi',
      category: 'home',
      icon: 'sparkles',
      name: 'Palas Mall & Palatul Culturii (Iași)',
      distance: '175 km · ~3h 30m',
      direction: 'Sud-Est (Iași — mai aveți ~150 km + vamă până acasă)',
      description: 'Cea mai comodă oprire finală pe 6 ianuarie: parcare subterană mare, restaurante & cafenele, shopping și plimbare prin Parcul Palas cu vedere la Palatul Culturii iluminat festiv.',
      meta: 'Palas <strong>4,7 / 5</strong> (10:00–22:00) · Palatul Culturii <strong>4,8 / 5</strong> (10:00–17:00)',
      highlight: true,
      tags: [{ text: '0 ocol spre Sculeni', cls: 'tag-green', icon: 'star-fill' }],
      mapsDir: 'https://www.google.com/maps/dir/La+C%C4%83su%C8%9Be-n+Bucovina,+Strada+Bahn%C4%83+nr+13A+Gemenea,+Suceava,+Rom%C3%A2nia/Palas+Mall,+Strada+Palas+7A,+Ia%C8%99i,+Rom%C3%A2nia/data=!4m14!4m13!1m5!1m1!19sChIJX50Twt-jNUcRmV85FY5MyP8!2m2!1d25.7079593!2d47.4542395!1m5!1m1!19sChIJHQ_1Kpz7ykARWkcWyvEUwOQ!2m2!1d27.589206299999997!2d47.156191199999995!3e0?entry=gemini&utm_source=gemini&utm_campaign=gem-default',
      mapsPin: 'https://www.google.com/maps/place//data=!4m2!3m1!1s0x40cafb9dd3dc26e5:0x7c3f11cb6e24a003?entry=gemini&utm_source=gemini&utm_campaign=gem-default',
      lat: 47.1561912,
      lng: 27.5892063
    }
  ],

  restaurants: [
    {
      id: 'la-ceaune',
      icon: 'utensils',
      name: 'La Ceaune & Hanul Ceaunelor Voroneț',
      distance: '25,4 km · ~31 min',
      direction: 'Nord-Est (Strada Voroneț, lângă mănăstire)',
      description: 'Mâncare tradițională bucovineană gătită la ceaun, ciorbă rădăuțeană, tochitură și papanași — ideal după vizita la Voroneț sau Pârtia Șoimul.',
      meta: 'Nota <strong>4,6 / 5</strong> · Zilnic <strong>11:00–22:00</strong>',
      tags: [{ text: 'Tradițional la ceaun', cls: 'tag-amber' }, { text: 'Lângă Voroneț', cls: 'tag-green' }],
      mapsDir: 'https://www.google.com/maps/dir/La+C%C4%83su%C8%9Be-n+Bucovina,+Strada+Bahn%C4%83+nr+13A+Gemenea,+Suceava,+Rom%C3%A2nia/La+Ceaune+%26+Hanul+Ceaunelor+Voronet,+Strada+Vorone%C8%9B,+Vorone%C8%9B,+Rom%C3%A2nia/data=!4m14!4m13!1m5!1m1!19sChIJX50Twt-jNUcRmV85FY5MyP8!2m2!1d25.7079593!2d47.4542395!1m5!1m1!19sChIJN6NJXkmpNUcRoSdUnGM5Sko!2m2!1d25.8653074!2d47.5199788!3e0?entry=gemini&utm_source=gemini&utm_campaign=gem-default',
      mapsPin: 'https://www.google.com/maps/place//data=!4m2!3m1!1s0x4735a9495e49a337:0x4a4a39639c5427a1?entry=gemini&utm_source=gemini&utm_campaign=gem-default',
      lat: 47.5199788,
      lng: 25.8653074
    },
    {
      id: 'casa-humor',
      icon: 'utensils',
      name: 'Restaurant Casa Humor',
      distance: '22,2 km · ~26 min',
      direction: 'Nord-Est (intrarea în Gura Humorului)',
      description: 'Unul dintre cele mai apreciate restaurante din Gura Humorului (peste 2.200 recenzii), atmosferă caldă de munte și preparate bucovinene excelente.',
      meta: 'Nota <strong>4,7 / 5</strong> · Zilnic <strong>08:00–22:00</strong> (merge și mic dejun!)',
      highlight: true,
      tags: [{ text: 'Top recenzii (4,7)', cls: 'tag-green', icon: 'star-fill' }, { text: 'Deschis de la 08:00', cls: 'tag-blue' }],
      mapsDir: 'https://www.google.com/maps/dir/La+C%C4%83su%C8%9Be-n+Bucovina,+Strada+Bahn%C4%83+nr+13A+Gemenea,+Suceava,+Rom%C3%A2nia/Casa+Humor,+Aleea+%C5%9Etefan+cel+Mare+5+bis,+Gura+Humorului,+Rom%C3%A2nia/data=!4m14!4m13!1m5!1m1!19sChIJX50Twt-jNUcRmV85FY5MyP8!2m2!1d25.7079593!2d47.4542395!1m5!1m1!19sChIJ_TubxTKvNUcRyudMp4GtNjA!2m2!1d25.872642!2d47.550519!3e0?entry=gemini&utm_source=gemini&utm_campaign=gem-default',
      mapsPin: 'https://www.google.com/maps/place//data=!4m2!3m1!1s0x4735af32c59b3bfd:0x3036ad81a74ce7ca?entry=gemini&utm_source=gemini&utm_campaign=gem-default',
      lat: 47.550519,
      lng: 25.872642
    },
    {
      id: 'sturdza-food',
      icon: 'coffee',
      name: 'Restaurant Castelul Sturdza (Miclăușeni)',
      distance: '134 km · pe drum spre casă',
      direction: 'Sud-Est (lângă Târgu Frumos)',
      description: 'Oprire elegantă și liniștită pentru prânz sau cafea pe 6 ianuarie, chiar lângă parcul castelului neogotic.',
      meta: 'Nota <strong>4,5 / 5</strong> · Verifică programul de Bobotează (6 ian.).',
      tags: [{ text: 'Pe drumul spre casă', cls: 'tag-blue' }],
      mapsDir: 'https://www.google.com/maps/dir/La+C%C4%83su%C8%9Be-n+Bucovina,+Strada+Bahn%C4%83+nr+13A+Gemenea,+Suceava,+Rom%C3%A2nia/Castelul+Sturdza,+Sat,+Micl%C4%83u%C8%99eni,+Rom%C3%A2nia/data=!4m14!4m13!1m5!1m1!19sChIJX50Twt-jNUcRmV85FY5MyP8!2m2!1d25.7079593!2d47.4542395!1m5!1m1!19sChIJh1oEHfrHykARUIoHqoSYecs!2m2!1d26.9234925!2d47.0966896!3e0?entry=gemini&utm_source=gemini&utm_campaign=gem-default',
      mapsPin: 'https://www.google.com/maps/place//data=!4m2!3m1!1s0x40cac7fa1d045a87:0xcb799884aa078a50?entry=gemini&utm_source=gemini&utm_campaign=gem-default',
      lat: 47.0966896,
      lng: 26.9234925
    },
    {
      id: 'palas-food',
      icon: 'utensils',
      name: 'Palas Mall Iași — Restaurante & Cafenele',
      distance: '175 km · înainte de vamă',
      direction: 'Sud-Est (Iași, 0 ocol spre Vama Sculeni)',
      description: 'Masă caldă, cafea de specialitate și desert înainte de trecerea frontierei spre Chișinău, cu parcare subterană încălzită.',
      meta: 'Program: <strong>Zilnic 10:00–22:00</strong> · Zeci de opțiuni (tradițional, italian, burgeri, cafenele).',
      tags: [{ text: 'Ziua 3 · Înainte de vamă', cls: 'tag-green' }],
      mapsDir: 'https://www.google.com/maps/dir/La+C%C4%83su%C8%9Be-n+Bucovina,+Strada+Bahn%C4%83+nr+13A+Gemenea,+Suceava,+Rom%C3%A2nia/Palas+Mall,+Strada+Palas+7A,+Ia%C8%99i,+Rom%C3%A2nia/data=!4m14!4m13!1m5!1m1!19sChIJX50Twt-jNUcRmV85FY5MyP8!2m2!1d25.7079593!2d47.4542395!1m5!1m1!19sChIJHQ_1Kpz7ykARWkcWyvEUwOQ!2m2!1d27.589206299999997!2d47.156191199999995!3e0?entry=gemini&utm_source=gemini&utm_campaign=gem-default',
      mapsPin: 'https://www.google.com/maps/place//data=!4m2!3m1!1s0x40cafb9dd3dc26e5:0x7c3f11cb6e24a003?entry=gemini&utm_source=gemini&utm_campaign=gem-default',
      lat: 47.1561912,
      lng: 27.5892063
    }
  ],

  checklistGroups: [
    {
      category: 'documents',
      icon: 'file-text',
      title: 'Documente & strict necesare',
      items: [
        { id: 'doc-pass', text: 'Pașapoarte / Buletine valabile + Permis de conducere', sub: 'Pentru Daniel & Nicoleta' },
        { id: 'doc-car', text: 'Certificat de înmatriculare + Revizie tehnică valabilă', sub: 'Actele originale ale mașinii' },
        { id: 'doc-green', text: 'Cartea Verde (acoperire România)', sub: 'Salvată offline pe telefon + recomandat o copie tipărită' },
        { id: 'doc-rovi', text: 'Rovinieta România (10 zile) cumpărată online', sub: 'Verifică să fie introdusă corect norma EURO din acte' },
        { id: 'doc-maps', text: 'Hărți offline descărcate în Google Maps / Waze', sub: 'Zona Moldova + Nord-Est România (Iași – Suceava – Bucovina)' },
        { id: 'doc-money', text: 'Carduri bancare + cash RON (150–250 RON)', sub: 'Pentru parcări, mănăstiri sau suveniruri locale' },
        { id: 'day-border', text: 'Verifică camerele live din vamă (Sculeni vs. Albița)', sub: 'În dimineața plecării, înainte de a ieși din Chișinău (05:30 – 06:30)' },
        { id: 'day-host', text: 'Sună cazarea cu 1–2 ore înainte de a ajunge la Gemenea', sub: 'Confirmă check-in-ul și starea accesului pe Strada Bahnă' }
      ]
    },
    {
      category: 'car',
      icon: 'car',
      title: 'Pregătire mașină (iarnă & munte)',
      items: [
        { id: 'car-diesel', text: 'Plin cu motorină de iarnă + aditiv de sezon (opțional)', sub: 'Util mai ales dacă noaptea la munte scade sub 0°C' },
        { id: 'car-tires', text: 'Verificare presiune anvelope de iarnă (la rece)', sub: 'Important pe jante mari (18"), unde denivelările și gheața se simt mai dur' },
        { id: 'car-fluid', text: 'Lichid de parbriz rezistent la îngheț (-20°C / -30°C)', sub: 'Plus un bidon de rezervă în portbagaj pentru drumurile cu sare/mâzgă' },
        { id: 'car-winterkit', text: 'Kit de iarnă: racletă, perie zăpadă, lanțuri antiderapante', sub: 'De siguranță pentru ultimele pante spre Gemenea / Strada Bahnă' },
        { id: 'car-safety', text: 'Trusă medicală, 2 triunghiuri reflectorizante, stingător, vestă', sub: 'Verifică termenele de valabilitate — pot fi cerute la control în RO' },
        { id: 'car-charger', text: 'Încărcător auto + suport telefon pentru navigație', sub: 'Util mai ales cu GPS-ul pornit 5–6 ore' }
      ]
    },
    {
      category: 'daniel',
      icon: 'user',
      title: 'Bagaj Daniel',
      items: [
        { id: 'dan-jacket', text: 'Geacă groasă de iarnă, hanorac / pulover cald', sub: 'Temperaturi în jur de 0°…3°C la munte' },
        { id: 'dan-boots', text: 'Bocanci / ghete impermeabile cu talpă aderentă', sub: 'Pentru Codrul Slătioara, pârtie și drumuri cu zăpadă' },
        { id: 'dan-acc', text: 'Căciulă, mănuși, fular + șosete groase', sub: 'Esențiale pentru telescaun și Mocănița seara' },
        { id: 'dan-clothes', text: 'Schimburi pentru 3 zile + haine comode pentru căsuță', sub: 'Inclusiv pijama caldă' },
        { id: 'dan-tech', text: 'Încărcător telefon, cablu + baterie externă (powerbank)', sub: 'Telefonul se descarcă mai repede în frig' }
      ]
    },
    {
      category: 'nicoleta',
      icon: 'user',
      title: 'Bagaj Nicoleta',
      items: [
        { id: 'nic-jacket', text: 'Geacă caldă de iarnă & pulovere confortabile', sub: 'Temperaturi sub 0°C seara la Gemenea' },
        { id: 'nic-boots', text: 'Ghete / bocanci călduroși cu talpă anti-alunecare', sub: 'Pentru plimbări prin zăpadă și parcuri' },
        { id: 'nic-acc', text: 'Căciulă, fular, mănuși + șosete groase de lână', sub: 'Super utile la Pârtia Șoimul și Trenul Luminilor' },
        { id: 'nic-outfits', text: 'Ținute pentru 3 zile + haine cozy pentru cabană', sub: 'Plus ceva frumos pentru poze & cină' },
        { id: 'nic-care', text: 'Cosmetice, balsam de buze & cremă hidratantă de iarnă', sub: 'Protecție pentru vânt și ger de munte' },
        { id: 'nic-extra', text: 'Încărcător telefon, căști + medicamente uzuale', sub: 'Analgezic, pastile de rău de drum / răceală' }
      ]
    }
  ],

  packingGroups: [
    {
      category: 'food',
      icon: 'utensils',
      title: 'Mâncare & băuturi',
      items: [
        { id: 'pack-food-water', text: 'Apă plată / minerală + gustări pentru drum', sub: 'Sandvișuri, nuci, fructe, batoane pentru cele ~6 ore de condus' },
        { id: 'pack-food-thermos', text: 'Termos cu ceai cald sau cafea', sub: 'Super bun la opriri sau la coadă în vamă' },
        { id: 'pack-food-dinner', text: 'Mâncare pentru prima seară & mic dejun la cabană', sub: 'Pâine, cașcaval, mezeluri, unt, cafea/ceai' },
        { id: 'pack-food-drinks', text: 'Vin / băutură caldă pentru seara la căsuță', sub: 'Vin fiert + scorțișoară sau ce vă place în doi' }
      ]
    },
    {
      category: 'clothing',
      icon: 'snowflake',
      title: 'Haine speciale (iarnă & cabană)',
      items: [
        { id: 'pack-cloth-thermo', text: 'Lenjerie termică (bluză + colanți thermo)', sub: 'Ideală pentru Pârtia Șoimul, telescaun și Mocăniță seara' },
        { id: 'pack-cloth-gloves', text: 'Mănuși impermeabile de zăpadă & șosete groase extra', sub: 'De schimb dacă se udă la săniuș/zăpadă' },
        { id: 'pack-cloth-slippers', text: 'Papuci comodi de casă / cabană', sub: 'Pardoseala poate fi rece dimineața la munte' },
        { id: 'pack-cloth-swim', text: 'Costum de baie + șlapi (dacă aveți ciubăr / saună)', sub: 'Verifică cu cazarea dacă au ciubăr încălzit' },
        { id: 'pack-cloth-sunglasses', text: 'Ochelari de soare', sub: 'Utili la condus și dacă e soare pe zăpadă' }
      ]
    },
    {
      category: 'other',
      icon: 'sparkles',
      title: 'Altele utile în vacanță',
      items: [
        { id: 'pack-oth-speaker', text: 'Boxă portabilă Bluetooth', sub: 'Pentru muzică și atmosferă cozy la căsuță' },
        { id: 'pack-oth-games', text: 'Jocuri în doi (cărți, UNO, board game mic)', sub: 'Pentru serile relaxante de iarnă' },
        { id: 'pack-oth-wipes', text: 'Șervețele umede, șervețele uscate & pungi de rezervă', sub: 'Pentru mașină și încălțăminte cu zăpadă' },
        { id: 'pack-oth-corkscrew', text: 'Tirbușon / deschizător & briceag mic', sub: 'Util la cabană pentru vin sau gustări' },
        { id: 'pack-oth-power', text: 'Prelungitor mic / adaptor multiplu USB', sub: 'Util dacă prizele sunt departe de pat' }
      ]
    }
  ],

  weatherLocations: [
    { id: 'chisinau', name: 'Chișinău', subtitle: 'Plecare / Întoarcere', icon: 'home', lat: 47.0105, lng: 28.8638 },
    { id: 'iasi', name: 'Iași', subtitle: 'Palas & Vama Sculeni', icon: 'sparkles', lat: 47.1562, lng: 27.5892 },
    { id: 'gemenea', name: 'Gemenea', subtitle: 'La Căsuțe-n Bucovina', icon: 'mountain', lat: 47.4542, lng: 25.7080 }
  ],

  changelog: [
    {
      version: '5.8',
      date: '2 ian. 2027',
      title: 'Partajare AirDrop, filtrare mai clară & detalii mai curate',
      items: [
        'Partajare cheltuieli între telefoane prin AirDrop (Trimite / Importă) cu combinare automată, fără duplicate.',
        'Filtrare rapidă a cheltuielilor din listă derulantă, sume cu spațiu între mii și badge-uri verzi.',
        'Vremea în tabul Util se actualizează automat când alegi o locație din listă; zăpada afișată curat doar în mm.',
        'Butonul „Detalii” pe toată lățimea cardurilor de locații și filtre mai ușor de apăsat.',
        'Pagină nouă „Noutăți & Actualizări” accesibilă din Util → Setări.'
      ]
    },
    {
      version: '5.7',
      date: '31 dec. 2026',
      title: 'Vreme live, Cheltuieli & Parcare',
      items: [
        'Tab nou „Cheltuieli” — urmărești ușor bugetul în MDL.',
        'Locațiile și restaurantele sunt acum împreună în tabul „Locații”.',
        '„Unde am parcat mașina” direct pe Acasă — salvezi locul și o notiță, iar la întoarcere ai buton „Spre mașină”.',
        'Vreme live, strat de zăpadă, ora apusului și vizibilitate/ceață — inclusiv direct în detaliile fiecărei locații.',
        'Pe Acasă vezi atât temperatura de acum, cât și prognoza pentru sosirea la cazare (4 ian., ~15:00).',
        'Cursul RON ↔ MDL se actualizează automat în fiecare zi.'
      ]
    },
    {
      version: '5.6',
      date: '30 dec. 2026',
      title: 'Bagaj separat & filtrare mai ușoară',
      items: [
        'Listă nouă „De luat în vacanță” pe categorii (Mâncare, Haine speciale, Altele).',
        'Cardurile de locații și restaurante sunt mai compacte.',
        'Filtre mai clare și ușor de apăsat pentru locații.',
        'Calculator de combustibil simplificat.'
      ]
    },
    {
      version: '5.5',
      date: '30 dec. 2026',
      title: 'Design nou, Mod condus & mod offline',
      items: [
        'Mod condus cu butoane mari și contrast ridicat, plus Mod noapte.',
        'Checklist plecare organizat pe categorii (Daniel, Nicoleta, Mașină, Documente).',
        'Funcționează și fără internet după prima deschidere pe telefon.'
      ]
    }
  ]
};
