// 阅读和取景共用一张地图；只移动查看镜头，不改变用户正在走的路线。
let reader = null;
const cameraGlyph =
  '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M2 7h5l2-3h6l2 3h5v13H2z"/><circle cx="12" cy="13" r="4"/></svg>';
const pinGlyph =
  '<svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.6"/></svg>';
const guests = { zhou: '周师傅', shen: '沈小姐' };
const guestArt = (key) => asset(`assets/guest-${key}.webp`);
function addressStrip(photo) {
  const p = places[current];
  return `<button class="where" data-act="locateStory">${photo ? cameraGlyph : pinGlyph}<span><b>${photo ? '推荐取景 · ' + p.spot + '　朝' + p.facing + '拍' : p.name}</b><small>${photo ? p.tip : p.address}</small></span><em>看地图</em></button>`;
}
function plateFigure(id, index) {
  const text = places[id].plates[index][0];
  const overlay = index === 0 && [0, 2, 7].includes(id);
  return `<figure class="archivePlate"><button data-act="plate" data-id="${index}" aria-label="放大原图：${esc(text)}">${pic(`assets/past${id}-${index}.webp`, text)}${overlay ? `<span class="cutout">${pic(poseArt(id))}</span>` : ''}</button><figcaption>${overlay ? '<b>旧照拼贴 · 点开看原图</b>　' : ''}${text}</figcaption></figure>`;
}
function illustratedScene(id) {
  const caption = {
    1: '周师傅比给我的五分钟',
    3: '天还没亮，报纸就要出门了',
    6: '沈小姐在包书纸上教我认字',
  }[id];
  if (!caption) return '';
  return `<figure class="memoryScene"><button data-act="plate" data-id="2" aria-label="查看故事插画">${pic('assets/memory' + id + '.webp', caption)}</button><figcaption>故事插画 · ${caption}</figcaption></figure>`;
}
function enlargePlate(index) {
  const art = index === 2;
  const text = art ? '阿生的回忆 · 故事插画' : places[current].plates[index][0];
  popup(
    `<div class="between"><b>${art ? '故事插画' : '旧影与文献'}</b>${btn('close', '×', 'icon')}</div><div class="lightbox">${pic(art ? `assets/memory${current}.webp` : `assets/past${current}-${index}.webp`, text)}</div><p>${text}</p>`,
  );
  const image = document.querySelector('.lightbox img');
  image.onclick = () => image.classList.toggle('detail');
}
function savedCamera() {
  return reader?.origin || cameraState();
}
function leaveReading() {
  if (!reader) return;
  if (reader.tab === 'letters') saveLetter(false);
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
    : `<circle cx="${u}" cy="${v}" r="6" fill="#fffaf0" stroke="#503834" stroke-width="2"/><text x="${clamp(u + (u > w - 56 ? -35 : u < 56 ? 35 : u >= x ? 35 : -35), 28, w - 28)}" y="${v + (u < 56 || u > w - 56 ? 19 : 4)}" text-anchor="middle">路口</text>`;
  const range =
    !photo && p.range
      ? `<polyline points="${p.range.map(P).join(' ')}" fill="none" stroke="#bb3723" stroke-opacity=".46" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>`
      : '';
  if (!reader.open) return '';
  const angle = { 东北: 45, 东: 90, 东南: 135, 南: 180, 西南: 225, 西: 270, 西北: 315, 北: 0 }[p.facing];
  const cone = photo
    ? `<g transform="translate(${x} ${y}) rotate(${angle})"><path d="M0 0 L-46 -97 Q0 -116 46 -97Z" fill="#bd34212b"/><path d="M0 -22V-88 M-8 -79L0 -88L8 -79" fill="none" stroke="#a42a20" stroke-width="2.6" stroke-linecap="round"/></g>`
    : '';
  return range + readingStreetNames(P, w) + origin + cone;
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
const sections = [
  ['story', '故事记录'],
  ['camera', '时空合影'],
  ['letters', '街坊来信'],
];
function mountSheet() {
  const sheet = $('sheet');
  sheet.innerHTML = `<button class="pullTab" data-act="toggleMap" aria-label="展开或收起地图" aria-expanded="false"><i></i></button>
 <div class="leaf"></div><div class="readbody" hidden>
 <div class="tabs" role="tablist" aria-label="本处内容">${sections.map(([key, label]) => `<button role="tab" aria-controls="panel-${key}" data-act="${key}">${label}</button>`).join('')}
 <button class="icon" aria-label="关闭" data-act="map">×</button></div>
 <div id="siteAddress"></div><div id="panes"></div></div>`;
  sheet.querySelector('.pullTab').onpointerdown = dragReading;
}
function setReadingMap(open, ms = 310) {
  if (!reader) return;
  const justOpened = open && !reader.open;
  reader.open = open;
  const { panel, ratio, tab } = reader;
  panel.style.setProperty('--map-height', open ? `${ratio * 100}dvh` : 'clamp(48px,8dvh,76px)');
  panel.classList.toggle('split', open);
  panel.querySelector('.pullTab').setAttribute('aria-expanded', String(open));
  const hint = panel.querySelector('.where em');
  hint.textContent = open ? '重新居中' : reader.photo ? '看机位' : '看地图';
  $('stage').classList.toggle('mapShown', open);
  if (justOpened && tab === 'story') {
    const journal = $('panel-story').querySelector('.journal');
    if (journal.scrollTop < 24) {
      const section = journal.querySelector('.past');
      journal.scrollTop += section.getBoundingClientRect().top - journal.getBoundingClientRect().top;
    }
  }
  centerReadingMap(ms);
}
function openReader(id) {
  if (!store.notes[id]) return;
  resetNotice();
  releaseFollow();
  if ($('pages').firstElementChild?.classList.contains('shelfPage')) shelfScroll = window.scrollY;
  $('pages').replaceChildren();
  window.scrollTo(0, 0);
  const panel = $('sheet');
  if (reader && reader.id === id) {
    panel.hidden = false;
    $('stage').inert = false;
    $('stage').classList.remove('underPage');
    return activateTab('story');
  }
  if (reader) leaveReading();
  const first = panel.hidden,
    fromEntry = panel.classList.contains('entry');
  current = id;
  selected = id;
  stopNarration();
  reader = { id, panel, origin: cameraState(), open: false, ratio: 0.35, tab: null, photo: false };
  const start = first ? $('plane').clientHeight : panel.offsetTop;
  panel.style.removeProperty('height');
  panel.className = 'sheet reading';
  panel.hidden = false;
  panel.scrollTop = 0;
  panel.style.setProperty('--map-height', start + 'px');
  panel.querySelector('.leaf').replaceChildren();
  panel.querySelector('.leaf').hidden = true;
  panel.querySelector('.readbody').hidden = false;
  panel.querySelector('.tabs .icon').dataset.act = fromShelf ? 'shelf' : 'map';
  $('stage').inert = false;
  $('stage').classList.remove('task', 'underPage');
  $('stage').classList.add('examining', 'hasSheet');
  $('plane').inert = false;
  $('pins').inert = true;
  $('mapNav').inert = true;
  $('plane').insertAdjacentHTML('beforeend', '<div id="placeFocus"><strong></strong><span></span></div>');
  // 从已有的记录纸页高度平滑展开，手动拖过的高度优先。
  panel.getBoundingClientRect();
  if (fromEntry && panel.dataset.dragged) {
    reader.open = +panel.dataset.dragged > 0.22;
    reader.ratio = clamp(+panel.dataset.dragged, 0.31, 0.5);
  }
  activateTab('story');
}
function activateTab(tab) {
  if (!reader) return;
  const { panel, id } = reader,
    previous = reader.tab;
  if (previous === tab) return;
  if (previous === 'letters') saveLetter(false);
  if (previous === 'story') {
    narrator.pause();
    panel.querySelector('audio')?.pause();
  }
  reader.tab = tab;
  reader.photo = tab === 'camera';
  panel.classList.toggle('photoPage', reader.photo);
  panel.classList.toggle('storyPage', tab === 'story');
  panel.classList.toggle('mailPage', tab === 'letters');
  const before = sections.findIndex(([key]) => key === previous),
    after = sections.findIndex(([key]) => key === tab);
  for (const button of panel.querySelectorAll('[role=tab]')) {
    const active = button.dataset.act === tab;
    button.classList.toggle('on', active);
    button.setAttribute('aria-selected', String(active));
  }
  if (!previous || previous === 'camera' || reader.photo) {
    $('siteAddress').innerHTML = addressStrip(reader.photo);
    const place = places[id],
      mark = $('placeFocus');
    mark.className = reader.photo ? (place.facing.includes('南') ? 'lens facingDown' : 'lens') : 'site';
    mark.querySelector('strong').textContent = reader.photo
      ? '朝' + place.facing + '拍 · ' + place.spot
      : place.name;
    mark.querySelector('span').innerHTML = reader.photo ? cameraGlyph : pinGlyph;
  }
  // 三个面板按需挂载一次。页签切换只改变可见性，不重建画布、文本框或滚动容器。
  for (const child of $('panes').children) child.hidden = true;
  let pane = $('panel-' + tab);
  if (!pane) {
    pane = document.createElement('section');
    pane.id = 'panel-' + tab;
    pane.className = 'pane';
    pane.setAttribute('role', 'tabpanel');
    pane.setAttribute('aria-label', sections[after][1]);
    $('panes').appendChild(pane);
    if (tab === 'story') pane.innerHTML = storyBody(id);
    if (tab === 'camera') mountPortrait(pane).catch(() => toast('合影暂时无法打开，请重新进入。'));
    if (tab === 'letters') mountLetters(pane, id);
  }
  pane.hidden = false;
  if (!previous || previous === 'camera' || reader.photo) setReadingMap(reader.open);
  if (previous && !reduced())
    pane.animate(
      [
        { opacity: 0.4, transform: `translateX(${after > before ? 14 : -14}px)` },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 190, easing: 'ease-out' },
    );
}
function toggleMap() {
  if (reader) return setReadingMap(!reader.open);
  const sheet = $('sheet');
  if (sheet.classList.contains('entry')) {
    const fraction = sheet.offsetTop / $('plane').clientHeight;
    setEntryHeight(fraction > 0.25 ? 0.11 : 0.44);
  } else map();
}
function setEntryHeight(ratio) {
  const sheet = $('sheet');
  sheet.dataset.dragged = String(ratio);
  sheet.style.height = (1 - ratio) * 100 + 'dvh';
  sheet.querySelector('.pullTab').setAttribute('aria-expanded', String(ratio > 0.25));
  positionEntry();
}
function dragReading(e) {
  const panel = $('sheet'),
    handle = e.currentTarget;
  const start = panel.getBoundingClientRect().top,
    h = $('plane').clientHeight,
    y = e.clientY;
  const entry = panel.classList.contains('entry');
  if (!reader && !entry) return;
  let moved = false;
  handle.setPointerCapture(e.pointerId);
  handle.onpointermove = (event) => {
    const delta = event.clientY - y;
    if (!moved && Math.abs(delta) < 5) return;
    moved = true;
    panel.classList.add('pulling');
    const height = clamp(start + delta, 48, h * (entry ? 0.61 : 0.53));
    if (entry) {
      panel.style.height = h - height + 'px';
      return;
    }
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
    if (entry) {
      setEntryHeight((start + delta) / h > 0.28 ? 0.44 : 0.11);
      return;
    }
    if (!reader) return;
    reader.ratio = clamp((start + delta) / h, 0.31, 0.5);
    setReadingMap(delta > 24 || (delta >= -24 && reader.open));
  };
}
