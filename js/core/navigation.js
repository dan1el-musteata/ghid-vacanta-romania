// Bottom tabs, tab jumps & back-to-top

(() => {
  'use strict';

  const App = window.TripApp;

  const BACK_TO_TOP_THRESHOLD = 260;
  const TAB_SUBTITLES = {
    plan: '4–6 ianuarie 2027 · Gemenea, SV',
    route: 'Trasee, Vămi live & Rovinietă',
    places: 'Obiective & Mâncare în Bucovina',
    expenses: 'Buget & cheltuieli vacanță (MDL)',
    packing: 'De luat & Checklist plecare',
    tools: 'Vreme, Calculatoare, Contacte & Setări',
    changelog: 'Noutăți & Actualizări aplicație'
  };
  const NON_PERSISTED_TABS = new Set(['changelog']);

  const topbarSubtitle = document.getElementById('topbarSubtitle');
  const backToTopBtn = document.getElementById('backToTop');

  const setActiveTab = (tabId, skipScroll = false) => {
    let targetTab = tabId;
    if (tabId === 'food') {
      targetTab = 'places';
      App.setExploreTab?.('food');
    }

    const resolvedTab = TAB_SUBTITLES[targetTab] ? targetTab : 'plan';
    if (!NON_PERSISTED_TABS.has(resolvedTab)) {
      App.state.navigation.activeTab = resolvedTab;
      App.saveState();
    }

    document.querySelectorAll('.tab-panel').forEach((panel) => {
      panel.classList.toggle('active', panel.dataset.panel === resolvedTab);
    });

    const navHighlightTab = resolvedTab === 'changelog' ? 'tools' : resolvedTab;
    document.querySelectorAll('.tab-btn').forEach((btn) => {
      const active = btn.dataset.tab === navHighlightTab;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    if (topbarSubtitle) {
      topbarSubtitle.textContent = TAB_SUBTITLES[resolvedTab];
    }

    if (!skipScroll) {
      window.scrollTo(0, 0);
    }
  };

  const initNavigation = () => {
    document.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => setActiveTab(btn.dataset.tab));
    });

    document.addEventListener('click', (e) => {
      const jumpBtn = e.target.closest('[data-jump-tab]');
      if (!jumpBtn) return;

      const { jumpTab, jumpDir, jumpFilter } = jumpBtn.dataset;
      if (jumpDir) {
        App.state.route.direction = jumpDir;
        App.renderDirectionView?.();
      }
      if (jumpFilter) {
        App.state.places.filter = jumpFilter;
        App.setExploreTab?.('places');
        App.renderPlaces?.();
      }
      setActiveTab(jumpTab);
    });

    if (backToTopBtn) {
      window.addEventListener(
        'scroll',
        () => {
          const y = window.pageYOffset || document.documentElement.scrollTop || 0;
          backToTopBtn.classList.toggle('visible', y > BACK_TO_TOP_THRESHOLD);
        },
        { passive: true }
      );

      backToTopBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }
  };

  Object.assign(App, {
    setActiveTab,
    initNavigation
  });
})();
