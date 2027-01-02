// Tab Packing: vacation packing list

(() => {
  'use strict';

  const App = window.TripApp;

  const PACKING_META = {
    food: { icon: 'utensils', label: 'Mâncare', placeholder: 'Adaugă mâncare / băutură (ex: cafea, fructe)...' },
    clothing: { icon: 'snowflake', label: 'Haine speciale', placeholder: 'Adaugă haine / echipament (ex: ochelari schi)...' },
    other: { icon: 'sparkles', label: 'Altele', placeholder: 'Adaugă alt lucru de luat (ex: umbrelă, joc)...' },
    all: { icon: 'check-square', label: 'Toate', placeholder: 'Adaugă în listă (la Altele)...' }
  };

  const PACKING_SHORT_LABELS = {
    food: 'Mâncare',
    clothing: 'Haine speciale',
    other: 'Altele'
  };

  const packingAccordion = document.getElementById('packingAccordion');
  const packingToggleBtn = document.getElementById('packingToggleBtn');
  const packingBody = document.getElementById('packingBody');
  const packingContainer = document.getElementById('packingContainer');
  const progressText = document.getElementById('packingProgressText');
  const progressPercent = document.getElementById('packingPercent');
  const progressFill = document.getElementById('packingProgressFill');
  const summarySub = document.getElementById('packingSummarySub');
  const addPackingForm = document.getElementById('addPackingForm');
  const newPackingInput = document.getElementById('newPackingInput');
  const resetPackingBtn = document.getElementById('resetPackingBtn');

  let isPackingOpen = false;

  const getPackingShortLabel = (cat) => PACKING_SHORT_LABELS[cat] ?? 'Altele';

  const setPackingOpen = (open) => {
    isPackingOpen = Boolean(open);
    packingAccordion?.classList.toggle('is-open', isPackingOpen);
    packingToggleBtn?.setAttribute('aria-expanded', String(isPackingOpen));
    if (packingBody) packingBody.style.display = isPackingOpen ? 'block' : 'none';
    renderPacking();
  };

  const renderPacking = () => {
    if (!packingContainer || !App.DATA.packingGroups) return;

    const pk = App.state.packing;
    const activeCat = PACKING_META[pk.activeTab] ? pk.activeTab : 'food';

    const stats = {
      all: { done: 0, total: 0 },
      food: { done: 0, total: 0 },
      clothing: { done: 0, total: 0 },
      other: { done: 0, total: 0 }
    };

    App.DATA.packingGroups.forEach((group) => {
      const cat = stats[group.category] ? group.category : 'other';
      group.items.forEach((item) => {
        const checked = Boolean(pk.checked[item.id]);
        stats.all.total++;
        stats[cat].total++;
        if (checked) {
          stats.all.done++;
          stats[cat].done++;
        }
      });
    });

    pk.customItems.forEach((item) => {
      const cat = stats[item.category] ? item.category : 'other';
      stats.all.total++;
      stats[cat].total++;
      if (item.done) {
        stats.all.done++;
        stats[cat].done++;
      }
    });

    document.querySelectorAll('#packingFilterBar .cl-tab').forEach((btn) => {
      const key = btn.dataset.pkTab;
      const meta = PACKING_META[key];
      if (!meta) return;
      btn.classList.toggle('active', key === activeCat);
      btn.innerHTML = `
        <span class="cl-tab-label">${App.ico(meta.icon, 'ico-sm')} ${meta.label}</span>
        <span class="cl-tab-count">${stats[key].done}/${stats[key].total}</span>
      `;
    });

    if (newPackingInput) {
      newPackingInput.placeholder = PACKING_META[activeCat].placeholder;
    }

    let html = '';
    App.DATA.packingGroups.forEach((group) => {
      const cat = group.category || 'other';
      if (activeCat !== 'all' && cat !== activeCat) return;

      html += `<div class="check-group-title">${App.ico(group.icon || 'bag', 'ico-xs')} ${group.title}</div>`;
      group.items.forEach((item) => {
        const checked = Boolean(pk.checked[item.id]);
        html += `
          <label class="check-item${checked ? ' done' : ''}">
            <input type="checkbox" data-pack-id="${item.id}"${checked ? ' checked' : ''} />
            <span class="check-body">
              <span class="check-main">${App.escapeHtml(item.text)}</span>
              ${item.sub ? `<span class="check-sub">${App.escapeHtml(item.sub)}</span>` : ''}
            </span>
          </label>
        `;
      });
    });

    const visibleCustom = pk.customItems.filter((item) => {
      const cat = item.category || 'other';
      return activeCat === 'all' || cat === activeCat;
    });

    if (visibleCustom.length > 0) {
      html += `<div class="check-group-title">${App.ico('sparkles', 'ico-xs')} Adăugate de voi</div>`;
      visibleCustom.forEach((item) => {
        const cat = item.category || 'other';
        const catBadge =
          activeCat === 'all' ? `<span class="check-cat-tag">${getPackingShortLabel(cat)}</span>` : '';
        html += `
          <div class="check-item${item.done ? ' done' : ''}">
            <input type="checkbox" data-custom-pack-id="${item.id}"${item.done ? ' checked' : ''} />
            <span class="check-body">
              <span class="check-main">${App.escapeHtml(item.text)}${catBadge}</span>
            </span>
            <button type="button" class="check-del" data-del-custom-pack="${item.id}" aria-label="Șterge">
              ${App.ico('x', 'ico-sm')}
            </button>
          </div>
        `;
      });
    }

    packingContainer.innerHTML = html;

    const cur = stats[activeCat];
    const pct = cur.total ? Math.round((cur.done / cur.total) * 100) : 0;
    const allPct = stats.all.total ? Math.round((stats.all.done / stats.all.total) * 100) : 0;
    const labelPrefix = activeCat === 'all' ? 'Total: ' : `${getPackingShortLabel(activeCat)}: `;

    if (progressText) progressText.textContent = `${labelPrefix}${cur.done} / ${cur.total} pregătite`;
    if (progressPercent) progressPercent.textContent = `${pct}%`;
    if (progressFill) progressFill.style.width = `${isPackingOpen ? pct : allPct}%`;

    if (summarySub) {
      const hint = isPackingOpen ? 'Apasă pentru a închide' : 'Apasă pentru a deschide';
      summarySub.textContent = `${stats.all.done} / ${stats.all.total} pregătite (${allPct}%) · ${hint}`;
    }

    App.packingRemaining = stats.all.total - stats.all.done;
    App.updatePackingTabBadge?.();
  };

  const initPacking = () => {
    packingToggleBtn?.addEventListener('click', () => setPackingOpen(!isPackingOpen));

    document.querySelectorAll('#packingFilterBar .cl-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        App.state.packing.activeTab = btn.dataset.pkTab;
        App.saveState();
        renderPacking();
      });
    });

    packingContainer?.addEventListener('change', (e) => {
      const cb = e.target;
      if (cb.type !== 'checkbox') return;

      const { packId, customPackId } = cb.dataset;
      if (packId) {
        App.state.packing.checked[packId] = cb.checked;
      } else if (customPackId) {
        const found = App.state.packing.customItems.find((i) => i.id === customPackId);
        if (found) found.done = cb.checked;
      }
      App.saveState();
      renderPacking();
    });

    packingContainer?.addEventListener('click', (e) => {
      const delBtn = e.target.closest('[data-del-custom-pack]');
      if (!delBtn) return;
      const { delCustomPack: id } = delBtn.dataset;
      App.state.packing.customItems = App.state.packing.customItems.filter((i) => i.id !== id);
      App.saveState();
      renderPacking();
      App.showToast('Element șters din listă');
    });

    addPackingForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      const text = newPackingInput?.value.trim() ?? '';
      if (!text) return;
      const targetCat = App.state.packing.activeTab === 'all' ? 'other' : App.state.packing.activeTab;
      App.state.packing.customItems.push({
        id: `cpack_${Date.now()}`,
        text,
        category: targetCat,
        done: false
      });
      if (newPackingInput) newPackingInput.value = '';
      App.saveState();
      renderPacking();
      App.showToast(`Adăugat la ${getPackingShortLabel(targetCat)}`);
    });

    resetPackingBtn?.addEventListener('click', () => {
      const activeCat = App.state.packing.activeTab || 'food';
      if (activeCat === 'all') {
        App.state.packing.checked = {};
        App.state.packing.customItems.forEach((i) => {
          i.done = false;
        });
        App.showToast('Toată lista „De luat” a fost resetată');
      } else {
        App.DATA.packingGroups.forEach((g) => {
          if ((g.category || 'other') === activeCat) {
            g.items.forEach((it) => delete App.state.packing.checked[it.id]);
          }
        });
        App.state.packing.customItems.forEach((i) => {
          if ((i.category || 'other') === activeCat) i.done = false;
        });
        App.showToast(`Listă resetată: ${getPackingShortLabel(activeCat)}`);
      }
      App.saveState();
      renderPacking();
    });

    renderPacking();
  };

  Object.assign(App, {
    packingRemaining: 0,
    setPackingOpen,
    renderPacking,
    initPacking
  });
})();
