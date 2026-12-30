// State & LocalStorage persistence

(() => {
  'use strict';

  const STORAGE_KEY = 'trip_ro_state_v5';
  const LEGACY_STORAGE_KEY = 'gemenea_guide_state_v4';
  const LEGACY_KEYS = [LEGACY_STORAGE_KEY, 'gemenea_theme', 'gemenea_checklist_v1'];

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

  const DEFAULT_STATE = {
    theme: 'light',
    fontSize: 'normal',
    drivingMode: false,
    navApp: 'google',
    activeTab: 'plan',
    tripDirection: 'outbound',
    selectedBorder: 'sculeni',
    activeDay: '1',
    day2Variant: 'A',
    exploreTab: 'places',
    placesFilter: 'all',
    foodTab: 'recommended',
    checklistTab: 'daniel',
    packingTab: 'food',
    favorites: {},
    visited: {},
    checklist: {},
    customChecklist: [],
    packing: {},
    customPacking: [],
    customPlaces: [],
    customRestaurants: [],
    notes: '',
    exchangeRate: 3.95,
    exchangeRateInverse: 0.253165,
    exchangeRateUpdatedAt: null,
    exchangeRateApiUpdatedAt: null,
    exchangeRateNextUpdateAt: null,
    exchangeRateSource: 'default',
    convInverted: false,
    lastConvInput: '100',
    fuelDistance: '100',
    fuelConsumption: '7',
    fuelPrice: '28.08',
    fuelCurrency: 'MDL',
    expenses: [],
    expenseCurrency: 'MDL',
    parkedCar: null,
    weatherLocation: 'gemenea',
    weatherCache: {}
  };

  const normalizeSavedState = (saved = {}) => {
    const customChecklist = Array.isArray(saved.customChecklist)
      ? saved.customChecklist.map((item) => ({
          ...item,
          category: CHECKLIST_CAT_MIGRATION[item.category] ?? item.category ?? 'documents'
        }))
      : [];

    const customPacking = Array.isArray(saved.customPacking)
      ? saved.customPacking.map((item) => ({
          ...item,
          category: PACKING_CAT_MIGRATION[item.category] ?? item.category ?? 'other'
        }))
      : [];

    const fallbackRate = parseFloat(saved.exchangeRate) || DEFAULT_STATE.exchangeRate;
    const normalizedExpenses = Array.isArray(saved.expenses)
      ? saved.expenses
          .map((item) => {
            if (!item || typeof item !== 'object') return null;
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
          .filter(Boolean)
      : [];

    const migratedExploreTab =
      saved.activeTab === 'food' || saved.activeTab === 'mancare'
        ? 'food'
        : saved.exploreTab === 'food'
          ? 'food'
          : 'places';

    return {
      ...DEFAULT_STATE,
      ...saved,
      activeTab: TAB_MIGRATION[saved.activeTab] ?? saved.activeTab ?? DEFAULT_STATE.activeTab,
      exploreTab: migratedExploreTab,
      tripDirection:
        DIRECTION_MIGRATION[saved.tripDirection] ?? saved.tripDirection ?? DEFAULT_STATE.tripDirection,
      checklistTab:
        CHECKLIST_CAT_MIGRATION[saved.checklistTab] ?? saved.checklistTab ?? DEFAULT_STATE.checklistTab,
      packingTab:
        PACKING_CAT_MIGRATION[saved.packingTab] ?? saved.packingTab ?? DEFAULT_STATE.packingTab,
      favorites: { ...(saved.favorites ?? {}) },
      visited: { ...(saved.visited ?? {}) },
      checklist: { ...(saved.checklist ?? {}) },
      customChecklist,
      packing: { ...(saved.packing ?? {}) },
      customPacking,
      customPlaces: Array.isArray(saved.customPlaces) ? [...saved.customPlaces] : [],
      customRestaurants: Array.isArray(saved.customRestaurants) ? [...saved.customRestaurants] : [],
      expenses: normalizedExpenses,
      parkedCar: saved.parkedCar && typeof saved.parkedCar === 'object' ? { ...saved.parkedCar } : null,
      weatherCache: saved.weatherCache && typeof saved.weatherCache === 'object' ? { ...saved.weatherCache } : {}
    };
  };

  const loadState = () => {
    let saved = {};
    try {
      const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_STORAGE_KEY);
      if (raw) {
        saved = JSON.parse(raw) || {};
      } else {
        const oldTheme = localStorage.getItem('gemenea_theme');
        if (oldTheme === 'dark' || oldTheme === 'light') saved.theme = oldTheme;
        const oldCheck = localStorage.getItem('gemenea_checklist_v1');
        if (oldCheck) saved.checklist = JSON.parse(oldCheck) || {};
      }
    } catch {
      saved = {};
    }
    return normalizeSavedState(saved);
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
      LEGACY_KEYS.forEach((key) => localStorage.removeItem(key));
    } catch {
      // Ignore storage errors
    }
    App.state = normalizeSavedState();
  };

  const App = (window.TripApp = window.TripApp || {});
  App.DATA = window.GUIDE_DATA;
  App.state = loadState();
  App.saveState = saveState;
  App.resetState = resetState;
})();
