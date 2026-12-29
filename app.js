const $ = (id) => document.getElementById(id),
  app = $('app');
const esc = (s) =>
  String(s ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
const back = (to = 'map') =>
  `<button class="icon" aria-label="返回" data-act="${to}"><svg width="25" height="23" viewBox="0 0 26 23"><path d="M24 11H2M11 2l-9 9 9 9" stroke="currentColor" stroke-width="1.6" fill="none"/></svg></button>`;
const btn = (a, text, cls = 'solid', id = '') =>
  `<button class="${cls}" data-act="${a}" data-id="${id}">${text}</button>`;
const pic = (path, alt = '') => `<img src="${asset(path)}" alt="${esc(alt)}">`;
const scene = (id) => `assets/view${id}.webp`;
const bar = (title, to = 'map', right = '') =>
  `<div class="bar">${back(to)}<b class="brand">${title}</b>${right || '<span></span>'}</div>`;
const credit = mapCredit;
const dateText = (t, clock = false) =>
  new Date(t)
    .toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      ...(clock ? { hour: '2-digit', minute: '2-digit' } : {}),
    })
    .replaceAll('/', '.');
const fresh = () => ({
  now: startId,
  path: [startId],
  order: [],
  notes: {},
  cover: null,
  started: Date.now(),
  letters: {},
});
let store = fresh(),
  selected = null,
  current = 0,
  draft = {},
  recording = null,
  fromShelf = false;
