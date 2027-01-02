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
  const expFilterSelect = document.getElementById('expFilterSelect');
  const expFilterTrigger = document.getElementById('expFilterTrigger');
  const expFilterLabel = document.getElementById('expFilterLabel');
  const expFilterTotal = document.getElementById('expFilterTotal');
  const expFilterMenu = document.getElementById('expFilterMenu');
  const expensesList = document.getElementById('expensesList');
  const exportExpensesBtn = document.getElementById('exportExpensesBtn');
  const importExpensesBtn = document.getElementById('importExpensesBtn');
  const importExpensesInput = document.getElementById('importExpensesInput');
  const clearExpensesWrap = document.getElementById('clearExpensesWrap');
  const clearExpensesBtn = document.getElementById('clearExpensesBtn');

  let selectedCategory = 'food';
  let activeFilter = 'all';
  let isFilterDropdownOpen = false;

  const setFilterDropdownOpen = (open) => {
    isFilterDropdownOpen = Boolean(open);
    expFilterSelect?.classList.toggle('is-open', isFilterDropdownOpen);
    expFilterTrigger?.setAttribute('aria-expanded', String(isFilterDropdownOpen));
  };

  const getCurrentRonToMdlRate = () => parseFloat(App.state.currency.ronToMdl) || DEFAULT_RON_TO_MDL;

  const formatSpacedMoney = (num) => {
    const val = Number(num);
    if (!Number.isFinite(val)) return '0';
    const [intPart, decPart] = Number(val.toFixed(2)).toString().split('.');
    const spacedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    return decPart ? `${spacedInt}.${decPart}` : spacedInt;
  };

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
    const curr = App.state.expenses.currency === 'RON' ? 'RON' : 'MDL';
    const rawVal = parseFloat(expAmountInput?.value ?? '');

    if (curr !== 'RON' || !Number.isFinite(rawVal) || rawVal <= 0) {
      expConvertPreview.style.display = 'none';
      expConvertPreview.textContent = '';
      return;
    }

    const rate = getCurrentRonToMdlRate();
    const convertedMdl = formatSpacedMoney(rawVal * rate);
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
    const curr = App.state.expenses.currency === 'RON' ? 'RON' : 'MDL';
    document.querySelectorAll('#expenseCurrencyControl .seg-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.ecurr === curr);
    });
    if (expAmountInput) {
      expAmountInput.placeholder = curr === 'RON' ? 'Sumă în RON' : 'Sumă în MDL';
    }
    updateExpensePreview();
  };

  const renderExpenses = () => {
    const items = Array.isArray(App.state.expenses.items) ? App.state.expenses.items : [];
    const totalMdlVal = items.reduce((sum, item) => sum + (Number(item.amountMdl) || 0), 0);
    const formattedTotal = formatSpacedMoney(totalMdlVal);
    const countLabel = items.length === 1 ? '1 cheltuială' : `${items.length} cheltuieli`;

    if (expTotalMdl) expTotalMdl.textContent = `${formattedTotal} MDL`;
    if (expCountBadge) expCountBadge.textContent = countLabel;
    if (expHistoryMeta) expHistoryMeta.textContent = `${formattedTotal} MDL`;

    syncCurrencyControl();

    if (expFilterSelect && expFilterMenu) {
      if (items.length === 0) {
        setFilterDropdownOpen(false);
        expFilterSelect.style.display = 'none';
        expFilterMenu.innerHTML = '';
        activeFilter = 'all';
      } else {
        const usedCats = EXPENSE_CATEGORIES.filter((cat) => items.some((i) => i.category === cat.id));
        if (activeFilter !== 'all' && !usedCats.some((c) => c.id === activeFilter)) {
          activeFilter = 'all';
        }

        const options = [
          {
            id: 'all',
            label: `Toate (${items.length})`,
            icon: 'credit-card',
            totalMdl: totalMdlVal
          },
          ...usedCats.map((cat) => {
            const catItems = items.filter((i) => i.category === cat.id);
            const catMdl = catItems.reduce((sum, i) => sum + (Number(i.amountMdl) || 0), 0);
            return {
              id: cat.id,
              label: `${cat.label} (${catItems.length})`,
              icon: cat.icon,
              totalMdl: catMdl
            };
          })
        ];

        const activeOpt = options.find((opt) => opt.id === activeFilter) ?? options[0];

        expFilterSelect.style.display = 'block';
        if (expFilterLabel) {
          expFilterLabel.innerHTML = `
            <span class="cs-trigger-ico">${App.ico(activeOpt.icon, 'ico-xs')}</span>
            <span class="cs-trigger-name">${activeOpt.label}</span>
          `;
        }
        if (expFilterTotal) {
          expFilterTotal.textContent = `${formatSpacedMoney(activeOpt.totalMdl)} MDL`;
        }

        expFilterMenu.innerHTML = options
          .map((opt) => {
            const isSelected = opt.id === activeFilter;
            const checkIcon = isSelected
              ? `<span class="cs-check">${App.ico('check', 'ico-xs')}</span>`
              : '';
            return `
              <button
                type="button"
                role="option"
                aria-selected="${isSelected}"
                class="cs-option${isSelected ? ' active' : ''}"
                data-exp-filter="${opt.id}"
              >
                <span class="cs-option-left">
                  ${App.ico(opt.icon, 'ico-xs')}
                  <span class="cs-option-name">${opt.label}</span>
                </span>
                <span class="cs-option-right">
                  <span class="cs-temp">${formatSpacedMoney(opt.totalMdl)} MDL</span>
                  ${checkIcon}
                </span>
              </button>
            `;
          })
          .join('');

        expFilterMenu.querySelectorAll('.cs-option').forEach((btn) => {
          btn.addEventListener('click', () => {
            activeFilter = btn.dataset.expFilter;
            setFilterDropdownOpen(false);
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
        const lockedMdl = `${formatSpacedMoney(item.amountMdl)} MDL`;
        const origSub = item.originalCurrency === 'RON'
          ? `<span class="exp-item-conv">${formatSpacedMoney(item.originalAmount)} RON${item.rateUsed ? ` · ${formatRateShort(item.rateUsed)}` : ''}</span>`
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
        App.state.expenses.items = App.state.expenses.items.filter((item) => item.id !== delId);
        App.saveState();
        renderExpenses();
        App.showToast('Cheltuială ștearsă');
      });
    });
  };

  const buildExportFileName = () => {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `trip-ro-expenses-${y}-${m}-${d}.json`;
  };

  const downloadJsonFallback = (jsonStr, fileName) => {
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleExportExpenses = async () => {
    const items = Array.isArray(App.state.expenses.items) ? App.state.expenses.items : [];
    if (items.length === 0) {
      App.showToast('Nu ai încă cheltuieli de trimis');
      return;
    }

    const fileName = buildExportFileName();
    const payload = {
      app: 'trip-ro',
      type: 'expenses',
      version: 1,
      exportedAt: new Date().toISOString(),
      expenses: items
    };
    const jsonStr = JSON.stringify(payload, null, 2);

    try {
      if (typeof File !== 'undefined' && navigator.share && navigator.canShare) {
        const file = new File([jsonStr], fileName, { type: 'application/json' });
        if (navigator.canShare({ files: [file] })) {
          await navigator.share({
            files: [file],
            title: 'Trip RO Expenses'
          });
          App.showToast('Fișier pregătit pentru partajare');
          return;
        }
      }
    } catch (err) {
      if (err?.name === 'AbortError') return;
    }

    downloadJsonFallback(jsonStr, fileName);
    App.showToast(`Exportat: ${fileName}`);
  };

  const normalizeImportedExpense = (raw) => {
    if (!raw || typeof raw !== 'object') return null;

    const amountMdl = Number(raw.amountMdl);
    if (!Number.isFinite(amountMdl) || amountMdl <= 0) return null;

    const origCurr = raw.originalCurrency === 'RON' ? 'RON' : 'MDL';
    const origAmount = Number(raw.originalAmount);
    const rateUsed = origCurr === 'RON' && Number.isFinite(Number(raw.rateUsed))
      ? Number(raw.rateUsed)
      : null;

    return {
      id: typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : `exp_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      amountMdl: Number(amountMdl.toFixed(2)),
      originalAmount: Number.isFinite(origAmount) && origAmount > 0 ? Number(origAmount.toFixed(2)) : Number(amountMdl.toFixed(2)),
      originalCurrency: origCurr,
      rateUsed,
      category: CATEGORY_MAP[raw.category] ? raw.category : 'other',
      note: typeof raw.note === 'string' ? raw.note.trim() : '',
      createdAt: typeof raw.createdAt === 'string' && !Number.isNaN(Date.parse(raw.createdAt))
        ? raw.createdAt
        : new Date().toISOString()
    };
  };

  const handleImportFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const rawList = Array.isArray(parsed)
        ? parsed
        : parsed?.type === 'expenses' && Array.isArray(parsed.expenses)
          ? parsed.expenses
          : null;

      if (!rawList) {
        App.showToast('Fișier invalid — alege un fișier .json de cheltuieli');
        return;
      }

      const validItems = rawList.map(normalizeImportedExpense).filter(Boolean);
      if (validItems.length === 0) {
        App.showToast('Fișierul nu conține cheltuieli valide');
        return;
      }

      const existingIds = new Set((App.state.expenses.items ?? []).map((item) => item.id));
      const newItems = validItems.filter((item) => !existingIds.has(item.id));
      const skippedCount = validItems.length - newItems.length;

      if (newItems.length === 0) {
        App.showToast('Toate cheltuielile din fișier există deja');
        return;
      }

      App.state.expenses.items = [...newItems, ...(App.state.expenses.items ?? [])].sort(
        (a, b) => Date.parse(b.createdAt || 0) - Date.parse(a.createdAt || 0)
      );
      activeFilter = 'all';
      App.saveState();
      renderExpenses();

      const addedLabel = newItems.length === 1 ? '1 cheltuială nouă' : `${newItems.length} cheltuieli noi`;
      App.showToast(
        skippedCount > 0
          ? `Importat: ${addedLabel} (${skippedCount} deja existente)`
          : `Importat: ${addedLabel}!`
      );
    } catch {
      App.showToast('Nu s-a putut citi fișierul JSON');
    } finally {
      e.target.value = '';
    }
  };

  const initExpenses = () => {
    document.querySelectorAll('#expenseCurrencyControl .seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        App.state.expenses.currency = btn.dataset.ecurr;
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

      const curr = App.state.expenses.currency === 'RON' ? 'RON' : 'MDL';
      const rateAtEntry = curr === 'RON' ? getCurrentRonToMdlRate() : null;
      const lockedAmountMdl = curr === 'RON'
        ? Number((rawAmount * rateAtEntry).toFixed(2))
        : Number(rawAmount.toFixed(2));
      const note = expNoteInput?.value.trim() ?? '';

      App.state.expenses.items.unshift({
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
          ? `Adăugat: ${formatSpacedMoney(lockedAmountMdl)} MDL (${formatSpacedMoney(rawAmount)} RON)`
          : `Adăugat: ${formatSpacedMoney(lockedAmountMdl)} MDL`
      );
    });

    expFilterTrigger?.addEventListener('click', (e) => {
      e.stopPropagation();
      setFilterDropdownOpen(!isFilterDropdownOpen);
    });

    document.addEventListener('click', (e) => {
      if (isFilterDropdownOpen && expFilterSelect && !expFilterSelect.contains(e.target)) {
        setFilterDropdownOpen(false);
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && isFilterDropdownOpen) {
        setFilterDropdownOpen(false);
      }
    });

    exportExpensesBtn?.addEventListener('click', handleExportExpenses);
    importExpensesBtn?.addEventListener('click', () => importExpensesInput?.click());
    importExpensesInput?.addEventListener('change', handleImportFileChange);

    clearExpensesBtn?.addEventListener('click', () => {
      if (!window.confirm('Ștergi toate cheltuielile salvate?')) return;
      App.state.expenses.items = [];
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
