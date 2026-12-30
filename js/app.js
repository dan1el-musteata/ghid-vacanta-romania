/* ==========================================================================
   Ghid Vacanță Bucovina — Logica aplicației & Persistență LocalStorage
   Funcționează 100% offline · Iconițe SVG reutilizabile din sprite
   ========================================================================== */

(function () {
  'use strict';

  var STORAGE_KEY = 'gemenea_guide_state_v4';
  var DATA = window.GUIDE_DATA;

  var DEFAULT_STATE = {
    theme: 'light',
    fontSize: 'normal',
    drivingMode: false,
    navApp: 'google',
    activeTab: 'plan',
    tripDirection: 'dus',
    selectedBorder: 'sculeni',
    activeDay: '1',
    day2Variant: 'A',
    placesFilter: 'all',
    foodTab: 'recommended',
    checklistTab: 'daniel',
    favorites: {},
    visited: {},
    checklist: {},
    customChecklist: [],
    customPlaces: [],
    customRestaurants: [],
    notes: '',
    exchangeRate: 3.95,
    convInverted: false,
    lastConvInput: '100',
    fuelDistance: '780',
    fuelConsumption: '6.5',
    fuelPrice: '7.50',
    fuelCurrency: 'RON'
  };

  /* ------------------------------------------------------------------------
     1. State Management (LocalStorage + Migrare din v3)
     ------------------------------------------------------------------------ */
  function loadState() {
    var saved = {};
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        saved = JSON.parse(raw) || {};
      } else {
        var oldTheme = localStorage.getItem('gemenea_theme');
        if (oldTheme === 'dark' || oldTheme === 'light') saved.theme = oldTheme;
        var oldCheck = localStorage.getItem('gemenea_checklist_v1');
        if (oldCheck) saved.checklist = JSON.parse(oldCheck) || {};
      }
    } catch (e) {
      saved = {};
    }

    return Object.assign({}, DEFAULT_STATE, saved, {
      favorites: Object.assign({}, saved.favorites),
      visited: Object.assign({}, saved.visited),
      checklist: Object.assign({}, saved.checklist),
      customChecklist: Array.isArray(saved.customChecklist) ? saved.customChecklist : [],
      customPlaces: Array.isArray(saved.customPlaces) ? saved.customPlaces : [],
      customRestaurants: Array.isArray(saved.customRestaurants) ? saved.customRestaurants : []
    });
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // Ignoră în mod privat / storage restricționat
    }
  }

  var state = loadState();

  /* ------------------------------------------------------------------------
     2. Helpers (Reusable SVG Icon, Toast, Waze URL, Escape HTML)
     ------------------------------------------------------------------------ */
  function ico(name, extraCls) {
    var cls = extraCls ? 'ico ' + extraCls : 'ico';
    return '<svg class="' + cls + '" aria-hidden="true"><use href="#ico-' + name + '"/></svg>';
  }

  var toastTimer = null;
  var toastEl = document.getElementById('toast');

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove('show');
    }, 2000);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getWazeUrl(lat, lng, label) {
    const qPart = label ? '&q=' + encodeURIComponent(label) : '';
    return 'https://www.waze.com/ul?ll=' + lat + ',' + lng + qPart + '&navigate=yes';
  }

  function getNavLink(googleUrl, wazeUrl) {
    return state.navApp === 'waze' ? wazeUrl : googleUrl;
  }

  function getNavHtml(googleHtml, wazeHtml) {
    return state.navApp === 'waze' ? wazeHtml : googleHtml;
  }

  /* ------------------------------------------------------------------------
     3. Theme, Font Size, Driving Mode & Topbar
     ------------------------------------------------------------------------ */
  var quickThemeBtn = document.getElementById('quickThemeBtn');
  var quickDrivingBtn = document.getElementById('quickDrivingBtn');
  var exitDrivingBtn = document.getElementById('exitDrivingBtn');
  var settingDriving = document.getElementById('settingDriving');
  var settingDark = document.getElementById('settingDark');
  var settingLargeFont = document.getElementById('settingLargeFont');
  var metaThemeColor = document.querySelector('meta[name="theme-color"]');

  function applyPreferences() {
    var isDark = state.theme === 'dark';
    var isDriving = !!state.drivingMode;
    document.body.classList.toggle('dark', isDark);
    document.body.classList.toggle('font-large', state.fontSize === 'large');
    document.body.classList.toggle('driving-mode', isDriving);

    if (quickThemeBtn) {
      quickThemeBtn.innerHTML = ico(isDark ? 'sun' : 'moon');
      quickThemeBtn.setAttribute('aria-label', isDark ? 'Activează mod zi' : 'Activează mod noapte');
    }
    if (quickDrivingBtn) {
      quickDrivingBtn.classList.toggle('active-mode', isDriving);
      quickDrivingBtn.setAttribute('aria-pressed', isDriving ? 'true' : 'false');
    }
    if (settingDriving) settingDriving.checked = isDriving;
    if (settingDark) settingDark.checked = isDark;
    if (settingLargeFont) settingLargeFont.checked = state.fontSize === 'large';
    if (metaThemeColor) metaThemeColor.setAttribute('content', isDark ? '#15211d' : '#144d3c');

    var navBtns = document.querySelectorAll('#settingNavApp .seg-btn');
    navBtns.forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-nav') === state.navApp);
    });

    updateHeroAndAccommodationLinks();
  }

  /* ------------------------------------------------------------------------
     4. Tabs Navigation
     ------------------------------------------------------------------------ */
  var TAB_SUBTITLES = {
    plan: '4–6 ianuarie 2027 · Gemenea, SV',
    drum: 'Trasee, Vămi live & Rovinietă',
    locatii: 'Obiective 4–5 ian. & opriri spre casă',
    mancare: 'Restaurante & specialități Bucovina',
    util: 'Checklist, Calculatoare & Setări'
  };

  var topbarSubtitle = document.getElementById('topbarSubtitle');

  function setActiveTab(tabId, skipScroll) {
    if (!TAB_SUBTITLES[tabId]) tabId = 'plan';
    state.activeTab = tabId;
    saveState();

    document.querySelectorAll('.tab-panel').forEach(function (panel) {
      panel.classList.toggle('active', panel.getAttribute('data-panel') === tabId);
    });

    document.querySelectorAll('.tab-btn').forEach(function (btn) {
      var active = btn.getAttribute('data-tab') === tabId;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });

    if (topbarSubtitle) {
      topbarSubtitle.textContent = TAB_SUBTITLES[tabId];
    }

    if (!skipScroll) {
      window.scrollTo(0, 0);
    }
  }

  document.querySelectorAll('.tab-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      setActiveTab(btn.getAttribute('data-tab'));
    });
  });

  document.addEventListener('click', function (e) {
    var jumpBtn = e.target.closest('[data-jump-tab]');
    if (!jumpBtn) return;

    var targetTab = jumpBtn.getAttribute('data-jump-tab');
    var targetDir = jumpBtn.getAttribute('data-jump-dir');
    var targetFilter = jumpBtn.getAttribute('data-jump-filter');

    if (targetDir) {
      state.tripDirection = targetDir;
      renderDirectionView();
    }
    if (targetFilter) {
      state.placesFilter = targetFilter;
      renderPlaces();
    }
    setActiveTab(targetTab);
  });

  /* ------------------------------------------------------------------------
     5. Tab 1: Plan, Hero, Countdown, Day 2 Variant & Notes
     ------------------------------------------------------------------------ */
  function updateTripStatusBadge() {
    var badge = document.getElementById('tripStatusBadge');
    if (!badge) return;

    var now = new Date();
    var start = new Date(2027, 0, 4);
    var end = new Date(2027, 0, 6, 23, 59, 59);
    var todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    var diffDays = Math.round((start - todayMidnight) / 86400000);

    if (diffDays > 1) {
      badge.innerHTML = ico('clock', 'ico-xs') + ' Peste ' + diffDays + ' zile';
    } else if (diffDays === 1) {
      badge.innerHTML = ico('car', 'ico-xs') + ' Plecare mâine!';
    } else if (now >= start && now <= end) {
      badge.innerHTML = ico('mountain', 'ico-xs') + ' În vacanță acum!';
    } else {
      badge.innerHTML = ico('snowflake', 'ico-xs') + ' Vacanță în doi';
    }
  }

  function updateHeroAndAccommodationLinks() {
    var border = DATA.borders[state.selectedBorder] || DATA.borders.sculeni;
    var acc = DATA.accommodation;

    var heroKm = document.getElementById('heroStatKm');
    var heroTime = document.getElementById('heroStatTime');
    if (heroKm) heroKm.textContent = border.km;
    if (heroTime) heroTime.textContent = border.time.replace(' + vamă', '');

    var heroNavBtn = document.getElementById('heroNavBtn');
    if (heroNavBtn) {
      heroNavBtn.href = getNavLink(border.mapsUrl, acc.wazeUrl);
      heroNavBtn.innerHTML = getNavHtml(
        ico('compass') + ' Spre Gemenea',
        ico('navigation') + ' Waze Gemenea'
      );
    }

    var heroWazeBtn = document.getElementById('heroWazeBtn');
    if (heroWazeBtn) {
      heroWazeBtn.href = state.navApp === 'waze' ? border.mapsUrl : acc.wazeUrl;
      heroWazeBtn.innerHTML = state.navApp === 'waze'
        ? ico('map') + ' Google Maps'
        : ico('navigation') + ' Waze cazare';
    }

    var drivingNavBtn = document.getElementById('drivingNavBtn');
    if (drivingNavBtn) {
      drivingNavBtn.href = getNavLink(border.mapsUrl, acc.wazeUrl);
      drivingNavBtn.innerHTML = getNavHtml(
        ico('compass') + ' Spre cazare',
        ico('navigation') + ' Waze cazare'
      );
    }

    var cazareNavBtn = document.getElementById('cazareNavBtn');
    if (cazareNavBtn) cazareNavBtn.href = acc.mapsPin;

    var cazareWazeBtn = document.getElementById('cazareWazeBtn');
    if (cazareWazeBtn) cazareWazeBtn.href = acc.wazeUrl;
  }

  function buildPlanTimelineHtml(steps) {
    return '<ol class="route-timeline">' + steps.map(function (step) {
      var kindCls = step.kind ? ' is-' + step.kind : '';
      var pillHtml = step.pill
        ? '<span class="road-shield road-' + (step.pill.type || 'ro') + '">' + step.pill.text + '</span>'
        : '';

      return (
        '<li class="rt-step' + kindCls + '">' +
        '  <span class="rt-dot" aria-hidden="true"></span>' +
        '  <div class="rt-card">' +
        '    <div class="rt-time-row">' +
        '      <span class="rt-time">' + ico('clock', 'ico-xs') + ' ' + step.time + '</span>' +
        '      ' + pillHtml +
        '    </div>' +
        '    <div class="rt-title">' + step.title + '</div>' +
        '    <p class="rt-note" style="margin-top:3px;">' + step.note + '</p>' +
        '  </div>' +
        '</li>'
      );
    }).join('') + '</ol>';
  }

  function renderPlanItinerary() {
    var tabsEl = document.getElementById('planDayTabs');
    var cardEl = document.getElementById('planDayCard');
    if (!tabsEl || !cardEl || !DATA.itinerary) return;

    var activeDay = DATA.itinerary[state.activeDay] ? state.activeDay : '1';
    var dayKeys = ['1', '2', '3'];

    tabsEl.innerHTML = '<div class="day-tabs-grid">' + dayKeys.map(function (key) {
      var d = DATA.itinerary[key];
      var selected = key === activeDay;
      return (
        '<button type="button" class="day-pill-card' + (selected ? ' selected' : '') + '" data-plan-day="' + key + '">' +
        '  <span class="day-pill-num">' + d.dayNum + '</span>' +
        '  <span class="day-pill-date">' + d.shortDate + '</span>' +
        '  <span class="day-pill-sub">' + d.shortLabel + '</span>' +
        '</button>'
      );
    }).join('') + '</div>';

    var day = DATA.itinerary[activeDay];
    var variantSwitcherHtml = '';
    var variantSubHtml = '';
    var steps = day.steps || [];
    var cta = day.cta;

    if (activeDay === '2' && day.variants) {
      var vKey = state.day2Variant === 'B' ? 'B' : 'A';
      var activeVar = day.variants[vKey];
      steps = activeVar.steps;
      cta = activeVar.cta;
      variantSwitcherHtml =
        '<div class="segmented" id="day2VariantControl" style="margin:10px 0 8px;">' +
        '  <button type="button" class="seg-btn' + (vKey === 'A' ? ' active' : '') + '" data-variant="A">' + ico('mountain', 'ico-sm') + ' Var. A · Voroneț</button>' +
        '  <button type="button" class="seg-btn' + (vKey === 'B' ? ' active' : '') + '" data-variant="B">' + ico('train', 'ico-sm') + ' Var. B · Mocănița</button>' +
        '</div>';
      variantSubHtml = '<p class="plan-variant-sub">' + activeVar.subtitle + '</p>';
    }

    var warningHtml = day.warning
      ? '<div class="callout callout-red" style="margin-bottom:10px;"><span class="callout-title">' + ico('alert', 'ico-sm') + ' Atenție Cetatea Sucevei</span>' + day.warning + '</div>'
      : '';

    var ctaHtml = '';
    if (cta) {
      var jumpAttrs = 'data-jump-tab="' + cta.tab + '"';
      if (cta.dir) jumpAttrs += ' data-jump-dir="' + cta.dir + '"';
      if (cta.filter) jumpAttrs += ' data-jump-filter="' + cta.filter + '"';
      ctaHtml =
        '<button type="button" class="btn btn-soft btn-sm btn-full" ' + jumpAttrs + '>' +
        ico(cta.icon || 'compass', 'ico-sm') + ' ' + cta.text + ' →</button>';
    }

    cardEl.innerHTML =
      '<article class="card card-featured">' +
      '  <div class="tag-row">' +
      '    <span class="tag ' + day.badgeClass + '">' + day.badge + '</span>' +
      '    <span class="tag tag-blue">' + day.shortDate + ' 2027</span>' +
      '  </div>' +
      '  <h3 style="margin:0 0 4px; font-size:16px;">' + day.fullTitle + '</h3>' +
      '  ' + variantSwitcherHtml +
      '  ' + variantSubHtml +
      '  ' + buildPlanTimelineHtml(steps) +
      '  ' + warningHtml +
      '  ' + ctaHtml +
      '</article>';

    tabsEl.querySelectorAll('.day-pill-card').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.activeDay = btn.getAttribute('data-plan-day');
        saveState();
        renderPlanItinerary();
      });
    });

    cardEl.querySelectorAll('#day2VariantControl .seg-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.day2Variant = btn.getAttribute('data-variant');
        saveState();
        renderPlanItinerary();
        showToast('Plan Ziua 2: Varianta ' + state.day2Variant + ' salvată');
      });
    });
  }

  // Copy Address
  var copyAddressBtn = document.getElementById('copyAddressBtn');
  if (copyAddressBtn) {
    copyAddressBtn.addEventListener('click', function () {
      var text = DATA.accommodation.address;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () {
          showToast('Adresa cazării a fost copiată!');
        });
      } else {
        var ta = document.createElement('textarea');
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        try {
          document.execCommand('copy');
          showToast('Adresa cazării a fost copiată!');
        } catch (e) {}
        document.body.removeChild(ta);
      }
    });
  }

  // Personal Trip Notes
  var tripNotesEl = document.getElementById('tripNotes');
  var notesStatusEl = document.getElementById('notesStatus');
  var notesSaveTimer = null;

  if (tripNotesEl) {
    tripNotesEl.value = state.notes || '';
    tripNotesEl.addEventListener('input', function () {
      state.notes = tripNotesEl.value;
      if (notesStatusEl) notesStatusEl.textContent = 'Se salvează...';
      clearTimeout(notesSaveTimer);
      notesSaveTimer = setTimeout(function () {
        saveState();
        if (notesStatusEl) notesStatusEl.textContent = 'Salvat local';
      }, 350);
    });
  }

  /* ------------------------------------------------------------------------
     6. Tab 2: Drum (Visual Route Timeline, Border Cards & Return Route)
     ------------------------------------------------------------------------ */
  function buildQualityDotsHtml(score) {
    var html = '';
    for (var i = 1; i <= 5; i++) {
      html += '<span class="q-dot' + (i <= score ? ' on' : '') + '"></span>';
    }
    return html;
  }

  function buildRouteTimelineHtml(steps) {
    return '<ol class="route-timeline">' + steps.map(function (step) {
      var kindCls = step.kind ? ' is-' + step.kind : '';
      var roadsHtml = (step.roads || []).map(function (r) {
        return '<span class="road-shield road-' + (r.type || 'ro') + '">' + r.code + '</span>';
      }).join('');

      return (
        '<li class="rt-step' + kindCls + '">' +
        '  <span class="rt-dot" aria-hidden="true"></span>' +
        '  <div class="rt-card">' +
        '    <div class="rt-title">' + step.title + '</div>' +
        (roadsHtml ? '    <div class="rt-roads">' + roadsHtml + '</div>' : '') +
        '    <p class="rt-note">' + step.note + '</p>' +
        '  </div>' +
        '</li>'
      );
    }).join('') + '</ol>';
  }

  function renderDirectionView() {
    var isDus = state.tripDirection !== 'intors';
    document.querySelectorAll('#directionControl .seg-btn').forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-dir') === (isDus ? 'dus' : 'intors'));
    });

    var dusView = document.getElementById('routeDusView');
    var intorsView = document.getElementById('routeIntorsView');
    if (dusView) dusView.style.display = isDus ? 'block' : 'none';
    if (intorsView) intorsView.style.display = isDus ? 'none' : 'block';

    var retTimeline = document.getElementById('returnRouteTimeline');
    var retMaps = document.getElementById('returnMapsBtn');
    var retWaze = document.getElementById('returnWazeBtn');
    if (retTimeline) retTimeline.innerHTML = buildRouteTimelineHtml(DATA.returnRoute.steps);
    if (retMaps) retMaps.href = DATA.returnRoute.mapsUrl;
    if (retWaze) retWaze.href = DATA.returnRoute.wazeChisinauUrl;
  }

  document.querySelectorAll('#directionControl .seg-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      state.tripDirection = btn.getAttribute('data-dir');
      saveState();
      renderDirectionView();
    });
  });

  function renderBorderSection() {
    var selectorEl = document.getElementById('borderSelector');
    var detailEl = document.getElementById('selectedRouteCard');
    if (!selectorEl || !detailEl) return;

    var keys = ['sculeni', 'albita', 'costesti'];
    selectorEl.innerHTML = '<div class="border-grid">' + keys.map(function (key) {
      var b = DATA.borders[key];
      var selected = state.selectedBorder === key;
      return (
        '<button type="button" class="border-pill-card' + (selected ? ' selected' : '') + '" data-border="' + key + '">' +
        '  <span class="border-pill-name">' + (selected ? ico('check', 'ico-xs') : '') + b.shortName + '</span>' +
        '  <span class="border-pill-km">' + b.km + '</span>' +
        '  <span class="border-pill-time">' + b.time + '</span>' +
        '  <span class="border-pill-dots" aria-label="Calitate ' + b.qualityScore + ' din 5">' + buildQualityDotsHtml(b.qualityScore) + '</span>' +
        '</button>'
      );
    }).join('') + '</div>';

    var active = DATA.borders[state.selectedBorder] || DATA.borders.sculeni;

    var primaryBtnHref = getNavLink(active.mapsUrl, DATA.accommodation.wazeUrl);
    var primaryBtnHtml = getNavHtml(
      ico('map', 'ico-sm') + ' Traseu Maps',
      ico('navigation', 'ico-sm') + ' Navighează Waze'
    );
    var secondaryBtnHref = state.navApp === 'waze' ? active.mapsUrl : active.wazeBorderUrl;
    var secondaryBtnHtml = state.navApp === 'waze'
      ? ico('map', 'ico-sm') + ' Google Maps'
      : ico('navigation', 'ico-sm') + ' Waze Vamă';
    var secondaryBtnCls = state.navApp === 'waze' ? 'btn-soft' : 'btn-waze';
    var activeBadgeIcon = active.badgeIcon ? ico(active.badgeIcon, 'ico-xs') : '';

    detailEl.innerHTML =
      '<div class="card card-featured">' +
      '  <div class="tag-row">' +
      '    <span class="tag ' + active.badgeClass + '">' + activeBadgeIcon + ' ' + active.badge + '</span>' +
      '    <span class="tag tag-blue">Dus · 4 ianuarie</span>' +
      '  </div>' +
      '  <h3 style="margin:0; font-size:16.5px;">' + active.name + '</h3>' +
      '  <div class="route-summary-strip">' +
      '    <div class="route-kpi"><span class="route-kpi-val">' + active.km + '</span><span class="route-kpi-lbl">Distanță</span></div>' +
      '    <div class="route-kpi"><span class="route-kpi-val">' + active.time + '</span><span class="route-kpi-lbl">Condus*</span></div>' +
      '    <div class="route-kpi"><span class="route-kpi-val">' + active.qualityScore + ' / 5</span><span class="route-kpi-lbl">' + active.qualityLabel + '</span></div>' +
      '  </div>' +
      '  ' + buildRouteTimelineHtml(active.steps) +
      '  <div class="callout callout-amber" style="margin-bottom:12px;">' +
      '    <span class="callout-title">' + ico('alert', 'ico-sm') + ' Atenție pe traseu</span>' +
      '    ' + active.warning +
      '  </div>' +
      '  <div class="btn-row">' +
      '    <a class="btn btn-primary btn-sm" target="_blank" rel="noopener" href="' + primaryBtnHref + '">' + primaryBtnHtml + '</a>' +
      '    <a class="btn ' + secondaryBtnCls + ' btn-sm" target="_blank" rel="noopener" href="' + secondaryBtnHref + '">' + secondaryBtnHtml + '</a>' +
      '  </div>' +
      '  <p class="muted-text" style="margin:8px 0 0; font-size:11.5px; text-align:center;">*Durată estimată fără timpul petrecut în vamă.</p>' +
      '</div>';

    selectorEl.querySelectorAll('.border-pill-card').forEach(function (card) {
      card.addEventListener('click', function () {
        state.selectedBorder = card.getAttribute('data-border');
        saveState();
        renderBorderSection();
        updateHeroAndAccommodationLinks();
        showToast('Vamă selectată: ' + DATA.borders[state.selectedBorder].name);
      });
    });
  }

  /* ------------------------------------------------------------------------
     7. Tab 3 & Tab 4: Place & Restaurant Cards (Custom Add, Visited at Bottom)
     ------------------------------------------------------------------------ */
  function buildCustomNavLinks(name, locationText) {
    const raw = (locationText || '').trim();
    const isUrl = /^https?:\/\//i.test(raw);
    const query = encodeURIComponent(isUrl ? name + ' Bucovina' : (raw ? name + ', ' + raw : name + ', Bucovina, Romania'));
    return {
      mapsDir: isUrl ? raw : 'https://www.google.com/maps/search/?api=1&query=' + query,
      wazeUrl: 'https://www.waze.com/ul?q=' + query + '&navigate=yes'
    };
  }

  function mapCustomPlaceToItem(cp) {
    var links = buildCustomNavLinks(cp.name, cp.location);
    var catTag = cp.category === 'home'
      ? { text: '6 ian. (Spre casă)', cls: 'tag-blue', icon: 'home' }
      : { text: '4–5 ian. (Zonă)', cls: 'tag-green', icon: 'trees' };
    return {
      id: cp.id,
      category: cp.category || 'nearby',
      isCustom: true,
      icon: 'pin',
      name: escapeHtml(cp.name),
      distance: 'Adăugat de tine',
      direction: cp.location && !/^https?:\/\//i.test(cp.location.trim())
        ? escapeHtml(cp.location.trim())
        : 'Locație personalizată',
      description: cp.note ? escapeHtml(cp.note) : 'Locație adăugată manual în ghidul vostru.',
      meta: 'Salvat local în telefon',
      tags: [{ text: 'Adăugat', cls: 'tag-purple', icon: 'sparkles' }, catTag],
      mapsDir: links.mapsDir,
      wazeUrl: links.wazeUrl
    };
  }

  function mapCustomFoodToItem(cf) {
    var links = buildCustomNavLinks(cf.name, cf.location);
    return {
      id: cf.id,
      isCustom: true,
      icon: 'utensils',
      name: escapeHtml(cf.name),
      distance: 'Adăugat de tine',
      direction: cf.location && !/^https?:\/\//i.test(cf.location.trim())
        ? escapeHtml(cf.location.trim())
        : 'Loc de mâncat adăugat',
      description: cf.note ? escapeHtml(cf.note) : 'Restaurant / cafenea adăugată manual în lista voastră.',
      meta: 'Salvat local în telefon',
      tags: [{ text: 'Adăugat', cls: 'tag-purple', icon: 'sparkles' }],
      mapsDir: links.mapsDir,
      wazeUrl: links.wazeUrl
    };
  }

  function buildPlaceCardHtml(item, customType) {
    var isFav = !!state.favorites[item.id];
    var isVisited = !!state.visited[item.id];

    var cardClasses = ['place-card'];
    if (item.highlight) cardClasses.push('is-highlight');
    if (item.warning) cardClasses.push('is-warning');
    if (isVisited) cardClasses.push('is-visited');

    var tagsHtml = (item.tags || []).map(function (t) {
      var tIco = t.icon ? ico(t.icon, 'ico-xs') : '';
      return '<span class="tag ' + t.cls + '">' + tIco + ' ' + t.text + '</span>';
    }).join('');

    if (isVisited) {
      tagsHtml = '<span class="tag tag-green">' + ico('check', 'ico-xs') + ' Vizitat</span>' + tagsHtml;
    }

    var wazeHref = item.wazeUrl || getWazeUrl(item.lat, item.lng, item.name);
    var primaryHref = getNavLink(item.mapsDir, wazeHref);
    var primaryHtml = getNavHtml(
      ico('compass', 'ico-sm') + ' Traseu Maps',
      ico('navigation', 'ico-sm') + ' Waze'
    );
    var altHref = state.navApp === 'waze' ? item.mapsDir : wazeHref;
    var altHtml = state.navApp === 'waze'
      ? ico('map', 'ico-sm') + ' Maps'
      : ico('navigation', 'ico-sm') + ' Waze';
    var altCls = state.navApp === 'waze' ? 'btn-soft' : 'btn-waze';

    var deleteBtnHtml = item.isCustom
      ? '<button type="button" class="mini-toggle" data-delete-custom="' + customType + '" data-id="' + item.id + '" aria-label="Șterge" title="Șterge" style="color:var(--danger);">' + ico('trash', 'ico-sm') + '</button>'
      : '';

    return (
      '<article class="' + cardClasses.join(' ') + '" data-item-id="' + item.id + '">' +
      (tagsHtml ? '<div class="tag-row">' + tagsHtml + '</div>' : '') +
      '  <div class="place-top">' +
      '    <h3 class="place-title">' + ico(item.icon || 'pin') + ' <span>' + item.name + '</span></h3>' +
      '    <div class="place-quick-actions">' +
      '      <button type="button" class="mini-toggle ' + (isFav ? 'fav-active' : '') + '" data-action="fav" data-id="' + item.id + '" aria-label="Salvează la favorite" title="Favorit">' + ico(isFav ? 'star-fill' : 'star', 'ico-sm') + '</button>' +
      '      <button type="button" class="mini-toggle ' + (isVisited ? 'visited-active' : '') + '" data-action="visited" data-id="' + item.id + '" aria-label="Marchează ca vizitat" title="Vizitat">' + ico('check', 'ico-sm') + '</button>' +
      '      ' + deleteBtnHtml +
      '    </div>' +
      '  </div>' +
      '  <div class="place-submeta">' +
      '    <span class="dist-pill">' + item.distance + '</span>' +
      '    <span class="dir-text">' + ico('compass', 'ico-xs') + ' ' + item.direction + '</span>' +
      '  </div>' +
      '  <p class="place-desc">' + item.description + '</p>' +
      '  <div class="place-info-bar">' + item.meta + '</div>' +
      '  <div class="btn-row">' +
      '    <a class="btn btn-primary btn-sm" target="_blank" rel="noopener" href="' + primaryHref + '">' + primaryHtml + '</a>' +
      '    <a class="btn ' + altCls + ' btn-sm" target="_blank" rel="noopener" href="' + altHref + '">' + altHtml + '</a>' +
      '  </div>' +
      '</article>'
    );
  }

  function renderPlaces() {
    var listEl = document.getElementById('placesList');
    if (!listEl) return;

    var customItems = state.customPlaces.map(mapCustomPlaceToItem);
    var allPlaces = DATA.places.concat(customItems);
    var filter = state.placesFilter || 'all';

    var counts = {
      all: allPlaces.length,
      nearby: allPlaces.filter(function (p) { return p.category === 'nearby'; }).length,
      home: allPlaces.filter(function (p) { return p.category === 'home'; }).length,
      added: customItems.length,
      fav: allPlaces.filter(function (p) { return !!state.favorites[p.id]; }).length,
      visited: allPlaces.filter(function (p) { return !!state.visited[p.id]; }).length
    };

    var chipsMeta = {
      all: { icon: '', label: 'Toate' },
      nearby: { icon: 'trees', label: '4–5 ian.' },
      home: { icon: 'home', label: '6 ian.' },
      added: { icon: 'sparkles', label: 'Adăugate' },
      fav: { icon: 'star', label: 'Favorite' },
      visited: { icon: 'check', label: 'Vizitate' }
    };

    document.querySelectorAll('#placesFilterBar .chip').forEach(function (chip) {
      var f = chip.getAttribute('data-filter');
      if (!chipsMeta[f]) return;
      chip.classList.toggle('active', f === filter);
      var iconPart = chipsMeta[f].icon ? ico(chipsMeta[f].icon, 'ico-xs') + ' ' : '';
      chip.innerHTML = iconPart + chipsMeta[f].label + ' <span class="chip-count">(' + counts[f] + ')</span>';
    });

    var filtered = allPlaces.filter(function (p) {
      if (filter === 'nearby') return p.category === 'nearby';
      if (filter === 'home') return p.category === 'home';
      if (filter === 'added') return !!p.isCustom;
      if (filter === 'fav') return !!state.favorites[p.id];
      if (filter === 'visited') return !!state.visited[p.id];
      return true;
    });

    // Locațiile vizitate merg automat la finalul listei
    filtered.sort(function (a, b) {
      var av = state.visited[a.id] ? 1 : 0;
      var bv = state.visited[b.id] ? 1 : 0;
      return av - bv;
    });

    if (filtered.length === 0) {
      var emptyMsg = 'Nu există locații în această categorie.';
      if (filter === 'fav') emptyMsg = 'Nu ai adăugat încă locații la favorite. Apasă pe stea pe orice loc care vă place!';
      else if (filter === 'visited') emptyMsg = 'Nu ați marcat încă nicio locație ca vizitată. Apasă pe bifă după ce ajungeți acolo!';
      else if (filter === 'added') emptyMsg = 'Nu ai adăugat încă locații proprii. Apasă pe „Adaugă” sus!';
      listEl.innerHTML = '<div class="empty-state">' + emptyMsg + '</div>';
      return;
    }

    listEl.innerHTML = filtered.map(function (p) {
      return buildPlaceCardHtml(p, 'place');
    }).join('');
  }

  function renderRestaurants() {
    var listEl = document.getElementById('restaurantsList');
    if (!listEl) return;

    var tab = state.foodTab === 'added' ? 'added' : 'recommended';
    var customFoods = state.customRestaurants.map(mapCustomFoodToItem);

    document.querySelectorAll('#foodTabControl .seg-btn').forEach(function (btn) {
      var key = btn.getAttribute('data-food-tab');
      btn.classList.toggle('active', key === tab);
      if (key === 'recommended') {
        btn.innerHTML = ico('star', 'ico-sm') + ' Recomandate (' + DATA.restaurants.length + ')';
      } else {
        btn.innerHTML = ico('sparkles', 'ico-sm') + ' Adăugate (' + customFoods.length + ')';
      }
    });

    var items = tab === 'added' ? customFoods.slice() : DATA.restaurants.slice();

    items.sort(function (a, b) {
      var av = state.visited[a.id] ? 1 : 0;
      var bv = state.visited[b.id] ? 1 : 0;
      return av - bv;
    });

    if (items.length === 0) {
      listEl.innerHTML = '<div class="empty-state">Nu ai adăugat încă restaurante sau cafenele. Apasă pe „Adaugă” sus!</div>';
      return;
    }

    listEl.innerHTML = items.map(function (r) {
      return buildPlaceCardHtml(r, 'food');
    }).join('');
  }

  // Filter chips click (Locații)
  document.querySelectorAll('#placesFilterBar .chip').forEach(function (chip) {
    chip.addEventListener('click', function () {
      state.placesFilter = chip.getAttribute('data-filter');
      saveState();
      renderPlaces();
    });
  });

  // Food tabs click (Recomandate / Adăugate)
  document.querySelectorAll('#foodTabControl .seg-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      state.foodTab = btn.getAttribute('data-food-tab');
      saveState();
      renderRestaurants();
    });
  });

  // Add Place Form
  var addPlaceForm = document.getElementById('addPlaceForm');
  var toggleAddPlaceBtn = document.getElementById('toggleAddPlaceBtn');
  var cancelAddPlaceBtn = document.getElementById('cancelAddPlaceBtn');
  var newPlaceCategory = 'nearby';

  if (toggleAddPlaceBtn && addPlaceForm) {
    toggleAddPlaceBtn.addEventListener('click', function () {
      var isOpen = addPlaceForm.style.display !== 'none';
      addPlaceForm.style.display = isOpen ? 'none' : 'block';
      if (!isOpen) {
        var inp = document.getElementById('newPlaceName');
        if (inp) inp.focus();
      }
    });
  }

  if (cancelAddPlaceBtn && addPlaceForm) {
    cancelAddPlaceBtn.addEventListener('click', function () {
      addPlaceForm.style.display = 'none';
    });
  }

  document.querySelectorAll('#newPlaceCatControl .seg-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      newPlaceCategory = btn.getAttribute('data-new-cat');
      document.querySelectorAll('#newPlaceCatControl .seg-btn').forEach(function (b) {
        b.classList.toggle('active', b === btn);
      });
    });
  });

  if (addPlaceForm) {
    addPlaceForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var nameEl = document.getElementById('newPlaceName');
      var locEl = document.getElementById('newPlaceLocation');
      var noteEl = document.getElementById('newPlaceNote');
      var name = nameEl ? nameEl.value.trim() : '';
      if (!name) return;

      state.customPlaces.unshift({
        id: 'cplace_' + Date.now(),
        category: newPlaceCategory,
        name: name,
        location: locEl ? locEl.value.trim() : '',
        note: noteEl ? noteEl.value.trim() : ''
      });
      if (nameEl) nameEl.value = '';
      if (locEl) locEl.value = '';
      if (noteEl) noteEl.value = '';
      addPlaceForm.style.display = 'none';
      saveState();
      renderPlaces();
      showToast('Locație adăugată!');
    });
  }

  // Add Food Form
  var addFoodForm = document.getElementById('addFoodForm');
  var toggleAddFoodBtn = document.getElementById('toggleAddFoodBtn');
  var cancelAddFoodBtn = document.getElementById('cancelAddFoodBtn');

  if (toggleAddFoodBtn && addFoodForm) {
    toggleAddFoodBtn.addEventListener('click', function () {
      var isOpen = addFoodForm.style.display !== 'none';
      addFoodForm.style.display = isOpen ? 'none' : 'block';
      if (!isOpen) {
        var inp = document.getElementById('newFoodName');
        if (inp) inp.focus();
      }
    });
  }

  if (cancelAddFoodBtn && addFoodForm) {
    cancelAddFoodBtn.addEventListener('click', function () {
      addFoodForm.style.display = 'none';
    });
  }

  if (addFoodForm) {
    addFoodForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var nameEl = document.getElementById('newFoodName');
      var locEl = document.getElementById('newFoodLocation');
      var noteEl = document.getElementById('newFoodNote');
      var name = nameEl ? nameEl.value.trim() : '';
      if (!name) return;

      state.customRestaurants.unshift({
        id: 'cfood_' + Date.now(),
        name: name,
        location: locEl ? locEl.value.trim() : '',
        note: noteEl ? noteEl.value.trim() : ''
      });
      if (nameEl) nameEl.value = '';
      if (locEl) locEl.value = '';
      if (noteEl) noteEl.value = '';
      addFoodForm.style.display = 'none';
      state.foodTab = 'added';
      saveState();
      renderRestaurants();
      showToast('Adăugat la Mâncare → Adăugate');
    });
  }

  // Delegated click for Favorite, Visited & Delete Custom buttons
  document.addEventListener('click', function (e) {
    var delBtn = e.target.closest('[data-delete-custom]');
    if (delBtn) {
      var kind = delBtn.getAttribute('data-delete-custom');
      var delId = delBtn.getAttribute('data-id');
      if (kind === 'place') {
        state.customPlaces = state.customPlaces.filter(function (p) { return p.id !== delId; });
        delete state.favorites[delId];
        delete state.visited[delId];
        saveState();
        renderPlaces();
        showToast('Locație ștearsă');
      } else if (kind === 'food') {
        state.customRestaurants = state.customRestaurants.filter(function (f) { return f.id !== delId; });
        delete state.favorites[delId];
        delete state.visited[delId];
        saveState();
        renderRestaurants();
        showToast('Loc de mâncat șters');
      }
      return;
    }

    var toggleBtn = e.target.closest('.mini-toggle[data-action]');
    if (!toggleBtn) return;

    var action = toggleBtn.getAttribute('data-action');
    var id = toggleBtn.getAttribute('data-id');

    if (action === 'fav') {
      state.favorites[id] = !state.favorites[id];
      saveState();
      showToast(state.favorites[id] ? 'Salvat la favorite' : 'Scos din favorite');
    } else if (action === 'visited') {
      state.visited[id] = !state.visited[id];
      saveState();
      showToast(state.visited[id] ? 'Marcat vizitat (mutat la final)' : 'Demarcat ca vizitat');
    }

    renderPlaces();
    renderRestaurants();
  });

  /* ------------------------------------------------------------------------
     8. Tab 5: Collapsible Checklist (Documente / Mașină / Daniel / Nicoleta)
     ------------------------------------------------------------------------ */
  var CHECKLIST_META = {
    all: { icon: '', label: 'Toate', placeholder: 'Adaugă în checklist (Documente)...' },
    documente: { icon: 'file-text', label: 'Documente', placeholder: 'Adaugă document / esențial...' },
    masina: { icon: 'car', label: 'Mașină', placeholder: 'Adaugă pentru pregătirea mașinii...' },
    daniel: { icon: 'user', label: 'Daniel', placeholder: 'Adaugă în bagajul lui Daniel...' },
    nicoleta: { icon: 'user', label: 'Nicoleta', placeholder: 'Adaugă în bagajul Nicoletei...' }
  };

  var isChecklistOpen = false;
  var checklistAccordion = document.getElementById('checklistAccordion');
  var checklistToggleBtn = document.getElementById('checklistToggleBtn');
  var checklistBody = document.getElementById('checklistBody');

  function setChecklistOpen(open) {
    isChecklistOpen = !!open;
    if (checklistAccordion) checklistAccordion.classList.toggle('is-open', isChecklistOpen);
    if (checklistToggleBtn) checklistToggleBtn.setAttribute('aria-expanded', isChecklistOpen ? 'true' : 'false');
    if (checklistBody) checklistBody.style.display = isChecklistOpen ? 'block' : 'none';
    renderChecklist();
  }

  if (checklistToggleBtn) {
    checklistToggleBtn.addEventListener('click', function () {
      setChecklistOpen(!isChecklistOpen);
    });
  }

  function getCategoryShortLabel(cat) {
    if (cat === 'documente') return 'Documente';
    if (cat === 'daniel') return 'Daniel';
    if (cat === 'nicoleta') return 'Nicoleta';
    return 'Mașină';
  }

  function renderChecklist() {
    var container = document.getElementById('checklistContainer');
    var progressText = document.getElementById('checklistProgressText');
    var progressPercent = document.getElementById('checklistPercent');
    var progressFill = document.getElementById('checklistProgressFill');
    var summarySub = document.getElementById('checklistSummarySub');
    var tabBadge = document.getElementById('checklistTabBadge');
    var inputEl = document.getElementById('newChecklistInput');
    if (!container) return;

    var activeCat = state.checklistTab || 'daniel';
    if (!CHECKLIST_META[activeCat]) activeCat = 'daniel';

    var stats = {
      all: { done: 0, total: 0 },
      documente: { done: 0, total: 0 },
      masina: { done: 0, total: 0 },
      daniel: { done: 0, total: 0 },
      nicoleta: { done: 0, total: 0 }
    };

    DATA.checklistGroups.forEach(function (group) {
      var cat = group.category || 'masina';
      if (!stats[cat]) cat = 'masina';
      group.items.forEach(function (item) {
        var checked = !!state.checklist[item.id];
        stats.all.total++;
        stats[cat].total++;
        if (checked) {
          stats.all.done++;
          stats[cat].done++;
        }
      });
    });

    state.customChecklist.forEach(function (item) {
      var cat = item.category || 'documente';
      if (!stats[cat]) cat = 'documente';
      stats.all.total++;
      stats[cat].total++;
      if (item.done) {
        stats.all.done++;
        stats[cat].done++;
      }
    });

    document.querySelectorAll('#checklistFilterBar .cl-tab').forEach(function (btn) {
      var key = btn.getAttribute('data-cl-tab');
      if (!CHECKLIST_META[key]) return;
      btn.classList.toggle('active', key === activeCat);
      var iconName = CHECKLIST_META[key].icon || 'check-square';
      btn.innerHTML =
        '<span class="cl-tab-label">' + ico(iconName, 'ico-sm') + ' ' + CHECKLIST_META[key].label + '</span>' +
        '<span class="cl-tab-count">' + stats[key].done + '/' + stats[key].total + '</span>';
    });

    if (inputEl) {
      inputEl.placeholder = CHECKLIST_META[activeCat].placeholder;
    }

    var html = '';
    DATA.checklistGroups.forEach(function (group) {
      var cat = group.category || 'masina';
      if (activeCat !== 'all' && cat !== activeCat) return;

      html += '<div class="check-group-title">' + ico(group.icon || 'check-square', 'ico-xs') + ' ' + group.title + '</div>';
      group.items.forEach(function (item) {
        var checked = !!state.checklist[item.id];
        html +=
          '<label class="check-item' + (checked ? ' done' : '') + '">' +
          '  <input type="checkbox" data-check-id="' + item.id + '"' + (checked ? ' checked' : '') + ' />' +
          '  <span class="check-body">' +
          '    <span class="check-main">' + escapeHtml(item.text) + '</span>' +
          (item.sub ? '<span class="check-sub">' + escapeHtml(item.sub) + '</span>' : '') +
          '  </span>' +
          '</label>';
      });
    });

    var visibleCustom = state.customChecklist.filter(function (item) {
      var cat = item.category || 'documente';
      return activeCat === 'all' || cat === activeCat;
    });

    if (visibleCustom.length > 0) {
      html += '<div class="check-group-title">' + ico('sparkles', 'ico-xs') + ' Adăugate de voi</div>';
      visibleCustom.forEach(function (item) {
        var cat = item.category || 'documente';
        var catBadge = activeCat === 'all'
          ? '<span class="check-cat-tag">' + getCategoryShortLabel(cat) + '</span>'
          : '';
        html +=
          '<div class="check-item' + (item.done ? ' done' : '') + '">' +
          '  <input type="checkbox" data-custom-id="' + item.id + '"' + (item.done ? ' checked' : '') + ' />' +
          '  <span class="check-body">' +
          '    <span class="check-main">' + escapeHtml(item.text) + catBadge + '</span>' +
          '  </span>' +
          '  <button type="button" class="check-del" data-del-custom="' + item.id + '" aria-label="Șterge">' + ico('x', 'ico-sm') + '</button>' +
          '</div>';
      });
    }

    container.innerHTML = html;

    var cur = stats[activeCat];
    var pct = cur.total ? Math.round((cur.done / cur.total) * 100) : 0;
    var allPct = stats.all.total ? Math.round((stats.all.done / stats.all.total) * 100) : 0;
    var labelPrefix = activeCat === 'all' ? 'Total: ' : getCategoryShortLabel(activeCat) + ': ';
    if (progressText) progressText.textContent = labelPrefix + cur.done + ' / ' + cur.total + ' pregătite';
    if (progressPercent) progressPercent.textContent = pct + '%';
    if (progressFill) progressFill.style.width = (isChecklistOpen ? pct : allPct) + '%';

    if (summarySub) {
      summarySub.textContent =
        stats.all.done + ' / ' + stats.all.total + ' pregătite (' + allPct + '%) · ' +
        (isChecklistOpen ? 'Apasă pentru a închide' : 'Apasă pentru a deschide');
    }

    var remaining = stats.all.total - stats.all.done;
    if (tabBadge) {
      tabBadge.textContent = remaining;
      tabBadge.classList.toggle('hidden', remaining <= 0);
    }
  }

  document.querySelectorAll('#checklistFilterBar .cl-tab').forEach(function (btn) {
    btn.addEventListener('click', function () {
      state.checklistTab = btn.getAttribute('data-cl-tab');
      saveState();
      renderChecklist();
    });
  });

  var checklistContainer = document.getElementById('checklistContainer');
  if (checklistContainer) {
    checklistContainer.addEventListener('change', function (e) {
      var cb = e.target;
      if (cb.type !== 'checkbox') return;

      var defaultId = cb.getAttribute('data-check-id');
      var customId = cb.getAttribute('data-custom-id');

      if (defaultId) {
        state.checklist[defaultId] = cb.checked;
      } else if (customId) {
        var found = state.customChecklist.find(function (i) { return i.id === customId; });
        if (found) found.done = cb.checked;
      }
      saveState();
      renderChecklist();
    });

    checklistContainer.addEventListener('click', function (e) {
      var delBtn = e.target.closest('[data-del-custom]');
      if (!delBtn) return;
      var id = delBtn.getAttribute('data-del-custom');
      state.customChecklist = state.customChecklist.filter(function (i) { return i.id !== id; });
      saveState();
      renderChecklist();
      showToast('Element șters din checklist');
    });
  }

  var addChecklistForm = document.getElementById('addChecklistForm');
  var newChecklistInput = document.getElementById('newChecklistInput');
  if (addChecklistForm && newChecklistInput) {
    addChecklistForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var text = newChecklistInput.value.trim();
      if (!text) return;
      var targetCat = state.checklistTab === 'all' ? 'documente' : state.checklistTab;
      state.customChecklist.push({
        id: 'custom_' + Date.now(),
        text: text,
        category: targetCat,
        done: false
      });
      newChecklistInput.value = '';
      saveState();
      renderChecklist();
      showToast('Adăugat la ' + getCategoryShortLabel(targetCat));
    });
  }

  var resetChecklistBtn = document.getElementById('resetChecklistBtn');
  if (resetChecklistBtn) {
    resetChecklistBtn.addEventListener('click', function () {
      var activeCat = state.checklistTab || 'all';
      if (activeCat === 'all') {
        state.checklist = {};
        state.customChecklist.forEach(function (i) { i.done = false; });
        showToast('Tot checklist-ul a fost resetat');
      } else {
        DATA.checklistGroups.forEach(function (g) {
          if ((g.category || 'masina') === activeCat) {
            g.items.forEach(function (it) { delete state.checklist[it.id]; });
          }
        });
        state.customChecklist.forEach(function (i) {
          if ((i.category || 'documente') === activeCat) i.done = false;
        });
        showToast('Checklist resetat: ' + getCategoryShortLabel(activeCat));
      }
      saveState();
      renderChecklist();
    });
  }

  /* ------------------------------------------------------------------------
     9. Offline Currency Converter (RON <-> MDL cu inversare)
     ------------------------------------------------------------------------ */
  var convLeft = document.getElementById('convLeft');
  var convRight = document.getElementById('convRight');
  var convLeftLabel = document.getElementById('convLeftLabel');
  var convRightLabel = document.getElementById('convRightLabel');
  var convSwapBtn = document.getElementById('convSwapBtn');
  var converterTitle = document.getElementById('converterTitle');
  var convRate = document.getElementById('convRate');

  function formatMoney(num) {
    if (isNaN(num) || !isFinite(num)) return '';
    return Number(num.toFixed(2)).toString();
  }

  function convertLeftToRight(leftVal, rate) {
    if (isNaN(leftVal)) return '';
    return state.convInverted ? formatMoney(leftVal / rate) : formatMoney(leftVal * rate);
  }

  function convertRightToLeft(rightVal, rate) {
    if (isNaN(rightVal)) return '';
    return state.convInverted ? formatMoney(rightVal * rate) : formatMoney(rightVal / rate);
  }

  function syncConverterInputs() {
    if (!convLeft || !convRight || !convRate) return;
    var rate = parseFloat(state.exchangeRate) || 3.95;
    convRate.value = rate;

    if (state.convInverted) {
      if (converterTitle) converterTitle.innerHTML = ico('arrow-left-right') + ' Calculator MDL → RON';
      if (convLeftLabel) convLeftLabel.textContent = 'MDL (Moldova)';
      if (convRightLabel) convRightLabel.textContent = 'RON (România)';
      convLeft.placeholder = '500';
      convRight.placeholder = '126.58';
    } else {
      if (converterTitle) converterTitle.innerHTML = ico('arrow-left-right') + ' Calculator RON → MDL';
      if (convLeftLabel) convLeftLabel.textContent = 'RON (România)';
      if (convRightLabel) convRightLabel.textContent = 'MDL (Moldova)';
      convLeft.placeholder = '100';
      convRight.placeholder = '395';
    }

    convLeft.value = state.lastConvInput !== undefined ? state.lastConvInput : '100';
    convRight.value = convertLeftToRight(parseFloat(convLeft.value), rate);
  }

  function initConverter() {
    if (!convLeft || !convRight || !convRate) return;
    syncConverterInputs();

    convLeft.addEventListener('input', function () {
      var r = parseFloat(convRate.value) || 3.95;
      state.lastConvInput = convLeft.value;
      convRight.value = convertLeftToRight(parseFloat(convLeft.value), r);
      saveState();
    });

    convRight.addEventListener('input', function () {
      var r = parseFloat(convRate.value) || 3.95;
      convLeft.value = convertRightToLeft(parseFloat(convRight.value), r);
      state.lastConvInput = convLeft.value;
      saveState();
    });

    convRate.addEventListener('input', function () {
      var r = parseFloat(convRate.value);
      if (!isNaN(r) && r > 0) {
        state.exchangeRate = r;
        convRight.value = convertLeftToRight(parseFloat(convLeft.value), r);
        saveState();
        updateFuelCalculator();
      }
    });

    if (convSwapBtn) {
      convSwapBtn.addEventListener('click', function () {
        var prevRight = convRight.value;
        state.convInverted = !state.convInverted;
        if (prevRight !== '') {
          state.lastConvInput = prevRight;
        }
        saveState();
        syncConverterInputs();
        showToast(state.convInverted ? 'Inversat: MDL → RON' : 'Normal: RON → MDL');
      });
    }
  }

  /* ------------------------------------------------------------------------
     9b. Offline Fuel Calculator (litri + cost în RON & MDL)
     ------------------------------------------------------------------------ */
  var fuelAccordion = document.getElementById('fuelAccordion');
  var fuelToggleBtn = document.getElementById('fuelToggleBtn');
  var fuelBody = document.getElementById('fuelBody');
  var fuelSummarySub = document.getElementById('fuelSummarySub');
  var fuelDistanceEl = document.getElementById('fuelDistance');
  var fuelConsumptionEl = document.getElementById('fuelConsumption');
  var fuelPriceEl = document.getElementById('fuelPrice');
  var fuelPriceLabel = document.getElementById('fuelPriceLabel');
  var fuelResLiters = document.getElementById('fuelResLiters');
  var fuelResRon = document.getElementById('fuelResRon');
  var fuelResMdl = document.getElementById('fuelResMdl');
  var fuelPer100 = document.getElementById('fuelPer100');
  var isFuelOpen = false;

  function setFuelOpen(open) {
    isFuelOpen = !!open;
    if (fuelAccordion) fuelAccordion.classList.toggle('is-open', isFuelOpen);
    if (fuelToggleBtn) fuelToggleBtn.setAttribute('aria-expanded', isFuelOpen ? 'true' : 'false');
    if (fuelBody) fuelBody.style.display = isFuelOpen ? 'block' : 'none';
    updateFuelCalculator();
  }

  if (fuelToggleBtn) {
    fuelToggleBtn.addEventListener('click', function () {
      setFuelOpen(!isFuelOpen);
    });
  }

  function syncFuelInputs() {
    if (!fuelDistanceEl || !fuelConsumptionEl || !fuelPriceEl) return;
    fuelDistanceEl.value = state.fuelDistance !== undefined ? state.fuelDistance : '780';
    fuelConsumptionEl.value = state.fuelConsumption !== undefined ? state.fuelConsumption : '6.5';
    fuelPriceEl.value = state.fuelPrice !== undefined ? state.fuelPrice : '7.50';
    updateFuelCalculator();
  }

  function updateFuelCalculator() {
    if (!fuelDistanceEl || !fuelConsumptionEl || !fuelPriceEl) return;
    var dist = parseFloat(fuelDistanceEl.value);
    var cons = parseFloat(fuelConsumptionEl.value);
    var price = parseFloat(fuelPriceEl.value);
    var rate = parseFloat(state.exchangeRate) || 3.95;
    var curr = state.fuelCurrency === 'MDL' ? 'MDL' : 'RON';

    if (fuelPriceLabel) {
      fuelPriceLabel.textContent = 'Preț carburant (' + curr + ' / L)';
    }

    document.querySelectorAll('#fuelCurrencyControl .seg-btn').forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-fcurr') === curr);
    });

    document.querySelectorAll('#fuelPresets .chip').forEach(function (chip) {
      chip.classList.toggle('active', chip.getAttribute('data-km') === String(fuelDistanceEl.value).trim());
    });

    if (isNaN(dist) || isNaN(cons) || isNaN(price) || dist < 0 || cons < 0 || price < 0) {
      if (fuelResLiters) fuelResLiters.textContent = '—';
      if (fuelResRon) fuelResRon.textContent = '—';
      if (fuelResMdl) fuelResMdl.textContent = '—';
      if (fuelPer100) fuelPer100.textContent = 'Introdu distanța, consumul și prețul pe litru.';
      if (fuelSummarySub) fuelSummarySub.textContent = 'Apasă pentru a calcula costul drumului';
      return;
    }

    var liters = (dist * cons) / 100;
    var costRon = curr === 'RON' ? liters * price : (liters * price) / rate;
    var costMdl = curr === 'MDL' ? liters * price : (liters * price) * rate;
    var per100Ron = curr === 'RON' ? cons * price : (cons * price) / rate;
    var per100Mdl = curr === 'MDL' ? cons * price : (cons * price) * rate;

    var litersText = liters.toFixed(1) + ' L';
    var ronText = Math.round(costRon) + ' RON';
    var mdlText = Math.round(costMdl) + ' MDL';

    if (fuelResLiters) fuelResLiters.textContent = litersText;
    if (fuelResRon) fuelResRon.textContent = ronText;
    if (fuelResMdl) fuelResMdl.textContent = mdlText;
    if (fuelPer100) {
      fuelPer100.textContent = '~' + per100Ron.toFixed(1) + ' RON (~' + Math.round(per100Mdl) + ' MDL) / 100 km';
    }
    if (fuelSummarySub) {
      fuelSummarySub.textContent = Math.round(dist) + ' km · ~' + litersText + ' · ' + ronText + ' (' + mdlText + ')';
    }
  }

  function initFuelCalculator() {
    if (!fuelDistanceEl || !fuelConsumptionEl || !fuelPriceEl) return;
    syncFuelInputs();

    fuelDistanceEl.addEventListener('input', function () {
      state.fuelDistance = fuelDistanceEl.value;
      saveState();
      updateFuelCalculator();
    });

    fuelConsumptionEl.addEventListener('input', function () {
      state.fuelConsumption = fuelConsumptionEl.value;
      saveState();
      updateFuelCalculator();
    });

    fuelPriceEl.addEventListener('input', function () {
      state.fuelPrice = fuelPriceEl.value;
      saveState();
      updateFuelCalculator();
    });

    document.querySelectorAll('#fuelPresets .chip').forEach(function (chip) {
      chip.addEventListener('click', function () {
        var km = chip.getAttribute('data-km');
        fuelDistanceEl.value = km;
        state.fuelDistance = km;
        saveState();
        updateFuelCalculator();
      });
    });

    document.querySelectorAll('#fuelCurrencyControl .seg-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var nextCurr = btn.getAttribute('data-fcurr');
        if (nextCurr === state.fuelCurrency) return;
        var rate = parseFloat(state.exchangeRate) || 3.95;
        var curPrice = parseFloat(fuelPriceEl.value);
        if (!isNaN(curPrice) && curPrice > 0) {
          var converted = nextCurr === 'MDL' ? curPrice * rate : curPrice / rate;
          fuelPriceEl.value = converted.toFixed(2);
          state.fuelPrice = fuelPriceEl.value;
        }
        state.fuelCurrency = nextCurr;
        saveState();
        updateFuelCalculator();
        showToast('Preț carburant în ' + nextCurr + ' / L');
      });
    });
  }

  /* ------------------------------------------------------------------------
     10. Settings Controls
     ------------------------------------------------------------------------ */
  function toggleDrivingMode(nextState) {
    state.drivingMode = typeof nextState === 'boolean' ? nextState : !state.drivingMode;
    saveState();
    applyPreferences();
    showToast(state.drivingMode ? 'Mod condus activat (butoane mari)' : 'Mod condus dezactivat');
  }

  if (quickDrivingBtn) {
    quickDrivingBtn.addEventListener('click', function () {
      toggleDrivingMode();
    });
  }

  if (exitDrivingBtn) {
    exitDrivingBtn.addEventListener('click', function () {
      toggleDrivingMode(false);
    });
  }

  if (settingDriving) {
    settingDriving.addEventListener('change', function () {
      toggleDrivingMode(settingDriving.checked);
    });
  }

  if (quickThemeBtn) {
    quickThemeBtn.addEventListener('click', function () {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
      saveState();
      applyPreferences();
      showToast(state.theme === 'dark' ? 'Mod noapte activat' : 'Mod zi activat');
    });
  }

  if (settingDark) {
    settingDark.addEventListener('change', function () {
      state.theme = settingDark.checked ? 'dark' : 'light';
      saveState();
      applyPreferences();
    });
  }

  if (settingLargeFont) {
    settingLargeFont.addEventListener('change', function () {
      state.fontSize = settingLargeFont.checked ? 'large' : 'normal';
      saveState();
      applyPreferences();
      showToast(state.fontSize === 'large' ? 'Text mărit activat' : 'Text normal activat');
    });
  }

  document.querySelectorAll('#settingNavApp .seg-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      state.navApp = btn.getAttribute('data-nav');
      saveState();
      applyPreferences();
      renderBorderSection();
      renderPlaces();
      renderRestaurants();
      showToast('Navigație implicită: ' + (state.navApp === 'waze' ? 'Waze' : 'Google Maps'));
    });
  });

  var resetAllBtn = document.getElementById('resetAllBtn');
  if (resetAllBtn) {
    resetAllBtn.addEventListener('click', function () {
      if (!window.confirm('Sigur vrei să resetezi toate setările, favoritele, notițele și checklist-ul?')) {
        return;
      }
      try {
        localStorage.removeItem(STORAGE_KEY);
        localStorage.removeItem('gemenea_theme');
        localStorage.removeItem('gemenea_checklist_v1');
      } catch (e) {}
      state = Object.assign({}, DEFAULT_STATE, {
        favorites: {},
        visited: {},
        checklist: {},
        customChecklist: [],
        customPlaces: [],
        customRestaurants: []
      });
      if (tripNotesEl) tripNotesEl.value = '';
      setChecklistOpen(false);
      setFuelOpen(false);
      applyPreferences();
      renderPlanItinerary();
      renderDirectionView();
      renderBorderSection();
      renderPlaces();
      renderRestaurants();
      renderChecklist();
      syncConverterInputs();
      syncFuelInputs();
      setActiveTab('plan');
      showToast('Toate datele au fost resetate');
    });
  }

  /* ------------------------------------------------------------------------
     11. PWA Offline Registration & Install Prompt
     ------------------------------------------------------------------------ */
  var pwaStatusText = document.getElementById('pwaStatusText');
  var pwaInstallBtn = document.getElementById('pwaInstallBtn');
  var deferredInstallPrompt = null;

  function initPwa() {
    var isWebProtocol = location.protocol === 'https:' || location.protocol === 'http:';
    var isStandalone = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true;

    if (isStandalone && pwaStatusText) {
      pwaStatusText.textContent = 'Rulată ca aplicație instalată (offline gata)';
    }

    if ('serviceWorker' in navigator && isWebProtocol) {
      navigator.serviceWorker.register('./sw.js').then(function () {
        if (pwaStatusText && !isStandalone) {
          pwaStatusText.textContent = 'Cache offline activ! Pe iPhone: Share → Adaugă la ecranul principal.';
        }
      }).catch(function () {
        if (pwaStatusText) {
          pwaStatusText.textContent = 'Cache offline indisponibil în acest browser.';
        }
      });
    } else if (pwaStatusText && !isStandalone) {
      pwaStatusText.textContent = 'Deschisă local (file://). Pentru instalare PWA pe ecran, găzduiește folderul pe HTTPS (ex: GitHub Pages).';
    }

    window.addEventListener('beforeinstallprompt', function (e) {
      e.preventDefault();
      deferredInstallPrompt = e;
      if (pwaInstallBtn) {
        pwaInstallBtn.style.display = 'inline-flex';
      }
      if (pwaStatusText) {
        pwaStatusText.textContent = 'Gata de instalat ca aplicație offline pe telefon!';
      }
    });

    if (pwaInstallBtn) {
      pwaInstallBtn.addEventListener('click', function () {
        if (!deferredInstallPrompt) return;
        deferredInstallPrompt.prompt();
        deferredInstallPrompt.userChoice.then(function (choice) {
          if (choice.outcome === 'accepted') {
            showToast('Aplicația a fost instalată!');
            pwaInstallBtn.style.display = 'none';
          }
          deferredInstallPrompt = null;
        });
      });
    }

    window.addEventListener('appinstalled', function () {
      if (pwaInstallBtn) pwaInstallBtn.style.display = 'none';
      if (pwaStatusText) pwaStatusText.textContent = 'Instalată pe telefon — 100% disponibilă offline!';
    });
  }

  /* ------------------------------------------------------------------------
     12. Back to Top Button
     ------------------------------------------------------------------------ */
  var backToTopBtn = document.getElementById('backToTop');
  if (backToTopBtn) {
    window.addEventListener('scroll', function () {
      var y = window.pageYOffset || document.documentElement.scrollTop || 0;
      backToTopBtn.classList.toggle('visible', y > 260);
    }, { passive: true });

    backToTopBtn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ------------------------------------------------------------------------
     13. Initial Render
     ------------------------------------------------------------------------ */
  applyPreferences();
  updateTripStatusBadge();
  renderPlanItinerary();
  renderDirectionView();
  renderBorderSection();
  renderPlaces();
  renderRestaurants();
  renderChecklist();
  initConverter();
  initFuelCalculator();
  initPwa();
  setActiveTab(state.activeTab, true);
})();
