// Single source of truth for app version & module manifest

(() => {
  'use strict';

  const APP_VERSION = '5.7';
  const APP_SCRIPTS = [
    'js/core/icons.js',
    'js/core/data.js',
    'js/core/state.js',
    'js/core/helpers.js',
    'js/core/http-client.js',
    'js/core/preferences.js',
    'js/core/navigation.js',
    'js/core/pwa.js',
    'js/features/plan.js',
    'js/features/route.js',
    'js/features/places.js',
    'js/features/checklist.js',
    'js/features/packing.js',
    'js/features/settings.js',
    'js/tools/converter.js',
    'js/tools/fuel.js',
    'js/tools/expenses.js',
    'js/tools/parking.js',
    'js/tools/weather.js',
    'js/app.js'
  ];

  self.APP_VERSION = APP_VERSION;
  self.APP_SCRIPTS = APP_SCRIPTS;
})();
