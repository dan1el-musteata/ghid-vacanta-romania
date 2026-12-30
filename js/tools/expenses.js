// Tab Expenses: offline vacation expense tracker (base currency MDL, locked historical rates)

(() => {
  'use strict';

  const App = window.TripApp;

  const DEFAULT_RON_TO_MDL = 3.95;
  const SHORT_MONTHS = ['ian', 'feb', 'mar', 'apr', 'mai', 'iun', 'iul', 'aug', 'sep', 'oct', 'nov', 'dec'];

  const EXPENSE_CATEGORIES = [
    { id: 'food', label: 'Mâncare', icon: 'utensils' },
    { id: 'fuel', label: 'Combustibil', icon: 'fuel' },
    { id: 'stay', label: 'Cazare', icon: 'home' },
    { id: 'tickets', label: 'Bilete', icon: 'sparkles' },
    { id: 'other', label: 'Altele', icon: 'bag' }
  ];

  const CATEGORY_MAP = Object.fromEntries(EXPENSE_CATEGORIES.map((c) => [c.id, c]));

  const expTotalMdl = document.getElementById('expTotalMdl');
  const expCountBadge = document.getElementById('expCountBadge');
  const expHistoryMeta = document.getElementById('expHistoryMeta');
  const addExpenseForm = document.getElementById('addExpenseForm');
  const expAmountInput = document.getElementById('expAmountInput');
  const expConvertPreview = document.getElementById('expConvertPreview');
  const expNoteInput = document.getElementById('expNoteInput');
  const expCategoryControl = document.getElementById('expCategoryControl');
  const expFilterBar = document.getElementById('expFilterBar');
  const expensesList = document.getElementById('expensesList');
  const clearExpensesWrap = document.getElementById('clearExpensesWrap');
  const clearExpensesBtn = document.getElementById('clearExpensesBtn');

  let selectedCategory = 'food';
  let activeFilter = 'all';

  const getCurrentRonToMdlRate = () => parseFloat(App.state.exchangeRate) || DEFAULT_RON_TO_MDL;

  const formatRateShort = (rate) =>
    Number.isFinite(rate) ? Number(rate).toFixed(4) : DEFAULT_RON_TO_MDL.toFixed(4);

  const formatExpenseTime = (isoString) => {
    const dt = new Date(isoString);
    if (Number.isNaN(dt.getTime())) return '';
    const pad = (n) => String(n).padStart(2, '0');
    return `${dt.getDate()} ${SHORT_MONTHS[dt.getMonth()]}., ${pad(dt.getHours())}:${pad(dt.getMinutes())}`;
  };

  const updateExpensePreview = () => {
    if (!expConvertPreview) return;
    const curr = App.state.expenseCurrency === 'RON' ? 'RON' : 'MDL';
    const rawVal = parseFloat(expAmountInput?.value ?? '');

    if (curr !== 'RON' || !Number.isFinite(rawVal) || rawVal <= 0) {
      expConvertPreview.style.display = 'none';
      expConvertPreview.textContent = '';
      return;
    }

    const rate = getCurrentRonToMdlRate();
    const convertedMdl = App.formatMoney(rawVal * rate);
    expConvertPreview.style.display = 'flex';
    expConvertPreview.innerHTML =
      `${App.ico('arrow-left-right', 'ico-xs')} Se va înregistra: <strong>${convertedMdl} MDL</strong> <span>(curs ${formatRateShort(rate)})</span>`;
  };

  const renderCategorySelector = () => {
    if (!expCategoryControl) return;
    expCategoryControl.innerHTML = EXPENSE_CATEGORIES.map(
      (cat) => `
        <button
          type="button"
          class="exp-cat-btn${cat.id === selectedCategory ? ' active' : ''}"
          data-exp-cat="${cat.id}"
        >
          ${App.ico(cat.icon, 'ico-xs')} ${cat.label}
        </button>
      `
    ).join('');

    expCategoryControl.querySelectorAll('.exp-cat-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedCategory = btn.dataset.expCat;
        renderCategorySelector();
      });
    });
  };

  const syncCurrencyControl = () => {
    const curr = App.state.expenseCurrency === 'RON' ? 'RON' : 'MDL';
    document.querySelectorAll('#expenseCurrencyControl .seg-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.ecurr === curr);
    });
    if (expAmountInput) {
      expAmountInput.placeholder = curr === 'RON' ? 'Sumă în RON' : 'Sumă în MDL';
    }
    updateExpensePreview();
  };

  const renderExpenses = () => {
    const items = Array.isArray(App.state.expenses) ? App.state.expenses : [];
    const totalMdlVal = items.reduce((sum, item) => sum + (Number(item.amountMdl) || 0), 0);
    const formattedTotal = App.formatMoney(totalMdlVal);
    const countLabel = items.length === 1 ? '1 cheltuială' : `${items.length} cheltuieli`;

    if (expTotalMdl) expTotalMdl.textContent = `${formattedTotal} MDL`;
    if (expCountBadge) expCountBadge.textContent = countLabel;
    if (expHistoryMeta) expHistoryMeta.textContent = `${formattedTotal} MDL`;

    syncCurrencyControl();

    if (expFilterBar) {
      if (items.length === 0) {
        expFilterBar.style.display = 'none';
        expFilterBar.innerHTML = '';
        activeFilter = 'all';
      } else {
        const usedCats = EXPENSE_CATEGORIES.filter((cat) => items.some((i) => i.category === cat.id));
        if (activeFilter !== 'all' && !usedCats.some((c) => c.id === activeFilter)) {
          activeFilter = 'all';
        }

        const catChips = usedCats.map((cat) => {
          const catMdl = items
            .filter((i) => i.category === cat.id)
            .reduce((sum, i) => sum + (Number(i.amountMdl) || 0), 0);
          return `
            <button
              type="button"
              class="exp-filter-chip${activeFilter === cat.id ? ' active' : ''}"
              data-exp-filter="${cat.id}"
            >
              ${App.ico(cat.icon, 'ico-xs')} ${cat.label} (${App.formatMoney(catMdl)} MDL)
            </button>
          `;
        });

        expFilterBar.style.display = 'flex';
        expFilterBar.innerHTML = `
          <button type="button" class="exp-filter-chip${activeFilter === 'all' ? ' active' : ''}" data-exp-filter="all">
            Toate (${items.length})
          </button>
          ${catChips.join('')}
        `;

        expFilterBar.querySelectorAll('.exp-filter-chip').forEach((btn) => {
          btn.addEventListener('click', () => {
            activeFilter = btn.dataset.expFilter;
            renderExpenses();
          });
        });
      }
    }

    if (clearExpensesWrap) {
      clearExpensesWrap.style.display = items.length > 0 ? 'block' : 'none';
    }

    if (!expensesList) return;

    const visibleItems = activeFilter === 'all'
      ? items
      : items.filter((item) => item.category === activeFilter);

    if (visibleItems.length === 0) {
      expensesList.innerHTML =
        '<div class="exp-empty">Nu ai adăugat încă cheltuieli. Adaugă prima sumă în MDL sau RON mai sus.</div>';
      return;
    }

    expensesList.innerHTML = visibleItems
      .map((item) => {
        const cat = CATEGORY_MAP[item.category] ?? CATEGORY_MAP.other;
        const title = item.note ? App.escapeHtml(item.note) : cat.label;
        const lockedMdl = `${App.formatMoney(item.amountMdl)} MDL`;
        const origSub = item.originalCurrency === 'RON'
          ? `<span class="exp-item-conv">${App.formatMoney(item.originalAmount)} RON${item.rateUsed ? ` · ${formatRateShort(item.rateUsed)}` : ''}</span>`
          : '';
        const timeStr = formatExpenseTime(item.createdAt);

        return `
          <div class="exp-item">
            <span class="exp-item-ico">${App.ico(cat.icon, 'ico-sm')}</span>
            <div class="exp-item-info">
              <strong class="exp-item-title">${title}</strong>
              <span class="exp-item-meta">${cat.label}${timeStr ? ` · ${timeStr}` : ''}</span>
            </div>
            <div class="exp-item-amounts">
              <strong class="exp-item-val">${lockedMdl}</strong>
              ${origSub}
            </div>
            <button
              type="button"
              class="exp-del-btn"
              data-exp-del="${item.id}"
              aria-label="Șterge cheltuială"
              title="Șterge"
            >
              ${App.ico('trash', 'ico-xs')}
            </button>
          </div>
        `;
      })
      .join('');

    expensesList.querySelectorAll('.exp-del-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const delId = btn.dataset.expDel;
        App.state.expenses = App.state.expenses.filter((item) => item.id !== delId);
        App.saveState();
        renderExpenses();
        App.showToast('Cheltuială ștearsă');
      });
    });
  };

  const initExpenses = () => {
    document.querySelectorAll('#expenseCurrencyControl .seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        App.state.expenseCurrency = btn.dataset.ecurr;
        App.saveState();
        syncCurrencyControl();
      });
    });

    expAmountInput?.addEventListener('input', updateExpensePreview);

    addExpenseForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      const rawAmount = parseFloat(expAmountInput?.value ?? '');
      if (!Number.isFinite(rawAmount) || rawAmount <= 0) {
        expAmountInput?.focus();
        return;
      }

      const curr = App.state.expenseCurrency === 'RON' ? 'RON' : 'MDL';
      const rateAtEntry = curr === 'RON' ? getCurrentRonToMdlRate() : null;
      const lockedAmountMdl = curr === 'RON'
        ? Number((rawAmount * rateAtEntry).toFixed(2))
        : Number(rawAmount.toFixed(2));
      const note = expNoteInput?.value.trim() ?? '';

      App.state.expenses.unshift({
        id: `exp_${Date.now()}`,
        amountMdl: lockedAmountMdl,
        originalAmount: Number(rawAmount.toFixed(2)),
        originalCurrency: curr,
        rateUsed: rateAtEntry,
        category: selectedCategory,
        note,
        createdAt: new Date().toISOString()
      });

      if (expAmountInput) expAmountInput.value = '';
      if (expNoteInput) expNoteInput.value = '';
      activeFilter = 'all';
      App.saveState();
      renderExpenses();
      App.showToast(
        curr === 'RON'
          ? `Adăugat: ${App.formatMoney(lockedAmountMdl)} MDL (${App.formatMoney(rawAmount)} RON)`
          : `Adăugat: ${App.formatMoney(lockedAmountMdl)} MDL`
      );
    });

    clearExpensesBtn?.addEventListener('click', () => {
      if (!window.confirm('Ștergi toate cheltuielile salvate?')) return;
      App.state.expenses = [];
      activeFilter = 'all';
      App.saveState();
      renderExpenses();
      App.showToast('Lista de cheltuieli a fost golită');
    });

    renderCategorySelector();
    renderExpenses();
  };

  Object.assign(App, {
    updateExpensePreview,
    renderExpenses,
    initExpenses
  });
})();