let notifyTimer;
function clearTip() {
  clearTimeout(notifyTimer);
  $('notice').textContent = '';
  $('notice').classList.remove('unlockTip');
  app.querySelector('.pin.nextStop')?.classList.remove('nextStop');
}
function toast(msg) {
  clearTip();
  $('notice').textContent = msg;
  notifyTimer = setTimeout(clearTip, 3400);
}
function lockedTip(id) {
  clearTip();
  const next = stepTowards(id),
    done = !!store.notes[next];
  const target = done ? storyName(next) : clues[next].street;
  const step = done ? '先回到' : adjacent(id).includes(next) ? '先记录相邻的' : '沿途逐处点亮，先去';
  app.querySelector(`.pin[data-id="${next}"]`).classList.add('nextStop');
  const note = $('notice');
  note.classList.add('unlockTip');
  note.innerHTML = `<span><b>${lockMark} ${clues[id].short}还未解锁</b><small>${step}「${target}」</small></span>${btn('pick', done ? '查看' : '去记录', '', next)}`;
  notifyTimer = setTimeout(clearTip, 5500);
}
function popup(text) {
  clearTip();
  $('modal').innerHTML = text;
  $('modal').showModal();
}
function ask(text, action, yes) {
  popup(
    `<h2>${text}</h2><div class="space"></div>${btn(action, yes, 'solid hot')}${btn('close', '取消', 'under')}`,
  );
}
function resetNotice() {
  clearTip();
  if ($('modal').open) $('modal').close();
}
let shelfScroll = 0;
// 只有票夹、印刷结果需要整屏；同一地点的记录、故事、合影和信件留在同一个 sheet。
function show(html, cls = 'shelfPage', offset = 0) {
  releaseFollow();
  resetNotice();
  stopNarration();
  const pages = $('pages');
  if (cls === 'shelfPage' || !reader) closeSheet();
  else $('sheet').hidden = true;
  $('stage').inert = true;
  $('stage').classList.add('underPage');
  pages.innerHTML = `<section class="screen ${cls}">${html}</section>`;
  window.scrollTo(0, offset);
  if (!reduced())
    pages.firstElementChild.animate(
      [
        { transform: 'translateY(24px)', opacity: 0 },
        { transform: 'none', opacity: 1 },
      ],
      { duration: 280, easing: 'ease-out' },
    );
}
async function boot() {
  try {
    store = await openWalk();
    streetView = store.viewport || null;
  } catch {
    db = null;
    mountMap();
    toast('此浏览器无法恢复存档，本次请先保存再离开。');
    return;
  }
  mountMap();
}
function home() {
  resetNotice();
  stopNarration();
  if (district) travel(false);
}
function atlas(id) {
  if (id) {
    const [name, title, year, desc, im] = issues[id];
    popup(
      `<div class="between"><b>${name} · ${year} · 预告</b>${btn('close', '×', 'icon')}</div><div class="coming">${pic('assets/ink' + im + '.webp')}<h2>${title}</h2></div><p>${desc}</p>${btn('close', '回到地图', 'outline')}`,
    );
    return;
  }
  travel(true);
}
function closeSheet() {
  const sheet = $('sheet');
  leaveReading();
  sheet.hidden = true;
  sheet.className = 'sheet';
  sheet.removeAttribute('style');
  delete sheet.dataset.dragged;
  sheet.querySelector('.leaf').replaceChildren();
  sheet.querySelector('.leaf').hidden = false;
  sheet.querySelector('.readbody').hidden = true;
  $('panes').replaceChildren();
  $('siteAddress').replaceChildren();
  $('stage').classList.remove('hasSheet', 'task');
  $('plane').inert = false;
  $('mapNav').inert = false;
}
function paperSheet(body, kind) {
  resetNotice();
  const sheet = $('sheet'),
    opening = sheet.hidden;
  const entry = kind === 'entry';
  $('stage').classList.add('hasSheet');
  $('stage').classList.toggle('task', entry);
  $('plane').inert = entry;
  $('mapNav').inert = entry;
  sheet.className = 'sheet ' + kind;
  sheet.hidden = false;
  const leaf = sheet.querySelector('.leaf');
  leaf.innerHTML = body;
  leaf.scrollTop = 0;
  sheet.querySelector('.pullTab').setAttribute('aria-expanded', String(entry));
  if (!reduced())
    (opening ? sheet : leaf).animate(
      [
        { transform: opening ? 'translateY(100%)' : 'translateY(15px)', opacity: opening ? 1 : 0.2 },
        { transform: 'none', opacity: 1 },
      ],
      { duration: opening ? 350 : 180, easing: 'cubic-bezier(.2,.78,.2,1)' },
    );
  positionEntry();
}
function positionEntry() {
  const sheet = $('sheet'),
    busy = sheet.classList.contains('entry');
  const h = $('plane').clientHeight,
    available = h - sheet.offsetHeight;
  const pinY = h / 2 + (storyPoint(selected)[1] - view.y) * view.s;
  const top = busy
    ? 30
    : Math.min($('greeting')?.getBoundingClientRect().bottom + 20 || 130, available - 30);
  fly(cameraState(), 300, clamp(pinY, Math.max(30, top), Math.max(30, available - 34)) - pinY);
}
function profile() {
  releaseFollow();
  if (!$('sheet').hidden) {
    selected = null;
    closeSheet();
    fly(cameraState(), 220);
  }
  popup(`<article class="guide"><div class="between"><b class="red">一九三六年 · 上海</b>${btn('close', '×', 'icon')}</div>
  <div class="guidePortrait">${pic(characterArt('meet'), '报童阿生')}<h2>替我慢慢<br>走一遍</h2></div>
  <p>${invitation.intro}${invitation.reason}</p><p>${invitation.ask}</p>
  <h3>怎么帮阿生找回地图？</h3><p>点地图上的红色标记或高亮街段，写一句、拍张照，或录下你听到的声音。阿生会回一封信，带你看看这里从前的模样。</p>
  <p>沿途哪里都能停下。每记一处，就能在地图上找回一个地名。点灰色小锁，能看到下一步去哪儿。集齐九处，阿生就送你一份特刊。</p>
  ${btn('close', store.order.length ? '继续漫游' : '去记下第一处发现', 'solid hot')}</article>`);
}
function pick(id) {
  if (!available(id)) return lockedTip(id);
  releaseFollow();
  selected = id;
  if (!store.notes[id]) return observe(id);
  const p = places[id],
    canReturn = adjacent(store.now).includes(id);
  paperSheet(
    `<div class="between"><b class="red">已点亮 · 第 ${store.order.indexOf(id) + 1} 处</b>${btn('map', '×', 'icon')}</div>
   <h2>${p.name}</h2><p>${p.address}</p><div class="actionline">${btn('review', '重读故事', 'solid hot', id)}${canReturn ? btn('arrive', '从这里继续', 'outline', id) : ''}</div>`,
    'picked',
  );
}
function finds() {
  popup(
    `<div class="between"><h2>点亮的上海</h2>${btn('close', '×', 'icon')}</div>` +
      store.order
        .map((id, i) =>
          btn('found', `<small>0${i + 1}</small><b>${places[id].name}</b><span>›</span>`, 'foundRow', id),
        )
        .join(''),
  );
}
function found(id) {
  if (!store.notes[id]) return;
  resetNotice();
  streetView = fitCamera(true);
  travel(true, () => pick(id));
}
function map() {
  leaveReading();
  resetNotice();
  if (recording) stopAudio(true);
  draft = {};
  composition = null;
  downloadURL = null;
  fromShelf = false;
  selected = null;
  shelfScroll = 0;
  const pages = $('pages'),
    sheet = $('sheet');
  const overlay = pages.firstElementChild || (!sheet.hidden && sheet);
  if (pages.firstElementChild) closeSheet();
  $('stage').classList.remove('underPage');
  const clear = () => {
    if (overlay === sheet) closeSheet();
    else {
      pages.replaceChildren();
      closeSheet();
    }
    $('stage').inert = false;
    updatePlayer();
  };
  if (overlay && !reduced()) {
    if (overlay !== sheet && window.scrollY) {
      overlay.style.position = 'fixed';
      overlay.style.top = -window.scrollY + 'px';
      overlay.style.width = 'min(100%,480px)';
    }
    overlay.inert = true;
    $('stage').inert = true;
    const anim = overlay.animate(
      [
        { transform: 'translateY(0)', opacity: 1 },
        { transform: 'translateY(26vh)', opacity: 0 },
      ],
      { duration: 230, easing: 'ease-in', fill: 'forwards' },
    );
    anim.onfinish = () => {
      clear();
      anim.cancel();
      overlay.inert = false;
    };
  } else clear();
  refreshNav();
  const [w, h] = dimensions(),
    [x, y] = storyPoint(store.now);
  const offscreen =
    Math.abs((x - view.x) * view.s) > w / 2 - 24 ||
    (y - view.y) * view.s < 172 - h / 2 ||
    (y - view.y) * view.s > h / 2 - 85;
  fly(offscreen && store.notes[store.now] ? fitCamera(true) : cameraState(), 260);
  window.scrollTo(0, 0);
}
function moveToStory(id) {
  if (id !== store.now) {
    store.path.push(id);
    store.now = id;
  }
}
function arrive(id) {
  if (!store.notes[id] || !adjacent(store.now).includes(id)) return;
  moveToStory(id);
  persist();
  map();
}
function observe(id) {
  stopNarration();
  current = id;
  const c = clues[id];
  draft = { photo: '', text: '', sound: '' };
  paperSheet(
    `<div class="between"><b class="red">${c.street}</b>${btn('leave', '×', 'icon')}</div>
 <div class="field-sketch">${pic(poseArt(id), stops[id].action)}<div><b>阿生说</b><p>${c.memory}</p></div></div>
 <p class="prompt">${c.task}</p>
 <textarea id="note" rows="2" maxlength="80" placeholder="${esc(c.example)}" aria-label="今天的记录"></textarea>
 <div id="photoDraft" hidden><img id="preview" class="thumb" alt="选中的照片">${btn('clearPhoto', '移除', 'under')}</div><div id="sound"></div>
 <div class="photos">${captureButtons('snap')}${btn('record', '录音', '')}</div>
 ${btn('reveal', c.cta, 'solid hot')}`,
    'entry',
  );
  $('note').oninput = (e) => (draft.text = e.target.value.trim());
}
function upload(id, label) {
  return `<input type="file" id="${id}" accept="image/*">${btn('file', label, 'outline', id)}`;
}
const fileURL = (blob) =>
  new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.onerror = reject;
    r.readAsDataURL(blob);
  });
