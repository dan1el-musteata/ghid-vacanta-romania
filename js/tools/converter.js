// Tool: offline RON <-> MDL currency converter with live exchange rate API

(() => {
  'use strict';

  const App = window.TripApp;

  const EXCHANGE_API_BASE = 'https://open.er-api.com/v6/latest';
  const DEFAULT_RON_TO_MDL = 3.95;
  const DEFAULT_MDL_TO_RON = 0.253165;
  const DEFAULT_INPUT = '100';
  const SHORT_MONTHS = ['ian', 'feb', 'mar', 'apr', 'mai', 'iun', 'iul', 'aug', 'sep', 'oct', 'nov', 'dec'];

  const converterAccordion = document.getElementById('converterAccordion');
  const converterToggleBtn = document.getElementById('converterToggleBtn');
  const converterBody = document.getElementById('converterBody');
  const converterSummarySub = document.getElementById('converterSummarySub');
  const converterTitle = document.getElementById('converterTitle');
  const convLeft = document.getElementById('convLeft');
  const convRight = document.getElementById('convRight');
  const convLeftLabel = document.getElementById('convLeftLabel');
  const convRightLabel = document.getElementById('convRightLabel');
  const convSwapBtn = document.getElementById('convSwapBtn');
  const convRate = document.getElementById('convRate');
  const convRateUpdated = document.getElementById('convRateUpdated');

  let isConverterOpen = false;
  let isFetchingRate = false;

  const getLocalDateKey = (date = new Date()) => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  };

  const isRateUpdatedToday = () => {
    if (!App.state.exchangeRateUpdatedAt) return false;
    const dt = new Date(App.state.exchangeRateUpdatedAt);
    if (Number.isNaN(dt.getTime())) return false;
    return getLocalDateKey(dt) === getLocalDateKey();
  };

  const getActiveRate = () =>
    App.state.convInverted
      ? parseFloat(App.state.exchangeRateInverse) || DEFAULT_MDL_TO_RON
      : parseFloat(App.state.exchangeRate) || DEFAULT_RON_TO_MDL;

  const formatRate = (rate) => {
    const num = Number(rate);
    const fallback = App.state.convInverted ? DEFAULT_MDL_TO_RON : DEFAULT_RON_TO_MDL;
    if (!Number.isFinite(num) || num <= 0) return fallback.toFixed(4);
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 4,
      maximumFractionDigits: 6,
      useGrouping: false
    }).format(num);
  };

  const hasFullPrecision = (rate) => {
    const str = String(rate ?? '');
    const decPart = str.split('.')[1] ?? '';
    return decPart.length >= 4;
  };

  const shouldFetchExchangeRate = () => {
    if (
      !App.state.exchangeRateApiUpdatedAt ||
      !hasFullPrecision(App.state.exchangeRate) ||
      !hasFullPrecision(App.state.exchangeRateInverse) ||
      App.state.exchangeRateSource !== 'api-dual'
    ) {
      return true;
    }

    if (App.state.exchangeRateNextUpdateAt) {
      const nextMs = new Date(App.state.exchangeRateNextUpdateAt).getTime();
      if (!Number.isNaN(nextMs)) {
        return Date.now() >= nextMs;
      }
    }

    return !isRateUpdatedToday();
  };

  const formatRateTimestamp = (isoString) => {
    if (!isoString) return 'Curs implicit (offline)';

    const dt = new Date(isoString);
    if (Number.isNaN(dt.getTime())) return 'Curs implicit (offline)';

    return `Actualizat: ${dt.getDate()} ${SHORT_MONTHS[dt.getMonth()]}. ${dt.getFullYear()}`;
  };

  const fetchPairRate = async (baseCode, targetCode) => {
    const res = await App.http.requestJson(`${EXCHANGE_API_BASE}/${baseCode}`);
    if (!res.ok) return res;

    const rawVal = res.data?.rates?.[targetCode];
    if (typeof rawVal !== 'number' || !Number.isFinite(rawVal) || rawVal <= 0) {
      return App.http.createResponse({
        ok: false,
        status: res.status,
        error: `Răspuns invalid pentru ${baseCode} → ${targetCode}`
      });
    }

    const lastUpdateMs =
      typeof res.data?.time_last_update_unix === 'number'
        ? res.data.time_last_update_unix * 1000
        : Date.parse(res.data?.time_last_update_utc ?? '');
    const nextUpdateMs =
      typeof res.data?.time_next_update_unix === 'number'
        ? res.data.time_next_update_unix * 1000
        : Date.parse(res.data?.time_next_update_utc ?? '');

    return App.http.createResponse({
      ok: true,
      data: {
        rate: Number(rawVal.toFixed(6)),
        updatedAt: res.fetchedAt,
        apiUpdatedAt: Number.isFinite(lastUpdateMs) ? new Date(lastUpdateMs).toISOString() : res.fetchedAt,
        nextUpdateAt: Number.isFinite(nextUpdateMs) ? new Date(nextUpdateMs).toISOString() : null
      },
      status: res.status
    });
  };

  const fetchLiveExchangeRate = async () => {
    const [ronRes, mdlRes] = await Promise.all([
      fetchPairRate('RON', 'MDL'),
      fetchPairRate('MDL', 'RON')
    ]);

    if (!ronRes.ok && !mdlRes.ok) return ronRes;

    const ronToMdl = ronRes.ok
      ? ronRes.data.rate
      : Number((1 / mdlRes.data.rate).toFixed(6));
    const mdlToRon = mdlRes.ok
      ? mdlRes.data.rate
      : Number((1 / ronRes.data.rate).toFixed(6));
    const meta = ronRes.ok ? ronRes.data : mdlRes.data;

    return App.http.createResponse({
      ok: true,
      data: {
        ronToMdl,
        mdlToRon,
        updatedAt: meta.updatedAt,
        apiUpdatedAt: meta.apiUpdatedAt,
        nextUpdateAt: meta.nextUpdateAt
      },
      status: ronRes.status || mdlRes.status
    });
  };

  const convertLeftToRight = (leftVal, rate) => {
    if (Number.isNaN(leftVal)) return '0';
    return App.formatMoney(leftVal * rate);
  };

  const renderRateStatus = () => {
    if (!convRateUpdated) return;
    convRateUpdated.innerHTML = isFetchingRate
      ? `${App.ico('rotate-ccw', 'ico-xs ico-spin')} Se actualizează cursul zilnic...`
      : `${App.ico('clock', 'ico-xs')} ${formatRateTimestamp(App.state.exchangeRateApiUpdatedAt)}`;
  };

  const updateConverterSummary = () => {
    if (!converterSummarySub || !convLeft || !convRight) return;
    const rate = getActiveRate();
    const leftCurr = App.state.convInverted ? 'MDL' : 'RON';
    const rightCurr = App.state.convInverted ? 'RON' : 'MDL';
    const lVal = convLeft.value !== '' ? convLeft.value : '0';
    const rVal = convRight.textContent.trim() || '0';
    converterSummarySub.textContent = `${lVal} ${leftCurr} = ${rVal} ${rightCurr} (curs ${formatRate(rate)})`;
  };

  const setConverterOpen = (open) => {
    isConverterOpen = Boolean(open);
    converterAccordion?.classList.toggle('is-open', isConverterOpen);
    converterToggleBtn?.setAttribute('aria-expanded', String(isConverterOpen));
    if (converterBody) converterBody.style.display = isConverterOpen ? 'block' : 'none';
    updateConverterSummary();
    renderRateStatus();
  };

  const syncConverterInputs = () => {
    if (!convLeft || !convRight || !convRate) return;
    const rate = getActiveRate();
    const leftCurr = App.state.convInverted ? 'MDL' : 'RON';
    const rightCurr = App.state.convInverted ? 'RON' : 'MDL';

    convRate.innerHTML = `<span class="rate-unit">1 ${leftCurr} =</span> <strong>${formatRate(rate)}</strong> <span class="rate-unit">${rightCurr}</span>`;

    if (App.state.convInverted) {
      if (converterTitle) converterTitle.innerHTML = `${App.ico('arrow-left-right')} Calculator MDL → RON`;
      if (convLeftLabel) convLeftLabel.textContent = 'MDL (Moldova)';
      if (convRightLabel) convRightLabel.textContent = 'RON (România)';
      convLeft.placeholder = '500';
    } else {
      if (converterTitle) converterTitle.innerHTML = `${App.ico('arrow-left-right')} Calculator RON → MDL`;
      if (convLeftLabel) convLeftLabel.textContent = 'RON (România)';
      if (convRightLabel) convRightLabel.textContent = 'MDL (Moldova)';
      convLeft.placeholder = '100';
    }

    convLeft.value = App.state.lastConvInput ?? DEFAULT_INPUT;
    convRight.textContent = convertLeftToRight(parseFloat(convLeft.value), rate);
    updateConverterSummary();
    renderRateStatus();
  };

  const refreshLiveExchangeRate = async () => {
    if (isFetchingRate || !navigator.onLine || !shouldFetchExchangeRate()) return;

    isFetchingRate = true;
    renderRateStatus();

    const response = await fetchLiveExchangeRate();
    isFetchingRate = false;

    if (response.ok && response.data) {
      App.state.exchangeRate = response.data.ronToMdl;
      App.state.exchangeRateInverse = response.data.mdlToRon;
      App.state.exchangeRateUpdatedAt = response.data.updatedAt;
      App.state.exchangeRateApiUpdatedAt = response.data.apiUpdatedAt;
      App.state.exchangeRateNextUpdateAt = response.data.nextUpdateAt;
      App.state.exchangeRateSource = 'api-dual';
      App.saveState();
      syncConverterInputs();
      App.updateFuelCalculator?.();
      App.updateExpensePreview?.();
    } else {
      renderRateStatus();
    }
  };

  const initConverter = () => {
    converterToggleBtn?.addEventListener('click', () => setConverterOpen(!isConverterOpen));

    if (!convLeft || !convRight || !convRate) return;
    syncConverterInputs();

    convLeft.addEventListener('input', () => {
      const r = getActiveRate();
      App.state.lastConvInput = convLeft.value;
      convRight.textContent = convertLeftToRight(parseFloat(convLeft.value), r);
      App.saveState();
      updateConverterSummary();
    });

    convSwapBtn?.addEventListener('click', () => {
      const prevRight = convRight.textContent.trim();
      App.state.convInverted = !App.state.convInverted;
      if (prevRight !== '' && prevRight !== '0') App.state.lastConvInput = prevRight;
      App.saveState();
      syncConverterInputs();
      App.showToast(App.state.convInverted ? 'Inversat: MDL → RON' : 'Normal: RON → MDL');
    });

    window.addEventListener('online', () => {
      refreshLiveExchangeRate();
    });

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        refreshLiveExchangeRate();
      }
    });

    refreshLiveExchangeRate();
  };

  Object.assign(App, {
    fetchLiveExchangeRate,
    refreshLiveExchangeRate,
    setConverterOpen,
    syncConverterInputs,
    initConverter
  });
})();
