// Shared UI and navigation helpers

(() => {
  'use strict';

  const App = window.TripApp;
  const TOAST_DURATION_MS = 2000;
  const toastEl = document.getElementById('toast');

  let toastTimer = null;

  const ico = (name, extraCls = '') => {
    const cls = extraCls ? `ico ${extraCls}` : 'ico';
    return `<svg class="${cls}" aria-hidden="true"><use href="#ico-${name}"/></svg>`;
  };

  const showToast = (message) => {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('show');
    }, TOAST_DURATION_MS);
  };

  const escapeHtml = (str) =>
    String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');

  const getWazeUrl = (lat, lng, label = '') => {
    const qPart = label ? `&q=${encodeURIComponent(label)}` : '';
    return `https://www.waze.com/ul?ll=${lat},${lng}${qPart}&navigate=yes`;
  };

  const getNavLink = (googleUrl, wazeUrl) =>
    App.state.preferences.navApp === 'waze' ? wazeUrl : googleUrl;

  const getNavHtml = (googleHtml, wazeHtml) =>
    App.state.preferences.navApp === 'waze' ? wazeHtml : googleHtml;

  const formatMoney = (num) => {
    if (Number.isNaN(num) || !Number.isFinite(num)) return '';
    return Number(num.toFixed(2)).toString();
  };

  const isValidCoordPair = (lat, lng) =>
    Number.isFinite(lat) && Number.isFinite(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180;

  const extractCoordsFromText = (text = '') => {
    const raw = String(text).trim();
    if (!raw) return null;

    const patterns = [
      /!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/,
      /@(-?\d+\.\d+),(-?\d+\.\d+)/,
      /[?&](?:q|ll)=(-?\d+\.\d+),(-?\d+\.\d+)/,
      /^(-?\d+\.\d+)\s*,\s*(-?\d+\.\d+)$/
    ];

    for (const pattern of patterns) {
      const match = raw.match(pattern);
      if (match) {
        const lat = parseFloat(match[1]);
        const lng = parseFloat(match[2]);
        if (isValidCoordPair(lat, lng)) {
          return { lat: Number(lat.toFixed(6)), lng: Number(lng.toFixed(6)) };
        }
      }
    }
    return null;
  };

  Object.assign(App, {
    ico,
    showToast,
    escapeHtml,
    getWazeUrl,
    getNavLink,
    getNavHtml,
    formatMoney,
    extractCoordsFromText
  });
})();
