// Tabs Places & Food: cards, filters & custom items

(() => {
  'use strict';

  const App = window.TripApp;

  const PLACES_CHIPS_META = {
    all: { icon: 'pin', label: 'Toate' },
    nearby: { icon: 'trees', label: '4–5 ian.' },
    home: { icon: 'home', label: '6 ian.' },
    added: { icon: 'sparkles', label: 'Adăugate' },
    fav: { icon: 'star', label: 'Favorite' },
    visited: { icon: 'check', label: 'Vizitate' }
  };

  const EMPTY_PLACE_MESSAGES = {
    fav: 'Nu ai adăugat încă locații la favorite. Apasă pe stea pe orice loc care vă place!',
    visited: 'Nu ați marcat încă nicio locație ca vizitată. Apasă pe bifă după ce ajungeți acolo!',
    added: 'Nu ai adăugat încă locații proprii. Apasă pe „Adaugă” sus!',
    default: 'Nu există locații în această categorie.'
  };

  const explorePlacesPane = document.getElementById('explorePlacesPane');
  const exploreFoodPane = document.getElementById('exploreFoodPane');
  const placesListEl = document.getElementById('placesList');
  const restaurantsListEl = document.getElementById('restaurantsList');
  const addPlaceForm = document.getElementById('addPlaceForm');
  const toggleAddPlaceBtn = document.getElementById('toggleAddPlaceBtn');
  const cancelAddPlaceBtn = document.getElementById('cancelAddPlaceBtn');
  const addFoodForm = document.getElementById('addFoodForm');
  const toggleAddFoodBtn = document.getElementById('toggleAddFoodBtn');
  const cancelAddFoodBtn = document.getElementById('cancelAddFoodBtn');

  const expandedPlaceCards = {};
  let newPlaceCategory = 'nearby';

  const buildCustomNavLinks = (name, locationText = '', lat = null, lng = null) => {
    const raw = locationText.trim();
    const isUrl = /^https?:\/\//i.test(raw);
    const hasCoords = typeof lat === 'number' && typeof lng === 'number';
    const searchText = isUrl ? name.trim() : raw || name.trim();
    const query = encodeURIComponent(searchText);

    return {
      mapsDir: isUrl
        ? raw
        : `https://www.google.com/maps/search/?api=1&query=${query}`,
      wazeUrl: hasCoords
        ? App.getWazeUrl(lat, lng, name)
        : `https://www.waze.com/ul?q=${query}&navigate=yes`
    };
  };

  const mapCustomPlaceToItem = (cp) => {
    const hasCoords = typeof cp.lat === 'number' && typeof cp.lng === 'number';
    const links = buildCustomNavLinks(cp.name, cp.location, cp.lat, cp.lng);
    const catTag =
      cp.category === 'home'
        ? { text: '6 ian. (Spre casă)', cls: 'tag-blue', icon: 'home' }
        : { text: '4–5 ian. (Zonă)', cls: 'tag-green', icon: 'trees' };
    const cleanLoc = (cp.location || '').trim();

    return {
      id: cp.id,
      category: cp.category || 'nearby',
      isCustom: true,
      icon: 'pin',
      name: App.escapeHtml(cp.name),
      lat: hasCoords ? cp.lat : undefined,
      lng: hasCoords ? cp.lng : undefined,
      distance: 'Adăugat de tine',
      direction: cleanLoc && !/^https?:\/\//i.test(cleanLoc)
        ? App.escapeHtml(cleanLoc)
        : 'Locație personalizată',
      description: cp.note ? App.escapeHtml(cp.note) : 'Locație adăugată manual în ghidul vostru.',
      meta: 'Salvat local în telefon',
      tags: [{ text: 'Adăugat', cls: 'tag-purple', icon: 'sparkles' }, catTag],
      mapsDir: links.mapsDir,
      wazeUrl: links.wazeUrl
    };
  };

  const mapCustomFoodToItem = (cf) => {
    const hasCoords = typeof cf.lat === 'number' && typeof cf.lng === 'number';
    const links = buildCustomNavLinks(cf.name, cf.location, cf.lat, cf.lng);
    const cleanLoc = (cf.location || '').trim();

    return {
      id: cf.id,
      isCustom: true,
      icon: 'utensils',
      name: App.escapeHtml(cf.name),
      lat: hasCoords ? cf.lat : undefined,
      lng: hasCoords ? cf.lng : undefined,
      distance: 'Adăugat de tine',
      direction: cleanLoc && !/^https?:\/\//i.test(cleanLoc)
        ? App.escapeHtml(cleanLoc)
        : 'Loc de mâncat adăugat',
      description: cf.note ? App.escapeHtml(cf.note) : 'Restaurant / cafenea adăugată manual în lista voastră.',
      meta: 'Salvat local în telefon',
      tags: [{ text: 'Adăugat', cls: 'tag-purple', icon: 'sparkles' }],
      mapsDir: links.mapsDir,
      wazeUrl: links.wazeUrl
    };
  };

  const sortUnvisitedFirst = (list) =>
    [...list].sort(
      (a, b) => Number(Boolean(App.state.places.visited[a.id])) - Number(Boolean(App.state.places.visited[b.id]))
    );

  const buildPlaceCardHtml = (item, customType) => {
    const isFav = Boolean(App.state.places.favorites[item.id]);
    const isVisited = Boolean(App.state.places.visited[item.id]);
    const isExpanded = Boolean(expandedPlaceCards[item.id]);
    const isWaze = App.state.preferences.navApp === 'waze';

    const cardClasses = [
      'place-card',
      item.highlight ? 'is-highlight' : '',
      item.warning ? 'is-warning' : '',
      isVisited ? 'is-visited' : ''
    ].filter(Boolean);

    let tagsHtml = (item.tags ?? [])
      .map((t) => `<span class="tag ${t.cls}">${t.icon ? App.ico(t.icon, 'ico-xs') : ''} ${t.text}</span>`)
      .join('');

    if (isVisited) {
      tagsHtml = `<span class="tag tag-green">${App.ico('check', 'ico-xs')} Vizitat</span>${tagsHtml}`;
    }

    const wazeHref = item.wazeUrl || App.getWazeUrl(item.lat, item.lng, item.name);
    const primaryHref = App.getNavLink(item.mapsDir, wazeHref);
    const primaryHtml = App.getNavHtml(
      `${App.ico('compass', 'ico-sm')} Traseu Maps`,
      `${App.ico('navigation', 'ico-sm')} Waze`
    );
    const altHref = isWaze ? item.mapsDir : wazeHref;
    const altHtml = isWaze
      ? `${App.ico('map', 'ico-sm')} Maps`
      : `${App.ico('navigation', 'ico-sm')} Waze`;
    const altCls = isWaze ? 'btn-soft' : 'btn-waze';

    const deleteBtnHtml = item.isCustom
      ? `<button type="button" class="mini-toggle" data-delete-custom="${customType}" data-id="${item.id}" aria-label="Șterge" title="Șterge" style="color:var(--danger);">${App.ico('trash', 'ico-sm')}</button>`
      : '';

    const weatherSlotHtml =
      customType === 'place' && typeof item.lat === 'number' && typeof item.lng === 'number'
        ? `<div class="place-weather-slot" data-place-weather-slot="${item.id}">${App.buildPlaceWeatherHtml?.(item) ?? ''}</div>`
        : '';

    const navRowHtml = item.isCustom
      ? `<a class="btn btn-primary btn-sm btn-full" target="_blank" rel="noopener" href="${item.mapsDir}">${App.ico('compass', 'ico-sm')} Deschide în Google Maps</a>`
      : `
          <a class="btn btn-primary btn-sm" target="_blank" rel="noopener" href="${primaryHref}">${primaryHtml}</a>
          <a class="btn ${altCls} btn-sm" target="_blank" rel="noopener" href="${altHref}">${altHtml}</a>
        `;

    return `
      <article class="${cardClasses.join(' ')}" data-item-id="${item.id}">
        ${tagsHtml ? `<div class="tag-row">${tagsHtml}</div>` : ''}
        <div class="place-top">
          <h3 class="place-title">${App.ico(item.icon || 'pin')} <span>${item.name}</span></h3>
          <div class="place-quick-actions">
            <button type="button" class="mini-toggle ${isFav ? 'fav-active' : ''}" data-action="fav" data-id="${item.id}" aria-label="Salvează la favorite" title="Favorit">
              ${App.ico(isFav ? 'star-fill' : 'star', 'ico-sm')}
            </button>
            <button type="button" class="mini-toggle ${isVisited ? 'visited-active' : ''}" data-action="visited" data-id="${item.id}" aria-label="Marchează ca vizitat" title="Vizitat">
              ${App.ico('check', 'ico-sm')}
            </button>
            ${deleteBtnHtml}
          </div>
        </div>
        <div class="place-submeta">
          <span class="dist-pill">${item.distance}</span>
        </div>
        <div class="place-details-panel"${isExpanded ? '' : ' style="display:none;"'}>
          <div class="dir-text">${App.ico('compass', 'ico-xs')} ${item.direction}</div>
          <p class="place-desc">${item.description}</p>
          <div class="place-info-bar">${item.meta}</div>
          ${weatherSlotHtml}
        </div>
        <button type="button" class="details-toggle-btn${isExpanded ? ' is-open' : ''}" data-toggle-details="${item.id}" aria-expanded="${isExpanded}">
          ${isExpanded ? 'Ascunde' : 'Detalii'} ${App.ico('chevron-down', 'ico-xs')}
        </button>
        <div class="btn-row">
          ${navRowHtml}
        </div>
      </article>
    `;
  };

  const renderPlaces = () => {
    if (!placesListEl) return;

    const customItems = App.state.places.customPlaces.map(mapCustomPlaceToItem);
    const allPlaces = [...App.DATA.places, ...customItems];
    const filter = App.state.places.filter || 'all';

    const counts = {
      all: allPlaces.length,
      nearby: allPlaces.filter((p) => p.category === 'nearby').length,
      home: allPlaces.filter((p) => p.category === 'home').length,
      added: customItems.length,
      fav: allPlaces.filter((p) => Boolean(App.state.places.favorites[p.id])).length,
      visited: allPlaces.filter((p) => Boolean(App.state.places.visited[p.id])).length
    };

    document.querySelectorAll('#placesFilterBar .seg-btn').forEach((btn) => {
      const f = btn.dataset.filter;
      const meta = PLACES_CHIPS_META[f];
      if (!meta) return;
      btn.classList.toggle('active', f === filter);
      btn.innerHTML = `${App.ico(meta.icon, 'ico-xs')} ${meta.label} (${counts[f]})`;
    });

    const filtered = sortUnvisitedFirst(
      allPlaces.filter((p) => {
        if (filter === 'nearby') return p.category === 'nearby';
        if (filter === 'home') return p.category === 'home';
        if (filter === 'added') return Boolean(p.isCustom);
        if (filter === 'fav') return Boolean(App.state.places.favorites[p.id]);
        if (filter === 'visited') return Boolean(App.state.places.visited[p.id]);
        return true;
      })
    );

    if (filtered.length === 0) {
      const emptyMsg = EMPTY_PLACE_MESSAGES[filter] ?? EMPTY_PLACE_MESSAGES.default;
      placesListEl.innerHTML = `<div class="empty-state">${emptyMsg}</div>`;
      return;
    }

    placesListEl.innerHTML = filtered.map((p) => buildPlaceCardHtml(p, 'place')).join('');
  };

  const renderRestaurants = () => {
    if (!restaurantsListEl) return;

    const tab = App.state.places.foodTab === 'added' ? 'added' : 'recommended';
    const customFoods = App.state.places.customRestaurants.map(mapCustomFoodToItem);

    document.querySelectorAll('#foodTabControl .seg-btn').forEach((btn) => {
      const key = btn.dataset.foodTab;
      btn.classList.toggle('active', key === tab);
      btn.innerHTML =
        key === 'recommended'
          ? `${App.ico('star', 'ico-sm')} Recomandate (${App.DATA.restaurants.length})`
          : `${App.ico('sparkles', 'ico-sm')} Adăugate (${customFoods.length})`;
    });

    const items = sortUnvisitedFirst(tab === 'added' ? customFoods : App.DATA.restaurants);

    if (items.length === 0) {
      restaurantsListEl.innerHTML =
        '<div class="empty-state">Nu ai adăugat încă restaurante sau cafenele. Apasă pe „Adaugă” sus!</div>';
      return;
    }

    restaurantsListEl.innerHTML = items.map((r) => buildPlaceCardHtml(r, 'food')).join('');
  };

  const findPlaceWithCoords = (placeId) => {
    const fromGuide = (App.DATA.places ?? []).find((p) => p.id === placeId);
    if (fromGuide) return fromGuide;
    const fromCustom = (App.state.places.customPlaces ?? []).find((p) => p.id === placeId);
    return fromCustom && typeof fromCustom.lat === 'number' && typeof fromCustom.lng === 'number'
      ? fromCustom
      : null;
  };

  const handleCardDelegatedClicks = async (e) => {
    const weatherBtn = e.target.closest('[data-place-weather]');
    if (weatherBtn) {
      const placeId = weatherBtn.dataset.placeWeather;
      const place = findPlaceWithCoords(placeId);
      const slotEl = weatherBtn.closest('[data-place-weather-slot]');
      if (!place || !slotEl || !App.fetchAndSaveLocationWeather) return;

      slotEl.innerHTML = App.buildPlaceWeatherHtml(place, true);
      const response = await App.fetchAndSaveLocationWeather(place);

      if (response.ok && response.data) {
        App.showToast(`Vreme actualizată: ${place.name} (${response.data.current.temp}°C)`);
      } else {
        slotEl.innerHTML = App.buildPlaceWeatherHtml(place, false);
        App.showToast(response.error || 'Nu s-a putut actualiza vremea');
      }
      return;
    }

    const detailsBtn = e.target.closest('[data-toggle-details]');
    if (detailsBtn) {
      const cardId = detailsBtn.dataset.toggleDetails;
      const nextOpen = !expandedPlaceCards[cardId];
      expandedPlaceCards[cardId] = nextOpen;

      const cardEl = detailsBtn.closest('.place-card');
      const panelEl = cardEl?.querySelector('.place-details-panel');
      if (panelEl) panelEl.style.display = nextOpen ? 'block' : 'none';

      detailsBtn.classList.toggle('is-open', nextOpen);
      detailsBtn.setAttribute('aria-expanded', String(nextOpen));
      detailsBtn.innerHTML = `${nextOpen ? 'Ascunde' : 'Detalii'} ${App.ico('chevron-down', 'ico-xs')}`;
      return;
    }

    const delBtn = e.target.closest('[data-delete-custom]');
    if (delBtn) {
      const { deleteCustom: kind, id: delId } = delBtn.dataset;
      delete App.state.places.favorites[delId];
      delete App.state.places.visited[delId];
      delete expandedPlaceCards[delId];

      if (kind === 'place') {
        App.state.places.customPlaces = App.state.places.customPlaces.filter((p) => p.id !== delId);
        delete App.state.weather.cache[delId];
        if (App.state.weather.selectedLocation === delId) App.state.weather.selectedLocation = 'gemenea';
        App.saveState();
        renderPlaces();
        App.renderWeather?.();
        App.showToast('Locație ștearsă');
      } else if (kind === 'food') {
        App.state.places.customRestaurants = App.state.places.customRestaurants.filter((f) => f.id !== delId);
        App.saveState();
        renderRestaurants();
        App.showToast('Loc de mâncat șters');
      }
      return;
    }

    const toggleBtn = e.target.closest('.mini-toggle[data-action]');
    if (!toggleBtn) return;

    const { action, id } = toggleBtn.dataset;
    if (action === 'fav') {
      App.state.places.favorites[id] = !App.state.places.favorites[id];
      App.saveState();
      App.showToast(App.state.places.favorites[id] ? 'Salvat la favorite' : 'Scos din favorite');
    } else if (action === 'visited') {
      App.state.places.visited[id] = !App.state.places.visited[id];
      App.saveState();
      App.showToast(App.state.places.visited[id] ? 'Marcat vizitat (mutat la final)' : 'Demarcat ca vizitat');
    }

    renderPlaces();
    renderRestaurants();
  };

  const setExploreTab = (subTab) => {
    const resolved = subTab === 'food' ? 'food' : 'places';
    App.state.navigation.exploreTab = resolved;

    if (explorePlacesPane) explorePlacesPane.style.display = resolved === 'places' ? 'block' : 'none';
    if (exploreFoodPane) exploreFoodPane.style.display = resolved === 'food' ? 'block' : 'none';

    document.querySelectorAll('#exploreModeControl .seg-btn').forEach((btn) => {
      const isActive = btn.dataset.exploreTab === resolved;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-selected', String(isActive));
    });
  };

  const initPlaces = () => {
    document.querySelectorAll('#exploreModeControl .seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        setExploreTab(btn.dataset.exploreTab);
        App.saveState();
      });
    });

    document.querySelectorAll('#placesFilterBar .seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        App.state.places.filter = btn.dataset.filter;
        App.saveState();
        renderPlaces();
      });
    });

    document.querySelectorAll('#foodTabControl .seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        App.state.places.foodTab = btn.dataset.foodTab;
        App.saveState();
        renderRestaurants();
      });
    });

    toggleAddPlaceBtn?.addEventListener('click', () => {
      if (!addPlaceForm) return;
      const isOpen = addPlaceForm.style.display !== 'none';
      addPlaceForm.style.display = isOpen ? 'none' : 'block';
      if (!isOpen) document.getElementById('newPlaceName')?.focus();
    });

    cancelAddPlaceBtn?.addEventListener('click', () => {
      if (addPlaceForm) addPlaceForm.style.display = 'none';
    });

    document.querySelectorAll('#newPlaceCatControl .seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        newPlaceCategory = btn.dataset.newCat;
        document.querySelectorAll('#newPlaceCatControl .seg-btn').forEach((b) => {
          b.classList.toggle('active', b === btn);
        });
      });
    });

    addPlaceForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      const nameEl = document.getElementById('newPlaceName');
      const locEl = document.getElementById('newPlaceLocation');
      const noteEl = document.getElementById('newPlaceNote');
      const name = nameEl?.value.trim() ?? '';
      if (!name) return;

      const location = locEl?.value.trim() ?? '';
      const note = noteEl?.value.trim() ?? '';
      const coords = App.extractCoordsFromText?.(location) ?? null;

      const newPlace = {
        id: `cplace_${Date.now()}`,
        category: newPlaceCategory,
        name,
        location,
        note
      };
      if (coords) {
        newPlace.lat = coords.lat;
        newPlace.lng = coords.lng;
      }

      App.state.places.customPlaces.unshift(newPlace);
      if (nameEl) nameEl.value = '';
      if (locEl) locEl.value = '';
      if (noteEl) noteEl.value = '';
      addPlaceForm.style.display = 'none';
      App.saveState();
      renderPlaces();
      App.renderWeather?.();
      App.showToast('Locație adăugată!');

      if (coords && navigator.onLine) {
        App.fetchAndSaveLocationWeather?.(newPlace);
      }
    });

    toggleAddFoodBtn?.addEventListener('click', () => {
      if (!addFoodForm) return;
      const isOpen = addFoodForm.style.display !== 'none';
      addFoodForm.style.display = isOpen ? 'none' : 'block';
      if (!isOpen) document.getElementById('newFoodName')?.focus();
    });

    cancelAddFoodBtn?.addEventListener('click', () => {
      if (addFoodForm) addFoodForm.style.display = 'none';
    });

    addFoodForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      const nameEl = document.getElementById('newFoodName');
      const locEl = document.getElementById('newFoodLocation');
      const noteEl = document.getElementById('newFoodNote');
      const name = nameEl?.value.trim() ?? '';
      if (!name) return;

      const location = locEl?.value.trim() ?? '';
      const note = noteEl?.value.trim() ?? '';
      const coords = App.extractCoordsFromText?.(location) ?? null;

      const newFood = {
        id: `cfood_${Date.now()}`,
        name,
        location,
        note
      };
      if (coords) {
        newFood.lat = coords.lat;
        newFood.lng = coords.lng;
      }

      App.state.places.customRestaurants.unshift(newFood);
      if (nameEl) nameEl.value = '';
      if (locEl) locEl.value = '';
      if (noteEl) noteEl.value = '';
      addFoodForm.style.display = 'none';
      App.state.places.foodTab = 'added';
      App.saveState();
      renderRestaurants();
      App.showToast('Adăugat la Mâncare → Adăugate');
    });

    document.addEventListener('click', handleCardDelegatedClicks);

    setExploreTab(App.state.navigation.exploreTab);
    renderPlaces();
    renderRestaurants();
  };

  Object.assign(App, {
    setExploreTab,
    renderPlaces,
    renderRestaurants,
    initPlaces
  });
})();
