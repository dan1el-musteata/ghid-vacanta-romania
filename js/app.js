// App entry point

(() => {
  'use strict';

  const App = window.TripApp;

  const bootstrap = () => {
    App.applyPreferences();
    App.initNavigation();
    App.initPlan();
    App.initRoute();
    App.initPlaces();
    App.initChecklist();
    App.initPacking();
    App.initConverter();
    App.initFuelCalculator();
    App.initExpenses();
    App.initParking();
    App.initWeather();
    App.initSettings();
    App.initPwa();
    App.setActiveTab(App.state.navigation.activeTab, true);
  };

  bootstrap();
})();
