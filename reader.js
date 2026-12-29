// 阅读和取景共用一张地图；只移动查看镜头，不改变用户正在走的路线。
let reader = null;
const cameraGlyph =
  '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M2 7h5l2-3h6l2 3h5v13H2z"/><circle cx="12" cy="13" r="4"/></svg>';
const pinGlyph =
  '<svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.6"/></svg>';
function addressStrip(photo) {
  const p = places[current];
  return `<button class="where" data-act="locateStory">${photo ? cameraGlyph : pinGlyph}<span><b>${photo ? '推荐取景 · ' + p.spot : p.name}</b><small>${photo ? p.tip : p.address}</small></span><em>地图</em></button>`;
}
function readingTabs(photo) {
  return `<button class="pullTab" data-act="toggleMap" aria-label="展开或收起地图" aria-expanded="false"><i></i></button>${tabs(photo)}${addressStrip(photo)}`;
}
function plateFigure(id, index) {
  const [text, src] = places[id].plates[index];
  return `<figure class="archivePlate"><button data-act="plate" data-id="${index}" aria-label="放大：${esc(text)}">${pic(`assets/past${id}-${index}.webp`, text)}</button><figcaption>${text} <a href="${sources[src][1]}" target="_blank" rel="noopener">图源 ↗</a></figcaption></figure>`;
}
function enlargePlate(index) {
  const [text, src] = places[current].plates[index];
  popup(
    `<div class="between"><b>旧影与文献</b>${btn('close', '×', 'icon')}</div><div class="lightbox">${pic(`assets/past${current}-${index}.webp`, text)}</div><p>${text}</p><a href="${sources[src][1]}" target="_blank" rel="noopener">${sources[src][0]} ↗</a>`,
  );
  const image = document.querySelector('.lightbox img');
  image.onclick = () => image.classList.toggle('detail');
}
function savedCamera() {
  return reader?.origin || cameraState();
}
function leaveReading() {
  if (!reader) return;
  cancelAnimationFrame(flight);
  flight = 0;
  Object.assign(view, reader.origin);
  lookY = 0;
  reader = null;
  $('stage').classList.remove('examining', 'mapShown');
  $('placeFocus')?.remove();
  $('pins').inert = false;
  selected = null;
  drawAtlas();
}
function readingStreetNames(P, w) {
  const row = rows[Math.floor(current / 3)],
    col = current === 4 ? '江西中路' : cols[current % 3];
  const [x, y] = P(current === 4 ? [3292, 602] : stops[current].xy);
  const right = x < w * 0.52;
  const lx = clamp(x + (right ? 110 : -110), 47, w - 47);
  const ly = y + (lx - x) * (current < 3 ? -0.34 : -0.25);
  const v = reader.panel.offsetTop;
  const y2 = clamp(y + (y < v * 0.55 ? 82 : -88), 44, v - 40);
  const x2 = clamp(x + (y2 - y) * 0.22, 20, w - 20);
  const point = reader.photo ? places[current].camera : places[current].map;
  const [mx, my] = P(point);
  const name = (a, b, r, text) =>
    `<text transform="translate(${a},${b}) rotate(${r})" text-anchor="middle">${text}</text>`;
  return (
    (ly > 14 && ly < v - 8 && Math.abs(lx - mx) > 55 ? name(lx, ly, current < 3 ? -18 : -14, row) : '') +
    (Math.abs(x2 - mx) > 62 || Math.abs(y2 - my) > 115 ? name(x2, y2, 77, col) : '')
  );
}
function drawReadingMap(P, w) {
  const p = places[current],
    photo = reader.photo,
    xy = photo ? p.camera : p.map;
  const [x, y] = P(xy),
    [u, v] = P(stops[current].xy);
  const marker = $('placeFocus');
  marker.style.left = x + 'px';
  marker.style.top = y + 'px';
  const label = marker.querySelector('strong');
  const half = label.offsetWidth / 2 + 8;
  label.style.left = clamp(x, half, w - half) - x + 'px';
  const near = Math.hypot(u - x, v - y) < 39 || !reader.open;
  const origin = near
    ? ''
    : `<circle cx="${u}" cy="${v}" r="6" fill="#fffaf0" stroke="#503834" stroke-width="2"/><text x="${clamp(u + (u > w - 56 ? -35 : u < 56 ? 35 : u >= x ? 35 : -35), 28, w - 28)}" y="${v + (u < 56 || u > w - 56 ? 19 : 4)}" text-anchor="middle">故事路口</text>`;
  const range =
    !photo && p.range
      ? `<polyline points="${p.range.map(P).join(' ')}" fill="none" stroke="#bb3723" stroke-opacity=".46" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>`
      : '';
  return !reader.open ? '' : range + readingStreetNames(P, w) + origin;
}
function centerReadingMap(ms = 310) {
  if (!reader) return;
  const p = places[current],
    point = reader.photo ? p.camera : p.map;
  const [w, h] = dimensions();
  const span = Math.hypot(point[0] - stops[current].xy[0], point[1] - stops[current].xy[1]);
  const scale = Math.min(0.81, (w - 84) / Math.max(150, span * 2.12));
  const target = limitCamera({ x: point[0], y: point[1], s: scale }, true);
  const space = reader.open ? h * reader.ratio : clamp(h * 0.08, 48, 76);
  fly(target, ms, space * 0.55 + 12 - h / 2);
}
function setReadingMap(open, ms = 310) {
  if (!reader) return;
  const justOpened = open && !reader.open;
  reader.open = open;
  const { panel, ratio } = reader;
  panel.style.setProperty('--map-height', open ? `${ratio * 100}dvh` : 'clamp(48px,8dvh,76px)');
  panel.classList.toggle('split', open);
  panel.querySelector('.pullTab').setAttribute('aria-expanded', String(open));
  panel.querySelector('.where em').textContent = open ? '居中' : '地图';
  $('stage').classList.toggle('mapShown', open);
  const journal = panel.querySelector('.journal');
  if (justOpened && journal.scrollTop < 24 && !reader.photo) {
    const section = panel.querySelector('.past');
    journal.scrollTop =
      section.getBoundingClientRect().top - journal.getBoundingClientRect().top + journal.scrollTop;
  }
  centerReadingMap(ms);
}
function attachReader(photo, offset) {
  const panel = app.querySelector('.reading'),
    p = places[current];
  reader ??= { origin: cameraState(), open: false, ratio: 0.35 };
  reader.photo = photo;
  reader.panel = panel;
  $('stage').inert = false;
  $('stage').classList.add('examining');
  $('pins').inert = true;
  $('placeFocus')?.remove();
  $('plane').insertAdjacentHTML(
    'beforeend',
    `<div id="placeFocus" class="${photo ? 'lens' : 'site'}"><strong>${photo ? '取景 · ' + p.spot : p.name}</strong><span>${photo ? cameraGlyph : pinGlyph}</span></div>`,
  );
  panel.querySelector('.readbody').insertAdjacentHTML('afterbegin', readingTabs(photo));

  panel.querySelector('.pullTab').onpointerdown = dragReading;
  setReadingMap(reader.open, photo ? 320 : 240);
  const journal = panel.querySelector('.journal');
  journal.scrollTop = offset;
  if (offset > 0) {
    const start = journal.scrollTop;
    Promise.allSettled([...journal.querySelectorAll('img')].map((im) => im.decode())).then(() => {
      if (journal.isConnected && journal.scrollTop === start) journal.scrollTop = offset;
    });
  }
}
function dragReading(e) {
  const handle = e.currentTarget,
    { panel } = reader;
  const start = panel.getBoundingClientRect().top,
    h = $('plane').clientHeight,
    y = e.clientY;
  let moved = false;
  handle.setPointerCapture(e.pointerId);
  handle.onpointermove = (event) => {
    const delta = event.clientY - y;
    if (!moved && Math.abs(delta) < 5) return;
    moved = true;
    panel.classList.add('pulling');
    const height = clamp(start + delta, 48, h * 0.5);
    panel.style.setProperty('--map-height', height + 'px');
    cancelAnimationFrame(flight);
    flight = 0;
    lookY = height * 0.55 + 12 - h / 2;
    drawAtlas();
  };
  handle.onpointerup = handle.onpointercancel = (event) => {
    handle.onpointermove = null;
    panel.classList.remove('pulling');
    if (!moved) return;
    handle.onclick = (ev) => {
      ev.stopPropagation();
      handle.onclick = null;
    };
    setTimeout(() => (handle.onclick = null), 350);
    const delta = event.clientY - y;
    const open = delta > 24 || (delta >= -24 && reader.open);
    reader.ratio = clamp((start + delta) / h, 0.31, 0.5);
    setReadingMap(open);
  };
}
