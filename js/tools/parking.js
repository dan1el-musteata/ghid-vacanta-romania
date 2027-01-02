// Tool: offline parked car locator (1-tap GPS + note)

(() => {
  'use strict';

  const App = window.TripApp;

  const GPS_OPTIONS = {
    enableHighAccuracy: true,
    timeout: 10000,
    maximumAge: 15000
  };
  const SHORT_MONTHS = ['ian', 'feb', 'mar', 'apr', 'mai', 'iun', 'iul', 'aug', 'sep', 'oct', 'nov', 'dec'];

  const parkingAccordion = document.getElementById('parkingAccordion');
  const parkingToggleBtn = document.getElementById('parkingToggleBtn');
  const parkingBody = document.getElementById('parkingBody');
  const parkingSummarySub = document.getElementById('parkingSummarySub');
  const parkingForm = document.getElementById('parkingForm');
  const parkingNoteInput = document.getElementById('parkingNoteInput');
  const saveParkingGpsBtn = document.getElementById('saveParkingGpsBtn');
  const parkingSavedBox = document.getElementById('parkingSavedBox');

  let isParkingOpen = false;
  let isLocating = false;

  const formatSavedTime = (isoString) => {
    if (!isoString) return '';
    const dt = new Date(isoString);
    if (Number.isNaN(dt.getTime())) return '';

    const pad = (n) => String(n).padStart(2, '0');
    const timeStr = `${pad(dt.getHours())}:${pad(dt.getMinutes())}`;
    const diffMin = Math.floor((Date.now() - dt.getTime()) / 60000);

    if (diffMin < 1) return `chiar acum (${timeStr})`;
    if (diffMin < 60) return `acum ${diffMin} min (${timeStr})`;

    const diffHours = Math.floor(diffMin / 60);
    if (diffHours < 24) return `acum ${diffHours}h (${timeStr})`;

    return `${dt.getDate()} ${SHORT_MONTHS[dt.getMonth()]}., ${timeStr}`;
  };

  const getGpsErrorMessage = (err) => {
    if (!err) return 'Nu s-a putut obține poziția GPS';
    if (err.code === 1) return 'Accesul la locație a fost refuzat';
    if (err.code === 2) return 'Semnal GPS indisponibil (ex. parcare subterană)';
    if (err.code === 3) return 'Semnal GPS prea slab — salvează doar notița';
    return 'Nu s-a putut obține poziția GPS';
  };

  const setParkingOpen = (open) => {
    isParkingOpen = Boolean(open);
    parkingAccordion?.classList.toggle('is-open', isParkingOpen);
    parkingToggleBtn?.setAttribute('aria-expanded', String(isParkingOpen));
    if (parkingBody) parkingBody.style.display = isParkingOpen ? 'block' : 'none';
    renderParking();
  };

  const clearParkedCar = () => {
    App.state.parking.saved = null;
    if (parkingNoteInput) parkingNoteInput.value = '';
    App.saveState();
    renderParking();
    App.showToast('Parcare ștearsă');
  };

  const buildSavedParkingHtml = (parked, hasCoords, titleText) => {
    const walkMapsUrl = hasCoords
      ? `https://www.google.com/maps/dir/?api=1&destination=${parked.lat},${parked.lng}&travelmode=walking`
      : '';
    const timeStr = formatSavedTime(parked.savedAt);

    const coordsBadge = hasCoords
      ? `<span class="pk-badge is-gps">${App.ico('pin', 'ico-xs')} GPS${parked.accuracy ? ` ±${parked.accuracy} m` : ''} · ${parked.lat.toFixed(4)}, ${parked.lng.toFixed(4)}</span>`
      : `<span class="pk-badge">${App.ico('note', 'ico-xs')} Doar notiță (fără GPS)</span>`;

    const navButtonsHtml = hasCoords
      ? `
        <div class="btn-row">
          <a class="btn btn-primary btn-sm btn-full" target="_blank" rel="noopener" href="${walkMapsUrl}">
            ${App.ico('compass', 'ico-sm')} Spre mașină
          </a>
        </div>
      `
      : '';

    return `
      <div class="pk-saved-head">
        <strong class="pk-saved-title">${App.ico('car', 'ico-sm')} ${titleText}</strong>
        ${timeStr ? `<span class="pk-saved-time">${App.ico('clock', 'ico-xs')} ${timeStr}</span>` : ''}
      </div>
      ${parked.note ? `<div class="pk-saved-note">${App.escapeHtml(parked.note)}</div>` : ''}
      <div class="pk-badge-row">${coordsBadge}</div>
      ${navButtonsHtml}
      <button type="button" class="btn btn-danger-soft btn-sm btn-full" data-clear-parking style="margin-top:8px;">
        ${App.ico('trash', 'ico-sm')} Șterge parcarea
      </button>
    `;
  };

  const renderParking = () => {
    const parked = App.state.parking.saved;
    const hasCoords = Boolean(
      parked && typeof parked.lat === 'number' && typeof parked.lng === 'number'
    );

    if (parkingForm) {
      parkingForm.style.display = parked ? 'none' : 'flex';
    }

    if (saveParkingGpsBtn) {
      saveParkingGpsBtn.disabled = isLocating;
      saveParkingGpsBtn.innerHTML = isLocating
        ? `${App.ico('rotate-ccw', 'ico-sm ico-spin')} Se caută semnal GPS...`
        : `${App.ico('pin', 'ico-sm')} Salvează parcarea`;
    }

    if (parkingSummarySub) {
      if (!parked) {
        parkingSummarySub.textContent = 'Nicio parcare salvată · Apasă pentru a salva';
      } else {
        const timeStr = formatSavedTime(parked.savedAt);
        const label = parked.note
          ? parked.note
          : hasCoords
            ? `GPS salvat${parked.accuracy ? ` (±${parked.accuracy}m)` : ''}`
            : 'Parcare salvată';
        parkingSummarySub.textContent = timeStr ? `${label} · ${timeStr}` : label;
      }
    }

    if (parkingNoteInput && !isLocating && !parked && document.activeElement !== parkingNoteInput) {
      parkingNoteInput.value = '';
    }

    if (!parked) {
      if (parkingSavedBox) {
        parkingSavedBox.style.display = 'none';
        parkingSavedBox.innerHTML = '';
      }
      return;
    }

    if (parkingSavedBox) {
      parkingSavedBox.style.display = 'block';
      parkingSavedBox.innerHTML = buildSavedParkingHtml(parked, hasCoords, 'Parcare salvată');
      parkingSavedBox.querySelector('[data-clear-parking]')?.addEventListener('click', clearParkedCar);
    }
  };

  const handleSaveGps = () => {
    if (isLocating) return;

    const pendingNote = parkingNoteInput?.value.trim() ?? '';

    if (!navigator.geolocation) {
      if (pendingNote) {
        App.state.parking.saved = {
          ...(App.state.parking.saved ?? {}),
          note: pendingNote,
          savedAt: new Date().toISOString()
        };
        App.saveState();
        renderParking();
        App.showToast('Fără GPS — am salvat notița');
      } else {
        App.showToast('Dispozitivul nu suportă GPS');
      }
      return;
    }

    isLocating = true;
    renderParking();

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        isLocating = false;
        const note = parkingNoteInput?.value.trim() || pendingNote;
        App.state.parking.saved = {
          lat: Number(pos.coords.latitude.toFixed(6)),
          lng: Number(pos.coords.longitude.toFixed(6)),
          accuracy: Number.isFinite(pos.coords.accuracy) ? Math.round(pos.coords.accuracy) : null,
          note,
          savedAt: new Date().toISOString()
        };
        App.saveState();
        renderParking();
        App.showToast('Poziția mașinii a fost salvată!');
      },
      (err) => {
        isLocating = false;
        const note = parkingNoteInput?.value.trim() || pendingNote;
        if (note) {
          App.state.parking.saved = {
            ...(App.state.parking.saved ?? {}),
            note,
            savedAt: new Date().toISOString()
          };
          App.saveState();
          renderParking();
          App.showToast('Fără semnal GPS — am salvat notița');
        } else {
          renderParking();
          App.showToast(getGpsErrorMessage(err));
        }
      },
      GPS_OPTIONS
    );
  };

  const initParking = () => {
    parkingToggleBtn?.addEventListener('click', () => setParkingOpen(!isParkingOpen));
    saveParkingGpsBtn?.addEventListener('click', handleSaveGps);
    renderParking();
  };

  Object.assign(App, {
    setParkingOpen,
    renderParking,
    initParking
  });
})();
