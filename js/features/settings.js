// Tab Tools: app settings & reset

(() => {
  'use strict';

  const App = window.TripApp;

  const RESET_CONFIRM_MSG =
    'Sigur vrei să resetezi toate setările, favoritele, notițele și listele?';

  const quickDrivingBtn = document.getElementById('quickDrivingBtn');
  const exitDrivingBtn = document.getElementById('exitDrivingBtn');
  const settingDriving = document.getElementById('settingDriving');
  const quickThemeBtn = document.getElementById('quickThemeBtn');
  const settingDark = document.getElementById('settingDark');
  const settingLargeFont = document.getElementById('settingLargeFont');
  const resetAllBtn = document.getElementById('resetAllBtn');
  const changelogList = document.getElementById('changelogList');
  const changelogBtnVersion = document.getElementById('changelogBtnVersion');
  const changelogPageVersion = document.getElementById('changelogPageVersion');

  const renderChangelog = () => {
    const currentVer = window.APP_VERSION || '';
    const verLabel = currentVer ? `v${currentVer}` : '';
    if (changelogBtnVersion && verLabel) changelogBtnVersion.textContent = verLabel;
    if (changelogPageVersion && verLabel) changelogPageVersion.textContent = verLabel;

    if (!changelogList) return;
    const entries = App.DATA.changelog ?? [];

    changelogList.innerHTML = entries
      .map((entry, idx) => {
        const isCurrent = entry.version === currentVer || (idx === 0 && !currentVer);
        const itemsHtml = (entry.items ?? [])
          .map((item) => `<li>${App.ico('check', 'ico-xs')} <span>${item}</span></li>`)
          .join('');

        return `
          <article class="card cl-version-card${isCurrent ? ' is-current' : ''}">
            <div class="cl-ver-top">
              <div class="cl-ver-badges">
                <span class="cl-ver-chip${isCurrent ? ' is-current' : ''}">v${entry.version}</span>
                ${isCurrent ? '<span class="tag tag-green">Actuală</span>' : ''}
              </div>
              <span class="cl-ver-date">${entry.date}</span>
            </div>
            <h3 class="cl-ver-title">${entry.title}</h3>
            <ul class="cl-items">${itemsHtml}</ul>
          </article>
        `;
      })
      .join('');
  };

  const initSettings = () => {
    quickDrivingBtn?.addEventListener('click', () => App.toggleDrivingMode());
    exitDrivingBtn?.addEventListener('click', () => App.toggleDrivingMode(false));
    settingDriving?.addEventListener('change', () => App.toggleDrivingMode(settingDriving.checked));

    quickThemeBtn?.addEventListener('click', () => {
      const prefs = App.state.preferences;
      prefs.theme = prefs.theme === 'dark' ? 'light' : 'dark';
      App.saveState();
      App.applyPreferences();
      App.showToast(prefs.theme === 'dark' ? 'Mod noapte activat' : 'Mod zi activat');
    });

    settingDark?.addEventListener('change', () => {
      App.state.preferences.theme = settingDark.checked ? 'dark' : 'light';
      App.saveState();
      App.applyPreferences();
    });

    settingLargeFont?.addEventListener('change', () => {
      App.state.preferences.fontSize = settingLargeFont.checked ? 'large' : 'normal';
      App.saveState();
      App.applyPreferences();
      App.showToast(App.state.preferences.fontSize === 'large' ? 'Text mărit activat' : 'Text normal activat');
    });

    document.querySelectorAll('#settingNavApp .seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        App.state.preferences.navApp = btn.dataset.nav;
        App.saveState();
        App.applyPreferences();
        App.renderBorderSection?.();
        App.renderPlaces?.();
        App.renderRestaurants?.();
        App.showToast(`Navigație implicită: ${App.state.preferences.navApp === 'waze' ? 'Waze' : 'Google Maps'}`);
      });
    });

    resetAllBtn?.addEventListener('click', () => {
      if (!window.confirm(RESET_CONFIRM_MSG)) return;

      App.resetState();
      App.syncTripNotes?.();
      App.setChecklistOpen?.(false);
      App.setPackingOpen?.(false);
      App.setConverterOpen?.(false);
      App.setFuelOpen?.(false);
      App.setParkingOpen?.(false);
      App.setWeatherForecastOpen?.(false);
      App.applyPreferences();
      App.renderPlanItinerary?.();
      App.renderDirectionView?.();
      App.renderBorderSection?.();
      App.setExploreTab?.('places');
      App.renderPlaces?.();
      App.renderRestaurants?.();
      App.renderChecklist?.();
      App.renderPacking?.();
      App.syncConverterInputs?.();
      App.syncFuelInputs?.();
      App.renderExpenses?.();
      App.renderParking?.();
      App.renderWeather?.();
      App.setActiveTab('plan');
      App.showToast('Toate datele au fost resetate');
    });
    renderChangelog();
  };

  Object.assign(App, { renderChangelog, initSettings });
})();
