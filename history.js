// 详情与列表分开，打开漫游历史时不读取旧照片和音频。
let db,
  switching = false;
const walkId = () =>
  Array.from(crypto.getRandomValues(new Uint32Array(3)), (n) => n.toString(16).padStart(8, '0')).join('');
function transaction(mode, run) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction('local', mode);
    let req;
    tx.oncomplete = () => resolve(req?.result);
    tx.onabort = () => reject(tx.error);
    try {
      req = run(tx.objectStore('local'));
    } catch (error) {
      tx.abort();
      reject(error);
    }
  });
}
const readLocal = (key) => transaction('readonly', (table) => table.get(key));
function writeWalk(table, walk) {
  const { id, started, now, who, order } = walk;
  table.put(walk, 'walk:' + id);
  table.put({ id, started, now, who, count: order.length, updated: Date.now() }, 'list:' + id);
}
async function openWalk() {
  db = await new Promise((resolve, reject) => {
    const req = indexedDB.open('echo1936', 1);
    req.onupgradeneeded = () => req.result.createObjectStore('local');
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  // 在同一事务迁移旧版唯一的 walk；中途失败时原存档仍在。
  await transaction('readwrite', (table) => {
    const active = table.get('active');
    active.onsuccess = () => {
      if (active.result) return;
      const old = table.get('walk');
      old.onsuccess = () => {
        const first = old.result || fresh();
        first.id = walkId();
        writeWalk(table, first);
        table.put(first.id, 'active');
        if (old.result) table.delete('walk');
      };
    };
  });
  const walk = await readLocal('walk:' + (await readLocal('active')));
  if (!walk) throw new Error('没有找到当前漫游');
  return walk;
}
function saveProgress(table) {
  const viewport = view.gps ? null : district ? savedCamera() : streetView;
  if (viewport) store.viewport = { ...viewport };
  writeWalk(table, store);
}
async function persist() {
  try {
    await transaction('readwrite', saveProgress);
  } catch {
    toast('未能保存当前漫游，请检查本机存储空间。');
  }
}
async function historyPanel() {
  if (!db) return toast('浏览器存储不可用，请换用普通浏览窗口。');
  const entries = await transaction('readonly', (table) =>
    table.getAll(IDBKeyRange.bound('list:', 'list;')),
  );
  entries.sort((a, b) => Number(b.id === store.id) - Number(a.id === store.id) || b.updated - a.updated);
  const rows = entries
    .map(({ id, now, who, started, count }) => {
      const active = id === store.id;
      const name = who === null ? '尚未选择阿生' : friends[who][0];
      const title =
        who === null && !count && now === startId
          ? '新的漫游'
          : count
            ? places[now].name
            : clues[now].street;
      return `<div class="sessionRow ${active ? 'currentWalk' : ''}">
      <button class="resumeWalk" data-act="resumeWalk" data-id="${id}">
        <small>${dateText(started, true)} · ${count} / 9 站</small>
        <strong>${title}</strong><span>${name}</span>
      </button>${active ? '<b>当前</b>' : `<button class="removeWalk" aria-label="删除这次漫游" data-act="removeWalk" data-id="${id}">删除</button>`}
    </div>`;
    })
    .join('');
  popup(`<div class="between"><h2>漫游测试</h2>${btn('close', '×', 'icon')}</div>
    ${btn('newWalk', '＋ 新建漫游', 'solid hot')}<p class="historyHelp">从开屏重新体验，当前进度自动保留。</p>
    <div class="historyTitle">漫游历史</div>${rows}`);
  $('modal').scrollTop = 0;
}
function confirmRemoval(id) {
  if (id === store.id) return;
  popup(
    `<h2>删除这次漫游？</h2><p>这次漫游的手记、照片和录音将被删除，其他漫游不受影响。</p>${btn('deleteWalk', '确认删除', 'solid hot', id)}${btn('sessions', '取消', 'under')}`,
  );
}
async function deleteWalk(id) {
  if (!id || id === store.id) return;
  await transaction('readwrite', (table) => {
    const active = table.get('active');
    active.onsuccess = () => {
      if (id !== active.result) {
        table.delete('walk:' + id);
        table.delete('list:' + id);
      }
    };
  });
  await historyPanel();
}
async function switchWalk(id) {
  if (switching) return;
  if (id === store.id) {
    $('modal').close();
    return;
  }
  switching = true;
  try {
    const next = id ? await readLocal('walk:' + id) : { ...fresh(), id: walkId() };
    if (!next) throw new Error('该漫游已不存在');
    // 只有旧进度和新入口同时写入成功后才替换屏幕与内存。
    await transaction('readwrite', (table) => {
      saveProgress(table);
      if (!id) writeWalk(table, next);
      table.put(next.id, 'active');
    });
    resetNotice();
    stopNarration();
    stopLocation();
    cancelAnimationFrame(flight);
    flight = 0;
    lookY = 0;
    cityView = null;
    streetView = next.viewport || null;
    district = false;
    selected = null;
    current = next.now;
    fromShelf = false;
    storyScroll = 0;
    shelfScroll = 0;
    quiz = [];
    matchId = null;
    draft = {};
    composition = null;
    downloadURL = null;
    store = next;
    mountMap(!id);
    if (id && (next.viewport || next.who !== null || next.order.length || next.path.length > 1))
      travel(true);
  } catch {
    resetNotice();
    toast('未能切换漫游，已保留当前进度。请检查本机存储空间。');
  } finally {
    switching = false;
  }
}
