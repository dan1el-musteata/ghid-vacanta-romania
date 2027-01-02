// Tab Plan: hero, itinerary, accommodation & notes

(() => {
  'use strict';

  const App = window.TripApp;

  const DAY_KEYS = ['1', '2', '3'];
  const NOTES_DEBOUNCE_MS = 350;
  const MS_PER_DAY = 86400000;
  const TRIP_START = new Date(2027, 0, 4);
  const TRIP_END = new Date(2027, 0, 6, 23, 59, 59);

  const tripStatusBadge = document.getElementById('tripStatusBadge');
  const heroStatKm = document.getElementById('heroStatKm');
  const heroStatTime = document.getElementById('heroStatTime');
  const heroNavBtn = document.getElementById('heroNavBtn');
  const heroWazeBtn = document.getElementById('heroWazeBtn');
  const drivingNavBtn = document.getElementById('drivingNavBtn');
  const stayMapsBtn = document.getElementById('stayMapsBtn');
  const stayWazeBtn = document.getElementById('stayWazeBtn');
  const planDayTabs = document.getElementById('planDayTabs');
  const planDayCard = document.getElementById('planDayCard');
  const copyAddressBtn = document.getElementById('copyAddressBtn');
  const tripNotesEl = document.getElementById('tripNotes');
  const notesStatusEl = document.getElementById('notesStatus');

  let notesSaveTimer = null;

  const updateTripStatusBadge = () => {
    if (!tripStatusBadge) return;

    const now = new Date();
    const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const diffDays = Math.round((TRIP_START - todayMidnight) / MS_PER_DAY);

    if (diffDays > 1) {
      tripStatusBadge.innerHTML = `${App.ico('clock', 'ico-xs')} Peste ${diffDays} zile`;
    } else if (diffDays === 1) {
      tripStatusBadge.innerHTML = `${App.ico('car', 'ico-xs')} Plecare mâine!`;
    } else if (now >= TRIP_START && now <= TRIP_END) {
      tripStatusBadge.innerHTML = `${App.ico('mountain', 'ico-xs')} În vacanță acum!`;
    } else {
      tripStatusBadge.innerHTML = `${App.ico('snowflake', 'ico-xs')} Vacanță în doi`;
    }
  };

  const updateHeroAndAccommodationLinks = () => {
    const border = App.DATA.borders[App.state.route.border] ?? App.DATA.borders.sculeni;
    const acc = App.DATA.accommodation;
    const isWaze = App.state.preferences.navApp === 'waze';

    if (heroStatKm) heroStatKm.textContent = border.km;
    if (heroStatTime) heroStatTime.textContent = border.time.replace(' + vamă', '');

    if (heroNavBtn) {
      heroNavBtn.href = App.getNavLink(border.mapsUrl, acc.wazeUrl);
      heroNavBtn.innerHTML = App.getNavHtml(
        `${App.ico('compass')} Spre Gemenea`,
        `${App.ico('navigation')} Waze Gemenea`
      );
    }

    if (heroWazeBtn) {
      heroWazeBtn.href = isWaze ? border.mapsUrl : acc.wazeUrl;
      heroWazeBtn.innerHTML = isWaze
        ? `${App.ico('map')} Google Maps`
        : `${App.ico('navigation')} Waze cazare`;
    }

    if (drivingNavBtn) {
      drivingNavBtn.href = App.getNavLink(border.mapsUrl, acc.wazeUrl);
      drivingNavBtn.innerHTML = App.getNavHtml(
        `${App.ico('compass')} Spre cazare`,
        `${App.ico('navigation')} Waze cazare`
      );
    }

    if (stayMapsBtn) stayMapsBtn.href = acc.mapsPin;
    if (stayWazeBtn) stayWazeBtn.href = acc.wazeUrl;
  };

  const buildPlanTimelineHtml = (steps) => {
    const itemsHtml = steps
      .map((step) => {
        const kindCls = step.kind ? ` is-${step.kind}` : '';
        const pillHtml = step.pill
          ? `<span class="road-shield road-${step.pill.type || 'ro'}">${step.pill.text}</span>`
          : '';

        return `
          <li class="rt-step${kindCls}">
            <span class="rt-dot" aria-hidden="true"></span>
            <div class="rt-card">
              <div class="rt-time-row">
                <span class="rt-time">${App.ico('clock', 'ico-xs')} ${step.time}</span>
                ${pillHtml}
              </div>
              <div class="rt-title">${step.title}</div>
              <p class="rt-note" style="margin-top:3px;">${step.note}</p>
            </div>
          </li>
        `;
      })
      .join('');

    return `<ol class="route-timeline">${itemsHtml}</ol>`;
  };

  const renderPlanItinerary = () => {
    if (!planDayTabs || !planDayCard || !App.DATA.itinerary) return;

    const activeDay = App.DATA.itinerary[App.state.plan.activeDay] ? App.state.plan.activeDay : '1';

    planDayTabs.innerHTML = `<div class="day-tabs-grid">${DAY_KEYS.map((key) => {
      const d = App.DATA.itinerary[key];
      const selected = key === activeDay ? ' selected' : '';
      return `
        <button type="button" class="day-pill-card${selected}" data-plan-day="${key}">
          <span class="day-pill-num">${d.dayNum}</span>
          <span class="day-pill-date">${d.shortDate}</span>
          <span class="day-pill-sub">${d.shortLabel}</span>
        </button>
      `;
    }).join('')}</div>`;

    const day = App.DATA.itinerary[activeDay];
    let variantSwitcherHtml = '';
    let variantSubHtml = '';
    let steps = day.steps ?? [];
    let cta = day.cta;

    if (activeDay === '2' && day.variants) {
      const vKey = App.state.plan.day2Variant === 'B' ? 'B' : 'A';
      const activeVar = day.variants[vKey];
      steps = activeVar.steps;
      cta = activeVar.cta;
      variantSwitcherHtml = `
        <div class="segmented" id="day2VariantControl" style="margin:10px 0 8px;">
          <button type="button" class="seg-btn${vKey === 'A' ? ' active' : ''}" data-variant="A">
            ${App.ico('mountain', 'ico-sm')} Var. A · Voroneț
          </button>
          <button type="button" class="seg-btn${vKey === 'B' ? ' active' : ''}" data-variant="B">
            ${App.ico('train', 'ico-sm')} Var. B · Mocănița
          </button>
        </div>
      `;
      variantSubHtml = `<p class="plan-variant-sub">${activeVar.subtitle}</p>`;
    }

    const warningHtml = day.warning
      ? `<div class="callout callout-red" style="margin-bottom:10px;">
           <span class="callout-title">${App.ico('alert', 'ico-sm')} Atenție Cetatea Sucevei</span>
           ${day.warning}
         </div>`
      : '';

    let ctaHtml = '';
    if (cta) {
      const dirAttr = cta.dir ? ` data-jump-dir="${cta.dir}"` : '';
      const filterAttr = cta.filter ? ` data-jump-filter="${cta.filter}"` : '';
      ctaHtml = `
        <button type="button" class="btn btn-soft btn-sm btn-full" data-jump-tab="${cta.tab}"${dirAttr}${filterAttr}>
          ${App.ico(cta.icon || 'compass', 'ico-sm')} ${cta.text} →
        </button>
      `;
    }

    planDayCard.innerHTML = `
      <article class="card card-featured">
        <div class="tag-row">
          <span class="tag ${day.badgeClass}">${day.badge}</span>
          <span class="tag tag-blue">${day.shortDate} 2027</span>
        </div>
        <h3 style="margin:0 0 4px; font-size:16px;">${day.fullTitle}</h3>
        ${variantSwitcherHtml}
        ${variantSubHtml}
        ${buildPlanTimelineHtml(steps)}
        ${warningHtml}
        ${ctaHtml}
      </article>
    `;

    planDayTabs.querySelectorAll('.day-pill-card').forEach((btn) => {
      btn.addEventListener('click', () => {
        App.state.plan.activeDay = btn.dataset.planDay;
        App.saveState();
        renderPlanItinerary();
      });
    });

    planDayCard.querySelectorAll('#day2VariantControl .seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        App.state.plan.day2Variant = btn.dataset.variant;
        App.saveState();
        renderPlanItinerary();
        App.showToast(`Plan Ziua 2: Varianta ${App.state.plan.day2Variant} salvată`);
      });
    });
  };

  const copyAddressToClipboard = () => {
    const text = App.DATA.accommodation.address;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).then(() => {
        App.showToast('Adresa cazării a fost copiată!');
      });
      return;
    }

    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      App.showToast('Adresa cazării a fost copiată!');
    } catch {
      // Clipboard fallback unavailable
    }
    document.body.removeChild(ta);
  };

  const syncTripNotes = () => {
    if (tripNotesEl) tripNotesEl.value = App.state.plan.notes || '';
  };

  const initPlan = () => {
    copyAddressBtn?.addEventListener('click', copyAddressToClipboard);

    if (tripNotesEl) {
      syncTripNotes();
      tripNotesEl.addEventListener('input', () => {
        App.state.plan.notes = tripNotesEl.value;
        if (notesStatusEl) notesStatusEl.textContent = 'Se salvează...';
        clearTimeout(notesSaveTimer);
        notesSaveTimer = setTimeout(() => {
          App.saveState();
          if (notesStatusEl) notesStatusEl.textContent = 'Salvat local';
        }, NOTES_DEBOUNCE_MS);
      });
    }

    updateTripStatusBadge();
    renderPlanItinerary();
  };

  Object.assign(App, {
    updateTripStatusBadge,
    updateHeroAndAccommodationLinks,
    renderPlanItinerary,
    syncTripNotes,
    initPlan
  });
})();
