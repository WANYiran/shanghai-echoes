const mapCredit = `<div class="credit"><a href="https://openfreemap.org/" target="_blank" rel="noopener">OpenFreeMap</a> <a href="https://openmaptiles.org/" target="_blank" rel="noopener">OpenMapTiles</a> <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap contributors</a></div>`;
// 统一使用线描星号，避免移动端把符号替换成 emoji 或缺字框。
const starMark = `<svg class="starMark" viewBox="0 0 20 20" width="16" height="16" aria-hidden="true" focusable="false"><path d="M10 1v18M1 10h18M3.64 3.64l12.72 12.72M3.64 16.36 16.36 3.64" stroke="currentColor" stroke-width="2.2" fill="none"/></svg>`;
const lockMark =
  '<svg class="lockMark" width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><rect x="3.5" y="8.5" width="13" height="9" rx="2"/><path d="M6 8.5V6a4 4 0 0 1 8 0v2.5M10 12v2"/></svg>';
const atlasBox = [1800, -820, 2720, 2800];
const center = [3188, 561];
const metroBox = [-32768, -24576, 65536, 65536];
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
  const s = local
    ? Math.min((w - 68) / 1000, Math.max(150, h - 265) / 1000)
    : Math.max(w / 10550, h / 23200);
  const inset = local ? Math.max(0, (h < 700 ? 181 : 204) - (h / 2 + (places[2].map[1] - y) * s)) : 0;
  return { x, y: y - inset / s, s };
}
function limitCamera(c, local) {
  const [w, h] = dimensions(),
    fit = fitCamera(local).s;
  const [x, y, width, height] = local ? atlasBox : metroBox;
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
 <img class="terrain" id="metro" src="${asset('assets/metro.webp')}" alt=""><img class="terrain" id="town" src="${asset('assets/wide.webp')}" alt=""><img class="terrain" id="streets" src="${asset('assets/blocks.webp')}" alt="">
 <div id="volumes"><svg id="boundaries" aria-hidden="true"><g>${books.map(({ outline }, i) => `<path d="${inkPath(outline)}" data-region="${i}"/>`).join('')}</g></svg><div id="covers">${bookMarkup()}</div><div id="cityFinds"></div></div><div id="routes" inert><svg aria-hidden="true" id="roads"></svg><div id="pins"></div></div><div id="myLocation" hidden role="img" aria-label="我的位置"><i></i><svg class="compass" viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="16.2" fill="#332623" stroke="#fffaf0" stroke-width="2.6"/><circle cx="18" cy="18" r="12.8" fill="none" stroke="#d8ad72" stroke-width=".9"/><path d="M18 4.6V8m0 20v3.4M4.6 18H8m20 0h3.4" stroke="#ffefca" stroke-width="1.3"/><path d="M18 6.8 23 22 18 19 13 22Z" fill="#fff5da"/><path d="M18 29.2 14.7 22.8 18 20.8 21.3 22.8Z" fill="#d2a26b"/></svg></div></div>
 <div id="mapNav"></div><div class="mapTools">${btn('zin', '＋', 'zoom')}${btn('zout', '−', 'zoom')}${btn('fit', '⛶', 'fit')}${btn('gps', '<svg viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="2.6" fill="currentColor"/><path d="M12 1v4m0 14v4M1 12h4m14 0h4"/></svg>', 'gps')}</div>
 <button class="testDesk" data-act="sessions" aria-label="测试：新建漫游与漫游历史"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 5v5h5M3 10a9 9 0 1 1 2 8M12 7v6l3 2"/></svg>测试</button>
 <button id="locationReadout" data-act="gps" aria-live="polite">${pinGlyph}我的位置</button><aside id="sheet" class="sheet" hidden></aside></section><div id="pages"></div>`;
  ['放大', '缩小', '全览', '我的位置'].forEach((name, i) =>
    app.querySelectorAll('.mapTools button')[i].setAttribute('aria-label', name),
  );
  Object.assign(view, limitCamera(fitCamera(false), false));
  mountSheet();
  bindAtlas();
  refreshNav();
  drawAtlas();
  if (playIntro && !reduced()) intro();
  restorePermission();
}
function intro() {
  const stage = $('stage');
  stage.classList.add('opening');
  stage.insertAdjacentHTML(
    'beforeend',
    `<button id="intro" aria-label="跳过片头"><span class="plate" aria-hidden="true">${starMark}${starMark}</span>
  <span class="imprint">SHANGHAI ${starMark} ECHOES</span>
  <span class="impressionNo">上 海 故 事 地 图</span>
  <span class="subtitle">走慢一点，听听上海的旧故事。</span></button>`,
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
  reason: '我喜欢把每天送报的路画在报纸背面。一九三六年冬天，我刚跑过钟表铺，一阵风就把那张地图吹走了。',
  ask: '我还记得九件小事，却想不起它们各自的门牌。你能替我把这些地方找回来吗？',
};
function companion() {
  const count = store.order.length;
  const text = `已点亮 ${count} / ${places.length} 处${count === places.length ? ' · 特刊已齐' : ' · 沿街记录'}`;
  return `<button id="greeting" data-act="profile" aria-label="同行故事与玩法">${pic(characterArt('meet'), '')}<span><strong>今天，陪阿生走一程</strong><small>${text}</small></span><b>故事与玩法 ›</b></button>`;
}
function cityFinds() {
  const total = store.order.length;
  $('cityFinds').innerHTML = total
    ? `<button data-act="finds" class="cityFinds" aria-label="查看已找回的 ${total} 处故事">${pinGlyph}${storyName(store.order.at(-1))}${total > 1 ? ' 等 ' + total + ' 处' : ''}</button>${store.order.map((id) => `<i class="cityDot" data-id="${id}" aria-hidden="true"></i>`).join('')}`
    : '';
  $('volumes').classList.toggle('hasFinds', !!total);
}
function refreshNav() {
  const total = store.order.length;
  $('mapNav').innerHTML = district
    ? `<div class="mapbar">${back('home')}<b class="song">南京东路</b>${total ? btn('shelf', '票夹 ' + total, 'label') + btn('finish', '出报', 'link') : '<span class="chapter">替我慢慢走一遍</span>'}</div>
 ${companion()}<div class="mapkey"><b>● 可记录</b>${total ? '　<i>● 已点亮</i>' : ''}${total < places.length ? `　${lockMark} 未解锁` : ``}${recommendation() === null ? '' : `　${starMark} 推荐`}</div><button data-act="speak" class="player" hidden></button>`
    : `<div class="worldbar"><h1>街有回音</h1>${btn('info', '刊记', 'label')}</div>`;
  cityFinds();
  $('volumes').inert = district;
  $('routes').inert = !district;
  $('stage').classList.toggle('cityMode', !district);
  document.title = district ? '南京东路 · 替我慢慢走一遍' : '街有回音 · 上海故事地图';
  $('volumes').querySelector('.openBook em').textContent = total ? '继续漫游' : '开启漫游';
  if (district) {
    refreshPins();
    updatePlayer();
  }
}
function recommendation() {
  if (!store.order.length) return null;
  const nearby = adjacent(store.now).filter((id) => !store.notes[id]);
  return nearby.sort((a, b) => meters(store.now, a) - meters(store.now, b))[0] ?? null;
}
function refreshPins() {
  const star = recommendation();
  $('pins').innerHTML = stops
    .map((s, id) => {
      const done = store.order.indexOf(id),
        here = id === store.now;
      const state = done >= 0 ? 'done' : available(id) ? 'new' : 'lock';
      const text =
        done >= 0 ? storyName(id) : state === 'new' ? clues[id].street : `${clues[id].street}，未解锁`;
      return `<button data-act="pick" data-id="${id}" aria-label="${text}${star === id ? '，阿生推荐' : ''}" class="pin ${state} ${here ? 'here' : ''}"><span>${done >= 0 ? done + 1 : state === 'new' ? '?' : lockMark}</span>${done >= 0 ? `<b>${storyName(id)}</b>` : ''}${star === id ? starMark : ''}</button>`;
    })
    .join('');
}
function drawAtlas() {
  if (!$('plane')) return;
  const [w, h] = dimensions(),
    s = view.s;
  const P = ([x, y]) => [w / 2 + (x - view.x) * s, h / 2 + (y - view.y) * s + lookY];
  for (const [name, box] of [
    ['metro', metroBox],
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
    const found = $('cityFinds').firstElementChild;
    if (found) {
      const [x, y] = P(books[0].xy);
      found.style.left = x + 'px';
      found.style.top = y + 'px';
      for (const dot of $('cityFinds').querySelectorAll('.cityDot')) {
        const [u, v] = P(storyPoint(Number(dot.dataset.id)));
        dot.style.left = u + 'px';
        dot.style.top = v + 'px';
      }
    }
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
  const grid = adjacent(store.now)
    .map((id) => line(segment(store.now, id), 'stroke="#a47758" stroke-dasharray="3 5" stroke-width="1.5"'))
    .join('');
  const ranges = places
    .map((p, id) =>
      p.range && available(id)
        ? line(
            p.range,
            `stroke="${store.notes[id] ? '#563739' : '#c53722'}" stroke-opacity=".25" stroke-width="10"`,
          )
        : '',
    )
    .join('');
  const path =
    store.path.length > 1 ? line(walkPoints(store.path), 'stroke="#563739" stroke-width="4"') : '';
  const pending =
    selected !== null && adjacent(store.now).includes(selected)
      ? line(segment(store.now, selected), 'stroke="#ce3421" stroke-dasharray="4 6" stroke-width="3.6"')
      : '';
  const names = labels
    .filter(([x, y]) => !places.some((p) => Math.hypot(x - p.map[0], y - p.map[1]) * s < 46))
    .map(
      ([x, y, a, t]) =>
        `<text transform="translate(${P([x, y])}) rotate(${a})" text-anchor="middle">${t}</text>`,
    )
    .join('');
  $('roads').innerHTML = reader ? drawReadingMap(P, w) : grid + ranges + path + pending + names;
  [...$('pins').children].forEach((pin, id) => {
    const [x, y] = P(storyPoint(id));
    pin.classList.toggle('labelLeft', x > w * 0.65);
    pin.style.left = x + 'px';
    pin.style.top = y + 'px';
    pin.classList.toggle('selected', selected === id);
  });
  $('plane').classList.toggle('compact', s < 0.26);
}
function fly(to, ms = 380, dy = 0, after = null) {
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
      after?.();

      if (pendingFix) {
        pendingFix = false;
        if (following && view.gps) recenterGPS();
      }
    }
  }
  step(start);
}
function travel(local, afterTravel = null) {
  releaseFollow();
  if (flight) cancelAnimationFrame(flight);
  if (local) cityView = cameraState();
  else streetView = view.gps ? null : cameraState();
  district = local;
  selected = null;
  closeSheet();
  refreshNav();
  $('stage').classList.add('flying');
  const target = local ? streetView : cityView;
  fly(limitCamera({ ...(target || fitCamera(local)) }, local), 920, 0, afterTravel);
}
function zoom(factor, x = 0, y = 0) {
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
    else if (district && !e.target.closest('button')) {
      const [dx, dy] = localPoint(e);
      const id = streetHit([view.x + dx / view.s, view.y + dy / view.s], 18 / view.s);
      if (id !== null) pick(id);
    }
  };
  root.onwheel = (e) => {
    e.preventDefault();
    if (!flight) zoom(e.deltaY > 0 ? 0.88 : 1.14, ...localPoint(e));
  };
}
function locationState(text) {
  const el = $('locationReadout');
  el.hidden = false;
  el.textContent = text;
}
async function restorePermission() {
  const root = $('stage');
  if (!isSecureContext || !navigator.geolocation || !navigator.permissions?.query) return;
  try {
    const permission = await navigator.permissions.query({ name: 'geolocation' });
    if (!root.isConnected || watchId !== null) return;
    if (permission.state === 'granted' && sessionStorage.getItem('echoGpsOff') !== 'yes') startGPS(false);
    if (permission.state === 'denied') locationState('未授权定位 · 查看设置');
  } catch {
    /* 部分移动浏览器不支持查询，继续保留手动按钮。 */
  }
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
  locationState('显示我的位置');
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
  el.classList.toggle(
    'onStory',
    district &&
      !reader &&
      places.some((p) => Math.hypot(p.map[0] - gps.xy[0], p.map[1] - gps.xy[1]) * view.s < 20),
  );
  if (!following && !reader) {
    const dist = Math.hypot(gps.xy[0] - center[0], gps.xy[1] - center[1]) * earthScale;
    const away = dist < 1000 ? Math.round(dist) + ' 米' : (dist / 1000).toFixed(1) + ' 公里';
    const message = el.hidden
      ? `位置在图外 · 距街区约 ${away}`
      : `我的位置 · 精度约 ${Math.round(gps.accuracy)} 米`;
    if ($('locationReadout').textContent !== message) locationState(message);
  }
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
  if (!inside(metroBox)) {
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
    locationState(`图外 · 距南京东路约 ${km.toFixed(1)} 公里`);
    $('locationReadout').hidden = false;
    return;
  }
  const change = district && !inside(atlasBox);
  if (change) {
    streetView = null;
    district = false;
    selected = null;
    closeSheet();
    refreshNav();
    $('stage').classList.add('flying');
  }
  const target = limitCamera(
    { x, y, s: change || (!district && !inside(cityBox)) ? fitCamera(false).s * 1.4 : view.s },
    district,
  );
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
  locationState(error.code === 1 ? '未授权定位 · 查看设置' : '定位未成功 · 点此重试');
  toast(
    error.code === 1
      ? '定位未授权。请在浏览器的站点设置里允许位置访问。'
      : '没能确定位置，请移到开阔处再试。',
  );
}
function locate() {
  if (!isSecureContext) {
    locationState('需 HTTPS · 无法定位');
    return toast('请用系统浏览器打开 HTTPS 网页，再允许定位。');
  }
  if (!navigator.geolocation) return toast('请用 Safari 或 Chrome 打开，允许网站使用位置。');
  if (following) {
    stopLocation();
    try {
      sessionStorage.setItem('echoGpsOff', 'yes');
    } catch {}
    return;
  }
  if ($('locationReadout').textContent.includes('未授权'))
    return popup(
      `<div class="between"><h2>打开位置权限</h2>${btn('close', '×', 'icon')}</div><p>请先开启手机的定位服务，再在 Safari 或 Chrome 的网站设置中允许此网站访问位置。聊天软件内打不开时，改用系统浏览器。</p>${btn('retryGPS', '再试一次', 'solid hot')}`,
    );
  if (watchId !== null) {
    following = true;
    updateLocateButton();
    if (view.gps) recenterGPS();
    else locationState('正在定位…');
    return;
  }
  startGPS(true);
}
function startGPS(follow) {
  if (watchId !== null) return;
  following = follow;
  locationState('正在定位…');
  if (follow)
    try {
      sessionStorage.removeItem('echoGpsOff');
    } catch {}
  try {
    watchId = navigator.geolocation.watchPosition(locationFix, locationError, {
      enableHighAccuracy: true,
      timeout: 14000,
      maximumAge: 8000,
    });
    updateLocateButton();
  } catch {
    stopLocation();
    locationState('无法定位 · 点此重试');
  }
}
function releaseFollow() {
  if (!following) return;
  following = false;
  pendingFix = false;
  updateLocateButton();
}
window.addEventListener('pagehide', stopLocation);
window.addEventListener('pageshow', (e) => {
  if (e.persisted) restorePermission();
});
