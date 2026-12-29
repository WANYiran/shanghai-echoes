// 所有图像在设备中绘制。单文件版内嵌素材，避免 本地文件协议 触发画布跨域限制。
const palette = { ink: '#302526', red: '#be3021', paper: '#fffaf0', lacquer: '#a42a20', grey: '#695952' };
function canvas(w, h) {
  const el = document.createElement('canvas');
  el.width = w;
  el.height = h;
  return el.getContext('2d');
}
function loadPic(url) {
  return new Promise((ok, fail) => {
    const im = new Image();
    im.onload = () => ok(im);
    im.onerror = () => fail(new Error('图片未能打开'));
    im.src = asset(url);
  });
}
function fillPic(c, im, x, y, w, h) {
  const k = Math.max(w / im.width, h / im.height);
  c.save();
  c.beginPath();
  c.rect(x, y, w, h);
  c.clip();
  c.drawImage(im, x + (w - im.width * k) / 2, y + (h - im.height * k) / 2, im.width * k, im.height * k);
  c.restore();
}
function box(c, x, y, w, h, fill) {
  c.fillStyle = fill;
  c.fillRect(x, y, w, h);
}
function type(c, text, x, y, size, opts = {}) {
  c.fillStyle = opts.color || palette.ink;
  c.font =
    opts.font ||
    `${opts.bold ? '900' : '400'} ${size}px ${opts.bold ? 'Narrow,Press,serif' : 'sans-serif'}`;
  c.textAlign = opts.align || 'left';
  c.textBaseline = 'top';
  c.fillText(text, x, y, opts.max || c.canvas.width);
}
function wrap(c, t, w, size) {
  c.font = `${size}px sans-serif`;
  const lines = [];
  let line = '';
  for (const ch of t) {
    if (ch === '\n' || c.measureText(line + ch).width > w) {
      lines.push(line);
      line = '';
    }
    if (ch !== '\n') line += ch;
  }
  if (line) lines.push(line);
  return lines;
}
function paragraph(c, t, x, y, w, size, limit = 6, color = palette.ink) {
  const lines = wrap(c, t, w, size);
  lines
    .slice(0, limit)
    .forEach((str, i) =>
      type(
        c,
        i === limit - 1 && lines.length > limit ? str.slice(0, -1) + '…' : str,
        x,
        y + i * size * 1.55,
        size,
        { color, max: w },
      ),
    );
  return y + Math.min(limit, lines.length) * size * 1.55;
}
function impression(c, x, y, title) {
  c.save();
  c.translate(x, y);
  c.rotate(-0.24);
  c.strokeStyle = palette.red;
  for (const r of [62, 54]) {
    c.beginPath();
    c.lineWidth = r === 62 ? 4 : 1;
    c.arc(0, 0, r, 0, 7);
    c.stroke();
  }
  type(c, title, 0, -29, 24, { bold: true, align: 'center', color: palette.red });
  type(c, '1936', 0, 3, 20, { align: 'center', color: palette.red });
  c.restore();
}
const noteImage = (id) => {
  const n = store.notes[id];
  return (n.staging && n.composite) || n.photo || n.composite || scene(id);
};
const recordLine = (n) => n.text || (n.photo ? '用一张照片，记下这一处。' : '用一段声音，留住这一处。');
function caption(id) {
  const n = store.notes[id];
  return n.staging
    ? '我的合影 · 创意拼贴'
    : n.photo
      ? '我的照片'
      : n.composite
        ? n.example
          ? '街景样张 · 创意拼贴'
          : '我的合影 · 创意拼贴'
        : '资料图 · ' + places[id].sample;
}
const issueNumber = () =>
  dateText(store.started).replaceAll('.', '') + '-' + String(store.started).slice(-4);
