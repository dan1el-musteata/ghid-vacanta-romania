// State & LocalStorage persistence (structured nested schema)

(() => {
  'use strict';

  const STORAGE_KEY = 'trip_ro_state_v6';
  const LEGACY_STORAGE_KEYS = [
    'trip_ro_state_v5',
    'gemenea_guide_state_v4',
    'gemenea_theme',
    'gemenea_checklist_v1'
  ];

  const TAB_MIGRATION = {
    drum: 'route',
    locatii: 'places',
    mancare: 'places',
    food: 'places',
    bagaj: 'packing',
    util: 'tools'
  };

  const DIRECTION_MIGRATION = {
    dus: 'outbound',
    intors: 'return'
  };

  const CHECKLIST_CAT_MIGRATION = {
    documente: 'documents',
    masina: 'car'
  };

  const PACKING_CAT_MIGRATION = {
    mancare: 'food',
    haine: 'clothing',
    altele: 'other'
  };

  const createDefaultState = () => ({
    preferences: {
      theme: 'light',
      fontSize: 'normal',
      drivingMode: false,
      navApp: 'google'
    },
    navigation: {
      activeTab: 'plan',
      exploreTab: 'places'
    },
    plan: {
      activeDay: '1',
      day2Variant: 'A',
      notes: ''
    },
    route: {
      direction: 'outbound',
      border: 'sculeni'
    },
    places: {
      filter: 'all',
      foodTab: 'recommended',
      favorites: {},
      visited: {},
      customPlaces: [],
      customRestaurants: []
    },
    checklist: {
      activeTab: 'daniel',
      checked: {},
      customItems: []
    },
    packing: {
      activeTab: 'food',
      checked: {},
      customItems: []
    },
    expenses: {
      currency: 'MDL',
      items: []
    },
    parking: {
      saved: null
    },
    currency: {
      ronToMdl: 3.95,
      mdlToRon: 0.253165,
      updatedAt: null,
      apiUpdatedAt: null,
      nextUpdateAt: null,
      source: 'default',
      inverted: false,
      lastInput: '100'
    },
    fuel: {
      distance: '100',
      consumption: '7',
      price: '28.08',
      currency: 'MDL'
    },
    weather: {
      selectedLocation: 'gemenea',
      cache: {}
    }
  });

  const isPlainObj = (val) => Boolean(val && typeof val === 'object' && !Array.isArray(val));

  const normalizeExpenseList = (rawList, fallbackRate) => {
    if (!Array.isArray(rawList)) return [];
    return rawList
      .map((item) => {
        if (!isPlainObj(item)) return null;
        if (typeof item.amountMdl === 'number' && Number.isFinite(item.amountMdl)) {
          return { ...item };
        }
        const rawAmount = parseFloat(item.amount);
        if (!Number.isFinite(rawAmount) || rawAmount <= 0) return null;
        const origCurr = item.currency === 'RON' ? 'RON' : 'MDL';
        const lockedMdl = origCurr === 'RON'
          ? Number((rawAmount * fallbackRate).toFixed(2))
          : Number(rawAmount.toFixed(2));
        return {
          id: item.id || `exp_${Date.now()}`,
          amountMdl: lockedMdl,
          originalAmount: Number(rawAmount.toFixed(2)),
          originalCurrency: origCurr,
          rateUsed: origCurr === 'RON' ? fallbackRate : null,
          category: item.category || 'other',
          note: item.note || '',
          createdAt: item.createdAt || new Date().toISOString()
        };
      })
      .filter(Boolean);
  };

  const migrateLegacyFlatState = (flat) => {
    const def = createDefaultState();
    const rate = parseFloat(flat.exchangeRate) || def.currency.ronToMdl;
    const rawTab = flat.activeTab;

    return {
      preferences: {
        theme: flat.theme ?? def.preferences.theme,
        fontSize: flat.fontSize ?? def.preferences.fontSize,
        drivingMode: Boolean(flat.drivingMode),
        navApp: flat.navApp ?? def.preferences.navApp
      },
      navigation: {
        activeTab: TAB_MIGRATION[rawTab] ?? rawTab ?? def.navigation.activeTab,
        exploreTab:
          rawTab === 'food' || rawTab === 'mancare'
            ? 'food'
            : flat.exploreTab === 'food'
              ? 'food'
              : 'places'
      },
      plan: {
        activeDay: flat.activeDay ?? def.plan.activeDay,
        day2Variant: flat.day2Variant ?? def.plan.day2Variant,
        notes: flat.notes ?? def.plan.notes
      },
      route: {
        direction: DIRECTION_MIGRATION[flat.tripDirection] ?? flat.tripDirection ?? def.route.direction,
        border: flat.selectedBorder ?? def.route.border
      },
      places: {
        filter: flat.placesFilter ?? def.places.filter,
        foodTab: flat.foodTab ?? def.places.foodTab,
        favorites: isPlainObj(flat.favorites) ? { ...flat.favorites } : {},
        visited: isPlainObj(flat.visited) ? { ...flat.visited } : {},
        customPlaces: Array.isArray(flat.customPlaces) ? [...flat.customPlaces] : [],
        customRestaurants: Array.isArray(flat.customRestaurants) ? [...flat.customRestaurants] : []
      },
      checklist: {
        activeTab: CHECKLIST_CAT_MIGRATION[flat.checklistTab] ?? flat.checklistTab ?? def.checklist.activeTab,
        checked: isPlainObj(flat.checklist) ? { ...flat.checklist } : {},
        customItems: Array.isArray(flat.customChecklist)
          ? flat.customChecklist.map((item) => ({
              ...item,
              category: CHECKLIST_CAT_MIGRATION[item.category] ?? item.category ?? 'documents'
            }))
          : []
      },
      packing: {
        activeTab: PACKING_CAT_MIGRATION[flat.packingTab] ?? flat.packingTab ?? def.packing.activeTab,
        checked: isPlainObj(flat.packing) ? { ...flat.packing } : {},
        customItems: Array.isArray(flat.customPacking)
          ? flat.customPacking.map((item) => ({
              ...item,
              category: PACKING_CAT_MIGRATION[item.category] ?? item.category ?? 'other'
            }))
          : []
      },
      expenses: {
        currency: flat.expenseCurrency === 'RON' ? 'RON' : 'MDL',
        items: normalizeExpenseList(flat.expenses, rate)
      },
      parking: {
        saved: isPlainObj(flat.parkedCar) ? { ...flat.parkedCar } : null
      },
      currency: {
        ronToMdl: rate,
        mdlToRon: parseFloat(flat.exchangeRateInverse) || def.currency.mdlToRon,
        updatedAt: flat.exchangeRateUpdatedAt ?? null,
        apiUpdatedAt: flat.exchangeRateApiUpdatedAt ?? null,
        nextUpdateAt: flat.exchangeRateNextUpdateAt ?? null,
        source: flat.exchangeRateSource ?? def.currency.source,
        inverted: Boolean(flat.convInverted),
        lastInput: flat.lastConvInput ?? def.currency.lastInput
      },
      fuel: {
        distance: flat.fuelDistance ?? def.fuel.distance,
        consumption: flat.fuelConsumption ?? def.fuel.consumption,
        price: flat.fuelPrice ?? def.fuel.price,
        currency: flat.fuelCurrency === 'RON' ? 'RON' : 'MDL'
      },
      weather: {
        selectedLocation: flat.weatherLocation ?? def.weather.selectedLocation,
        cache: isPlainObj(flat.weatherCache) ? { ...flat.weatherCache } : {}
      }
    };
  };

  const normalizeSavedState = (saved) => {
    const def = createDefaultState();
    if (!isPlainObj(saved)) return def;

    const isNested = isPlainObj(saved.preferences) || isPlainObj(saved.navigation) || isPlainObj(saved.currency);
    const src = isNested ? saved : migrateLegacyFlatState(saved);

    const prefs = isPlainObj(src.preferences) ? src.preferences : {};
    const nav = isPlainObj(src.navigation) ? src.navigation : {};
    const plan = isPlainObj(src.plan) ? src.plan : {};
    const route = isPlainObj(src.route) ? src.route : {};
    const places = isPlainObj(src.places) ? src.places : {};
    const cl = isPlainObj(src.checklist) ? src.checklist : {};
    const pk = isPlainObj(src.packing) ? src.packing : {};
    const exp = isPlainObj(src.expenses) ? src.expenses : {};
    const park = isPlainObj(src.parking) ? src.parking : {};
    const curr = isPlainObj(src.currency) ? src.currency : {};
    const fuel = isPlainObj(src.fuel) ? src.fuel : {};
    const weather = isPlainObj(src.weather) ? src.weather : {};

    const ronToMdl = parseFloat(curr.ronToMdl) || def.currency.ronToMdl;

    return {
      preferences: {
        ...def.preferences,
        ...prefs,
        drivingMode: Boolean(prefs.drivingMode)
      },
      navigation: {
        activeTab: TAB_MIGRATION[nav.activeTab] ?? nav.activeTab ?? def.navigation.activeTab,
        exploreTab: nav.exploreTab === 'food' ? 'food' : 'places'
      },
      plan: {
        ...def.plan,
        ...plan
      },
      route: {
        direction: DIRECTION_MIGRATION[route.direction] ?? route.direction ?? def.route.direction,
        border: route.border ?? def.route.border
      },
      places: {
        filter: places.filter ?? def.places.filter,
        foodTab: places.foodTab === 'added' ? 'added' : 'recommended',
        favorites: isPlainObj(places.favorites) ? { ...places.favorites } : {},
        visited: isPlainObj(places.visited) ? { ...places.visited } : {},
        customPlaces: Array.isArray(places.customPlaces) ? [...places.customPlaces] : [],
        customRestaurants: Array.isArray(places.customRestaurants) ? [...places.customRestaurants] : []
      },
      checklist: {
        activeTab: CHECKLIST_CAT_MIGRATION[cl.activeTab] ?? cl.activeTab ?? def.checklist.activeTab,
        checked: isPlainObj(cl.checked) ? { ...cl.checked } : {},
        customItems: Array.isArray(cl.customItems)
          ? cl.customItems.map((item) => ({
              ...item,
              category: CHECKLIST_CAT_MIGRATION[item.category] ?? item.category ?? 'documents'
            }))
          : []
      },
      packing: {
        activeTab: PACKING_CAT_MIGRATION[pk.activeTab] ?? pk.activeTab ?? def.packing.activeTab,
        checked: isPlainObj(pk.checked) ? { ...pk.checked } : {},
        customItems: Array.isArray(pk.customItems)
          ? pk.customItems.map((item) => ({
              ...item,
              category: PACKING_CAT_MIGRATION[item.category] ?? item.category ?? 'other'
            }))
          : []
      },
      expenses: {
        currency: exp.currency === 'RON' ? 'RON' : 'MDL',
        items: normalizeExpenseList(exp.items, ronToMdl)
      },
      parking: {
        saved: isPlainObj(park.saved) ? { ...park.saved } : null
      },
      currency: {
        ...def.currency,
        ...curr,
        ronToMdl,
        mdlToRon: parseFloat(curr.mdlToRon) || def.currency.mdlToRon,
        inverted: Boolean(curr.inverted)
      },
      fuel: {
        ...def.fuel,
        ...fuel,
        currency: fuel.currency === 'RON' ? 'RON' : 'MDL'
      },
      weather: {
        selectedLocation: weather.selectedLocation ?? def.weather.selectedLocation,
        cache: isPlainObj(weather.cache) ? { ...weather.cache } : {}
      }
    };
  };

  const loadState = () => {
    try {
      const currentRaw = localStorage.getItem(STORAGE_KEY);
      if (currentRaw) {
        return normalizeSavedState(JSON.parse(currentRaw));
      }

      const legacyV5 = localStorage.getItem('trip_ro_state_v5');
      const legacyV4 = localStorage.getItem('gemenea_guide_state_v4');
      let legacyObj = null;

      if (legacyV5) {
        legacyObj = JSON.parse(legacyV5);
      } else if (legacyV4) {
        legacyObj = JSON.parse(legacyV4);
      } else {
        const oldTheme = localStorage.getItem('gemenea_theme');
        const oldCheck = localStorage.getItem('gemenea_checklist_v1');
        if (oldTheme || oldCheck) {
          legacyObj = {};
          if (oldTheme === 'dark' || oldTheme === 'light') legacyObj.theme = oldTheme;
          if (oldCheck) legacyObj.checklist = JSON.parse(oldCheck) || {};
        }
      }

      if (legacyObj) {
        const migrated = normalizeSavedState(legacyObj);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated));
        LEGACY_STORAGE_KEYS.forEach((key) => localStorage.removeItem(key));
        return migrated;
      }
    } catch {
      // Fallback to defaults on storage/parse error
    }
    return createDefaultState();
  };

  const saveState = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(App.state));
    } catch {
      // Ignore storage errors in private mode
    }
  };

  const resetState = () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
      LEGACY_STORAGE_KEYS.forEach((key) => localStorage.removeItem(key));
    } catch {
      // Ignore storage errors
    }
    App.state = createDefaultState();
  };

  const App = (window.TripApp = window.TripApp || {});
  App.DATA = window.GUIDE_DATA;
  App.state = loadState();
  App.saveState = saveState;
  App.resetState = resetState;
})();
