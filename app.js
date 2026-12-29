const $ = (id) => document.getElementById(id),
  app = $('app');
const esc = (s) =>
  String(s ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
const stamp = `<span class="stamp">滬上<br>漫遊<em>1936</em></span>`;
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
  who: null,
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
  quiz = [],
  draft = {},
  recording = null,
  fromShelf = false;
const friend = () => friends[store.who ?? 0];
let notifyTimer, matchId;
function toast(msg) {
  $('notice').textContent = msg;
  clearTimeout(notifyTimer);
  notifyTimer = setTimeout(() => ($('notice').textContent = ''), 3400);
}
function popup(text) {
  $('modal').innerHTML = text;
  $('modal').showModal();
}
function ask(text, action, yes) {
  popup(
    `<h2>${text}</h2><div class="space"></div>${btn(action, yes, 'solid hot')}${btn('close', '取消', 'under')}`,
  );
}
function resetNotice() {
  clearTimeout(notifyTimer);
  $('notice').textContent = '';
  if ($('modal').open) $('modal').close();
}
let storyScroll = 0,
  shelfScroll = 0;
function show(html, cls = 'shelfPage', offset = 0) {
  releaseFollow();
  resetNotice();
  stopNarration();
  if (recording) stopAudio(true);
  const pages = $('pages'),
    prev = pages.firstElementChild;

  if (prev?.classList.contains('storyPage') && cls !== 'shelfPage')
    storyScroll = prev.querySelector('.journal').scrollTop;
  const reading = cls.startsWith('reading');
  if (!reading) leaveReading();
  if (prev?.classList.contains('shelfPage')) shelfScroll = window.scrollY;
  closeSheet();
  $('stage').inert = true;
  $('stage').classList.add('underPage');
  pages.innerHTML = `<section class="screen ${cls}">${html}</section>`;
  const next = pages.firstElementChild;
  window.scrollTo(0, reading ? 0 : offset);
  if (reading) attachReader(cls.includes('photoPage'), offset);
  if (!reduced()) {
    const tab = prev?.classList.contains('reading') && next.classList.contains('reading');
    const origin = tab
      ? `translateX(${cls.includes('photoPage') ? '12%' : '-12%'})`
      : prev
        ? 'translateY(22px)'
        : 'translateY(30vh)';
    next.animate(
      [
        { transform: origin, opacity: tab ? 0.3 : 0 },
        { transform: 'none', opacity: 1 },
      ],
      { duration: tab ? 230 : 380, easing: 'cubic-bezier(.2,.78,.18,1)' },
    );
  }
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
  sheet.hidden = true;
  sheet.innerHTML = '';
  $('stage').classList.remove('hasSheet', 'task');
  $('plane').inert = false;
  $('mapNav').inert = false;
}
function paperSheet(body, kind, exit = 'map') {
  resetNotice();
  const sheet = $('sheet'),
    opening = sheet.hidden;
  const busy = !kind.startsWith('picked');
  $('stage').classList.add('hasSheet');
  $('stage').classList.toggle('task', busy);
  $('plane').inert = busy;
  $('mapNav').inert = busy;
  sheet.className = 'sheet ' + kind;
  sheet.hidden = false;
  sheet.innerHTML = `<button class="grip" aria-label="收起" data-act="${exit}"></button><div class="leaf">${body}</div>`;
  sheet.scrollTop = 0;
  if (!reduced())
    (opening ? sheet : sheet.lastElementChild).animate(
      [
        { transform: opening ? 'translateY(100%)' : 'translateY(15px)', opacity: opening ? 1 : 0.2 },
        { transform: 'none', opacity: 1 },
      ],
      { duration: opening ? 370 : 235, easing: 'cubic-bezier(.2,.78,.2,1)' },
    );
  const grip = sheet.firstElementChild;
  let y;
  grip.ontouchstart = (e) => (y = e.touches[0].clientY);
  grip.ontouchend = (e) => {
    if (e.changedTouches[0].clientY - y > 24) {
      e.preventDefault();
      grip.click();
    }
  };
  const h = $('plane').clientHeight,
    available = h - sheet.offsetHeight;
  const pinY = selected === null ? h / 2 : h / 2 + (storyPoint(selected)[1] - view.y) * view.s;
  const top = busy
    ? 30
    : Math.min($('greeting')?.getBoundingClientRect().bottom + 20 || 130, available - 30);
  const landing = clamp(pinY, Math.max(30, top), Math.max(30, available - 34));
  fly(cameraState(), 330, selected === null ? 0 : landing - pinY);
}
function profile() {
  releaseFollow();
  if (!$('sheet').hidden) {
    selected = null;
    closeSheet();
    fly(cameraState(), 220);
  }
  quiz = [];
  matchId = store.who ?? 0;
  popup(`<article class="guide"><div class="between"><b class="red">一九三六年 · 上海</b>${btn('close', '×', 'icon')}</div>
  <div class="guidePortrait">${pic(characterArt('meet', matchId), '报童阿生')}<h2>替我慢慢<br>走一遍</h2></div>
  <p>${invitation.intro}${invitation.reason}</p><p>${invitation.ask}</p>
  <h3>怎么帮阿生找回地图？</h3><p>点问号或高亮的街段，看旧照，猜一件阿生的往事。再看一眼今天的街道，替他拍张照、写句话或录段声音。</p>
  <p>沿途哪里都能停下。每留一份发现，地图就多一个地名。找到一处就能出报，集齐九处是特刊。</p>
  ${btn('close', store.order.length ? '继续漫游' : '去找第一条线索', 'solid hot')}${store.who === null ? btn('quiz', '选一选今天想怎么逛', 'under') : ''}</article>`);
}
function prefs(i = 0) {
  const [title, opts] = questions[i];
  paperSheet(
    `<div class="between">${back(i ? 'prior' : 'profile')}<small>${i + 1} / 3</small>${btn('skip', '跳过', 'under')}</div><h2>${title}</h2>
 <div class="choices">${opts
   .map((t, j) =>
     btn(
       'answer',
       pic(
         'assets/ink' +
           [
             [7, 1, 4, 8],
             [5, 3, 2, 0],
             [6, 8, 7, 4],
           ][i][j] +
           '.webp',
       ) + `<b>${t}</b>`,
       '',
       j,
     ),
   )
   .join('')}</div>`,
    'question',
  );
}
function meet() {
  if (quiz.length) {
    const counts = friends.map((_, i) => quiz.filter((x) => x === i).length);
    matchId = quiz.find((i) => counts[i] === Math.max(...counts));
  }
  const matched = quiz.length || store.who !== null;
  paperSheet(
    `<div class="between"><b class="red">上海，一九三六年</b>${btn('map', '×', 'icon')}</div>
 <article class="letter"><div class="portrait dots persona-${matchId}">${pic(characterArt('meet', matchId), friends[matchId][0])}${stamp}</div>
 <h2>${matched ? friends[matchId][0] : invitation.intro}</h2><p>${matched ? friends[matchId][1] : invitation.reason}</p>
 <blockquote>${matched ? '今天，陪我走一段吧。' : invitation.ask}</blockquote></article>
 <div class="actionline">${!matched ? btn('begin', '直接出发', 'outline') + btn('quiz', '选漫游偏好', 'solid hot') : btn('begin', '收下这封信', 'solid hot')}</div>`,
    'person',
  );
}
function pick(id) {
  if (!available(id)) return toast('先解开附近的红色线索，或从已点亮的地方继续。');
  releaseFollow();
  selected = id;
  if (!store.notes[id]) return paperSheet(clueCard(id), 'picked puzzle');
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
  storyScroll = 0;
  shelfScroll = 0;
  const pages = $('pages'),
    sheet = $('sheet');
  const overlay = pages.firstElementChild || (!sheet.hidden && sheet);
  $('stage').classList.remove('underPage');
  const clear = () => {
    if (overlay === sheet) closeSheet();
    else pages.replaceChildren();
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
    `<div class="between"><b class="red">解开了 · ${c.key}</b>${btn('leave', '×', 'icon')}</div>
 <p class="unsealed">${c.explain}</p>
 <div class="field-sketch">${pic(poseArt(id), stops[id].action)}<p class="prompt">${c.task}</p></div>
 <textarea id="note" rows="2" maxlength="80" placeholder="${esc(c.example)}" aria-label="今天的记录"></textarea>
 <img id="preview" class="thumb hidden" alt="选中的照片"><div id="sound"></div>
 <div class="photos">${upload('snap', '拍照或选图')}${btn('record', '录音', '')}</div>
 ${btn('reveal', c.cta, 'solid hot')}`,
    'entry',
    'leave',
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
  if (input.id === 'snap') {
    draft.photo = picURL;
    $('preview').src = picURL;
    $('preview').classList.remove('hidden');
    input.nextSibling.textContent = '更换照片';
    drawAtlas();
  } else {
    composition.src = picURL;
    composition.example = false;
    await paintPortrait();
  }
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
  if (!store.order.length && store.who === null) store.started = Date.now();
  moveToStory(current);
  if (store.who === null) {
    // 直接漫游的人不做性格判断；第一份记录决定阿生先从什么细节回应。
    store.who = draft.sound ? 3 : draft.photo ? 1 : stops[current].kind === '写' ? 2 : 0;
  }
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
  return `${memory}${gift}\n\n${s.line}${s.tie}${before ? friend()[2] : '下一段路，也替我慢慢走一遍吧。'}`;
}
function echoes(id, n) {
  const real = store.letters[id];
  return `<details class="echo" ${n.reply || n.ask ? 'open' : ''}><summary>街坊来信</summary>
 <div class="letterline"><small>${real ? '同一部手机 · 上次漫游的留信' : '来信示例'}</small>
 ${real ? '' : `<p>${esc(visitors[id])}</p>`}<b>${esc(real?.q || stops[id].ask)}</b></div>
 <label>给上一位回一句<textarea id="reply" maxlength="56" rows="2" placeholder="我来时，这里……">${esc(n.reply)}</textarea></label><label>再留一个问题给下一位<textarea id="ask" maxlength="56" rows="2" placeholder="下一次路过，能不能帮我看看……">${esc(n.ask)}</textarea></label>
 ${btn('letter', '把回音夹进报纸', 'outline')}<small>留给这部手机的下一位漫游者。</small>
 <details><summary class="small">街上的一天 · 示例</summary><p>晨｜${visitors[id]}<br>午｜我在拐角听见短短一阵车铃。<br>晚｜灯亮了，路上的影子换了方向。</p></details></details>`;
}
function story(id) {
  if (current !== id) {
    storyScroll = 0;
    composition = null;
  }
  current = id;
  const s = stops[id],
    n = store.notes[id];
  const place = places[id];
  const refs = [
    ...new Set([s.source, s.more, ...place.plates.map((item) => item[1]), ...(place.refs || [])]),
  ]
    .filter(Boolean)
    .map((k) => `<a target="_blank" rel="noopener" href="${sources[k][1]}">${sources[k][0]} ↗</a>`)
    .join('');
  show(
    `<div class="readbody"><article class="journal stack">
 <div class="byline"><span class="red label">已点亮 · ${storyName(id)}</span><h2>${s.title}</h2><small>${dateText(n.time, true)}　／　${esc(n.word)}手记</small></div>
 ${n.photo ? `<figure>${pic(n.photo, '现场记录')}</figure>` : ''}${n.text ? `<p class="mine">${esc(n.text)}</p>` : ''}${n.sound ? `<audio controls src="${n.sound}"></audio>` : ''}
 <section class="break past"><div class="between storyhead"><h3>曾经的这里</h3>${btn('speak', '▷ 听讲解', 'link')}</div>
 ${plateFigure(id, 0)}<p>${place.article[0]}</p><p>${place.article[1]}</p>
 ${plateFigure(id, 1)}<p>${place.article[2]}</p>
 <details class="source"><summary>图文出处</summary>${refs}</details></section>
 <div class="reply">${pic(characterArt('write'), '阿生正在写信')}<small>一九三六</small><h3>阿生的回信</h3><p style="white-space:pre-line">${esc(personal(id))}</p></div>
 ${echoes(id, n)}<button data-act="camera" class="unlocked">${pic(poseArt(id))}<span><small>${store.order.length} / 9</small><b>${s.action} · 合影</b></span><span aria-hidden="true">↗</span></button></article><div class="footactions actionline">${btn('ticket', '看票根', 'outline', id)}${btn(fromShelf ? 'shelf' : 'map', fromShelf ? '回票夹' : '回到街上')}</div></div>`,
    'reading storyPage',
    storyScroll,
  );
  $('reply').onchange = $('ask').onchange = () => saveLetter(false);
}

function tabs(camera) {
  return `<div class="tabs">${btn('story', '故事记录', camera ? '' : 'on')}${btn('camera', '和他打卡', camera ? 'on' : '')}${btn('toggleMap', '收起地图', 'collapseMap')}${btn(fromShelf ? 'shelf' : 'map', '×', 'icon')}</div>`;
}
function saveLetter(notify = true) {
  const n = store.notes[current];
  n.reply = $('reply').value.trim();
  n.ask = $('ask').value.trim();
  persist();
  if (notify) toast(n.reply || n.ask ? '回音已收好。' : '留信已清空。');
}
const narrator = new Audio();
let playingId = null;
function updatePlayer() {
  const b = app.querySelector('#pages [data-act="speak"]') || app.querySelector('.player');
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
    narrator.src = asset('assets/' + current + '.mp3');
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
  storyScroll = 0;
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
 <p>一条街，一册故事。选一处街区，沿街找到它的回音。</p><details><summary>南京东路 · 替我慢慢走一遍</summary><p>1936 年的报童阿生、他的生活片段和回信均为原创虚构。三道题只匹配本次漫游偏好。讲解由系统合成语音朗读史料摘要。阿生的插画由花生 AI 辅助生成。角色来信和合影均在本机制作，使用时不调用在线模型。</p>
 <p>地图标记故事旧址或相关街段，连线仅示意探索顺序，不是实际步行轨迹。历史范围以各站文字为准。</p></details>
 <p>墨色罗盘标出设备位置，淡金圈表示定位精度。已授权时会自动显示，点定位键跟随，再点关闭。地图范围外显示距南京东路的估计距离。街区轮廓沿街道与河岸勾画，是故事选区，不是行政边界。多次漫游在本机分开保存。新建漫游不继承留信，接力重开只影响当前漫游。示例不是其他人的真实记录。重开前请先保存报纸。</p>
 <div class="extra"><details><summary>史料索引与创作边界</summary>${Object.values(sources)
   .map(([title, url]) => `<p><a href="${url}" target="_blank" rel="noopener">${title} ↗</a></p>`)
   .join('')}</details>
 <details><summary>影像、字体与地图</summary><p>街景为资料图，部分做裁切、网点及套色处理，非本次用户拍摄。维基共享资源 CC BY-SA：そらみみ（南京东路两幅，4.0），Wishva de Silva（南京路东段，3.0），Fayhoo（扬子饭店，3.0），::::=UT=::::（海关钟楼，3.0），Windmemories（大世界，4.0）。改编图沿用原许可。<a href="https://creativecommons.org/licenses/by-sa/4.0/">4.0</a> / <a href="https://creativecommons.org/licenses/by-sa/3.0/">3.0</a></p>
 <p>申报馆：林溪声；望平街：百家号资料；福州路：太平洋摄影；中央商场：杨文全 / 人民网；黄河路：搜狐；五金街：同济大学北京东路街区城市研究团队。预告封面为意象图。旧照与票据的原文来源见各站图注；合影示例为当代资料图，不替代现场照片。汉口路建筑摄影资料：华东建筑设计研究院许一凡、刘文毅、吴越等。取景标记为建议侧，按现场开放范围选择人行空间。</p><p>Noto Serif SC 及其窄体改版 Echo Narrow · SIL OFL 1.1。底图按 OSM 数据局部重绘，<a href="https://www.openstreetmap.org/copyright">ODbL</a>。</p></details>${credit}</div>${store.who !== null ? btn('reset', '重新开始', 'under') : ''}${btn('close', '回到地图', 'outline')}`);
}
function startOver() {
  const mail = {};
  for (const id of store.order) {
    const n = store.notes[id];
    if (n.ask) mail[id] = { q: n.ask };
  }
  store = { ...fresh(), id: store.id };
  store.letters = mail;
  quiz = [];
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
  if (!store.order.length) return toast('先解开一条线索，再来出报。');
  popup(`<div class="between"><span class="red label">阿生 · 最后一份报</span>${btn('close', '×', 'icon')}</div><div class="presentation">${pic(characterArt('give'), '阿生双手递来报纸')}</div>
 <h2>这份报，我不卖了。</h2><p>今天这份报，印的是你走过的上海。</p>${btn('paper', '收下《上海漫游报》', 'solid hot')}`);
}
function portraitResult() {
  const url = $('composition').toDataURL('image/jpeg', 0.94),
    n = store.notes[current];
  n.composite = url;
  n.example = composition.example;
  n.poseId = composition.poseId;
  persist();
  output(url, '跨时空合影', 'joint', 'story');
}
const controls = {
  home,
  info,
  atlas,
  profile,
  guess,
  hint,
  finds,
  found,
  retryGPS: () => {
    resetNotice();
    startGPS(true);
  },
  plate: enlargePlate,
  toggleMap: () => setReadingMap(!reader.open),
  locateStory: () => setReadingMap(true),
  close: () => $('modal').close(),
  quiz: () => {
    resetNotice();
    quiz = [];
    prefs();
  },
  prior: () => {
    quiz.pop();
    prefs(quiz.length);
  },
  skip: () => {
    quiz = [];
    matchId = 0;
    controls.begin();
  },
  answer: (i) => {
    quiz.push(i);
    quiz.length === questions.length ? meet() : prefs(quiz.length);
  },
  begin: () => {
    if (store.who === null) {
      store.who = matchId;
      store.started = Date.now();
      persist();
    }
    map();
  },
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
  file: (_, b) => $(b.dataset.id).click(),
  leave: () =>
    draft.text || draft.photo || draft.sound || recording
      ? ask('放弃这次还没记下的内容？', 'map', '放弃并返回')
      : map(),
  reveal,
  letter: () => saveLetter(),
  speak,
  camera,
  pose: selectPose,
  tone: (_, b) => {
    composition.tint = !composition.tint;
    b.textContent = composition.tint ? '看原色' : '看网点';
    return paintPortrait();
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
  if (
    (action === 'camera' && b.classList.contains('on')) ||
    (action === 'story' && b.classList.contains('on'))
  )
    return;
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
