// 每个故事都有一件可以从旧图和阿生的话里推断的事，再留一个没有标准答案的现场观察。
const clues = [
  {
    short: '望平街',
    street: '山东中路 · 望平街北段',
    title: '今天，谁在追谁？',
    voice: '平常是我追着路人卖报。可那天，整条街的人反倒往报馆跑。我手里这张纸，和平常有什么不同？',
    choices: ['是昨天的旧报', '是临时加印的号外'],
    answer: 1,
    hint: '报馆等不及明天一早，就想让人知道这个消息。',
    key: '号外',
    explain: '大消息传来，报馆临时加印。大家想早点知道，索性在望平街等。',
    task: '我得让赶路的人停下来。听听你身边，哪一声让你忍不住回头？',
    example: '让我回头的是…',
    cta: '把这一声捎给阿生',
    crop: [0.54, 0.6],
  },
  {
    short: '亨达利',
    street: '南京东路 · 河南中路东侧',
    title: '借来的一分钟',
    voice:
      '我买不起表，却知道自己有没有误了送报的时辰。每天跑过这扇窗，我只要往里看一眼。你猜，窗里摆着什么？',
    choices: ['一排正在走的钟表', '一张印着日期的报纸'],
    answer: 0,
    hint: '报纸能告诉我今天几号，却不能告诉我晚了几分钟。',
    key: '钟表铺的橱窗',
    explain: '我借的是橱窗里的时间。南京路上这家铺子，除了卖表，还替人修表、校时。',
    task: '换你走这段路，不看手机，什么细节让你觉得天还早，或该回家了？',
    example: '看到街边的…，我就知道…',
    cta: '替阿生对一次钟',
    crop: [0.22, 0.28],
  },
  {
    short: '惠罗公司',
    street: '南京东路 · 四川中路东侧',
    title: '一元钱，能带走几样？',
    voice: '我攥着一元钱，在橱窗前数了半天。几样小东西绑在一起，却只挂了一张价签。店员会怎么卖？',
    choices: ['拆开来逐件算钱', '整扎一起卖一元'],
    answer: 1,
    hint: '那根绳子把几样小东西变成了同一件货。',
    key: '一元货',
    explain: '惠罗把小商品捆成一扎，标价一元。买什么，也成了逛橱窗的乐趣。',
    task: '如果今天能从街边选两样东西捆成一份礼物，你会把哪两样送给谁？',
    example: '我想把…和…送给…',
    cta: '包好这份礼物',
    crop: [0.5, 0.63],
  },
  {
    short: '申报馆',
    street: '汉口路 · 申报馆街角',
    title: '天没亮，谁先开工？',
    voice:
      '早上五点，我在门口接过第一摞报。楼里有人已经忙了一夜，把一个个铅字排成整页。你猜，他们在做什么？',
    choices: ['给报纸排版', '给信封贴邮票'],
    answer: 0,
    hint: '找找图里的字架。小小的铅字，要拼成一张能印很多遍的版。',
    key: '排字房',
    explain: '一张报纸要经过排字和印刷，才会交到我手里。',
    task: '报馆的人把清晨交给我。今天经过这条街，你看见谁正为别人忙着？',
    example: '我看见有人正在…',
    cta: '记下这双忙碌的手',
    plate: 1,
    crop: [0.4, 0.52],
  },
  {
    short: '工部局',
    street: '汉口路 · 江西中路转角',
    title: '消失的正门',
    voice: '我沿着一排窗送报，明明到了这栋楼，正中间却没有我要找的门。看旧照，石柱在哪儿围成了弧形？',
    choices: ['长墙正中', '两条街交会的转角'],
    answer: 1,
    hint: '试着顺着两面外墙，看它们在哪里相遇。',
    key: '转角门廊',
    explain: '工部局大楼的主入口向内退了一步，藏在汉口路和江西中路相遇的地方。',
    task: '假如我要再来一次，你会让我认哪一个记号，才不至于走过头？',
    example: '看到…就该停下了',
    cta: '把记号画进地图',
    crop: [0.49, 0.61],
  },
  {
    short: '外滩后街',
    street: '汉口路东段 · 外滩后街一带',
    title: '没有钟的早饭',
    voice: '街摊早就冒起白汽，我却总得再等一等。昨天吃得早，今天吃得晚。我的早饭时间由什么决定？',
    choices: ['怀里还剩几张报', '钟楼有没有敲八下'],
    answer: 0,
    hint: '只要手上还有报，我就得继续沿街叫卖。',
    key: '最后一张报',
    explain: '有位老报童回忆，卖完报才去买早点。回忆里没有留下摊子的门牌。',
    task: '想象我刚卖完最后一张报。闻闻沿街的香味，你最想带我尝哪一口？',
    example: '想和你分一份…',
    cta: '给阿生留一口',
    crop: [0.44, 0.57],
  },
  {
    short: '四马路',
    street: '福州路 · 山东中路以西',
    title: '被招牌藏住的书店',
    voice: '我来四马路找书，先看见一块唱机公司的大招牌。你帮我看一眼，照片左边那块招牌，露出了哪两个字？',
    choices: ['茶楼', '书局'],
    answer: 1,
    hint: '看照片最左边。旧招牌常常从右往左读。',
    key: '书局',
    explain: '这张四十年代的照片比我的故事晚几年。唱片行隔壁就是书局，街上不止有翻书的声音。',
    task: '我常从招牌上认字。今天你路过的店招或书名里，哪几个字值得多读一遍？',
    example: '我会多读一遍的是…',
    cta: '把这行字留给阿生',
    crop: [0.24, 0.47],
  },
  {
    short: '棋盘街',
    street: '河南中路 · 福州路以南',
    title: '地图上少了一条街',
    voice: '有人叫我把报送到棋盘街。我走到福州路，往南望见中华书局。对照这张老地图，今天该找哪块路牌？',
    choices: ['河南中路', '四川中路'],
    answer: 0,
    hint: '福州路与河南中路交会处，往南就是当年的棋盘街一段。',
    key: '河南中路南段',
    explain: '棋盘街指过不同的范围。民国时的指南把福州路往南的一段河南路也叫这个名字。',
    task: '我用短铅笔记下路名。今天你会用什么留下街上的一句话？拍张照，或告诉我你的办法。',
    example: '我用…留下…',
    cta: '添一笔街头手记',
    plate: 1,
    crop: [0.53, 0.43],
  },
  {
    short: '电报局',
    street: '四川中路 · 福州路东北角',
    title: '跑得比我快的信',
    voice: '我送报得靠两条腿。可这幢楼有个办法，能让十个字不坐船也不坐车，当天就传到远方。靠的是什么？',
    choices: ['邮差的自行车', '传递电报的电线'],
    answer: 1,
    hint: '这座楼先是邮局，后来迁进了电报局。消息可以沿着线走。',
    key: '电报',
    explain: '1924 年，上海电报局迁进原德国书信馆。消息从同一扇门里出发，却换了走法。',
    task: '如果把眼前的上海发给一个想念的人，只写十个字左右，你会发什么？',
    example: '上海落雨了，等你来。',
    cta: '收下这封短电',
    crop: [0.48, 0.24],
  },
];
// 路口用于沿路连线，线索、地图、报纸与收藏都指向相同的故事位置。
const storyPoint = (id) => places[id].map;
const storyName = (id) => clues[id].short;
const available = (id) => id === store.now || adjacent(store.now).includes(id) || !!store.notes[id];
function clueCard(id) {
  const c = clues[id],
    a = c.plate || 0;
  return `<div class="between clueTop"><b>${c.street}</b>${btn('map', '×', 'icon')}</div>
 <div class="fragment" style="--x:${c.crop[0] * 100}%;--y:${c.crop[1] * 100}%">${pic(`assets/past${id}-${a}.webp`)}<span>阿生的线索</span><h2>${c.title}</h2></div>
 <p class="clueVoice">${c.voice}</p><div class="guesses">${c.choices.map((text, i) => btn('guess', text, 'guess', i)).join('')}</div>
 <div class="clueHelp" aria-live="polite">${btn('hint', '再给我一条线索', 'under')}</div>`;
}
function hint() {
  const help = app.querySelector('.clueHelp');
  help.textContent = clues[selected].hint;
  $('sheet').scrollTop = $('sheet').scrollHeight;
}
function guess(i, b) {
  if (selected === null || !available(selected)) return;
  if (i !== clues[selected].answer) {
    b.classList.add('rethink');
    hint();
    return;
  }
  observe(selected);
}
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
