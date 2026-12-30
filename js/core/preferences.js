// Theme, font size & driving mode

(() => {
  'use strict';

  const App = window.TripApp;
  const THEME_COLORS = { light: '#144d3c', dark: '#15211d' };

  const quickThemeBtn = document.getElementById('quickThemeBtn');
  const quickDrivingBtn = document.getElementById('quickDrivingBtn');
  const settingDriving = document.getElementById('settingDriving');
  const settingDark = document.getElementById('settingDark');
  const settingLargeFont = document.getElementById('settingLargeFont');
  const metaThemeColor = document.querySelector('meta[name="theme-color"]');

  const applyPreferences = () => {
    const isDark = App.state.theme === 'dark';
    const isDriving = Boolean(App.state.drivingMode);

    document.body.classList.toggle('dark', isDark);
    document.body.classList.toggle('font-large', App.state.fontSize === 'large');
    document.body.classList.toggle('driving-mode', isDriving);

    if (quickThemeBtn) {
      quickThemeBtn.innerHTML = App.ico(isDark ? 'sun' : 'moon');
      quickThemeBtn.setAttribute('aria-label', isDark ? 'Activează mod zi' : 'Activează mod noapte');
    }
    if (quickDrivingBtn) {
      quickDrivingBtn.classList.toggle('active-mode', isDriving);
      quickDrivingBtn.setAttribute('aria-pressed', String(isDriving));
    }
    if (settingDriving) settingDriving.checked = isDriving;
    if (settingDark) settingDark.checked = isDark;
    if (settingLargeFont) settingLargeFont.checked = App.state.fontSize === 'large';
    if (metaThemeColor) {
      metaThemeColor.setAttribute('content', isDark ? THEME_COLORS.dark : THEME_COLORS.light);
    }

    document.querySelectorAll('#settingNavApp .seg-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.nav === App.state.navApp);
    });

    App.updateHeroAndAccommodationLinks?.();
  };

  const toggleDrivingMode = (nextState) => {
    App.state.drivingMode = typeof nextState === 'boolean' ? nextState : !App.state.drivingMode;
    App.saveState();
    applyPreferences();
    App.showToast(
      App.state.drivingMode ? 'Mod condus activat (butoane mari)' : 'Mod condus dezactivat'
    );
  };

  Object.assign(App, {
    applyPreferences,
    toggleDrivingMode
  });
})();
