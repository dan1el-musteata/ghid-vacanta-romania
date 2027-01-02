// Tab Route: border cards, route timeline & return route

(() => {
  'use strict';

  const App = window.TripApp;

  const BORDER_KEYS = ['sculeni', 'albita', 'costesti'];
  const MAX_QUALITY_SCORE = 5;

  const outboundView = document.getElementById('routeOutboundView');
  const returnView = document.getElementById('routeReturnView');
  const returnTimeline = document.getElementById('returnRouteTimeline');
  const returnMapsBtn = document.getElementById('returnMapsBtn');
  const returnWazeBtn = document.getElementById('returnWazeBtn');
  const borderSelectorEl = document.getElementById('borderSelector');
  const selectedRouteCardEl = document.getElementById('selectedRouteCard');

  const buildQualityDotsHtml = (score) =>
    Array.from({ length: MAX_QUALITY_SCORE }, (_, idx) =>
      `<span class="q-dot${idx + 1 <= score ? ' on' : ''}"></span>`
    ).join('');

  const buildRouteTimelineHtml = (steps) => {
    const itemsHtml = steps
      .map((step) => {
        const kindCls = step.kind ? ` is-${step.kind}` : '';
        const roadsHtml = (step.roads ?? [])
          .map((r) => `<span class="road-shield road-${r.type || 'ro'}">${r.code}</span>`)
          .join('');

        return `
          <li class="rt-step${kindCls}">
            <span class="rt-dot" aria-hidden="true"></span>
            <div class="rt-card">
              <div class="rt-title">${step.title}</div>
              ${roadsHtml ? `<div class="rt-roads">${roadsHtml}</div>` : ''}
              <p class="rt-note">${step.note}</p>
            </div>
          </li>
        `;
      })
      .join('');

    return `<ol class="route-timeline">${itemsHtml}</ol>`;
  };

  const renderDirectionView = () => {
    const isOutbound = App.state.route.direction !== 'return';
    document.querySelectorAll('#directionControl .seg-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.dir === (isOutbound ? 'outbound' : 'return'));
    });

    if (outboundView) outboundView.style.display = isOutbound ? 'block' : 'none';
    if (returnView) returnView.style.display = isOutbound ? 'none' : 'block';

    if (returnTimeline) returnTimeline.innerHTML = buildRouteTimelineHtml(App.DATA.returnRoute.steps);
    if (returnMapsBtn) returnMapsBtn.href = App.DATA.returnRoute.mapsUrl;
    if (returnWazeBtn) returnWazeBtn.href = App.DATA.returnRoute.wazeChisinauUrl;
  };

  const renderBorderSection = () => {
    if (!borderSelectorEl || !selectedRouteCardEl) return;

    borderSelectorEl.innerHTML = `<div class="border-grid">${BORDER_KEYS.map((key) => {
      const b = App.DATA.borders[key];
      const selected = App.state.route.border === key;
      return `
        <button type="button" class="border-pill-card${selected ? ' selected' : ''}" data-border="${key}">
          <span class="border-pill-name">${selected ? App.ico('check', 'ico-xs') : ''}${b.shortName}</span>
          <span class="border-pill-km">${b.km}</span>
          <span class="border-pill-time">${b.time}</span>
          <span class="border-pill-dots" aria-label="Calitate ${b.qualityScore} din ${MAX_QUALITY_SCORE}">
            ${buildQualityDotsHtml(b.qualityScore)}
          </span>
        </button>
      `;
    }).join('')}</div>`;

    const active = App.DATA.borders[App.state.route.border] ?? App.DATA.borders.sculeni;
    const isWaze = App.state.preferences.navApp === 'waze';

    const primaryBtnHref = App.getNavLink(active.mapsUrl, App.DATA.accommodation.wazeUrl);
    const primaryBtnHtml = App.getNavHtml(
      `${App.ico('map', 'ico-sm')} Traseu Maps`,
      `${App.ico('navigation', 'ico-sm')} Navighează Waze`
    );
    const secondaryBtnHref = isWaze ? active.mapsUrl : active.wazeBorderUrl;
    const secondaryBtnHtml = isWaze
      ? `${App.ico('map', 'ico-sm')} Google Maps`
      : `${App.ico('navigation', 'ico-sm')} Waze Vamă`;
    const secondaryBtnCls = isWaze ? 'btn-soft' : 'btn-waze';
    const activeBadgeIcon = active.badgeIcon ? App.ico(active.badgeIcon, 'ico-xs') : '';

    selectedRouteCardEl.innerHTML = `
      <div class="card card-featured">
        <div class="tag-row">
          <span class="tag ${active.badgeClass}">${activeBadgeIcon} ${active.badge}</span>
          <span class="tag tag-blue">Dus · 4 ianuarie</span>
        </div>
        <h3 style="margin:0; font-size:16.5px;">${active.name}</h3>
        <div class="route-summary-strip">
          <div class="route-kpi"><span class="route-kpi-val">${active.km}</span><span class="route-kpi-lbl">Distanță</span></div>
          <div class="route-kpi"><span class="route-kpi-val">${active.time}</span><span class="route-kpi-lbl">Condus*</span></div>
          <div class="route-kpi"><span class="route-kpi-val">${active.qualityScore} / 5</span><span class="route-kpi-lbl">${active.qualityLabel}</span></div>
        </div>
        ${buildRouteTimelineHtml(active.steps)}
        <div class="callout callout-amber" style="margin-bottom:12px;">
          <span class="callout-title">${App.ico('alert', 'ico-sm')} Atenție pe traseu</span>
          ${active.warning}
        </div>
        <div class="btn-row">
          <a class="btn btn-primary btn-sm" target="_blank" rel="noopener" href="${primaryBtnHref}">${primaryBtnHtml}</a>
          <a class="btn ${secondaryBtnCls} btn-sm" target="_blank" rel="noopener" href="${secondaryBtnHref}">${secondaryBtnHtml}</a>
        </div>
        <p class="muted-text" style="margin:8px 0 0; font-size:11.5px; text-align:center;">*Durată estimată fără timpul petrecut în vamă.</p>
      </div>
    `;

    borderSelectorEl.querySelectorAll('.border-pill-card').forEach((card) => {
      card.addEventListener('click', () => {
        App.state.route.border = card.dataset.border;
        App.saveState();
        renderBorderSection();
        App.updateHeroAndAccommodationLinks?.();
        App.showToast(`Vamă selectată: ${App.DATA.borders[App.state.route.border].name}`);
      });
    });
  };

  const initRoute = () => {
    document.querySelectorAll('#directionControl .seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        App.state.route.direction = btn.dataset.dir;
        App.saveState();
        renderDirectionView();
      });
    });

    renderDirectionView();
    renderBorderSection();
  };

  Object.assign(App, {
    renderDirectionView,
    renderBorderSection,
    initRoute
  });
})();
