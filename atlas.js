const mapCredit = `<div class="credit"><a href="https://openfreemap.org/" target="_blank" rel="noopener">OpenFreeMap</a> <a href="https://openmaptiles.org/" target="_blank" rel="noopener">OpenMapTiles</a> <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap contributors</a></div>`;
const atlasBox = [1800, -820, 2720, 2800];
const center = [3192, 559];
const worldToXY = ({ longitude, latitude }) => [
  ((longitude + 180) / 360) * 2 ** 26 - 13720 * 4096,
  (1 - Math.asinh(Math.tan((latitude * Math.PI) / 180)) / Math.PI) * 2 ** 25 - 6694 * 4096,
];
const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
const labels = [
  [2420, 455, -24, '南京东路'],
  [3230, 180, -18, '南京东路'],
  [3150, 443, -17, '九江路'],
  [2440, 875, -22, '汉口路'],
  [3250, 580, -15, '汉口路'],
  [2510, 1070, -17, '福州路'],
  [3290, 846, -14, '福州路'],
  [2690, 575, 78, '山东中路'],
  [3020, 475, 75, '河南中路'],
  [3560, 277, 73, '四川中路'],
  [3990, 1160, 68, '中山东一路'],
  [4260, 606, 77, '黄浦江'],
  [2540, -144, -19, '北京东路'],
  [3310, 1128, -15, '广东路'],
];
// 城市图是同一投影下的 z13 图，单位换算到街区 z14 后可共用镜头。
const cityBox = [-6200, -7840, 16100, 23600];
const cityCenter = [1330, 1830];
// 街坊由与底图同源的道路和河岸合围。书的位置取区内离边界最远的点。
// prettier-ignore
const books=[{"xy":[3085,608],"outline":[[2199,1263],[2246,1449],[2238,1538],[2248,1576],[2353,1749],[2410,1766],[2545,1723],[2661,1747],[2891,1692],[3146,1724],[3216,1715],[3310,1725],[3382,1692],[3521,1583],[3604,1578],[3708,1547],[3836,1471],[3878,1469],[3924,1487],[3968,1478],[4156,1378],[4252,1288],[4298,1226],[4302,1186],[4105,770],[4057,638],[4004,336],[3994,148],[4008,-131],[4039,-335],[4114,-591],[4076,-704],[4027,-784],[3939,-822],[3898,-813],[3871,-782],[3868,-735],[3920,-509],[3923,-434],[3910,-393],[3876,-368],[3283,-372],[2691,-308],[2340,-217],[1885,-44],[1847,-18],[1837,47],[2037,673],[2185,969],[2287,1128],[2280,1185],[2220,1228]]},{"xy":[5232,2976],"outline":[[4043,1951],[4037,2031],[4060,2068],[4106,2084],[4275,2092],[4317,2135],[4343,2436],[4436,2907],[4471,2936],[4573,2922],[4629,2949],[4642,2990],[4642,3126],[4628,3407],[4674,3453],[4831,3453],[4868,3479],[4880,3522],[4878,3649],[4897,3683],[5147,3760],[5196,3761],[5239,3715],[5240,3624],[5277,3578],[5662,3466],[5719,3501],[5840,3743],[5891,3788],[5939,3781],[6233,3642],[6267,3612],[6275,3572],[6257,3530],[6089,3328],[6100,3262],[6198,3191],[6213,3150],[6197,3103],[6133,3018],[5910,2776],[5589,2505],[5455,2362],[5385,2262],[5305,2227],[5161,2113],[4652,1642],[4366,1301],[4306,1307],[3972,1590],[3965,1655]]},{"xy":[41,712],"outline":[[-761,110],[-933,161],[-959,191],[-964,230],[-652,856],[-615,964],[-506,1649],[-471,1748],[-440,1778],[76,1751],[186,1719],[249,1652],[357,1397],[462,1275],[527,1246],[965,1170],[1017,1135],[1019,1072],[967,944],[889,679],[842,608],[752,266],[636,-61],[600,-123],[564,-154],[521,-156],[219,-10],[91,11],[-24,2],[-188,-51],[-316,-126],[-355,-125],[-428,-56],[-501,-35]]},{"xy":[1549,4324],"outline":[[468,3863],[501,4046],[504,4272],[546,4312],[650,4307],[693,4349],[736,5015],[762,5047],[803,5057],[1008,4993],[1042,5012],[1060,5047],[1286,6401],[1320,6454],[1382,6458],[1718,6338],[1756,6310],[1763,6248],[1606,6023],[1611,5957],[1646,5930],[1935,5837],[2242,5829],[2293,5859],[2348,5997],[2407,6012],[2494,5999],[2537,5977],[2556,5938],[2556,5860],[2584,5829],[2842,5764],[2992,5769],[3031,5748],[3049,5686],[2977,5381],[2971,5303],[2724,4712],[2321,3955],[2278,3741],[2236,3399],[2091,2993],[2060,2954],[1990,2952],[1939,2989],[1929,3026],[1951,3143],[1912,3186],[1622,3305],[1565,3281],[1517,3212],[1448,3212],[471,3687],[437,3717],[429,3756]]},{"xy":[1853,-1433],"outline":[[283,-1678],[269,-1554],[337,-1314],[328,-1230],[411,-502],[460,-354],[513,-325],[557,-339],[758,-472],[904,-542],[1030,-576],[1191,-582],[1342,-573],[1430,-543],[1722,-375],[1799,-356],[1920,-297],[1986,-289],[2059,-302],[2149,-346],[2484,-676],[2558,-722],[2789,-977],[3024,-1139],[3211,-1203],[3334,-1210],[3489,-1191],[3544,-1152],[3608,-1140],[3696,-1086],[3828,-1062],[3906,-1096],[3959,-1291],[3934,-1341],[3818,-1367],[3778,-1415],[3832,-2022],[3811,-2172],[3748,-2416],[3681,-2649],[3650,-2692],[3580,-2730],[3521,-2733],[3285,-2573],[3199,-2564],[2961,-2419],[2921,-2411],[2884,-2426],[2862,-2459],[2818,-2679],[2782,-2731],[2717,-2731],[2362,-2570],[2304,-2571],[2275,-2598],[2217,-2714],[1945,-3075],[1900,-3095],[1780,-3107],[1731,-3098],[1518,-2979],[1482,-2920],[1498,-2873],[1756,-2531],[1770,-2491],[1757,-2450],[1722,-2425],[1224,-2269],[840,-2090],[330,-1750]]},{"xy":[-2031,4299],"outline":[[-3602,3770],[-3643,3822],[-3636,3867],[-3172,4840],[-2545,5108],[-2505,5152],[-2506,5193],[-2620,5533],[-2727,5815],[-2721,5882],[-2688,5908],[-2640,5907],[-2327,5807],[-2281,5809],[-2247,5839],[-2202,6086],[-2192,6113],[-2158,6143],[-2107,6143],[-1937,6087],[-1898,6059],[-1871,5932],[-1915,5729],[-1886,5675],[-1348,5511],[-1207,5417],[-1011,5345],[-706,5271],[-419,5220],[-368,5186],[-364,5124],[-634,4293],[-663,4268],[-701,4263],[-941,4374],[-980,4380],[-1016,4363],[-1036,4329],[-1085,4127],[-1114,3949],[-1107,3907],[-1056,3871],[-701,3821],[-374,3749],[-347,3722],[-338,3680],[-347,3541],[-379,3483],[-420,3473],[-555,3520],[-623,3528],[-1105,3533],[-1150,3487],[-1149,3322],[-1173,3286],[-1220,3272],[-1543,3277],[-1654,3321],[-1877,3342],[-2409,3339],[-2690,3357],[-3120,3521]]}];
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
let district = false,
  flight = 0,
  cityView,
  streetView,
  lookY = 0;
