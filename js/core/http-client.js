// Reusable HTTP JSON client & normalized response helpers

(() => {
  'use strict';

  const App = window.TripApp;
  const DEFAULT_TIMEOUT_MS = 8000;

  const createResponse = ({ ok = false, data = null, error = null, status = 0 } = {}) => ({
    ok,
    data,
    error,
    status,
    fetchedAt: new Date().toISOString()
  });

  const buildUrl = (baseUrl, params = {}) => {
    const url = new URL(baseUrl);
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        url.searchParams.set(key, String(value));
      }
    });
    return url.toString();
  };

  const requestJson = async (baseUrl, { params = {}, timeoutMs = DEFAULT_TIMEOUT_MS, headers = {} } = {}) => {
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;

    try {
      const url = buildUrl(baseUrl, params);
      const response = await fetch(url, {
        method: 'GET',
        headers: { Accept: 'application/json', ...headers },
        signal: controller?.signal
      });

      if (!response.ok) {
        return createResponse({
          ok: false,
          status: response.status,
          error: `Eroare server (${response.status})`
        });
      }

      const data = await response.json();
      return createResponse({
        ok: true,
        data,
        status: response.status
      });
    } catch (err) {
      const isAbort = err?.name === 'AbortError';
      return createResponse({
        ok: false,
        status: 0,
        error: isAbort ? 'Timp de așteptare expirat' : 'Fără conexiune la internet'
      });
    } finally {
      if (timer) clearTimeout(timer);
    }
  };

  App.http = {
    createResponse,
    buildUrl,
    requestJson
  };
})();
