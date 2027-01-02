// Tool: offline-cached per-location weather via Open-Meteo API

(() => {
  'use strict';

  const App = window.TripApp;

  const WEATHER_API_URL = 'https://api.open-meteo.com/v1/forecast';
  const HERO_WEATHER_ID = 'gemenea';
  const HERO_REFRESH_INTERVAL_MS = 60 * 60 * 1000;
  const ARRIVAL_DATE = '2027-01-04';
  const ARRIVAL_HOUR = '15:00';
  const ARRIVAL_TIMESTAMP = `${ARRIVAL_DATE}T${ARRIVAL_HOUR}`;
  const API_FORECAST_DAYS = 10;
  const FORECAST_DAYS = 3;
  const TIMEZONE = 'Europe/Bucharest';
  const SHORT_DAYS = ['Dum', 'Lun', 'Mar', 'Mie', 'Joi', 'Vin', 'Sâm'];
  const SHORT_MONTHS = ['ian', 'feb', 'mar', 'apr', 'mai', 'iun', 'iul', 'aug', 'sep', 'oct', 'nov', 'dec'];

  const weatherSelect = document.getElementById('weatherSelect');
  const weatherSelectTrigger = document.getElementById('weatherSelectTrigger');
  const weatherSelectLabel = document.getElementById('weatherSelectLabel');
  const weatherSelectTemp = document.getElementById('weatherSelectTemp');
  const weatherSelectMenu = document.getElementById('weatherSelectMenu');
  const weatherDisplay = document.getElementById('weatherDisplay');
  const weatherLastUpdated = document.getElementById('weatherLastUpdated');
  const heroStatTemp = document.getElementById('heroStatTemp');
  const heroTempBadge = document.getElementById('heroTempBadge');
  const planWeatherCard = document.getElementById('planWeatherCard');

  let isForecastOpen = false;
  let isDropdownOpen = false;
  let isFetching = false;
  let fetchRequestSeq = 0;
  let isHeroFetching = false;
  let heroRefreshTimer = null;

  const describeWmoCode = (code) => {
    if (code === 0) return { label: 'Senin', icon: 'sun' };
    if (code <= 2) return { label: 'Parțial noros', icon: 'cloud-sun' };
    if (code === 3) return { label: 'Cer înnorat', icon: 'cloud' };
    if (code === 45 || code === 48) return { label: 'Ceață / chiciură', icon: 'wind' };
    if (code >= 51 && code <= 67) return { label: 'Ploaie / burniță', icon: 'cloud-rain' };
    if (code >= 71 && code <= 77) return { label: 'Ninsoare', icon: 'snowflake' };
    if (code >= 80 && code <= 82) return { label: 'Averse de ploaie', icon: 'cloud-rain' };
    if (code === 85 || code === 86) return { label: 'Averse de zăpadă', icon: 'snowflake' };
    if (code >= 95) return { label: 'Furtună', icon: 'cloud-rain' };
    return { label: 'Vreme variabilă', icon: 'cloud-sun' };
  };

  const formatTimestamp = (isoString) => {
    if (!isoString) return 'Neactualizat încă';
    const dt = new Date(isoString);
    if (Number.isNaN(dt.getTime())) return 'Neactualizat încă';

    const pad = (n) => String(n).padStart(2, '0');
    const timeStr = `${pad(dt.getHours())}:${pad(dt.getMinutes())}`;
    const diffMin = Math.floor((Date.now() - dt.getTime()) / 60000);

    if (diffMin < 1) return `Actualizat: chiar acum (${timeStr})`;
    if (diffMin < 60) return `Actualizat: acum ${diffMin} min (${timeStr})`;

    const diffHours = Math.floor(diffMin / 60);
    if (diffHours < 24) return `Actualizat: acum ${diffHours}h (${timeStr})`;

    return `Actualizat: ${dt.getDate()} ${SHORT_MONTHS[dt.getMonth()]}., ${timeStr}`;
  };

  const formatDayLabel = (isoDate, idx) => {
    if (idx === 0) return 'Azi';
    if (idx === 1) return 'Mâine';
    const [y, m, d] = isoDate.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    return `${SHORT_DAYS[dt.getDay()]} ${d} ${SHORT_MONTHS[m - 1]}`;
  };

  const LOW_VISIBILITY_METERS = 2000;

  const extractHourMinute = (isoDateTime) =>
    typeof isoDateTime === 'string' && isoDateTime.length >= 16 ? isoDateTime.slice(11, 16) : null;

  const formatVisibility = (meters) => {
    if (typeof meters !== 'number' || !Number.isFinite(meters)) return '—';
    if (meters < 1000) return `${Math.max(0, Math.round(meters))} m`;
    if (meters < 10000) return `${Number((meters / 1000).toFixed(1))} km`;
    return `${Math.round(meters / 1000)} km`;
  };

  const isLowVisibility = (meters) =>
    typeof meters === 'number' && Number.isFinite(meters) && meters < LOW_VISIBILITY_METERS;

  const buildSunVisibilityStrip = ({ sunrise, sunset, visibilityM }) => {
    if (!sunrise && !sunset && typeof visibilityM !== 'number') return '';
    const fogWarn = isLowVisibility(visibilityM);
    const visText = fogWarn ? `${formatVisibility(visibilityM)} · Ceață` : formatVisibility(visibilityM);

    return `
      <div class="weather-sun-strip">
        <div class="ws-item">
          <span class="ws-lbl">${App.ico('sunrise', 'ico-xs')} Răsărit</span>
          <strong class="ws-val">${sunrise || '—'}</strong>
        </div>
        <div class="ws-item is-sunset">
          <span class="ws-lbl">${App.ico('sunset', 'ico-xs')} Apus</span>
          <strong class="ws-val">${sunset || '—'}</strong>
        </div>
        <div class="ws-item${fogWarn ? ' is-fog' : ''}">
          <span class="ws-lbl">${App.ico('eye', 'ico-xs')} Vizibilitate</span>
          <strong class="ws-val">${visText}</strong>
        </div>
      </div>
    `;
  };

  const findCurrentHourlyIndex = (raw) => {
    const times = raw?.hourly?.time;
    if (!Array.isArray(times) || times.length === 0) return -1;

    const currentHourPrefix = typeof raw?.current?.time === 'string'
      ? raw.current.time.slice(0, 13)
      : '';
    if (!currentHourPrefix) return 0;

    const idx = times.findIndex((t) => typeof t === 'string' && t.startsWith(currentHourPrefix));
    return idx >= 0 ? idx : 0;
  };

  const findCurrentSnowDepthMm = (raw) => {
    const depths = raw?.hourly?.snow_depth;
    const idx = findCurrentHourlyIndex(raw);
    if (!Array.isArray(depths) || idx < 0) return 0;
    return Math.max(0, Math.round((depths[idx] ?? 0) * 1000));
  };

  const findCurrentVisibilityM = (raw) => {
    const vis = raw?.hourly?.visibility;
    const idx = findCurrentHourlyIndex(raw);
    if (!Array.isArray(vis) || idx < 0) return null;
    const val = vis[idx];
    return typeof val === 'number' && Number.isFinite(val) ? Math.round(val) : null;
  };

  const findDailySnowDepthMm = (raw, isoDate) => {
    const times = raw?.hourly?.time;
    const depths = raw?.hourly?.snow_depth;
    if (!Array.isArray(times) || !Array.isArray(depths) || !isoDate) return 0;

    let maxDepthMeters = 0;
    for (let i = 0; i < times.length; i++) {
      if (typeof times[i] === 'string' && times[i].startsWith(isoDate)) {
        const val = depths[i] ?? 0;
        if (val > maxDepthMeters) maxDepthMeters = val;
      }
    }
    return Math.max(0, Math.round(maxDepthMeters * 1000));
  };

  const formatSnowMm = (mm) => {
    if (!mm || mm <= 0) return '0 mm';
    return `${Math.round(mm)} mm`;
  };

  const buildDaySnowBadge = (day) => {
    const depth = day.snowDepthMm ?? 0;
    const fall = day.snowfallMm ?? 0;

    if (fall > 0 && depth > 0) {
      return `<span class="wf-day-snow has-snow">${App.ico('snowflake', 'ico-xs')} +${fall} mm · sol ${depth} mm</span>`;
    }
    if (fall > 0) {
      return `<span class="wf-day-snow has-snow">${App.ico('snowflake', 'ico-xs')} +${fall} mm</span>`;
    }
    if (depth > 0) {
      return `<span class="wf-day-snow has-snow">${App.ico('snowflake', 'ico-xs')} sol ${depth} mm</span>`;
    }
    return `<span class="wf-day-snow">${App.ico('snowflake', 'ico-xs')} 0 mm</span>`;
  };

  const extractArrivalForecast = (raw) => {
    const hTimes = raw?.hourly?.time;
    if (!Array.isArray(hTimes)) return null;

    const hIdx = hTimes.findIndex((t) => typeof t === 'string' && t.startsWith(ARRIVAL_TIMESTAMP));
    if (hIdx < 0) return null;

    const h = raw.hourly;
    const dTimes = raw?.daily?.time;
    const dIdx = Array.isArray(dTimes) ? dTimes.indexOf(ARRIVAL_DATE) : -1;
    const code = h.weather_code?.[hIdx] ?? 0;
    const desc = describeWmoCode(code);

    return {
      date: ARRIVAL_DATE,
      hour: ARRIVAL_HOUR,
      temp: Math.round(h.temperature_2m?.[hIdx] ?? 0),
      feelsLike: Math.round(h.apparent_temperature?.[hIdx] ?? h.temperature_2m?.[hIdx] ?? 0),
      humidity: Math.round(h.relative_humidity_2m?.[hIdx] ?? 0),
      precipProb: Math.round(h.precipitation_probability?.[hIdx] ?? 0),
      windKmh: Math.round(h.wind_speed_10m?.[hIdx] ?? 0),
      snowfallMm: Math.max(0, Math.round((h.snowfall?.[hIdx] ?? 0) * 10)),
      snowDepthMm: Math.max(0, Math.round((h.snow_depth?.[hIdx] ?? 0) * 1000)),
      visibilityM: typeof h.visibility?.[hIdx] === 'number' ? Math.round(h.visibility[hIdx]) : null,
      sunrise: dIdx >= 0 ? extractHourMinute(raw.daily.sunrise?.[dIdx]) : null,
      sunset: dIdx >= 0 ? extractHourMinute(raw.daily.sunset?.[dIdx]) : null,
      minTemp: dIdx >= 0 ? Math.round(raw.daily.temperature_2m_min?.[dIdx] ?? 0) : null,
      maxTemp: dIdx >= 0 ? Math.round(raw.daily.temperature_2m_max?.[dIdx] ?? 0) : null,
      daySnowfallMm: dIdx >= 0 ? Math.max(0, Math.round((raw.daily.snowfall_sum?.[dIdx] ?? 0) * 10)) : 0,
      code,
      label: desc.label,
      icon: desc.icon
    };
  };

  const mapWeatherResponse = (raw, fetchedAt) => {
    const cur = raw?.current;
    const daily = raw?.daily;
    if (!cur || !daily?.time) return null;

    const curDesc = describeWmoCode(cur.weather_code);
    const snowDepthMm = findCurrentSnowDepthMm(raw);
    const visibilityM = findCurrentVisibilityM(raw);
    const currentSnowfallMm = Math.max(0, Math.round((cur.snowfall ?? 0) * 10));

    const days = daily.time.slice(0, FORECAST_DAYS).map((date, idx) => {
      const desc = describeWmoCode(daily.weather_code?.[idx]);
      return {
        date,
        minTemp: Math.round(daily.temperature_2m_min?.[idx] ?? 0),
        maxTemp: Math.round(daily.temperature_2m_max?.[idx] ?? 0),
        precipProb: Math.round(daily.precipitation_probability_max?.[idx] ?? 0),
        snowfallMm: Math.max(0, Math.round((daily.snowfall_sum?.[idx] ?? 0) * 10)),
        snowDepthMm: findDailySnowDepthMm(raw, date),
        sunrise: extractHourMinute(daily.sunrise?.[idx]),
        sunset: extractHourMinute(daily.sunset?.[idx]),
        code: daily.weather_code?.[idx] ?? 0,
        label: desc.label,
        icon: desc.icon
      };
    });

    return {
      current: {
        temp: Math.round(cur.temperature_2m ?? 0),
        feelsLike: Math.round(cur.apparent_temperature ?? cur.temperature_2m ?? 0),
        windKmh: Math.round(cur.wind_speed_10m ?? 0),
        humidity: Math.round(cur.relative_humidity_2m ?? 0),
        snowDepthMm,
        snowfallMm: currentSnowfallMm,
        visibilityM,
        sunrise: days[0]?.sunrise ?? null,
        sunset: days[0]?.sunset ?? null,
        code: cur.weather_code ?? 0,
        label: curDesc.label,
        icon: curDesc.icon
      },
      daily: days,
      arrival: extractArrivalForecast(raw),
      updatedAt: fetchedAt
    };
  };

  const fetchLocationWeather = async (location) => {
    const res = await App.http.requestJson(WEATHER_API_URL, {
      params: {
        latitude: location.lat,
        longitude: location.lng,
        current: 'temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m,snowfall',
        hourly: 'temperature_2m,apparent_temperature,relative_humidity_2m,precipitation_probability,weather_code,wind_speed_10m,snowfall,snow_depth,visibility',
        daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,snowfall_sum,sunrise,sunset',
        forecast_days: API_FORECAST_DAYS,
        timezone: TIMEZONE
      }
    });

    if (!res.ok) return res;

    const normalized = mapWeatherResponse(res.data, res.fetchedAt);
    if (!normalized) {
      return App.http.createResponse({
        ok: false,
        status: res.status,
        error: 'Răspuns invalid de la serviciul meteo'
      });
    }

    return App.http.createResponse({
      ok: true,
      data: normalized,
      status: res.status
    });
  };

  const EXCLUDED_PLACE_IDS = new Set(['palas-iasi']);

  const getAllWeatherLocations = () => {
    const baseCities = App.DATA.weatherLocations ?? [];
    const guidePlaces = (App.DATA.places ?? [])
      .filter((p) => typeof p.lat === 'number' && typeof p.lng === 'number' && !EXCLUDED_PLACE_IDS.has(p.id))
      .map((p) => ({
        id: p.id,
        name: p.name,
        subtitle: p.direction,
        icon: p.icon || 'pin',
        lat: p.lat,
        lng: p.lng
      }));

    const customPlaces = (App.state.places.customPlaces ?? [])
      .filter((p) => typeof p.lat === 'number' && typeof p.lng === 'number')
      .map((p) => ({
        id: p.id,
        name: p.name,
        subtitle: p.location || 'Adăugat de tine',
        icon: 'sparkles',
        lat: p.lat,
        lng: p.lng
      }));

    return [...baseCities, ...guidePlaces, ...customPlaces];
  };

  const getActiveLocation = () => {
    const list = getAllWeatherLocations();
    return list.find((loc) => loc.id === App.state.weather.selectedLocation) ?? list[0];
  };

  const setDropdownOpen = (open) => {
    isDropdownOpen = Boolean(open);
    weatherSelect?.classList.toggle('is-open', isDropdownOpen);
    weatherSelectTrigger?.setAttribute('aria-expanded', String(isDropdownOpen));

    if (isDropdownOpen && weatherSelectMenu) {
      const activeOpt = weatherSelectMenu.querySelector('.cs-option.active');
      activeOpt?.scrollIntoView({ block: 'nearest' });
    }
  };

  const setWeatherForecastOpen = (open) => {
    isForecastOpen = Boolean(open);
    const toggleBtn = document.getElementById('weatherForecastToggle');
    const listEl = document.getElementById('weatherForecastList');

    if (toggleBtn) {
      toggleBtn.classList.toggle('is-open', isForecastOpen);
      toggleBtn.setAttribute('aria-expanded', String(isForecastOpen));
      const labelEl = toggleBtn.querySelector('.wf-toggle-label');
      if (labelEl) {
        labelEl.textContent = isForecastOpen ? 'Ascunde zilele următoare' : 'Zilele următoare';
      }
    }

    if (listEl) {
      listEl.style.display = isForecastOpen ? 'flex' : 'none';
    }
  };

  const formatShortDate = (isoDate) => {
    if (!isoDate || typeof isoDate !== 'string') return 'Azi';
    const parts = isoDate.split('-').map(Number);
    if (parts.length !== 3 || parts.some(Number.isNaN)) return 'Azi';
    return `${parts[2]} ${SHORT_MONTHS[parts[1] - 1]}.`;
  };

  const syncHeroWeather = () => {
    const gemeneaCache = App.state.weather.cache?.[HERO_WEATHER_ID];

    if (heroStatTemp) {
      heroStatTemp.textContent = gemeneaCache?.current ? `${gemeneaCache.current.temp}°C` : '—';
    }
    heroTempBadge?.classList.toggle('hidden', !gemeneaCache?.current);

    if (!planWeatherCard) return;

    if (!gemeneaCache?.current) {
      planWeatherCard.innerHTML = `
        <div class="weather-empty">
          ${App.ico('cloud-sun', 'ico-lg')}
          <p>Nu există încă date meteo pentru <strong>Gemenea</strong>.</p>
          <span>Se actualizează automat imediat ce există conexiune la internet.</span>
        </div>
      `;
      return;
    }

    const { current, daily, arrival } = gemeneaCache;
    const today = daily?.[0] ?? null;
    const slot = arrival
      ? {
          badge: `${formatShortDate(arrival.date)} · ~${arrival.hour}`,
          temp: arrival.temp,
          feelsLike: arrival.feelsLike,
          label: arrival.label,
          icon: arrival.icon,
          minTemp: arrival.minTemp,
          maxTemp: arrival.maxTemp,
          precipProb: arrival.precipProb,
          windKmh: arrival.windKmh,
          humidity: arrival.humidity,
          snowDepthMm: arrival.snowDepthMm,
          daySnowfallMm: arrival.daySnowfallMm,
          sunrise: arrival.sunrise ?? null,
          sunset: arrival.sunset ?? null,
          visibilityM: arrival.visibilityM ?? null
        }
      : {
          badge: today ? `${formatShortDate(today.date)} · Acum` : 'Acum',
          temp: current.temp,
          feelsLike: current.feelsLike,
          label: current.label,
          icon: current.icon,
          minTemp: today?.minTemp ?? null,
          maxTemp: today?.maxTemp ?? null,
          precipProb: today?.precipProb ?? 0,
          windKmh: current.windKmh,
          humidity: current.humidity,
          snowDepthMm: current.snowDepthMm ?? 0,
          daySnowfallMm: today?.snowfallMm ?? 0,
          sunrise: current.sunrise ?? today?.sunrise ?? null,
          sunset: current.sunset ?? today?.sunset ?? null,
          visibilityM: current.visibilityM ?? null
        };

    const rangeText =
      typeof slot.minTemp === 'number' && typeof slot.maxTemp === 'number'
        ? `Ziua: <strong>${slot.minTemp}° / ${slot.maxTemp}°</strong>`
        : '';

    const hasSnow = slot.snowDepthMm > 0 || slot.daySnowfallMm > 0;
    const snowParts = [`Sol: <strong>${formatSnowMm(slot.snowDepthMm)}</strong>`];
    if (slot.daySnowfallMm > 0) {
      snowParts.push(`Ninsoare: <strong>+${formatSnowMm(slot.daySnowfallMm)}</strong>`);
    }

    const showIceWarning =
      slot.temp <= 1 || (typeof slot.minTemp === 'number' && slot.minTemp <= 1);
    const showFogWarning = isLowVisibility(slot.visibilityM);
    let alertHtml = '';
    if (showFogWarning && showIceWarning) {
      alertHtml = `Ceață (${formatVisibility(slot.visibilityM)}) și temperaturi scăzute — atenție la polei pe <strong>DJ177A</strong>.`;
    } else if (showFogWarning) {
      alertHtml = `Vizibilitate redusă (${formatVisibility(slot.visibilityM)}) — prudență pe <strong>DJ177A</strong>.`;
    } else if (showIceWarning) {
      alertHtml = 'Temperaturi scăzute — atenție la polei pe <strong>DJ177A</strong>.';
    }

    const sunStripHtml = buildSunVisibilityStrip(slot);

    planWeatherCard.innerHTML = `
      <div class="pw-head">
        <div class="pw-title-row">
          <strong class="pw-city">${App.ico('mountain', 'ico-xs')} Gemenea</strong>
          <span class="pw-badge">${App.ico('clock', 'ico-xs')} ${slot.badge}</span>
        </div>
        <div class="pw-main">
          <div class="pw-main-left">
            <span class="weather-live-ico">${App.ico(slot.icon, 'ico-lg')}</span>
            <div>
              <strong class="weather-live-temp">${slot.temp}°C</strong>
              <span class="weather-live-cond">${slot.label}</span>
            </div>
          </div>
          <div class="pw-main-right">
            <span>Se simte: <strong>${slot.feelsLike}°C</strong></span>
            ${rangeText ? `<span>${rangeText}</span>` : ''}
          </div>
        </div>
      </div>

      <div class="pw-metrics">
        <div class="pw-metric">
          <span class="pw-metric-lbl">Precipitații</span>
          <strong class="pw-metric-val">${slot.precipProb}%</strong>
        </div>
        <div class="pw-metric">
          <span class="pw-metric-lbl">Vânt</span>
          <strong class="pw-metric-val">${slot.windKmh} km/h</strong>
        </div>
        <div class="pw-metric">
          <span class="pw-metric-lbl">Umiditate</span>
          <strong class="pw-metric-val">${slot.humidity}%</strong>
        </div>
      </div>

      ${sunStripHtml}

      <div class="weather-snow-bar${hasSnow ? ' has-snow' : ''}">
        ${App.ico('snowflake', 'ico-sm')}
        <span>${hasSnow ? '<strong>Zăpadă</strong> · ' : 'Zăpadă · '}${snowParts.join(' · ')}</span>
      </div>

      ${alertHtml ? `
        <div class="pw-alert">
          ${App.ico('alert', 'ico-xs')}
          <span>${alertHtml}</span>
        </div>
      ` : ''}
    `;
  };

  const PLACE_WEATHER_KEY_MAP = {
    'palas-iasi': 'iasi'
  };

  const getPlaceWeatherKey = (placeId) => PLACE_WEATHER_KEY_MAP[placeId] ?? placeId;

  const buildPlaceWeatherHtml = (place, isLoading = false) => {
    if (!place || typeof place.lat !== 'number' || typeof place.lng !== 'number') return '';

    const cacheKey = getPlaceWeatherKey(place.id);
    const cached = App.state.weather.cache?.[cacheKey] ?? null;

    if (!cached?.current) {
      return `
        <div class="place-weather-box is-empty">
          <div class="pw-card-empty-info">
            ${App.ico('cloud-sun', 'ico-sm')}
            <span>Vremea la această locație</span>
          </div>
          <button
            type="button"
            class="pw-card-btn"
            data-place-weather="${place.id}"
            ${isLoading ? 'disabled' : ''}
          >
            ${isLoading
              ? `${App.ico('rotate-ccw', 'ico-xs ico-spin')} Se încarcă...`
              : `${App.ico('thermometer', 'ico-xs')} Afișează vremea`}
          </button>
        </div>
      `;
    }

    const { current, daily, updatedAt } = cached;
    const today = daily?.[0] ?? null;
    const snowDepthMm = current.snowDepthMm ?? 0;
    const hasSnow = snowDepthMm > 0 || (today?.snowfallMm ?? 0) > 0;

    const sunsetMeta = current.sunset || today?.sunset;
    const fogWarn = isLowVisibility(current.visibilityM);
    const sunsetBadgeHtml = sunsetMeta
      ? `<span class="pw-card-pill is-sunset">${App.ico('sunset', 'ico-xs')} Apus: ${sunsetMeta}</span>`
      : '';
    const visBadgeHtml = typeof current.visibilityM === 'number'
      ? `<span class="pw-card-pill${fogWarn ? ' is-fog' : ''}">${App.ico('eye', 'ico-xs')} ${
          fogWarn
            ? `Ceață: ${formatVisibility(current.visibilityM)}`
            : `Vizibilitate: ${formatVisibility(current.visibilityM)}`
        }</span>`
      : '';

    return `
      <div class="place-weather-box">
        <div class="pw-card-top">
          <div class="pw-card-temp-group">
            <span class="pw-card-ico">${App.ico(current.icon, 'ico-sm')}</span>
            <strong class="pw-card-temp">${current.temp}°C</strong>
            <span class="pw-card-cond">${current.label}</span>
          </div>
          <button
            type="button"
            class="pw-card-btn is-subtle"
            data-place-weather="${place.id}"
            ${isLoading ? 'disabled' : ''}
          >
            ${App.ico('rotate-ccw', `ico-xs${isLoading ? ' ico-spin' : ''}`)}
            <span>${isLoading ? 'Se încarcă...' : 'Actualizează'}</span>
          </button>
        </div>
        <div class="pw-card-meta">
          <span class="pw-card-pill">Se simte ${current.feelsLike}°C</span>
          <span class="pw-card-pill">Vânt ${current.windKmh} km/h</span>
          ${sunsetBadgeHtml}
        </div>
        <div class="pw-card-meta pw-card-meta-sub">
          <span class="pw-card-pill${hasSnow ? ' has-snow' : ''}">
            ${App.ico('snowflake', 'ico-xs')} Zăpadă: ${snowDepthMm} mm
          </span>
          ${visBadgeHtml}
        </div>
        <div class="pw-card-updated-row">
          <span class="pw-card-updated">${App.ico('clock', 'ico-xs')} ${formatTimestamp(updatedAt)}</span>
        </div>
      </div>
    `;
  };

  const syncPlaceWeatherSlots = () => {
    const placesById = new Map();
    (App.DATA.places ?? []).forEach((p) => placesById.set(p.id, p));
    (App.state.places.customPlaces ?? []).forEach((p) => {
      if (typeof p.lat === 'number' && typeof p.lng === 'number') {
        placesById.set(p.id, p);
      }
    });
    document.querySelectorAll('[data-place-weather-slot]').forEach((slotEl) => {
      const place = placesById.get(slotEl.dataset.placeWeatherSlot);
      if (place) slotEl.innerHTML = buildPlaceWeatherHtml(place, false);
    });
  };

  const fetchAndSaveLocationWeather = async (location) => {
    const response = await fetchLocationWeather(location);
    if (response.ok && response.data) {
      const cacheKey = getPlaceWeatherKey(location.id);
      App.state.weather.cache[cacheKey] = response.data;
      App.saveState();
      renderWeather();
    }
    return response;
  };

  const renderWeather = () => {
    syncHeroWeather();
    syncPlaceWeatherSlots();
    const locations = getAllWeatherLocations();
    const activeLoc = getActiveLocation();
    if (!activeLoc || !weatherSelectMenu || !weatherDisplay) return;

    const cached = App.state.weather.cache?.[activeLoc.id] ?? null;

    if (weatherSelectLabel) {
      weatherSelectLabel.innerHTML = `
        <span class="cs-trigger-ico">${App.ico(activeLoc.icon || 'pin', 'ico-xs')}</span>
        <span class="cs-trigger-name">${activeLoc.name}</span>
      `;
    }

    if (weatherSelectTemp) {
      if (cached?.current) {
        weatherSelectTemp.classList.remove('is-empty');
        weatherSelectTemp.innerHTML = `${App.ico(cached.current.icon, 'ico-xs')} ${cached.current.temp}°C`;
      } else {
        weatherSelectTemp.classList.add('is-empty');
        weatherSelectTemp.textContent = '—';
      }
    }

    const baseCount = (App.DATA.weatherLocations ?? []).length;
    weatherSelectMenu.innerHTML = locations
      .map((loc, idx) => {
        const isSelected = loc.id === activeLoc.id;
        const locCache = App.state.weather.cache?.[loc.id];
        const tempBadge = locCache?.current
          ? `<span class="cs-temp">${App.ico(locCache.current.icon, 'ico-xs')} ${locCache.current.temp}°C</span>`
          : '<span class="cs-temp is-empty">—</span>';
        const checkIcon = isSelected
          ? `<span class="cs-check">${App.ico('check', 'ico-xs')}</span>`
          : '';
        const divider = idx === baseCount
          ? '<div class="cs-divider">Locații din ghid</div>'
          : '';

        return `
          ${divider}
          <button
            type="button"
            role="option"
            aria-selected="${isSelected}"
            class="cs-option${isSelected ? ' active' : ''}"
            data-weather-loc="${loc.id}"
          >
            <span class="cs-option-left">
              ${App.ico(loc.icon || 'pin', 'ico-xs')}
              <span class="cs-option-name">${loc.name}</span>
            </span>
            <span class="cs-option-right">
              ${tempBadge}
              ${checkIcon}
            </span>
          </button>
        `;
      })
      .join('');

    if (cached?.current) {
      const { current, daily } = cached;
      const hasSnowData = typeof current.snowDepthMm === 'number';
      const todaySnowMm = daily?.[0]?.snowfallMm ?? 0;
      const hasSnow = hasSnowData && (current.snowDepthMm > 0 || (current.snowfallMm ?? 0) > 0 || todaySnowMm > 0);

      let snowBarHtml = '';
      if (!hasSnowData) {
        snowBarHtml = `
          <div class="weather-snow-bar">
            ${App.ico('snowflake', 'ico-sm')}
            <span>Zăpadă: apasă <strong>Actualizează</strong> pentru a încărca datele</span>
          </div>
        `;
      } else if (hasSnow) {
        const parts = [`Strat pe sol: <strong>${formatSnowMm(current.snowDepthMm)}</strong>`];
        if (todaySnowMm > 0) parts.push(`Ninsoare azi: <strong>${formatSnowMm(todaySnowMm)}</strong>`);
        snowBarHtml = `
          <div class="weather-snow-bar has-snow">
            ${App.ico('snowflake', 'ico-sm')}
            <span><strong>Da, este zăpadă</strong> · ${parts.join(' · ')}</span>
          </div>
        `;
      } else {
        snowBarHtml = `
          <div class="weather-snow-bar">
            ${App.ico('snowflake', 'ico-sm')}
            <span>Zăpadă pe sol: <strong>Nu (0 mm)</strong></span>
          </div>
        `;
      }

      const forecastHtml = (daily ?? [])
        .slice(0, FORECAST_DAYS)
        .map(
          (day, idx) => `
            <div class="wf-row">
              <div class="wf-row-left">
                <span class="wf-day-ico">${App.ico(day.icon, 'ico-sm')}</span>
                <span class="wf-day-name">${formatDayLabel(day.date, idx)}</span>
              </div>
              <div class="wf-row-right">
                ${buildDaySnowBadge(day)}
                <span class="wf-day-pop">${day.precipProb}%</span>
                <strong class="wf-day-temp">${day.minTemp}° / ${day.maxTemp}°</strong>
              </div>
            </div>
          `
        )
        .join('');

      const liveSunStripHtml = buildSunVisibilityStrip({
        sunrise: current.sunrise ?? daily?.[0]?.sunrise ?? null,
        sunset: current.sunset ?? daily?.[0]?.sunset ?? null,
        visibilityM: current.visibilityM ?? null
      });

      weatherDisplay.innerHTML = `
        <div class="weather-live-hero">
          <div class="weather-live-main">
            <span class="weather-live-ico">${App.ico(current.icon, 'ico-lg')}</span>
            <div>
              <strong class="weather-live-temp">${current.temp}°C</strong>
              <span class="weather-live-cond">${current.label}</span>
            </div>
          </div>
          <div class="weather-live-meta">
            <span>Se simte: <strong>${current.feelsLike}°C</strong></span>
            <span>Vânt: <strong>${current.windKmh} km/h</strong></span>
            <span>Umiditate: <strong>${current.humidity}%</strong></span>
          </div>
        </div>
        ${liveSunStripHtml}
        ${snowBarHtml}
        <div class="weather-forecast-toggle-wrap">
          <button
            type="button"
            class="weather-forecast-toggle${isForecastOpen ? ' is-open' : ''}"
            id="weatherForecastToggle"
            aria-expanded="${isForecastOpen}"
          >
            <span class="wf-toggle-label">${isForecastOpen ? 'Ascunde zilele următoare' : 'Zilele următoare'}</span>
            <span class="wf-toggle-ico">${App.ico('chevron-down', 'ico-xs')}</span>
          </button>
        </div>
        <div class="weather-forecast-list" id="weatherForecastList" style="display:${isForecastOpen ? 'flex' : 'none'};">
          ${forecastHtml}
        </div>
      `;

      document.getElementById('weatherForecastToggle')?.addEventListener('click', () => {
        setWeatherForecastOpen(!isForecastOpen);
      });
    } else {
      weatherDisplay.innerHTML = `
        <div class="weather-empty">
          ${App.ico(isFetching ? 'rotate-ccw' : 'cloud-sun', isFetching ? 'ico-lg ico-spin' : 'ico-lg')}
          <p>${isFetching ? `Se descarcă vremea pentru <strong>${activeLoc.name}</strong>...` : `Nu există date salvate pentru <strong>${activeLoc.name}</strong> (${activeLoc.subtitle}).`}</p>
          <span>${isFetching ? 'O clipă…' : 'Selectează locația din listă cât ai internet ca să salvezi prognoza offline.'}</span>
        </div>
      `;
    }

    if (weatherLastUpdated) {
      weatherLastUpdated.innerHTML = isFetching
        ? `${App.ico('rotate-ccw', 'ico-xs ico-spin')} Se actualizează ${activeLoc.name}...`
        : `${App.ico('clock', 'ico-xs')} ${formatTimestamp(cached?.updatedAt)}`;
    }

    weatherSelectMenu.querySelectorAll('.cs-option').forEach((btn) => {
      btn.addEventListener('click', () => {
        const locId = btn.dataset.weatherLoc;
        App.state.weather.selectedLocation = locId;
        App.saveState();
        setDropdownOpen(false);
        renderWeather();

        const selectedLoc = getAllWeatherLocations().find((loc) => loc.id === locId);
        if (selectedLoc) updateLocationWeather(selectedLoc);
      });
    });
  };

  const clearHeroRefreshTimer = () => {
    if (heroRefreshTimer !== null) {
      window.clearTimeout(heroRefreshTimer);
      heroRefreshTimer = null;
    }
  };

  const getHeroCacheAgeMs = () => {
    const cache = App.state.weather.cache?.[HERO_WEATHER_ID];
    if (!cache?.current || !cache.updatedAt) return Infinity;
    const updatedMs = new Date(cache.updatedAt).getTime();
    return Number.isNaN(updatedMs) ? Infinity : Math.max(0, Date.now() - updatedMs);
  };

  const isHeroCacheStale = () => {
    const cache = App.state.weather.cache?.[HERO_WEATHER_ID];
    if (!cache?.current || !cache.current.sunset) return true;
    const arrivalEndMs = new Date(`${ARRIVAL_DATE}T23:59:59`).getTime();
    if (Date.now() <= arrivalEndMs && (!cache.arrival || !cache.arrival.sunset)) return true;
    return getHeroCacheAgeMs() >= HERO_REFRESH_INTERVAL_MS;
  };

  const scheduleHeroAutoRefresh = (delayOverrideMs = null) => {
    clearHeroRefreshTimer();
    if (!navigator.onLine) return;

    const remainingMs =
      typeof delayOverrideMs === 'number'
        ? delayOverrideMs
        : Math.max(1000, HERO_REFRESH_INTERVAL_MS - getHeroCacheAgeMs());

    heroRefreshTimer = window.setTimeout(() => {
      refreshHeroWeather();
    }, remainingMs);
  };

  const refreshHeroWeather = async ({ force = false } = {}) => {
    if (!navigator.onLine || isHeroFetching) return;
    if (!force && !isHeroCacheStale()) {
      scheduleHeroAutoRefresh();
      return;
    }

    const heroLoc = getAllWeatherLocations().find((loc) => loc.id === HERO_WEATHER_ID);
    if (!heroLoc) return;

    isHeroFetching = true;
    const response = await fetchAndSaveLocationWeather(heroLoc);
    isHeroFetching = false;

    if (response.ok && response.data) {
      scheduleHeroAutoRefresh(HERO_REFRESH_INTERVAL_MS);
    } else {
      scheduleHeroAutoRefresh(HERO_REFRESH_INTERVAL_MS);
    }
  };

  const updateLocationWeather = async (location) => {
    if (!location) return;
    if (!navigator.onLine) {
      if (!App.state.weather.cache?.[location.id]?.current) {
        App.showToast('Fără internet — nu există date salvate pentru această locație');
      }
      return;
    }

    const reqId = ++fetchRequestSeq;
    isFetching = true;
    renderWeather();

    const response = await fetchLocationWeather(location);
    if (reqId === fetchRequestSeq) {
      isFetching = false;
    }

    if (response.ok && response.data) {
      const cacheKey = getPlaceWeatherKey(location.id);
      App.state.weather.cache[cacheKey] = response.data;
      App.saveState();
      renderWeather();
      if (cacheKey === HERO_WEATHER_ID) {
        scheduleHeroAutoRefresh(HERO_REFRESH_INTERVAL_MS);
      }
    } else {
      renderWeather();
    }
  };

  const initWeather = () => {
    weatherSelectTrigger?.addEventListener('click', (e) => {
      e.stopPropagation();
      setDropdownOpen(!isDropdownOpen);
    });

    document.addEventListener('click', (e) => {
      if (isDropdownOpen && weatherSelect && !weatherSelect.contains(e.target)) {
        setDropdownOpen(false);
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && isDropdownOpen) {
        setDropdownOpen(false);
      }
    });

    window.addEventListener('online', () => {
      refreshHeroWeather({ force: true });
    });

    window.addEventListener('offline', () => {
      clearHeroRefreshTimer();
    });

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && navigator.onLine) {
        refreshHeroWeather();
      }
    });

    renderWeather();

    if (navigator.onLine) {
      refreshHeroWeather();
    }
  };

  Object.assign(App, {
    fetchLocationWeather,
    fetchAndSaveLocationWeather,
    buildPlaceWeatherHtml,
    setWeatherForecastOpen,
    renderWeather,
    initWeather
  });
})();
