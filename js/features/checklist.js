// Tab Packing: departure checklist

(() => {
  'use strict';

  const App = window.TripApp;

  const CHECKLIST_META = {
    all: { icon: 'check-square', label: 'Toate', placeholder: 'Adaugă în checklist (Documente)...' },
    documents: { icon: 'file-text', label: 'Documente', placeholder: 'Adaugă document / esențial...' },
    car: { icon: 'car', label: 'Mașină', placeholder: 'Adaugă pentru pregătirea mașinii...' },
    daniel: { icon: 'user', label: 'Daniel', placeholder: 'Adaugă în bagajul lui Daniel...' },
    nicoleta: { icon: 'user', label: 'Nicoleta', placeholder: 'Adaugă în bagajul Nicoletei...' }
  };

  const CATEGORY_SHORT_LABELS = {
    documents: 'Documente',
    daniel: 'Daniel',
    nicoleta: 'Nicoleta',
    car: 'Mașină'
  };

  const checklistAccordion = document.getElementById('checklistAccordion');
  const checklistToggleBtn = document.getElementById('checklistToggleBtn');
  const checklistBody = document.getElementById('checklistBody');
  const checklistContainer = document.getElementById('checklistContainer');
  const progressText = document.getElementById('checklistProgressText');
  const progressPercent = document.getElementById('checklistPercent');
  const progressFill = document.getElementById('checklistProgressFill');
  const summarySub = document.getElementById('checklistSummarySub');
  const addChecklistForm = document.getElementById('addChecklistForm');
  const newChecklistInput = document.getElementById('newChecklistInput');
  const resetChecklistBtn = document.getElementById('resetChecklistBtn');
  const packingTabBadge = document.getElementById('packingTabBadge');

  let isChecklistOpen = false;

  const getCategoryShortLabel = (cat) => CATEGORY_SHORT_LABELS[cat] ?? 'Mașină';

  const updatePackingTabBadge = () => {
    if (!packingTabBadge) return;
    const totalRem = (App.checklistRemaining ?? 0) + (App.packingRemaining ?? 0);
    packingTabBadge.textContent = String(totalRem);
    packingTabBadge.classList.toggle('hidden', totalRem <= 0);
  };

  const setChecklistOpen = (open) => {
    isChecklistOpen = Boolean(open);
    checklistAccordion?.classList.toggle('is-open', isChecklistOpen);
    checklistToggleBtn?.setAttribute('aria-expanded', String(isChecklistOpen));
    if (checklistBody) checklistBody.style.display = isChecklistOpen ? 'block' : 'none';
    renderChecklist();
  };

  const renderChecklist = () => {
    if (!checklistContainer) return;

    const cl = App.state.checklist;
    const activeCat = CHECKLIST_META[cl.activeTab] ? cl.activeTab : 'daniel';

    const stats = {
      all: { done: 0, total: 0 },
      documents: { done: 0, total: 0 },
      car: { done: 0, total: 0 },
      daniel: { done: 0, total: 0 },
      nicoleta: { done: 0, total: 0 }
    };

    App.DATA.checklistGroups.forEach((group) => {
      const cat = stats[group.category] ? group.category : 'car';
      group.items.forEach((item) => {
        const checked = Boolean(cl.checked[item.id]);
        stats.all.total++;
        stats[cat].total++;
        if (checked) {
          stats.all.done++;
          stats[cat].done++;
        }
      });
    });

    cl.customItems.forEach((item) => {
      const cat = stats[item.category] ? item.category : 'documents';
      stats.all.total++;
      stats[cat].total++;
      if (item.done) {
        stats.all.done++;
        stats[cat].done++;
      }
    });

    document.querySelectorAll('#checklistFilterBar .cl-tab').forEach((btn) => {
      const key = btn.dataset.clTab;
      const meta = CHECKLIST_META[key];
      if (!meta) return;
      btn.classList.toggle('active', key === activeCat);
      btn.innerHTML = `
        <span class="cl-tab-label">${App.ico(meta.icon, 'ico-sm')} ${meta.label}</span>
        <span class="cl-tab-count">${stats[key].done}/${stats[key].total}</span>
      `;
    });

    if (newChecklistInput) {
      newChecklistInput.placeholder = CHECKLIST_META[activeCat].placeholder;
    }

    let html = '';
    App.DATA.checklistGroups.forEach((group) => {
      const cat = group.category || 'car';
      if (activeCat !== 'all' && cat !== activeCat) return;

      html += `<div class="check-group-title">${App.ico(group.icon || 'check-square', 'ico-xs')} ${group.title}</div>`;
      group.items.forEach((item) => {
        const checked = Boolean(cl.checked[item.id]);
        html += `
          <label class="check-item${checked ? ' done' : ''}">
            <input type="checkbox" data-check-id="${item.id}"${checked ? ' checked' : ''} />
            <span class="check-body">
              <span class="check-main">${App.escapeHtml(item.text)}</span>
              ${item.sub ? `<span class="check-sub">${App.escapeHtml(item.sub)}</span>` : ''}
            </span>
          </label>
        `;
      });
    });

    const visibleCustom = cl.customItems.filter((item) => {
      const cat = item.category || 'documents';
      return activeCat === 'all' || cat === activeCat;
    });

    if (visibleCustom.length > 0) {
      html += `<div class="check-group-title">${App.ico('sparkles', 'ico-xs')} Adăugate de voi</div>`;
      visibleCustom.forEach((item) => {
        const cat = item.category || 'documents';
        const catBadge =
          activeCat === 'all' ? `<span class="check-cat-tag">${getCategoryShortLabel(cat)}</span>` : '';
        html += `
          <div class="check-item${item.done ? ' done' : ''}">
            <input type="checkbox" data-custom-id="${item.id}"${item.done ? ' checked' : ''} />
            <span class="check-body">
              <span class="check-main">${App.escapeHtml(item.text)}${catBadge}</span>
            </span>
            <button type="button" class="check-del" data-del-custom="${item.id}" aria-label="Șterge">
              ${App.ico('x', 'ico-sm')}
            </button>
          </div>
        `;
      });
    }

    checklistContainer.innerHTML = html;

    const cur = stats[activeCat];
    const pct = cur.total ? Math.round((cur.done / cur.total) * 100) : 0;
    const allPct = stats.all.total ? Math.round((stats.all.done / stats.all.total) * 100) : 0;
    const labelPrefix = activeCat === 'all' ? 'Total: ' : `${getCategoryShortLabel(activeCat)}: `;

    if (progressText) progressText.textContent = `${labelPrefix}${cur.done} / ${cur.total} pregătite`;
    if (progressPercent) progressPercent.textContent = `${pct}%`;
    if (progressFill) progressFill.style.width = `${isChecklistOpen ? pct : allPct}%`;

    if (summarySub) {
      const hint = isChecklistOpen ? 'Apasă pentru a închide' : 'Apasă pentru a deschide';
      summarySub.textContent = `${stats.all.done} / ${stats.all.total} pregătite (${allPct}%) · ${hint}`;
    }

    App.checklistRemaining = stats.all.total - stats.all.done;
    updatePackingTabBadge();
  };

  const initChecklist = () => {
    checklistToggleBtn?.addEventListener('click', () => setChecklistOpen(!isChecklistOpen));

    document.querySelectorAll('#checklistFilterBar .cl-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        App.state.checklist.activeTab = btn.dataset.clTab;
        App.saveState();
        renderChecklist();
      });
    });

    checklistContainer?.addEventListener('change', (e) => {
      const cb = e.target;
      if (cb.type !== 'checkbox') return;

      const { checkId, customId } = cb.dataset;
      if (checkId) {
        App.state.checklist.checked[checkId] = cb.checked;
      } else if (customId) {
        const found = App.state.checklist.customItems.find((i) => i.id === customId);
        if (found) found.done = cb.checked;
      }
      App.saveState();
      renderChecklist();
    });

    checklistContainer?.addEventListener('click', (e) => {
      const delBtn = e.target.closest('[data-del-custom]');
      if (!delBtn) return;
      const { delCustom: id } = delBtn.dataset;
      App.state.checklist.customItems = App.state.checklist.customItems.filter((i) => i.id !== id);
      App.saveState();
      renderChecklist();
      App.showToast('Element șters din checklist');
    });

    addChecklistForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      const text = newChecklistInput?.value.trim() ?? '';
      if (!text) return;
      const targetCat = App.state.checklist.activeTab === 'all' ? 'documents' : App.state.checklist.activeTab;
      App.state.checklist.customItems.push({
        id: `custom_${Date.now()}`,
        text,
        category: targetCat,
        done: false
      });
      if (newChecklistInput) newChecklistInput.value = '';
      App.saveState();
      renderChecklist();
      App.showToast(`Adăugat la ${getCategoryShortLabel(targetCat)}`);
    });

    resetChecklistBtn?.addEventListener('click', () => {
      const activeCat = App.state.checklist.activeTab || 'all';
      if (activeCat === 'all') {
        App.state.checklist.checked = {};
        App.state.checklist.customItems.forEach((i) => {
          i.done = false;
        });
        App.showToast('Tot checklist-ul a fost resetat');
      } else {
        App.DATA.checklistGroups.forEach((g) => {
          if ((g.category || 'car') === activeCat) {
            g.items.forEach((it) => delete App.state.checklist.checked[it.id]);
          }
        });
        App.state.checklist.customItems.forEach((i) => {
          if ((i.category || 'documents') === activeCat) i.done = false;
        });
        App.showToast(`Checklist resetat: ${getCategoryShortLabel(activeCat)}`);
      }
      App.saveState();
      renderChecklist();
    });

    renderChecklist();
  };

  Object.assign(App, {
    checklistRemaining: 0,
    updatePackingTabBadge,
    setChecklistOpen,
    renderChecklist,
    initChecklist
  });
})();
