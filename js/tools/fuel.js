// Tool: offline fuel calculator

(() => {
  'use strict';

  const App = window.TripApp;

  const DEFAULT_FUEL = {
    distance: '100',
    consumption: '6.5',
    priceMdl: '21.50',
    priceRon: '7.50',
    rate: 3.95
  };

  const fuelAccordion = document.getElementById('fuelAccordion');
  const fuelToggleBtn = document.getElementById('fuelToggleBtn');
  const fuelBody = document.getElementById('fuelBody');
  const fuelSummarySub = document.getElementById('fuelSummarySub');
  const fuelDistanceEl = document.getElementById('fuelDistance');
  const fuelConsumptionEl = document.getElementById('fuelConsumption');
  const fuelPriceEl = document.getElementById('fuelPrice');
  const fuelPriceLabel = document.getElementById('fuelPriceLabel');
  const fuelResLiters = document.getElementById('fuelResLiters');
  const fuelResCostLabel = document.getElementById('fuelResCostLabel');
  const fuelResCost = document.getElementById('fuelResCost');
  const fuelPer100 = document.getElementById('fuelPer100');

  let isFuelOpen = false;

  const setFuelOpen = (open) => {
    isFuelOpen = Boolean(open);
    fuelAccordion?.classList.toggle('is-open', isFuelOpen);
    fuelToggleBtn?.setAttribute('aria-expanded', String(isFuelOpen));
    if (fuelBody) fuelBody.style.display = isFuelOpen ? 'block' : 'none';
    updateFuelCalculator();
  };

  const updateFuelCalculator = () => {
    if (!fuelDistanceEl || !fuelConsumptionEl || !fuelPriceEl) return;

    const dist = parseFloat(fuelDistanceEl.value);
    const cons = parseFloat(fuelConsumptionEl.value);
    const price = parseFloat(fuelPriceEl.value);
    const curr = App.state.fuel.currency === 'RON' ? 'RON' : 'MDL';

    if (fuelPriceLabel) fuelPriceLabel.textContent = `Preț carburant (${curr} / L)`;
    if (fuelResCostLabel) fuelResCostLabel.textContent = `Cost estimat (${curr})`;
    fuelPriceEl.placeholder = curr === 'RON' ? DEFAULT_FUEL.priceRon : DEFAULT_FUEL.priceMdl;

    document.querySelectorAll('#fuelCurrencyControl .seg-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.fcurr === curr);
    });

    if (
      Number.isNaN(dist) ||
      Number.isNaN(cons) ||
      Number.isNaN(price) ||
      dist < 0 ||
      cons < 0 ||
      price < 0
    ) {
      if (fuelResLiters) fuelResLiters.textContent = '—';
      if (fuelResCost) fuelResCost.textContent = '—';
      if (fuelPer100) fuelPer100.textContent = 'Introdu distanța, consumul și prețul pe litru.';
      if (fuelSummarySub) fuelSummarySub.textContent = 'Apasă pentru a calcula costul drumului';
      return;
    }

    const liters = (dist * cons) / 100;
    const totalCost = liters * price;
    const per100Cost = cons * price;
    const litersText = `${liters.toFixed(1)} L`;
    const costText = `${Math.round(totalCost)} ${curr}`;

    if (fuelResLiters) fuelResLiters.textContent = litersText;
    if (fuelResCost) fuelResCost.textContent = costText;
    if (fuelPer100) fuelPer100.textContent = `~${per100Cost.toFixed(1)} ${curr} / 100 km`;
    if (fuelSummarySub) fuelSummarySub.textContent = `${Math.round(dist)} km · ~${litersText} · ${costText}`;
  };

  const syncFuelInputs = () => {
    if (!fuelDistanceEl || !fuelConsumptionEl || !fuelPriceEl) return;
    fuelDistanceEl.value = App.state.fuel.distance ?? DEFAULT_FUEL.distance;
    fuelConsumptionEl.value = App.state.fuel.consumption ?? DEFAULT_FUEL.consumption;
    fuelPriceEl.value = App.state.fuel.price ?? DEFAULT_FUEL.priceMdl;
    updateFuelCalculator();
  };

  const initFuelCalculator = () => {
    fuelToggleBtn?.addEventListener('click', () => setFuelOpen(!isFuelOpen));

    if (!fuelDistanceEl || !fuelConsumptionEl || !fuelPriceEl) return;
    syncFuelInputs();

    fuelDistanceEl.addEventListener('input', () => {
      App.state.fuel.distance = fuelDistanceEl.value;
      App.saveState();
      updateFuelCalculator();
    });

    fuelConsumptionEl.addEventListener('input', () => {
      App.state.fuel.consumption = fuelConsumptionEl.value;
      App.saveState();
      updateFuelCalculator();
    });

    fuelPriceEl.addEventListener('input', () => {
      App.state.fuel.price = fuelPriceEl.value;
      App.saveState();
      updateFuelCalculator();
    });

    document.querySelectorAll('#fuelCurrencyControl .seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextCurr = btn.dataset.fcurr;
        if (nextCurr === App.state.fuel.currency) return;

        const rate = parseFloat(App.state.currency.ronToMdl) || DEFAULT_FUEL.rate;
        const curPrice = parseFloat(fuelPriceEl.value);
        if (!Number.isNaN(curPrice) && curPrice > 0) {
          const converted = nextCurr === 'MDL' ? curPrice * rate : curPrice / rate;
          fuelPriceEl.value = converted.toFixed(2);
          App.state.fuel.price = fuelPriceEl.value;
        }
        App.state.fuel.currency = nextCurr;
        App.saveState();
        updateFuelCalculator();
        App.showToast(`Preț carburant în ${nextCurr} / L`);
      });
    });
  };

  Object.assign(App, {
    setFuelOpen,
    syncFuelInputs,
    updateFuelCalculator,
    initFuelCalculator
  });
})();
