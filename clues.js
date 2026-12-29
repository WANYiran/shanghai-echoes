// 先记录今天，提交后再翻开旧照。
const clues = [
  {
    short: '望平街',
    street: '山东中路 · 望平街北段',
    memory: '卖号外时，我总挑人最多的地方喊，盼着有人肯停一停。',
    task: '在街边听十秒。哪一种声音最先传到耳朵里？它让你觉得热闹，还是有点累？',
    example: '刚才听见…，我一下子…',
    message: '我刚从南京路拐过来，终于能听清朋友说话了。刚才我俩一路都靠喊。',
    question: '你走到哪儿才觉得安静点？',
    cta: '把这一声捎给阿生',
  },
  {
    short: '亨达利',
    street: '南京东路 · 河南中路东侧',
    memory: '我没戴表，送报怕迟到。每次经过这家钟表铺，我都要往橱窗里瞥一眼。',
    task: '看看橱窗里映出的行人。谁走得急，谁停了下来？看着他们，你想加快脚步，还是慢一点？',
    example: '我看见…，忽然觉得…',
    message: '约了两点在大丸门口见，我早到了二十分钟。站这儿等人，已经认错三个穿黑外套的了。',
    question: '你在这边等朋友，一般约在哪个门？',
    cta: '替阿生对一次钟',
  },
  {
    short: '惠罗公司',
    street: '南京东路 · 四川中路东侧',
    memory: '有一回我想试试橱窗里的帽子，就挪了两步，让它正好落在我的倒影上。',
    task: '找一扇让你多看了一眼的橱窗。你看中了什么？它让你心动，还是让你想起了谁？',
    example: '那件…让我想到…',
    message: '刚看见一条围巾，跟我妈以前常戴的那条特别像。我拍给她看，她回我说家里那条还在。',
    question: '你今天有看到想买给谁的东西吗？',
    cta: '把这一刻捎给阿生',
  },
  {
    short: '申报馆',
    street: '汉口路 · 申报馆街角',
    memory: '天还没亮，我来申报馆领报。楼里的排字师傅已经忙了一夜。',
    task: '留意一个正在干活的人。哪个小动作让你停下来多看了一眼？那一刻你心里在想什么？',
    example: '看到有人在…，我想起…',
    message: '早上来拍这栋楼，正好碰到店员往外搬椅子。人家看我端着手机，还特意等我拍完才接着搬。',
    question: '你来的时候，这附近的店开了吗？',
    cta: '记下这双忙碌的手',
  },
  {
    short: '工部局',
    street: '汉口路 · 江西中路转角',
    memory: '头一回给这栋楼送报，我沿着长墙来回跑了两趟，才发现正门藏在转角。',
    task: '沿着墙看看，哪扇门、哪级台阶最吸引你？站在它面前，你想走进去，还是有点犹豫？',
    example: '走到…前面，我有点…',
    message: '我跟导航绕了一圈才找到门。早知道就跟朋友说在那排大柱子底下碰头了。',
    question: '你是从哪边找到入口的？',
    cta: '把记号画进地图',
  },
  {
    short: '外滩后街',
    street: '汉口路东段 · 外滩后街一带',
    memory: '我得把报纸卖完才能吃早饭。有时隔着半条街闻见香味，肚子就先叫了。',
    task: '看看街边的小店，或者闻闻风里的味道。哪一样让你想坐下来？它让你想起了哪顿饭？',
    example: '闻到…，我突然很想…',
    message: '走到这儿实在饿了，买了两个包子，边吃边等朋友。结果朋友到了，问我怎么没给他留。',
    question: '附近有什么好吃的？下次我想换一家。',
    cta: '给阿生留一口',
  },
  {
    short: '四马路',
    street: '福州路 · 山东中路以西',
    memory: '我认得的好些字，都是送完报，在四马路上一家一家看店招学来的。',
    task: '从店招、海报或书名里挑几个字。为什么今天偏偏是它们打动了你？',
    example: '我读到「…」，觉得…',
    message: '本来就想进书店躲个雨，出来时雨停了，手上也多了两本书。',
    question: '最近有本什么书，是你看完还想推荐给人的？',
    cta: '把这行字留给阿生',
  },
  {
    short: '棋盘街',
    street: '河南中路 · 福州路以南',
    memory: '我在棋盘街买过一小截铅笔，把沿街听来的话记在报纸背面。',
    task: '找找手写的菜单、价签或便条。哪一笔让你觉得熟悉，或是忍不住笑了？',
    example: '这里的字像…，让我…',
    message: '有家店把“今天休息”写在纸箱盖上，字特别像我爸写的。我还拍给他看了。',
    question: '你一路上还看到什么手写的招牌了吗？',
    cta: '添一笔街头手记',
  },
  {
    short: '电报局',
    street: '四川中路 · 福州路东北角',
    memory: '我送报靠两条腿，这栋楼里的电报却能沿着电线，一天跑到很远的地方。',
    task: '抬头看看这处街角。你最想把哪一幕发给远方的谁？把眼前的景和此刻的心情写成一句话。',
    example: '想对你说：这里的…让我…',
    message: '路过这儿，突然想给奶奶打个电话。她接起来第一句还是问我吃饭了没。',
    question: '你今天最想给谁发条消息？',
    cta: '记下这封短电',
  },
];
// 路口用于沿路连线，记录、地图、报纸与收藏都指向相同的故事位置。
const storyPoint = (id) => places[id].map;
const storyName = (id) => clues[id].short;
const available = (id) => id === store.now || adjacent(store.now).includes(id) || !!store.notes[id];
function streetHit([x, y], radius) {
  let best = null,
    distance = radius;
  function check(id, pts) {
    for (let i = 1; i < pts.length; i++) {
      const [a, b] = pts[i - 1],
        dx = pts[i][0] - a,
        dy = pts[i][1] - b;
      const k = clamp(((x - a) * dx + (y - b) * dy) / (dx * dx + dy * dy || 1), 0, 1);
      const d = Math.hypot(x - a - k * dx, y - b - k * dy);
      if (d < distance) {
        distance = d;
        best = id;
      }
    }
  }
  places.forEach((p, id) => {
    if (p.range && available(id)) check(id, p.range);
  });
  for (const id of adjacent(store.now)) check(id, segment(store.now, id));
  return best;
}

// 从目标反向找最近的一步，给出可立即操作的提示，不替用户移动或点亮。
function stepTowards(goal) {
  const queue = [goal],
    seen = new Set(queue);
  for (const id of queue) {
    for (const next of adjacent(id)) {
      if (next === store.now) return id;
      if (!seen.has(next)) {
        queue.push(next);
        seen.add(next);
      }
    }
  }
}
