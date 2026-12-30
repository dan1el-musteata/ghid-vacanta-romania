// Ordered script loader using APP_VERSION & APP_SCRIPTS

(() => {
  'use strict';

  const version = self.APP_VERSION || '1.0';
  const scripts = self.APP_SCRIPTS || [];

  const versionEl = document.getElementById('appVersion');
  if (versionEl) {
    versionEl.textContent = `v${version}`;
  }

  scripts.forEach((src) => {
    const el = document.createElement('script');
    el.src = `${src}?v=${version}`;
    el.async = false;
    document.body.appendChild(el);
  });
})();