function paperTexture(c) {
  for (let i = 0; i < (c.canvas.height * c.canvas.width) / 130; i++)
    box(c, Math.random() * c.canvas.width, Math.random() * c.canvas.height, 1.5, 1.5, '#5e331521');
}
async function makeTicket(id) {
  const s = stops[id],
    n = store.notes[id],
    c = canvas(780, 1340),
    { ink, red, paper, lacquer } = palette;
  const [img, boy] = await Promise.all([
    loadPic(noteImage(id)),
    loadPic(poseArt(id)),
    document.fonts.ready,
  ]);
  box(c, 0, 0, 780, 1340, paper);
  box(c, 0, 0, 780, 85, ink);
  type(c, '街有回音   ／   漫游票根', 37, 25, 30, { bold: true, color: paper });
  type(c, `No. 0${store.order.indexOf(id) + 1}`, 741, 25, 31, { align: 'right', color: paper });
  fillPic(c, img, 0, 85, 780, 522);
  box(c, 0, 554, 780, 53, '#26110bb5');
  type(c, caption(id), 37, 569, 22, { color: paper });
  type(c, places[id].name, 38, 644, 26, { color: red });
  type(c, dateText(n.time, true), 742, 644, 24, { align: 'right' });
  type(c, s.title, 36, 700, 53, { bold: true, max: 700 });
  paragraph(c, recordLine(n), 38, 793, 700, 29, 4);
  c.setLineDash([10, 9]);
  c.strokeStyle = ink;
  c.lineWidth = 2;
  c.beginPath();
  c.moveTo(0, 1000);
  c.lineTo(780, 1000);
  c.stroke();
  c.setLineDash([]);
  type(c, '一九三六年  /  阿生的回信 · 虚构', 38, 1038, 24, { color: lacquer, bold: true });
  paragraph(c, s.tie, 38, 1092, 495, 27, 3);
  c.drawImage(boy, 591, 1019, 155, 233);
  type(c, `上海 · ${issueNumber()}    ${n.word}`, 38, 1260, 22);
  impression(c, 562, 1240, '已阅');
  paperTexture(c);
  c.globalCompositeOperation = 'destination-out';
  for (const [x, y] of [
    [0, 1000],
    [780, 1000],
    ...Array.from({ length: 20 }, (_, i) => [i * 40 + 10, 1340]),
  ]) {
    c.beginPath();
    c.arc(x, y, y === 1000 ? 14 : 23, 0, 7);
    c.fillStyle = 'black';
    c.fill();
  }
  return c.canvas.toDataURL('image/png');
}
function routePlot(c, x, y, w, h) {
  const project = ([a, b]) => [x + ((a - 2630) * w) / 1120, y + ((b - 10) * h) / 1130];
  function path(pts, color, width) {
    c.beginPath();
    c.strokeStyle = color;
    c.lineWidth = width;
    pts.forEach((p, i) => (i ? c.lineTo(...project(p)) : c.moveTo(...project(p))));
    c.stroke();
  }
  links.forEach(([a, b]) => path(segment(a, b), '#b29b87', 3));
  path(walkPoints(store.path), palette.red, 6);
  store.order.forEach((id, i) => {
    const [a, b] = project(storyPoint(id));
    c.beginPath();
    c.fillStyle = palette.ink;
    c.arc(a, b, 16, 0, 7);
    c.fill();
    type(c, String(i + 1), a, b - 10, 19, { align: 'center', color: palette.paper });
  });
}
function masthead(c, issue) {
  const { ink, red } = palette;
  type(c, '街 有 回 音   /   南 京 东 路', 48, 35, 22);
  type(c, `第 ${issueNumber()} 号    ${dateText(store.started)}`, 1030, 35, 22, { align: 'right' });
  box(c, 46, 76, 988, 3, ink);
  type(c, '上海漫游报', 540, 94, 99, { bold: true, align: 'center' });
  impression(c, 931, 158, issue);
  type(c, 'Shanghai', 62, 126, 24, { font: 'italic 27px Georgia', color: red });
  type(c, 'Echoes', 62, 161, 24, { font: 'italic 27px Georgia', color: red });
  box(c, 46, 235, 988, 7, ink);
  box(c, 46, 248, 988, 2, ink);
}
async function printLead(c, id) {
  const n = store.notes[id],
    s = stops[id],
    { ink, red } = palette;
  type(c, `${n.word}手记｜${s.title}`, 46, 282, 52, { bold: true, max: 970 });
  fillPic(c, await loadPic(noteImage(id)), 46, 376, 594, 438);
  type(c, caption(id), 46, 827, 20, { color: palette.grey, max: 590 });
  type(c, '今日行踪', 688, 377, 32, { bold: true });
  routePlot(c, 691, 441, 330, 270);
  type(c, `${store.order.length} 处发现 · 与阿生同行`, 687, 744, 25, { color: red, max: 337 });
  type(c, '故事地点 · 探索顺序', 687, 791, 21);
  box(c, 46, 877, 988, 2, ink);
  type(c, '读者与报童  /  虚构通信', 47, 904, 26, { color: red, bold: true });
  paragraph(c, personal(id).replace(/\n+/g, ' '), 46, 955, 980, 27, 6);
}
function layoutColumns(ids) {
  const measure = canvas(1, 1),
    positions = [];
  let end = 1255;
  for (let i = 0; i < ids.length; i += 2) {
    const row = ids.slice(i, i + 2);
    const lines = Math.max(
      ...row.map((id) => Math.min(5, wrap(measure, recordLine(store.notes[id]), 466, 23).length)),
    );
    const factOffset = 335 + Math.ceil(lines * 23 * 1.55);
    positions.push({ y: end, factOffset });
    end += factOffset + 186;
  }
  return { positions, end };
}
async function column(c, id, i, { y, factOffset }) {
  const x = i % 2 ? 560 : 48,
    n = store.notes[id],
    s = stops[id];
  type(c, `${i + 1}  ${places[id].name}`, x, y, 28, { bold: true, max: 460 });
  fillPic(c, await loadPic(noteImage(id)), x, y + 55, 468, 193);
  type(c, `${dateText(n.time, true)}  ${caption(id)}`, x, y + 261, 18, { color: palette.grey, max: 465 });
  paragraph(c, recordLine(n), x, y + 303, 466, 23, 5);
  type(c, '昨日上海 ／ ' + s.title, x, y + factOffset, 23, { bold: true, color: palette.red, max: 462 });
  paragraph(c, s.fact, x, y + factOffset + 40, 465, 20, 4);
}
async function makePaper() {
  const ids = store.order,
    letters = ids.filter((id) => store.notes[id].reply || store.notes[id].ask),
    count = ids.length;
  const { positions, end } = layoutColumns(ids),
    foot = end + letters.length * 233;
  const c = canvas(1080, foot + 365),
    { ink, red, paper } = palette;
  box(c, 0, 0, 1080, c.canvas.height, paper);
  await document.fonts.ready;
  masthead(c, count === 9 ? '特刊' : count >= 5 ? '增刊' : count >= 3 ? '小报' : '号外');
  await printLead(c, store.cover ?? ids[0]);
  for (const [i, id] of ids.entries()) await column(c, id, i, positions[Math.floor(i / 2)]);
  if (count % 2) {
    const boy = await loadPic(characterArt('write')),
      y = positions.at(-1).y,
      w = 410,
      h = (w * boy.height) / boy.width;
    c.drawImage(boy, 794 - w / 2, y + (end - y - h) / 2 - 30, w, h);
  }
  letters.forEach((id, i) => {
    const n = store.notes[id],
      y = end + i * 233;
    box(c, 46, y, 988, 2, ink);
    type(c, '读者来信  /  ' + places[id].name, 46, y + 17, 27, { color: red, bold: true });
    paragraph(
      c,
      [n.reply && '我的回音：' + n.reply, n.ask && '寄往未来：' + n.ask].filter(Boolean).join('\n'),
      46,
      y + 71,
      980,
      23,
      4,
    );
  });
  box(c, 46, foot, 988, 5, ink);
  type(c, '编辑手记   /   阿生 · 虚构人物', 46, foot + 27, 26, { bold: true, color: red });
  paragraph(
    c,
    `今天，最后一份报纸我不卖了。${count === 1 ? '你在' + stops[ids[0]].old + '停了一会儿，就有了这一份号外。' : '从' + stops[ids[0]].old + '到' + stops[ids.at(-1)].old + '，你停下来的这 ' + count + ' 个地方，都在报上了。'}谢谢你，替我慢慢走了一遍。`,
    46,
    foot + 91,
    927,
    32,
    3,
  );
  box(c, 46, foot + 247, 988, 2, ink);
  type(c, '街有回音   ·   个人漫游纪念刊     图片拼贴与回信为创作，非历史档案', 48, foot + 274, 20);
  paperTexture(c);
  return c.canvas.toDataURL('image/jpeg', 0.94);
}
let composition,
  downloadURL,
  renderTurn = 0;