const view = { x: 0, y: 0, s: 1, gps: null };
const cameraState = () => ({ x: view.x, y: view.y, s: view.s });
const dimensions = () => [$('plane').clientWidth, $('plane').clientHeight];
function fitCamera(local) {
  const [w, h] = dimensions(),
    [x, y] = local ? center : cityCenter;
  const s = local ? Math.min((w - 70) / 915, Math.max(140, h - 210) / 900) : Math.max(w / 10550, h / 23200);
  // 小屏首次进入时给信笺预留上沿，确保最北侧路口也能点击。
  const clearance = h > 740 ? 230 : 201;
  const inset =
    local && store.who === null ? Math.max(0, clearance - (h / 2 + (stops[2].xy[1] - y) * s)) : 0;
  return { x, y: y - inset / s, s };
}
function limitCamera(c, local) {
  const [w, h] = dimensions(),
    fit = fitCamera(local).s;
  const [x, y, width, height] = local ? atlasBox : cityBox;
  c.s = clamp(
    c.s,
    Math.max(w / width, h / height, fit * (local ? 0.72 : 0.82)),
    Math.max(w / width, h / height, fit * 3.5),
  );
  const dx = w / (2 * c.s),
    dy = h / (2 * c.s);
  c.x = clamp(c.x, x + dx, x + width - dx);
  c.y = clamp(c.y, y + dy, y + height - dy);
  return c;
}
// 保留路段的直线，转弯处沿相邻两段各退少量距离再用曲线相接。
function inkPath(points) {
  const approach = ([x, y], [a, b]) => {
    const k = Math.min(0.46, 95 / Math.max(1, Math.hypot(a - x, b - y)));
    return `${Math.round(x + k * (a - x))},${Math.round(y + k * (b - y))}`;
  };
  return (
    points
      .map(
        (p, i) =>
          `${i ? 'L' : 'M'}${approach(p, points.at(i - 1))} Q${p} ${approach(p, points[(i + 1) % points.length])}`,
      )
      .join(' ') + 'Z'
  );
}
function bookMarkup() {
  return issues
    .map(
      (
        [name, , , , im],
        id,
      ) => `<button class="book ${id ? 'future' : 'openBook'}" data-act="atlas" data-id="${id}" style="--turn:${[-5, 5, -5, 4, 5, -4][id]}deg" aria-label="${name}${id ? '，预告' : '，开启漫游'}">
 <span class="binding">${pic('assets/ink' + im + '.webp')}<b>${name}</b></span><em>${id ? '' : store.order.length ? '续走 ' + store.order.length + '/9' : '开启漫游'}</em></button>`,
    )
    .join('');
}
function mountMap(playIntro = true) {
  app.innerHTML = `<section class="walk cityMode" id="stage">
 <div class="plane" id="plane" aria-label="上海故事地图">
 <img class="terrain" id="town" src="${asset('assets/wide.webp')}" alt=""><img class="terrain" id="streets" src="${asset('assets/blocks.webp')}" alt="">
 <div id="volumes"><svg id="boundaries" aria-hidden="true"><g>${books.map(({ outline }, i) => `<path d="${inkPath(outline)}" data-region="${i}"/>`).join('')}</g></svg><div id="covers">${bookMarkup()}</div></div><div id="routes" inert><svg aria-hidden="true" id="roads"></svg><div id="pins"></div></div><div id="myLocation" hidden role="img" aria-label="我的位置"><i></i></div></div>
 <div id="mapNav"></div><div class="mapTools">${btn('zin', '＋', 'zoom')}${btn('zout', '−', 'zoom')}${btn('fit', '⛶', 'fit')}${btn('gps', '<svg viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="2.6" fill="currentColor"/><path d="M12 1v4m0 14v4M1 12h4m14 0h4"/></svg>', 'gps')}</div>
 <button class="testDesk" data-act="sessions" aria-label="测试：新建漫游与漫游历史"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 5v5h5M3 10a9 9 0 1 1 2 8M12 7v6l3 2"/></svg>测试</button>
 <div id="locationReadout" role="status" hidden></div><aside id="sheet" class="sheet" hidden></aside></section><div id="pages"></div>`;
  ['放大', '缩小', '全览', '我的位置'].forEach((name, i) =>
    app.querySelectorAll('.mapTools button')[i].setAttribute('aria-label', name),
  );
  Object.assign(view, limitCamera(fitCamera(false), false));
  bindAtlas();
  refreshNav();
  drawAtlas();
  if (playIntro && !reduced()) intro();
}
function intro() {
  const stage = $('stage');
  stage.classList.add('opening');
  stage.insertAdjacentHTML(
    'beforeend',
    `<button id="intro" aria-label="跳过片头"><span class="plate" aria-hidden="true"></span>
  <span class="imprint">SHANGHAI <i>✳</i> ECHOES</span>
  <span class="impressionNo">上 海 故 事 地 图</span>
  <span class="subtitle">你走过的街道，也曾是别人的世界。</span></button>`,
  );
  const cover = $('intro'),
    title = stage.querySelector('.worldbar h1');
  $('plane').inert = true;
  $('mapNav').inert = true;
  const dismiss = () => {
    if (!cover.isConnected) return;
    stage.classList.remove('opening');
    cover.remove();
    title.getAnimations().forEach((anim) => anim.cancel());
    $('plane').inert = false;
    $('mapNav').inert = false;
  };
  cover.onclick = dismiss;
  // 片头与左上角使用同一个刊名，字体就绪后按两个实际中心做一次整体缩放。
  document.fonts.ready.then(() => {
    if (!cover.isConnected) return;
    const frame = stage.getBoundingClientRect(),
      dest = title.getBoundingClientRect();
    const x = frame.x + frame.width / 2 - dest.x - dest.width / 2;
    const y = frame.y + frame.height * 0.482 - dest.y - dest.height / 2;
    const scale = Math.min((frame.width * 0.72) / (dest.width - 26), frame.height / 195, 3.7);
    const center = `translate(${x}px,${y}px) scale(${scale})`;
    const hold = { transform: center, opacity: 1, backgroundColor: 'transparent' };
    const reveal = title.animate(
      [
        { ...hold, opacity: 0, offset: 0 },
        { ...hold, offset: 0.2 },
        { ...hold, offset: 0.62, easing: 'cubic-bezier(.64,0,.18,1)' },
        { transform: 'none', opacity: 1, backgroundColor: 'var(--paper)', offset: 1 },
      ],
      { duration: 2700, fill: 'both' },
    );
    const fade = [
      { opacity: 1, offset: 0 },
      { opacity: 1, offset: 0.61 },
      { opacity: 0, offset: 0.93 },
      { opacity: 0, offset: 1 },
    ];
    cover.animate(fade, { duration: 2700, fill: 'both' });
    reveal.onfinish = dismiss;
  });
  setTimeout(dismiss, 4000);
}
const invitation = {
  intro: '我叫阿生，十六岁，在南京路卖报。',
  reason: '每天忙着送报，顾不上看街景。',
  ask: '你能替我慢慢走一遍吗？',
};
function greet() {
  if (store.order.length || store.who !== null || $('greeting')) return;
  $('mapNav').insertAdjacentHTML(
    'beforeend',
    `<button id="greeting" data-act="profile">
    ${pic(characterArt('meet', 0), '报童阿生')}<span><b>一九三六年 · 上海</b>
    ${invitation.intro}${invitation.reason}<strong>${invitation.ask}</strong></span></button>`,
  );
}
function foldLetter() {
  const note = $('greeting');
  if (!note) return;
  if (reduced()) {
    note.remove();
    return;
  }
  note.inert = true;
  note.animate(
    [
      { transform: 'none', opacity: 1 },
      { transform: 'translateY(-32px) scale(.82)', opacity: 0 },
    ],
    { duration: 230, easing: 'ease-in', fill: 'forwards' },
  ).onfinish = () => note.remove();
}
function refreshNav() {
  const total = store.order.length;
  $('mapNav').innerHTML = district
    ? `<div class="mapbar">${back('home')}<b class="song">南京东路</b>${btn('profile', total ? '阿生' : '阿生的信', 'link')}${total ? btn('shelf', '票夹 ' + total, 'label') + btn('finish', '出报', 'link') : ''}</div>
 <div class="mapkey"><b>● 可去</b>${total ? '　<i>● 已读</i>' : ''}　○ 未解锁${store.who === null ? '' : '　✳ 推荐'}</div><button data-act="speak" class="player" hidden></button>`
    : `<div class="worldbar"><h1>街有回音</h1>${btn('info', '刊记', 'label')}</div>`;
  $('volumes').inert = district;
  $('routes').inert = !district;
  $('stage').classList.toggle('cityMode', !district);
  document.title = district ? '南京东路 · 替我慢慢走一遍' : '街有回音 · 上海故事地图';
  $('volumes').querySelector('.openBook em').textContent = total ? `续走 ${total}/9` : '开启漫游';
  if (district) {
    refreshPins();
    updatePlayer();
  }
}
function refreshPins() {
  const near = adjacent(store.now),
    last = store.notes[store.now];
  const suggest = (kind) => near.find((n) => !store.notes[n] && stops[n].kind === kind);
  const star =
    store.who === null
      ? null
      : (suggest(friends.find((f) => f[3] === last?.word)?.[5]) ?? suggest(friend()[5]));
  $('pins').innerHTML = stops
    .map((s, id) => {
      const done = store.order.indexOf(id),
        here = id === store.now,
        open = near.includes(id);
      const state = here ? 'here' : done >= 0 ? 'done' : open ? 'new' : 'lock';
      return `<button data-act="pick" data-id="${id}" aria-label="${locationName(id)}${star === id ? '，阿生推荐' : ''}" class="pin ${state}"><span>${done >= 0 ? done + 1 : here ? (id === startId ? '起' : '在') : open ? '?' : ''}</span>${star === id ? '<i>✳</i>' : ''}</button>`;
    })
    .join('');
}
function drawAtlas() {
  if (!$('plane')) return;
  const [w, h] = dimensions(),
    s = view.s;
  const P = ([x, y]) => [w / 2 + (x - view.x) * s, h / 2 + (y - view.y) * s + lookY];
  for (const [name, box] of [
    ['town', cityBox],
    ['streets', atlasBox],
  ]) {
    const [x, y] = P(box),
      style = $(name).style;
    style.transform = `translate3d(${x}px,${y}px,0) scale(${(s * box[2]) / 1024})`;
    style.width = '1024px';
    style.height = (1024 * box[3]) / box[2] + 'px';
  }
  if (!$('stage').classList.contains('flying')) $('streets').style.opacity = Number(district);
  displayLocation(P, w, h);
  if (!district || flight) {
    const bookScale = String(clamp(s / fitCamera(false).s, 0.83, 1.28));
    const [left, top] = P([0, 0]);
    $('boundaries').firstElementChild.setAttribute('transform', `translate(${left} ${top}) scale(${s})`);
    [...$('covers').children].forEach((book, i) => {
      const [x, y] = P(books[i].xy);
      book.style.left = x + 'px';
      book.style.top = y + 'px';
      book.style.setProperty('--size', bookScale);
    });
  }
  if (!district && !flight) return;
  const line = (pts, css) =>
    `<polyline points="${pts.map(P).join(' ')}" fill="none" stroke-linecap="round" stroke-linejoin="round" ${css}/>`;
  const grid = links.map(([a, b]) => line(segment(a, b), 'stroke="#926f59" stroke-width="1.6"')).join('');
  const path =
    store.path.length > 1 ? line(walkPoints(store.path), 'stroke="#563739" stroke-width="4"') : '';
  const pending =
    selected !== null && adjacent(store.now).includes(selected)
      ? line(segment(store.now, selected), 'stroke="#ce3421" stroke-dasharray="4 6" stroke-width="3.6"')
      : '';
  const names = labels
    .filter(([x, y]) => !stops.some((p) => Math.hypot(x - p.xy[0], y - p.xy[1]) * s < 38))
    .map(
      ([x, y, a, t]) =>
        `<text transform="translate(${P([x, y])}) rotate(${a})" text-anchor="middle">${t}</text>`,
    )
    .join('');
  $('roads').innerHTML = reader ? drawReadingMap(P, w) : grid + path + pending + names;
  [...$('pins').children].forEach((pin, id) => {
    const [x, y] = P(stops[id].xy);
    pin.style.left = x + 'px';
    pin.style.top = y + 'px';
    pin.classList.toggle('selected', selected === id);
  });
  $('plane').classList.toggle('compact', s < 0.26);
}
function fly(to, ms = 380, dy = 0) {
  cancelAnimationFrame(flight);
  const start = performance.now(),
    from = cameraState(),
    oldY = lookY;
  const crossing = $('stage').classList.contains('flying');
  if (from.s === to.s && from.x === to.x && from.y === to.y && oldY === dy) ms = 0;
  function step(now) {
    const t = reduced() || !ms ? 1 : clamp((now - start) / ms, 0, 1),
      k = t * t * (3 - 2 * t);
    view.s = from.s * (to.s / from.s) ** k;
    // 以目标街区为锚点插值屏幕位移，而非插值投影原点。
    for (const [i, a] of ['x', 'y'].entries()) {
      const pivot = books[0].xy[i];
      view[a] = pivot + ((1 - k) * (from[a] - pivot) * from.s + k * (to[a] - pivot) * to.s) / view.s;
    }
    if (crossing) {
      const progress = district ? t : 1 - t;
      $('volumes').style.opacity = clamp(1 - progress * 2.45, 0, 1);
      $('routes').style.opacity = clamp((progress - 0.55) * 2.4, 0, 1);
      $('streets').style.opacity = clamp((progress - 0.33) * 2.35, 0, 1);
    }
    lookY = oldY + (dy - oldY) * k;
    flight = t < 1 ? requestAnimationFrame(step) : 0;
    drawAtlas();
    if (!flight) {
      $('stage').classList.remove('flying');
      if (crossing && district) greet();
      if (pendingFix) {
        pendingFix = false;
        if (following && view.gps) recenterGPS();
      }
    }
  }
  step(start);
}
function travel(local) {
  releaseFollow();
  if (flight) cancelAnimationFrame(flight);
  if (local) cityView = cameraState();
  else streetView = cameraState();
  district = local;
  selected = null;
  closeSheet();
  refreshNav();
  $('stage').classList.add('flying');
  const target = local ? streetView : cityView;
  fly(limitCamera({ ...(target || fitCamera(local)) }, local), 920);
}
function zoom(factor, x = 0, y = 0) {
  foldLetter();
  releaseFollow();
  cancelAnimationFrame(flight);
  flight = 0;
  const next = limitCamera({ ...cameraState(), s: view.s * factor }, district);
  const delta = 1 / view.s - 1 / next.s;
  next.x = view.x + x * delta;
  next.y = view.y + y * delta;
  Object.assign(view, limitCamera(next, district));
  drawAtlas();
}
function bindAtlas() {
  const root = $('plane'),
    touches = new Map();
  let dragged = false;
  const gap = () => {
    const [a, b] = [...touches.values()];
    return Math.hypot(a.x - b.x, a.y - b.y);
  };
  const localPoint = (e) => {
    const r = root.getBoundingClientRect();
    return [e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2 - lookY];
  };
  root.onpointerdown = (e) => {
    if (!touches.size) dragged = false;
    if (touches.size) dragged = true;
    touches.set(e.pointerId, e);
  };
  root.onpointermove = (e) => {
    const prev = touches.get(e.pointerId);
    if (!prev) return;
    if (reader && !reader.open && touches.size === 1) {
      // 收起时这条窄地图是拖动入口；按起手位置累计距离，慢拉也能展开。
      if (e.y - prev.y > 12) {
        dragged = true;
        touches.clear();
        setReadingMap(true);
      }
      return;
    }
    const dx = e.x - prev.x,
      dy = e.y - prev.y;
    if (!dragged && Math.hypot(dx, dy) < 5) return;
    root.setPointerCapture(e.pointerId);
    dragged = true;
    foldLetter();
    releaseFollow();
    if (flight) {
      cancelAnimationFrame(flight);
      flight = 0;
    }
    if (touches.size === 2) {
      const before = gap();
      touches.set(e.pointerId, e);
      const [a, b] = [...touches.values()].map(localPoint);
      zoom(gap() / Math.max(1, before), (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
    } else {
      view.x -= dx / view.s;
      view.y -= dy / view.s;
      touches.set(e.pointerId, e);
      limitCamera(view, district);
      drawAtlas();
    }
  };
  root.onpointerup = root.onpointercancel = (e) => touches.delete(e.pointerId);
  root.onclick = (e) => {
    if (dragged && e.detail) {
      e.stopPropagation();
      return;
    }
    if (reader) {
      if (!reader.open) setReadingMap(true);
      return;
    }
    if (e.target.hasAttribute('data-region')) atlas(Number(e.target.dataset.region));
    else if (selected !== null && !e.target.closest('button')) map();
  };
  root.onwheel = (e) => {
    e.preventDefault();
    if (!flight) zoom(e.deltaY > 0 ? 0.88 : 1.14, ...localPoint(e));
  };
}
let watchId = null,
  following = false,
  pendingFix = false;
function stopLocation() {
  if (watchId !== null) navigator.geolocation?.clearWatch(watchId);
  watchId = null;
  following = false;
  pendingFix = false;
  view.gps = null;
  $('myLocation').hidden = true;
  $('locationReadout').hidden = true;
  updateLocateButton();
}
function updateLocateButton() {
  const b = app.querySelector('.gps');
  b.classList.toggle('live', watchId !== null);
  b.setAttribute('aria-pressed', String(watchId !== null));
  b.setAttribute('aria-label', watchId === null ? '显示我的位置' : following ? '关闭定位' : '回到我的位置');
}
function displayLocation(P, w, h) {
  const el = $('myLocation'),
    gps = view.gps;
  if (!gps) {
    el.hidden = true;
    return;
  }
  const [x, y] = P(gps.xy);
  el.hidden = x < 0 || x > w || y < 0 || y > h;
  el.style.left = x + 'px';
  el.style.top = y + 'px';
  el.style.setProperty(
    '--accuracy',
    Math.min(Math.hypot(w, h), (gps.accuracy * view.s) / earthScale) + 'px',
  );
}
function recenterGPS() {
  const {
    xy: [x, y],
    accuracy,
  } = view.gps;
  const inside = ([u, v, w, h]) => x >= u && x <= u + w && y >= v && y <= v + h;
  if (!inside(cityBox)) {
    $('myLocation').hidden = true;
    const lat = (y) => Math.atan(Math.sinh(Math.PI * (1 - (2 * (6694 + y / 4096)) / 16384)));
    const a = lat(y),
      b = lat(center[1]);
    const km =
      12742 *
      Math.asin(
        Math.min(
          1,
          Math.sqrt(
            Math.sin((a - b) / 2) ** 2 +
              Math.cos(a) * Math.cos(b) * Math.sin(((x - center[0]) * Math.PI) / 2 ** 26) ** 2,
          ),
        ),
      );
    $('locationReadout').textContent = `图外 · 距南京东路约 ${km.toFixed(1)} 公里`;
    $('locationReadout').hidden = false;
    return;
  }
  const change = district && !inside(atlasBox);
  if (change) {
    streetView = cameraState();
    district = false;
    selected = null;
    closeSheet();
    refreshNav();
    $('stage').classList.add('flying');
  }
  const target = limitCamera({ x, y, s: change ? fitCamera(false).s * 1.55 : view.s }, district);
  $('locationReadout').hidden = false;
  $('locationReadout').textContent = `我的位置 · 精度约 ${Math.round(accuracy)} 米`;
  fly(target, change ? 850 : 360);
}
function locationFix({ coords }) {
  if (watchId === null) return;
  view.gps = { xy: worldToXY(coords), accuracy: coords.accuracy };
  if (following && !$('stage').inert && selected === null && $('sheet').hidden) {
    if (flight) pendingFix = true;
    else recenterGPS();
  } else drawAtlas();
}
function locationError(error) {
  if (watchId === null) return;
  if (error.code !== 1 && view.gps) {
    $('locationReadout').textContent = '信号较弱 · 显示上次位置';
    return;
  }
  stopLocation();
  toast(
    error.code === 1
      ? '定位未授权。请在浏览器的站点设置里允许位置访问。'
      : '没能确定位置，请移到开阔处再试。',
  );
}
function locate() {
  foldLetter();
  if (!isSecureContext) return toast('此地址不能定位。请用 HTTPS 打开，或直接点路口漫游。');
  if (!navigator.geolocation) return toast('这个浏览器无法定位，仍可点路口漫游。');
  if (following) return stopLocation();
  following = true;
  if (watchId !== null) {
    updateLocateButton();
    if (view.gps) recenterGPS();
    else stopLocation();
    return;
  }
  $('locationReadout').hidden = false;
  $('locationReadout').textContent = '正在定位…';
  try {
    watchId = navigator.geolocation.watchPosition(locationFix, locationError, {
      enableHighAccuracy: true,
      timeout: 14000,
      maximumAge: 8000,
    });
    updateLocateButton();
  } catch {
    stopLocation();
    toast('无法开启定位，请检查浏览器的位置权限。');
  }
}
function releaseFollow() {
  if (!following) return;
  following = false;
  $('locationReadout').hidden = true;
  updateLocateButton();
}
window.addEventListener('pagehide', stopLocation);
