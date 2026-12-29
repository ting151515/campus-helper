// Module E：地點清單、Leaflet 地圖、OSRM 步行路線
// clh_places: [{ id, name, category, lat, lng, address, note, photos }]
// 定位結果與路線只在本頁暫存。離開此頁就取消尚未完成的請求。
function initPlaces() {
  const el = id => document.getElementById('place-' + id);
  const categories = { food: 'placeFood', sight: 'placeSight', errand: 'placeErrand' };
  const campus = [22.6261, 120.2653];
  const tilesURL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
  const walkingURL = 'https://routing.openstreetmap.de/routed-foot/route/v1/foot/';
  const stored = load('places', []);
  let places = Array.isArray(stored) ? stored : [];
  let filter = 'all';
  let draft = null;
  let map, tiles, pins, picked, here, line, originPin;
  let active = false;
  let operation = 0;
  let request;
  let lastQuery = -Infinity;

  function node(tag, className, text) {
    const item = document.createElement(tag);
    if (className) item.className = className;
    if (text !== undefined) item.textContent = text;
    return item;
  }

  function button(label, style, handler) {
    const btn = node('button', style, label);
    btn.type = 'button';
    btn.addEventListener('click', handler);
    return btn;
  }

  function message(id, text = '') {
    el(id).textContent = text;
    el(id).hidden = !text;
  }

  function validPoint(lat, lng) {
    return Number.isFinite(lat) && Math.abs(lat) <= 90 &&
           Number.isFinite(lng) && Math.abs(lng) <= 180;
  }

  // 將範例文字視為中英文介面的一部分。修改過的地點則保留使用者輸入。
  function displayPlace(place) {
    if (!place.sample) return place;
    const key = categories[place.category].replace('place', 'placeSample');
    return { ...place, name: t(key), address: t(key + 'Addr'), note: t(key + 'Note') };
  }

  function addExamples() {
    if (places.length) return;
    const examples = [];
    // 參考點依序為活動中心站、西子灣及行政大樓站。
    for (const [category, lat, lng] of [
      ['food', 22.62798, 120.26535],
      ['sight', 22.625731, 120.26374],
      ['errand', 22.62486, 120.26592]
    ]) {
      examples.push(displayPlace({ id: makeId(examples), category, lat, lng, photos: [], sample: true }));
    }
    commit(examples, 'all');
  }

  // 先存一份新陣列，避免容量不足時覆蓋原本的紀錄或關閉表單。
  function commit(next, nextFilter = filter) {
    if (!save('places', next)) {
      message(draft ? 'form-error' : 'status', t('placeNoSpace'));
      return false;
    }
    filter = nextFilter;
    places = next;
    endEdit();
    return true;
  }

  function removePlace(place) {
    if (confirm(tf('placeDelete', { name: place.name }))) {
      commit(places.filter(item => item.id !== place.id));
    }
  }

  function googleLink(place, start) {
    const params = new URLSearchParams({
      api: '1', destination: place.lat + ',' + place.lng, travelmode: 'walking'
    });
    if (start) params.set('origin', start.lat + ',' + start.lng);
    return 'https://www.google.com/maps/dir/?' + params;
  }

  function photos(container, place, editable) {
    container.replaceChildren();
    place.photos.forEach((src, index) => {
      const cell = node('div', 'photo-cell');
      const img = node('img');
      img.src = src;
      img.alt = t('placePhoto');
      img.loading = 'lazy';
      const view = button('', 'place-thumb', () => {
        const viewer = document.getElementById('photo-viewer-img');
        viewer.src = src;
        viewer.alt = img.alt;
        document.getElementById('photo-viewer').hidden = false;
      });
      view.append(img);
      cell.append(view);
      if (editable) {
        const del = button('×', 'photo-del', () => {
          place.photos.splice(index, 1);
          photos(container, place, true);
        });
        del.setAttribute('aria-label', t('placeRemovePhoto'));
        cell.append(del);
      }
      container.append(cell);
    });
  }

  function placeCard(place, popup = false) {
    const card = node(popup ? 'div' : 'li', popup ? 'place-popup' : 'card place-item');
    card.dataset.category = place.category;
    const heading = node('div', 'place-item-head');
    const name = popup || !map ? node('strong', 'place-title', place.name)
      : button(place.name, 'place-title', () => {
          clearTrip();
          el('map').scrollIntoView({ block: 'center' });
          map.setView(place, 17, { animate: false });
          openCard(place);
        });
    if (name.tagName === 'BUTTON') name.setAttribute('aria-label', tf('placeShow', { name: place.name }));
    heading.append(node('span', 'place-badge', t(categories[place.category])), name);
    card.append(heading, node('div', 'place-address', place.address || place.lat + ', ' + place.lng));
    if (place.note) card.append(node('div', 'place-notes', place.note));
    if (place.photos.length) {
      const grid = node('div', 'photo-grid');
      photos(grid, place, false);
      card.append(grid);
    }
    const actions = node('div', 'place-actions');
    const link = node('a', 'place-google', t('placeGoogle'));
    link.href = googleLink(place);
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    actions.append(button(t('placeWalk'), 'primary-btn', () => startTrip(place)), link);
    if (!popup) {
      actions.append(button(t('placeEdit'), 'place-secondary', () => editPlace(place)),
                     button(t('del'), 'del-btn', () => removePlace(place)));
    }
    card.append(actions);
    return card;
  }

  function renderPlaces() {
    const visible = places.filter(p => filter === 'all' || p.category === filter).map(displayPlace);
    el('filters').setAttribute('aria-label', t('placeCategory'));
    el('filters').querySelectorAll('button').forEach(btn => {
      btn.setAttribute('aria-pressed', String(btn.dataset.category === filter));
    });
    el('heading').textContent = t(draft ? (draft.id == null ? 'placeNew' : 'placeEditing') : 'menuPlaces');
    el('locate').textContent = t(draft ? 'placeUseHere' : 'placeLocate');
    el('add').hidden = el('filters').hidden = el('browse').hidden = !!draft;
    el('cancel').hidden = el('form').hidden = !draft;
    el('examples').hidden = places.length !== 0;
    el('info').hidden = !map && !draft;
    el('map-hint').textContent = t(!map ? 'placeManual' : draft ? 'placePick' : 'placeMapHint');
    el('list').replaceChildren();
    if (!draft) {
      for (const place of visible) el('list').append(placeCard(place));
      if (!visible.length) el('list').append(node('li', 'empty', t(places.length ? 'placeNoResults' : 'placeEmpty')));
    }
    if (!map) return;
    map.closePopup();
    pins.clearLayers();
    if (draft) return;
    visible.forEach(place => {
      const marker = pin(place, place.category, place.name);
      marker.on('click', () => openCard(place)).addTo(pins);
    });
    if (visible.length) map.fitBounds(visible, { padding: [36, 44], maxZoom: 17, animate: false });
  }

  // 使用自己的顏色圖釘，地圖和篩選器用相同的分類色。
  function pin(point, category, title) {
    const icon = L.divIcon({
      className: 'place-pin place-pin-' + category,
      iconSize: [30, 38], iconAnchor: [15, 38]
    });
    return L.marker(point, { icon, title, keyboard: !!title, interactive: !!title });
  }

  function openCard(place) {
    L.popup({
      minWidth: Math.min(220, map.getSize().x - 68),
      maxWidth: Math.min(300, map.getSize().x - 64),
      maxHeight: map.getSize().y - 100, offset: [0, -32],
      autoPanPaddingBottomRight: [10, 24]
    }).setLatLng(place).setContent(placeCard(place, true)).openOn(map);
    const close = el('map').querySelector('.leaflet-popup-close-button');
    close.setAttribute('aria-label', t('placeClose'));
    close.title = t('placeClose');
  }

  function mapWarning(key = '') {
    el('map-warning').hidden = !key;
    el('map-message').textContent = key ? t(key) : '';
    el('retry').hidden = !navigator.onLine || !window.L;
  }

  function setupMap() {
    el('map').hidden = !navigator.onLine || !window.L;
    if (el('map').hidden) {
      mapWarning(navigator.onLine ? 'placeMapFail' : 'placeOffline');
      return;
    }
    mapWarning();
    map = L.map(el('map'), { zoomControl: false, closePopupOnClick: false, minZoom: 2, maxZoom: 19 }).setView(campus, 16);
    L.control.zoom({ zoomInTitle: t('placeZoomIn'), zoomOutTitle: t('placeZoomOut') }).addTo(map);
    pins = L.layerGroup().addTo(map);
    tiles = L.tileLayer(tilesURL, {
      maxZoom: 19,
      attribution: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a>'
    });
    tiles.on('tileerror', () => mapWarning('placeMapFail'));
    tiles.addTo(map);
    map.on('click', event => {
      if (el('map').querySelector('.leaflet-popup')) {
        map.closePopup();
        return;
      }
      if (!el('trip').hidden) return;
      if (draft) selectPoint(event.latlng);
      else editPlace(null, event.latlng);
    });
  }

  function disposeMap() {
    if (tiles) tiles.off('tileerror');
    if (map) map.remove();
    map = pins = picked = here = tiles = null;
  }

  // 表單只修改草稿。取消時原本的照片與座標都保留。
  function editPlace(place, point) {
    clearTrip();
    draft = { id: place?.id, photos: place ? place.photos.slice() : [] };
    el('form').reset();
    if (here) here.remove();
    el('name').value = place?.name || '';
    el('address').value = place?.address || '';
    el('note').value = place?.note || '';
    el('category').value = place?.category || (filter === 'all' ? 'food' : filter);
    photos(el('preview'), draft, true);
    message('form-error');
    photoBusy(false);
    renderPlaces();
    if (place || point) selectPoint(place || point, !!place);
    el('heading').scrollIntoView({ block: 'start' });
  }

  function endEdit() {
    clearTrip();
    if (picked) picked.remove();
    picked = draft = null;
    el('preview').replaceChildren();
    el('form').reset();
    renderPlaces();
  }

  function readPoint() {
    const lat = el('lat').valueAsNumber;
    const lng = el('lng').valueAsNumber;
    return validPoint(lat, lng) ? { lat, lng } : null;
  }

  function selectPoint(point, center = false) {
    // 使用者自行選點後，不讓較晚回來的 GPS 結果改掉它。
    operation++;
    message('status');
    const lat = point.lat;
    const lng = point.wrap ? point.wrap().lng : point.lng;
    if (!validPoint(lat, lng)) return;
    el('lat').value = lat.toFixed(6);
    el('lng').value = lng.toFixed(6);
    drawPoint(center);
  }

  function drawPoint(center) {
    if (picked) picked.remove();
    picked = null;
    const point = readPoint();
    if (!point || !map) return;
    picked = pin(point, el('category').value, '').addTo(map);
    if (center) map.setView(point, 17, { animate: false });
  }

  function submitPlace(event) {
    event.preventDefault();
    if (!draft || el('save').disabled) return;
    const name = el('name').value.trim();
    const point = readPoint();
    if (!name || !point) {
      message('form-error', t(!name ? 'placeNeedName' : 'placeNeedPoint'));
      el(!name ? 'name' : 'lat').focus();
      return;
    }
    const place = {
      id: draft.id ?? makeId(places), name, category: el('category').value, ...point,
      address: el('address').value.trim(), note: el('note').value.trim(), photos: draft.photos
    };
    const next = draft.id == null ? [place, ...places] : places.map(p => p.id === place.id ? place : p);
    if (commit(next, filter === 'all' ? 'all' : place.category)) {
      el('heading').scrollIntoView({ block: 'start' });
    }
  }

  function photoBusy(busy) {
    el('photo-add').disabled = el('save').disabled = busy;
    el('photo-add').textContent = t(busy ? 'placePhotoBusy' : 'addPhoto');
  }

  async function addPlacePhotos() {
    if (!draft) return;
    const session = draft;
    const files = Array.from(el('photos').files);
    el('photos').value = '';
    photoBusy(true);
    message('form-error');
    // 逐張呼叫待辦模組的 compressImage，降低手機同時解碼多張大照片的記憶體用量。
    for (const file of files) {
      const src = await new Promise(resolve => {
        const timeout = setTimeout(() => resolve(null), 15000);
        compressImage(file, data => {
          clearTimeout(timeout);
          resolve(data);
        });
      }).catch(() => null);
      if (draft !== session) return;
      if (src && src.startsWith('data:image/jpeg;')) session.photos.push(src);
      else message('form-error', t('placePhotoFail'));
    }
    photos(el('preview'), session, true);
    photoBusy(false);
  }

  // 定位只在按鈕操作後進行，沒有持續追蹤。
  function currentPoint() {
    return new Promise((resolve, reject) => {
      if (!window.isSecureContext || !navigator.geolocation) {
        reject(new Error(t('placeNoGPS')));
        return;
      }
      navigator.geolocation.getCurrentPosition(
        result => resolve({ lat: result.coords.latitude, lng: result.coords.longitude }),
        error => reject(new Error(t(error.code === 1 ? 'placeDenied' : 'placeGeoFail'))),
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 30000 }
      );
    });
  }

  function markHere(point) {
    if (!map) return;
    if (here) here.remove();
    here = L.circleMarker(point, {
      radius: 8, color: 'white', weight: 3, fillColor: '#1767d9', fillOpacity: 1
    }).addTo(map);
    here.bindTooltip(t('placeHere'), { permanent: true, direction: 'bottom', offset: [0, 9] });
  }

  async function locate() {
    clearTrip();
    const id = operation;
    message('status', t('placeLocating'));
    try {
      const point = await currentPoint();
      if (id !== operation) return;
      message('status');
      if (draft) selectPoint(point, true);
      else if (map) {
        markHere(point);
        map.setView(point, 17, { animate: false });
      } else {
        message('status', t('placeHere') + ' · ' + point.lat.toFixed(6) + ', ' + point.lng.toFixed(6));
      }
    } catch (error) {
      if (id === operation) message('status', error.message);
    }
  }

  function stopRequest() {
    operation++;
    if (request) request.abort();
    if (line) line.remove();
    if (originPin) originPin.remove();
    request = line = originPin = null;
  }

  function clearTrip() {
    stopRequest();
    if (map) map.closePopup();
    el('map-hint').textContent = t('placeMapHint');
    el('trip').hidden = true;
    el('origin').onchange = null;
    el('origin').replaceChildren();
    message('status');
  }

  function startTrip(destination) {
    clearTrip();
    el('trip').hidden = false;
    el('map-hint').textContent = t('placeTripHint');
    el('destination').textContent = tf('placeTo', { name: destination.name });
    const origin = el('origin');
    origin.replaceChildren(new Option(t('placeLocate'), ''));
    const choices = places.filter(p => p.id !== destination.id).map(displayPlace);
    choices.forEach(place => origin.add(new Option(place.name, String(place.id))));
    origin.onchange = () => {
      const start = choices.find(p => String(p.id) === origin.value);
      el('trip-google').href = googleLink(destination, start);
      route(destination, start);
    };
    origin.onchange();
    (map ? el('map') : el('trip')).scrollIntoView({ block: 'start' });
  }

  async function route(destination, start) {
    stopRequest();
    const id = operation;
    const result = el('trip-result');
    if (!map || !navigator.onLine) {
      result.textContent = t(navigator.onLine ? 'placeMapFail' : 'placeOffline');
      return;
    }
    if (here) here.remove();
    if (!start) {
      result.textContent = t('placeLocating');
      try {
        start = await currentPoint();
      } catch (error) {
        if (id === operation) result.textContent = error.message;
        return;
      }
      if (id !== operation) return;
      markHere(start);
    } else {
      originPin = L.circleMarker(start, {
        radius: 8, color: '#18477c', fillColor: 'white', fillOpacity: 1
      }).addTo(map);
    }

    result.textContent = t('placeRouting');
    // FOSSGIS 公共服務每秒至多一次，切換起點只送出最後一次選擇。
    const wait = 1050 - (performance.now() - lastQuery);
    if (wait > 0) await new Promise(resolve => setTimeout(resolve, wait));
    if (id !== operation) return;
    lastQuery = performance.now();
    const controller = new AbortController();
    request = controller;
    const timeout = setTimeout(() => controller.abort(), 12000);
    try {
      // OSRM 的輸入及 GeoJSON 都是「經度、緯度」，Leaflet 則是「緯度、經度」。
      const coords = p => p.lng.toFixed(6) + ',' + p.lat.toFixed(6);
      const url = walkingURL + coords(start) + ';' + coords(destination) +
                  '?overview=full&geometries=geojson&steps=false';
      const response = await fetch(url, { signal: controller.signal, credentials: 'omit' });
      if (!response.ok) throw new Error();
      const data = await response.json();
      if (id !== operation) return;
      const best = data.routes?.[0];
      const shape = best?.geometry?.coordinates;
      if (data.code !== 'Ok' || best?.geometry?.type !== 'LineString' ||
          !Array.isArray(shape) || shape.length < 2 ||
          !shape.every(p => Array.isArray(p) && validPoint(p[1], p[0])) ||
          !Number.isFinite(best.distance) || !Number.isFinite(best.duration) ||
          best.distance < 0 || best.duration < 0) throw new Error();
      line = L.polyline(shape.map(p => [p[1], p[0]]), {
        color: '#165bc1', weight: 5, opacity: 0.9
      }).addTo(map);
      map.fitBounds(line.getBounds().extend(start).extend(destination),
        { padding: [40, 54], maxZoom: 18, animate: false });
      const distance = best.distance < 1000 ? tf('placeDistanceM', { n: Math.round(best.distance) })
        : tf('placeDistanceKm', { n: (best.distance / 1000).toFixed(2) });
      result.textContent = tf('placeSummary', { distance, min: Math.max(1, Math.round(best.duration / 60)) });
      // 步行路網的可達終點有時與使用者的標記相隔一段距離。
      const end = shape[shape.length - 1];
      const gap = Math.round(map.distance([end[1], end[0]], destination));
      if (gap > 25) result.append(node('small', 'place-gap', tf('placeSnap', { n: gap })));
    } catch {
      if (id === operation) result.textContent = t('placeRouteFail');
    } finally {
      clearTimeout(timeout);
      if (request === controller) request = null;
    }
  }

  function enter() {
    active = true;
    setupMap();
    renderPlaces();
  }

  function leave() {
    active = false;
    clearTrip();
    disposeMap();
    draft = null;
    el('form').reset();
    el('preview').replaceChildren();
  }

  function reconnect() {
    if (!active) return;
    clearTrip();
    disposeMap();
    setupMap();
    renderPlaces();
    if (draft) drawPoint(true);
  }

  el('filters').querySelectorAll('button').forEach(btn => {
    btn.addEventListener('click', () => {
      clearTrip();
      filter = btn.dataset.category;
      renderPlaces();
    });
  });
  el('add').addEventListener('click', () => editPlace(null));
  el('cancel').addEventListener('click', endEdit);
  el('form').addEventListener('submit', submitPlace);
  el('photo-add').addEventListener('click', () => el('photos').click());
  el('photos').addEventListener('change', addPlacePhotos);
  el('category').addEventListener('change', () => drawPoint(false));
  ['lat', 'lng'].forEach(key => {
    el(key).addEventListener('input', () => { operation++; message('status'); });
    el(key).addEventListener('change', () => drawPoint(true));
  });
  el('examples').addEventListener('click', addExamples);
  el('locate').addEventListener('click', locate);
  el('clear').addEventListener('click', () => { clearTrip(); renderPlaces(); });
  el('retry').addEventListener('click', () => { mapWarning(); tiles.redraw(); });
  window.addEventListener('online', reconnect);
  window.addEventListener('offline', reconnect);
  return { enter, leave, render: renderPlaces };
}