// 解锁跟随实际完成记录，不另存进度。本站排第一，旧动作按漫游顺序排列。
function poseStrip(active) {
  const ids = [current, ...store.order.filter((id) => id !== current)];
  const items = ids.map(
    (id) =>
      `<button data-act="pose" data-id="${id}" aria-pressed="${id === active}" aria-label="${places[id].name} · ${stops[id].action}">${pic(poseArt(id))}${stops[id].action}</button>`,
  );
  return `<div class="poses"><div class="between"><b>阿生的姿势</b><small>已收集 ${ids.length} / 9</small></div>
 <div class="poseRail">${items.join('')}${ids.length < 9 ? '<small>再走一站<br>解锁新姿势</small>' : ''}</div></div>`;
}
function selectPose(id, b) {
  if (!store.order.includes(id) || composition.poseId === id) return;
  composition.poseId = id;
  for (const item of app.querySelectorAll('[data-act="pose"]'))
    item.setAttribute('aria-pressed', String(item === b));
  $('poseHint').textContent = stops[id].pose;
  return paintPortrait();
}
function guestOptions() {
  const visible = [...new Set(store.order.map((i) => places[i].guest).filter(Boolean))];
  if (!visible.length) return '';
  return `<div class="guestRail"><b>邀请街坊</b>${visible.map((key) => btn('guest', pic(guestArt(key)) + guests[key], 'guest', key)).join('')}</div>`;
}
function addGuest(_, button) {
  const m = composition,
    key = button.dataset.id;
  m.guest = m.guest === key ? null : key;
  m.gx = m.x > 0.5 ? 0.24 : 0.76;
  m.gy = clamp(m.y - m.h * 0.055, 0.35, 0.67);
  for (const b of app.querySelectorAll('.guest'))
    b.setAttribute('aria-pressed', String(b.dataset.id === m.guest));
  return paintPortrait();
}
async function mountPortrait(pane) {
  const n = store.notes[current];
  const poseId = composition?.poseId ?? (store.order.includes(n.poseId) ? n.poseId : current);
  const p = places[current];
  composition ??= {
    poseId,
    src: n.photo || scene(current),
    example: !n.photo,
    x: n.photo ? 0.67 : p.pose[0],
    y: n.photo ? 0.58 : p.pose[1],
    h: n.photo ? 0.64 : p.pose[2],
    guest: null,
    ...n.staging,
  };
  pane.innerHTML = `<div class="journal stack"><p id="poseHint">${stops[poseId].pose}</p>
 <div class="compose"><canvas id="composition" width="900" height="1050"></canvas></div>
 <div id="shotinfo" class="small"></div>
 <div class="tools"><label for="size">人物大小</label><input type="range" id="size" min="26" max="95" value="${Math.round(composition.h * 100)}"></div>
 ${guestOptions()}${poseStrip(poseId)}</div>
 <div class="actionline footactions">${captureButtons('portrait')}${btn('compose', '印制合影', 'solid hot')}</div>`;
  for (const b of pane.querySelectorAll('.guest'))
    b.setAttribute('aria-pressed', String(b.dataset.id === composition.guest));
  const el = $('composition');
  const active = app.querySelector('.poseRail [aria-pressed=true]');
  active.parentNode.scrollLeft = active.offsetLeft;
  bindPeople(el, composition, paintPortrait);
  $('size').oninput = (e) => {
    composition.h = e.target.value / 100;
    paintPortrait();
  };
  await paintPortrait();
}
async function paintPortrait() {
  const el = $('composition'),
    m = composition;
  if (!el) return;
  const { src, poseId, guest } = m;
  if (m.loaded !== src || m.loadedPose !== poseId || m.loadedGuest !== guest) {
    const print = app.querySelector('[data-act="compose"]');
    print.disabled = true;
    if (m.loading?.src === src && m.loading.poseId === poseId && m.loading.guest === guest) return;
    const request = { src, poseId, guest };
    m.loading = request;
    try {
      const [base, boy, companion] = await Promise.all([
        m.loaded === src ? m.base : loadPic(src),
        m.loadedPose === poseId ? m.boy : loadPic(poseArt(poseId)),
        guest ? (m.loadedGuest === guest ? m.companion : loadPic(guestArt(guest))) : null,
      ]);
      if (!el.isConnected || request !== m.loading) return;
      Object.assign(m, { base, boy, companion, loaded: src, loadedPose: poseId, loadedGuest: guest });
    } catch {
      if (el.isConnected && m.loading === request) toast('合影加载失败，请重选姿势或更换照片。');
      return;
    } finally {
      if (request === m.loading) m.loading = null;
    }
  }
  // 快速切回已加载的动作时，丢弃还在解码的旧请求。
  m.loading = null;
  app.querySelector('[data-act="compose"]').disabled = false;
  const c = el.getContext('2d');
  fillPic(c, m.base, 0, 0, 900, 977);
  paintPeople(c, m);
  box(c, 0, 977, 900, 73, palette.paper);
  type(c, '街有回音   /   ' + (m.example ? '样张 · ' : '') + '创意合成', 24, 1000, 24, { bold: true });
  type(c, storyName(current), 876, 1000, 24, { align: 'right' });
  $('shotinfo').textContent = m.example ? '示例 · ' + places[current].sample : '';
  el.parentNode.dataset.drag = m.guest ? '拖动两人调整位置' : '拖动阿生';
}
function bindPeople(el, m, draw) {
  let dragGuest = false;
  function move(e) {
    const r = el.getBoundingClientRect();
    const x = clamp((e.clientX - r.left) / r.width, 0, 1),
      y = (clamp((e.clientY - r.top) / r.height, 0, 1) * el.height) / 1050;
    if (e.type === 'pointerdown')
      dragGuest = m.guest && Math.hypot(x - m.gx, y - m.gy) < Math.hypot(x - m.x, y - m.y);
    if (dragGuest) {
      m.gx = x;
      m.gy = y;
    } else {
      m.x = x;
      m.y = y;
    }
    draw();
  }
  el.onpointerdown = (e) => {
    el.setPointerCapture(e.pointerId);
    move(e);
  };
  el.onpointermove = (e) => {
    if (el.hasPointerCapture(e.pointerId)) move(e);
  };
}
function paintPeople(c, m) {
  const h = m.h * 1050,
    w = (h * 2) / 3;
  if (m.companion) {
    const gh = Math.min(900, h * 1.11),
      gw = (gh * 2) / 3;
    c.drawImage(m.companion, m.gx * 900 - gw / 2, m.gy * 1050 - gh / 2, gw, gh);
  }
  c.save();
  if (m.example) {
    c.fillStyle = '#321f184f';
    c.filter = 'blur(9px)';
    c.beginPath();
    c.ellipse(m.x * 900, m.y * 1050 + h * 0.494, w * 0.39, 10, 0, 0, Math.PI * 2);
    c.fill();
    c.filter = 'none';
  }
  c.shadowColor = '#faf5e8';
  c.shadowBlur = 6;
  c.drawImage(m.boy, m.x * 900 - w / 2, m.y * 1050 - h / 2, w, h);
  c.restore();
}
function output(url, title, kind, backTo) {
  downloadURL = url;
  show(
    `${bar(title, backTo)}
 ${kind === 'paper' && store.order.length > 1 ? `<p class="small">换头版</p><div class="picks">${store.order.map((id, i) => btn('cover', pic(noteImage(id), places[id].name) + `<span>第 ${i + 1} 站</span>`, (store.cover ?? store.order[0]) === id ? 'chosen' : '', id)).join('')}</div>` : ''}
 <img class="outimage ${kind}" alt="${title}" src="${url}">
 ${kind === 'paper' ? `<div class="farewell">${pic(characterArt('bye'), '回头挥手的阿生')}<p>${store.order.length === 9 ? '九处记忆，你都替我找回来了。' : '今天就走到这里吧。'}<br>下次街角见！<small>一九三六年 · 阿生</small></p></div>` : ''}
 <div class="footactions actionline">${btn('map', '回到街上', 'outline')}${btn('save', '保存图片')}</div>`,
    'output',
  );
}
function download() {
  const a = document.createElement('a');
  a.href = downloadURL;
  a.download = '街有回音-' + Date.now() + (downloadURL.startsWith('data:image/png') ? '.png' : '.jpg');
  a.click();
}
