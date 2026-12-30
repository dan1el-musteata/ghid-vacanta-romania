// PWA service worker & install prompt

(() => {
  'use strict';

  const App = window.TripApp;

  const SW_PATH = './sw.js';
  const pwaStatusText = document.getElementById('pwaStatusText');
  const pwaInstallBtn = document.getElementById('pwaInstallBtn');

  let deferredInstallPrompt = null;

  const initPwa = () => {
    const isWebProtocol = location.protocol === 'https:' || location.protocol === 'http:';
    const isStandalone =
      Boolean(window.matchMedia?.('(display-mode: standalone)').matches) ||
      window.navigator.standalone === true;

    if (isStandalone && pwaStatusText) {
      pwaStatusText.textContent = 'Rulată ca aplicație instalată (offline gata)';
    }

    if ('serviceWorker' in navigator && isWebProtocol) {
      navigator.serviceWorker
        .register(SW_PATH)
        .then(() => {
          if (pwaStatusText && !isStandalone) {
            pwaStatusText.textContent =
              'Cache offline activ! Pe iPhone: Share → Adaugă la ecranul principal.';
          }
        })
        .catch(() => {
          if (pwaStatusText) {
            pwaStatusText.textContent = 'Cache offline indisponibil în acest browser.';
          }
        });
    } else if (pwaStatusText && !isStandalone) {
      pwaStatusText.textContent =
        'Deschisă local (file://). Pentru instalare PWA pe ecran, găzduiește folderul pe HTTPS (ex: GitHub Pages).';
    }

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredInstallPrompt = e;
      if (pwaInstallBtn) pwaInstallBtn.style.display = 'inline-flex';
      if (pwaStatusText) pwaStatusText.textContent = 'Gata de instalat ca aplicație offline pe telefon!';
    });

    pwaInstallBtn?.addEventListener('click', () => {
      if (!deferredInstallPrompt) return;
      deferredInstallPrompt.prompt();
      deferredInstallPrompt.userChoice.then((choice) => {
        if (choice.outcome === 'accepted') {
          App.showToast('Aplicația a fost instalată!');
          pwaInstallBtn.style.display = 'none';
        }
        deferredInstallPrompt = null;
      });
    });

    window.addEventListener('appinstalled', () => {
      if (pwaInstallBtn) pwaInstallBtn.style.display = 'none';
      if (pwaStatusText) pwaStatusText.textContent = 'Instalată pe telefon — 100% disponibilă offline!';
    });
  };

  Object.assign(App, { initPwa });
})();