async function photoChange(input) {
  const file = input.files[0];
  if (!file) return;
  const url = URL.createObjectURL(file);
  let picURL;
  try {
    const im = await loadPic(url);
    const scale = Math.min(1, 1350 / Math.max(im.naturalWidth, im.naturalHeight));
    const ctx = canvas(im.naturalWidth * scale, im.naturalHeight * scale);
    ctx.drawImage(im, 0, 0, ctx.canvas.width, ctx.canvas.height);
    picURL = ctx.canvas.toDataURL('image/jpeg', 0.88);
  } catch {
    toast('这张图片无法打开，请换用 JPG 或 PNG。');
    return;
  } finally {
    URL.revokeObjectURL(url);
    input.value = '';
  }
  if (!input.isConnected) return;
  await usePhoto(input.id, picURL);
}
let micTimer;
function stopAudio(discard = false) {
  if (!recording) return;
  clearTimeout(micTimer);
  recording.discard = discard;
  recording.stop();
  recording.stream.getTracks().forEach((t) => t.stop());
  recording = null;
}
async function toggleMic(b) {
  if (recording) {
    stopAudio();
    return;
  }
  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder)
    return toast('这里不能录音，试试写一句或拍张照。');
  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    if (!b.isConnected) {
      stream.getTracks().forEach((t) => t.stop());
      return;
    }
    const r = new MediaRecorder(stream),
      chunks = [];
    r.ondataavailable = (e) => chunks.push(e.data);
    r.onstop = async () => {
      if (r.discard || !b.isConnected) return;
      try {
        const url = await fileURL(new Blob(chunks, { type: r.mimeType }));
        if (!b.isConnected) return;
        draft.sound = url;
        $('sound').innerHTML = `<audio controls src="${url}"></audio>`;
        b.textContent = '重新录音';
        drawAtlas();
      } catch {
        toast('录音保存失败，请再试或写一句话。');
      }
    };
    r.start();
    recording = r;
    b.textContent = '停止 · 最多 12 秒';
    micTimer = setTimeout(stopAudio, 12000);
  } catch {
    stream?.getTracks().forEach((t) => t.stop());
    toast('麦克风不可用，换一张照片或文字也可以。');
  }
}
function reveal() {
  if (recording) {
    stopAudio();
    return toast('录音已停止，试听后再翻页。');
  }
  if (!draft.text && !draft.photo && !draft.sound) return toast('写一句、拍张照或录段声音。');
  if (store.notes[current]) return story(current);
  if (!available(current)) return;
  if (!store.order.length) store.started = Date.now();
  moveToStory(current);
  store.notes[current] = {
    ...draft,
    word: draft.sound ? '人声' : draft.photo ? '光影' : '文字',
    time: Date.now(),
    reply: '',
    ask: '',
  };
  store.order.push(current);
  refreshPins();
  persist();
  story(current);
}
function personal(id) {
  const s = stops[id],
    n = store.notes[id],
    prev = store.order[store.order.indexOf(id) - 1];
  const before = store.notes[prev];
  const memory = before
    ? `上次你替我找回了${storyName(prev)}，这次是${storyName(id)}。`
    : `我的地图上，终于又有了${storyName(id)}。`;
  const gift = n.text
    ? `你写的「${n.text}」，我读了两遍。`
    : n.photo
      ? '这张照片我收到了。'
      : '我听见你那边的声音了。';
  return `${memory}${gift}\n\n${s.line}${s.tie}${before ? '' : '下一段路，也替我慢慢走一遍吧。'}`;
}
function mountLetters(pane, id) {
  const n = store.notes[id],
    previous = store.letters[id],
    c = clues[id];
  const sample = previous ? '上一次漫游 · 本机留信' : '来信示例';
  pane.innerHTML = `<article class="journal echo">
 <h2>给下一个路过的人</h2><p>看看上一个人经过这里时遇到了什么。你可以回一句，也可以给下一个人留个问题。</p>
 <blockquote class="letterline"><small>${sample}</small><p>${esc(previous?.q || c.message + ' ' + c.question)}</p></blockquote>
 <label>回一句<textarea id="reply" rows="2" maxlength="56" placeholder="我来的时候…">${esc(n.reply)}</textarea></label>
 <label>留给下一位<textarea id="ask" rows="2" maxlength="56" placeholder="说件刚碰到的小事，或问个你想知道的问题">${esc(n.ask)}</textarea></label>
</article>
 <div class="footactions actionline">${btn('letter', '收进漫游报', 'solid hot')}${btn('map', '回到街上', 'outline')}</div>`;
  $('reply').onchange = $('ask').onchange = () => saveLetter(false);
}
function storyBody(id) {
  const s = stops[id],
    n = store.notes[id],
    place = places[id];
  return `<article class="journal stack">
 <div class="byline"><span class="red label">已点亮 · ${storyName(id)}</span><h2>${s.title}</h2><small>${dateText(n.time, true)}　／　我的手记</small></div>
 ${n.photo ? `<figure>${pic(n.staging ? n.composite : n.photo, '我的照片')}</figure>` : ''}${n.text ? `<p class="mine">${esc(n.text)}</p>` : ''}${n.sound ? `<audio controls src="${n.sound}"></audio>` : ''}
 <section class="break past"><div class="between storyhead"><h3>阿生讲旧事</h3>${btn('speak', '▷ 听故事', 'link')}</div>
 ${illustratedScene(id)}<p>${place.article[0]}</p>${plateFigure(id, 0)}<p>${place.article[1]}</p>${plateFigure(id, 1)}<p>${place.article[2]}</p></section>
 <div class="reply">${pic(characterArt('write'), '阿生正在写信')}<small>一九三六</small><h3>阿生的回信</h3><p style="white-space:pre-line">${esc(personal(id))}</p></div>
 </article><div class="footactions actionline">${btn('ticket', '看票根', 'outline', id)}${btn(fromShelf ? 'shelf' : 'map', fromShelf ? '回票夹' : '回到街上')}</div>`;
}
function story(id) {
  if (current !== id) composition = null;
  openReader(id);
}
function saveLetter(notify = true) {
  const n = store.notes[current];
  if (!$('reply') || !n) return;
  const reply = $('reply').value.trim(),
    ask = $('ask').value.trim();
  if (reply !== n.reply || ask !== n.ask) {
    n.reply = reply;
    n.ask = ask;
    persist();
  }
  if (notify) toast(n.reply || n.ask ? '回音已收好。' : '留信已清空。');
}
const narrator = new Audio();
let playingId = null;
function updatePlayer() {
  const b = (reader && $('sheet').querySelector('[data-act="speak"]')) || app.querySelector('.player');
  if (!b) return;
  const on = playingId !== null,
    paused = narrator.paused;
  if (b.classList.contains('player')) b.hidden = !on;
  b.textContent = on
    ? (paused ? '▷ 继续' : 'Ⅱ 暂停') +
      (b.classList.contains('player') ? ' · ' + stops[playingId].title : '朗读')
    : '▷ 听故事';
}
function stopNarration() {
  playingId = null;
  narrator.pause();
  updatePlayer();
}
narrator.onended = stopNarration;
narrator.onpause = narrator.onplay = updatePlayer;
async function speak() {
  if (!narrator.paused) {
    narrator.pause();
    return;
  }
  if (playingId === null) {
    playingId = current;
    narrator.src = asset('assets/' + current + '.mp3?v=7a0d0f136e');
  }
  app.querySelector('audio')?.pause();
  try {
    await narrator.play();
  } catch (e) {
    if (e.name !== 'AbortError') {
      stopNarration();
      toast('语音暂时无法播放，请阅读文字版。');
    }
  }
}
document.addEventListener(
  'play',
  (e) => {
    if (e.target.tagName === 'AUDIO') narrator.pause();
  },
  true,
);
function shelf() {
  composition = null;
  show(
    `${bar('我的票夹', 'map', `<small>${store.order.length} / 9</small>`)}
 ${!store.order.length ? '<p class="journal">记下一处发现，就会收到第一张票根。</p>' : ''}
 <div class="ticketList">${store.order.map((id, i) => btn('review', `${pic(noteImage(id))}<small class="red">0${i + 1} · ${storyName(id)}</small><span>${stops[id].title}</span>`, 'stub', id)).join('')}</div>
 <div class="flexend">${store.order.length ? btn('finish', '排印我的漫游报', 'solid hot') : btn('map', '去看地图')}</div>`,
    'shelfPage',
    shelfScroll,
  );
  fromShelf = true;
}
function info() {
  popup(`<div class="between"><h2>街有回音 · 刊记</h2>${btn('close', '×', 'icon')}</div>
 <p>一条街，一册故事。选一处街区，沿街找到它的回音。</p><details><summary>南京东路 · 替我慢慢走一遍</summary><p>报童阿生、修表的周师傅、书店的沈小姐及其对话均为虚构。故事以史料为背景，由阿生第一人称讲述，朗读为合成语音。阿生的插画由花生 AI 辅助生成。角色来信和合影均在本机制作，使用时不调用在线模型。</p>
 <p>地图标记故事旧址或相关街段，连线仅示意探索顺序，不是实际步行轨迹。历史范围以各站文字为准。</p></details>
 <p>墨色罗盘标出设备位置，淡金圈表示定位精度。已授权时会自动显示，点定位键跟随，再点关闭。地图范围外显示距南京东路的估计距离。街区轮廓沿街道与河岸勾画，是故事选区，不是行政边界。多次漫游在本机分开保存。新建漫游不继承留信，接力重开只影响当前漫游。示例不是其他人的真实记录。重开前请先保存报纸。</p>
 <div class="extra"><details><summary>史料索引与创作边界</summary>${Object.values(sources)
   .map(([title, url]) => `<p><a href="${url}" target="_blank" rel="noopener">${title} ↗</a></p>`)
   .join('')}</details>
 <details><summary>影像、字体与地图</summary><p>街景为资料图，部分做裁切、网点及套色处理，非本次用户拍摄。维基共享资源 CC BY-SA：そらみみ（南京东路两幅，4.0），Wishva de Silva（南京路东段，3.0），Fayhoo（扬子饭店，3.0），::::=UT=::::（海关钟楼，3.0），Windmemories（大世界，4.0）。改编图沿用原许可。<a href="https://creativecommons.org/licenses/by-sa/4.0/">4.0</a> / <a href="https://creativecommons.org/licenses/by-sa/3.0/">3.0</a></p>
 <p>申报馆：林溪声；望平街：百家号资料；福州路：太平洋摄影；中央商场：杨文全 / 人民网；黄河路：搜狐；五金街：同济大学北京东路街区城市研究团队。预告封面为意象图。插画和角色剪贴为创作，旧影与票据的原文列于下方；合影示例为当代资料图，不替代现场照片。汉口路建筑摄影资料：华东建筑设计研究院许一凡、刘文毅、吴越等。取景标记为建议侧，按现场开放范围选择人行空间。</p><p>Noto Serif SC 及其窄体改版 Echo Narrow · SIL OFL 1.1。底图按 OSM 数据局部重绘，<a href="https://www.openstreetmap.org/copyright">ODbL</a>。</p></details><details><summary>各站影像与文献</summary>${places
   .map((p, id) => {
     const keys = [
       ...new Set([
         stops[id].source,
         stops[id].more,
         ...(p.refs || []),
         ...p.plates.map((a) => a[1]),
         p.credit,
       ]),
     ].filter((key) => sources[key]);
     return `<p><b>${p.name}</b><br>${keys.map((k) => `<a href="${sources[k][1]}" target="_blank" rel="noopener">${sources[k][0]} ↗</a>`).join('<br>')}${p.credit === 'fzphoto' ? '<br>街景：太平洋摄影' : ''}${id === 8 ? '<br>历史照片：PastVu' : ''}</p>`;
   })
   .join(
     '',
   )}</details>${credit}</div>${store.order.length ? btn('reset', '重新开始', 'under') : ''}${btn('close', '回到地图', 'outline')}`);
}
function startOver() {
  const mail = {};
  for (const id of store.order) {
    const n = store.notes[id];
    if (n.ask) mail[id] = { q: n.ask };
  }
  store = { ...fresh(), id: store.id };
  store.letters = mail;
  downloadURL = null;
  composition = null;
  draft = {};
  stopLocation();
  streetView = null;
  persist();
  cityView = null;
  resetNotice();
  refreshNav();
  fly(limitCamera(fitCamera(false), false));
}
async function publishImage(kind) {
  const sequence = ++renderTurn;
  if ($('modal').open) $('modal').close();
  toast(kind === 'ticket' ? '正在给票根盖章…' : '正在排印你的漫游报…');
  if (kind === 'ticket') {
    const url = await makeTicket(current);
    if (sequence === renderTurn) output(url, '时空票根', 'ticket', 'story');
    return;
  }
  if (!store.order.length) return toast('先在街边留下一条记录，就能出报。');
  const url = await makePaper();
  if (sequence !== renderTurn) return;
  const preview = app.querySelector('.outimage.paper');
  if (preview) {
    downloadURL = url;
    preview.src = url;
    resetNotice();
    for (const b of app.querySelectorAll('.picks button'))
      b.classList.toggle('chosen', Number(b.dataset.id) === store.cover);
    if (!reduced()) preview.animate([{ opacity: 0.35 }, { opacity: 1 }], { duration: 300 });
  } else output(url, '上海漫游报', 'paper', fromShelf ? 'shelf' : 'map');
}
function finish() {
  if (!store.order.length) return toast('先记下一处发现，再来出报。');
  popup(`<div class="between"><span class="red label">阿生 · 最后一份报</span>${btn('close', '×', 'icon')}</div><div class="presentation">${pic(characterArt('give'), '阿生双手递来报纸')}</div>
 <h2>这份报，我不卖了。</h2><p>今天这份报，印的是你走过的上海。</p>${btn('paper', '收下《上海漫游报》', 'solid hot')}`);
}
function portraitResult() {
  const url = $('composition').toDataURL('image/jpeg', 0.94),
    n = store.notes[current];
  n.composite = url;
  n.example = composition.example;
  n.poseId = composition.poseId;
  if (n.staging) {
    $('panel-story').querySelector('figure img').src = url;
  }
  persist();
  output(url, '跨时空合影', 'joint', 'story');
}
const controls = {
  home,
  info,
  atlas,
  profile,
  finds,
  found,
  retryGPS: () => {
    resetNotice();
    startGPS(true);
  },
  plate: enlargePlate,
  toggleMap,
  locateStory: () => setReadingMap(true),
  close: () => $('modal').close(),
  map: () => map(),
  pick,
  arrive,
  gps: locate,
  fit: () => {
    releaseFollow();
    fly(limitCamera(fitCamera(district), district));
  },
  zin: () => zoom(1.25),
  zout: () => zoom(0.8),
  review: story,
  story: () => story(current),
  shelf,
  record: (_, b) => toggleMic(b),
  file: (_, b) => {
    const input = $(b.dataset.id);
    input.removeAttribute('capture');
    input.click();
  },
  leave: () =>
    draft.text || draft.photo || draft.sound || recording
      ? ask('放弃这次还没记下的内容？', 'map', '放弃并返回')
      : map(),
  reveal,
  letter: () => saveLetter(),
  speak,
  camera: () => activateTab('camera'),
  letters: () => activateTab('letters'),
  pose: selectPose,
  guest: addGuest,
  shoot: (_, b) => startCapture(b.dataset.id),
  shutter,
  acceptPhoto,
  cancelCapture,
  retake: () => startCapture(capture.target, capture.facing, capture.model),
  flipLens: () =>
    startCapture(capture.target, capture.facing === 'environment' ? 'user' : 'environment', capture.model),
  showBoy: toggleBoy,
  nativePhoto: () => captureFallback(true),
  albumPhoto: () => captureFallback(false),
  clearPhoto: () => {
    draft.photo = '';
    delete draft.staging;
    $('photoDraft').hidden = true;
    $('preview').removeAttribute('src');
  },
  compose: portraitResult,
  ticket: () => publishImage('ticket'),
  finish,
  paper: () => publishImage('paper'),
  cover: (id) => {
    store.cover = id;
    persist();
    return publishImage('paper');
  },
  save: download,
  reset: () =>
    popup(
      `<h2>重置当前漫游？</h2><p>只清除当前这次漫游。要保留进度，请改用「测试 → 新建漫游」。</p>${btn('restart', '只留下给下一位的问题', 'outline')}${btn('erase', '清空当前漫游', 'solid hot')}${btn('close', '取消', 'under')}`,
    ),
  sessions: historyPanel,
  newWalk: () => switchWalk(),
  resumeWalk: (_, b) => switchWalk(b.dataset.id),
  removeWalk: (_, b) => confirmRemoval(b.dataset.id),
  deleteWalk: (_, b) => deleteWalk(b.dataset.id),
  restart: startOver,
  erase: () => {
    store = { ...fresh(), id: store.id };
    startOver();
  },
};
document.onclick = async (e) => {
  const b = e.target.closest('button[data-act]');
  if (!b || b.disabled || switching) return;
  const action = b.dataset.act;
  if (b.getAttribute('role') === 'tab' && b.classList.contains('on')) return;
  renderTurn++;
  try {
    if (['paper', 'cover', 'ticket', 'record'].includes(action)) b.disabled = true;
    await controls[action](Number(b.dataset.id), b);
  } catch {
    if ($('modal').open) $('modal').close();
    toast(
      ['sessions', 'deleteWalk'].includes(action)
        ? '未能读取漫游历史，请检查本机存储。'
        : '这一步未完成，请检查图片权限或使用离线单文件版。',
    );
  } finally {
    b.disabled = false;
  }
};
$('modal').addEventListener('close', () => {
  if (!$('modal').open) closeLens();
});
document.onchange = (e) => {
  if (e.target.type === 'file') photoChange(e.target).catch(() => toast('合影载入失败，请换一张照片。'));
};
window.addEventListener('resize', () => {
  if (!$('plane') || flight) return;
  if (reader) {
    centerReadingMap(0);
    return;
  }
  limitCamera(view, district);
  drawAtlas();
});
boot();
