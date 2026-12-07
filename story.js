const attributes = [
  { name: '学业进度', icon: 'book', tint: '#c9a6f0' },
  { name: '精力储备', icon: 'zap', tint: '#ecc38b' },
  { name: '心情指数', icon: 'moon', tint: '#edaac9' },
  { name: '节奏掌控', icon: 'target', tint: '#a7d7ce' },
];

const initialStats = [50, 60, 55, 50];

function applyChoice(stats, changes) {
  return stats.map((value, index) => {
    const change = changes[index];
    // Leave room for later choices when a score is already near either end of the bar.
    const approachingLimit = (change > 0 && value >= 80) || (change < 0 && value <= 20);
    const weight = approachingLimit ? 0.22 : 0.45;
    const magnitude = Math.max(1, Math.round(Math.abs(change) * weight));
    return Math.max(0, Math.min(100, value + Math.sign(change) * magnitude));
  });
}

const expandedStory = [
  {
    id: 'notifications', added: true, day: '周一', short: '课程通知', title: '九个未读红点', art: 'night', place: '清华园 · 宿舍书桌', time: '19:16',
    lines: [
      '课程平台攒了九条未读通知。最上面是周二作业的补充要求，预览只显示半句。我刚打开一集剧，片头还没播完。',
      '「先点哪个？反正点开以后，今晚就有安排了。」',
    ],
    choices: [
      ['把通知全看一遍，连课程附件也下载好', [8, -7, -3, 9], '逐条划过去，最后一份附件需要重新登录。等下载完，桌上的茶已经凉了，手机还停在片头。'],
      ['先追一集，未读红点明天再清', [-3, 5, 8, -8], '片尾响起来，平台又弹了一次。我把通知往上一划，给明天的自己留了一个红点。'],
      ['都不看了，我选择启动原神！', [4, 2, 2, 8], '我给自己设了半小时闹钟，一响就关了游戏。九个红点还在，睡前倒是把短作业的草稿收了个尾。'],
    ],
  },
  {
    id: 'early-class', day: '周二', short: '早八', title: '早八倒计时', art: 'morning', place: '清华园 · 紫荆宿舍', time: '07:42',
    lines: [
      '闹钟响到第三遍。离《大学生思想文化素养》上课只剩十八分钟，自行车还在紫荆楼下。',
      '「骑快一点还来得及。问题是，我昨晚到底睡了几个小时？」',
    ],
    choices: [
      ['掀开被子，骑车赶去上课', [12, -13, -3, 6], '铃响前一分钟坐下。第一个讨论案例还听得进去，翻到下一页时，我已经开始走神。'],
      ['翘掉早八，关闹钟补觉', [-9, 19, 9, -6], '再睁眼是十点零七。脑子终于清楚了，课件却已经更新到我没见过的章节。'],
      ['给自己十分钟洗漱，去赶后半节', [5, -4, 3, 8], '我从后门进去，课件已经翻到了第二个案例。好在黑板上的讨论题还没擦掉。'],
    ],
  },
  {
    id: 'assignment', day: '周二', short: '作业', title: '提交窗口', art: 'night', place: '清华园 · 宿舍书桌', time: '22:36',
    lines: [
      '今晚单独交一份短作业。文档里有标题、学号，还有光标。旁边的标签页刚打开 AI 对话框。',
      '「一个多小时。够写一版，也够交一版。」',
    ],
    cue: { speaker: '课程平台', text: '请在今晚 23:59 前提交短作业的 PDF。' },
    notes: {
      notifications: [
        '昨晚下载的附件就在桌面，格式要求倒是不用再找了。',
        '昨晚划掉的通知还在，原来补充要求里多了一项引用说明。',
        '昨晚的通知还没看。原来短作业除了交 PDF，还得按课程要求给文件命名。',
      ],
    },
    choices: [
      ['让 AI 写完，扫一眼就提交', [3, 10, 6, -11], '提交页亮起绿勾。我关掉电脑才想起来，文中那篇参考资料好像根本搜不到。'],
      ['用 AI 理提纲，自己补推导、核对引用', [14, -7, -2, 10], '提纲省了开头的时间，查出处又花掉一半。23:53，最后一条引用终于对上了。'],
      ['自己从头写，来不及就少答一题', [18, -18, -5, 1], '最后一题留了半页空白。合上电脑之前，我发现自己现在能讲清前两题为什么这么做。'],
    ],
  },
  {
    id: 'study-slot', day: '周三', short: '晚间空档', title: '空出来的九十分钟', art: 'library', place: '清华园 · 图书馆', time: '17:20',
    lines: [
      '晚饭提醒被我往后拖了两次。伸手翻书包，只摸到一块压碎的饼干和刚借来的书。',
      '「还有九十分钟。补上落下的课，还是先去吃口热的？」',
    ],
    cue: { speaker: '图书馆预约', text: '你的座位预约将在 18:50 结束。' },
    notes: { 'early-class': ['', '我没去的那堂《大学生思想文化素养》，课件还停在第一页。'] },
    choices: [
      ['留在图书馆，把落下的课堂笔记补完', [15, -12, -3, 6], '终于对着课件把漏掉的两段笔记补上了。起身时，窗外已经黑了，晚饭还没吃。'],
      ['去吃顿热饭，再绕荷塘走一圈', [-5, 12, 16, 1], '汤端上来的时候，我才发现手是凉的。走回去的路上，脑子里终于听不见提醒音了。'],
      ['设两个专注计时，中间出去吃点东西', [8, 1, 5, 12], '我只补了一半，但手机上留下了确切的断点。明天打开笔记，知道该从哪一行开始。'],
    ],
  },
  {
    id: 'screen-time', added: true, day: '周三', short: '睡前时间', title: '再刷五分钟', art: 'night', place: '清华园 · 紫荆宿舍', time: '23:47',
    lines: [
      '视频下面那条进度线只剩一小截。手机弹出屏幕使用提醒，我顺手点了「再延长十五分钟」。这已经是今晚第二次。',
      '「明早没有早八。这个理由我用过几回了？」',
    ],
    choices: [
      ['关灯睡觉，手机插到够不着的地方', [0, 11, 1, 7], '屏幕朝下，充电线正好够到书桌角。躺下后我下意识摸了一次枕头边，只摸到一团被角。'],
      ['接着刷，困了自然会放下', [0, -11, 7, -8], '最后记得的是一段做饭视频。手机从手里滑了一下，我才看清锁屏上写着 00:39。'],
      ['把短视频停掉，听完一段播客再睡', [2, 4, 5, 3], '设了十五分钟定时。讲到一半我就走神了，再回过神来，耳机里只剩下很轻的电流声。'],
    ],
  },
  {
    id: 'calendar-conflict', day: '周四', short: '日程冲突', title: '日历撞车', art: 'morning', place: '清华园 · 二校门', time: '12:18',
    lines: [
      '日历里，复习、午饭和一场只开一次的公开讲座挤在同一个时段。讲座标题我上周就收藏了。',
      '「三个提醒同时响的时候，我还真以为自己能同时去三个地方。」',
    ],
    notes: { 'screen-time': ['', '昨晚刷过零点的后劲还在，连看三个提醒都嫌屏幕亮。'] },
    choices: [
      ['去听讲座，复习留到晚上', [6, -6, 13, -5], '散场后我记了满满一页笔记。晚上再打开日历，给复习留的那一格比想象中短。'],
      ['留在自习室刷题，顺路买点吃的', [13, -10, -5, 5], '刷完一套题，再点开讲座页面时，只剩下四个字：活动结束。'],
      ['把复习拆成两段，先吃饭再做关键题', [6, 8, 4, 13], '那道一直拖着的题占了两段时间。第二段结束，日历上居然还有一格是空的。'],
    ],
  },
  {
    id: 'laundry', added: true, day: '周五', short: '洗衣空档', title: '洗衣机还剩三十七分钟', art: 'laundry', place: '清华园 · 紫荆洗衣房', time: '12:07',
    lines: [
      '洗衣机锁上门，屏幕跳出 37:00。我原计划吃完饭就去上课，可湿衣服得先拿出来。今晚还要留时间改报告。',
      '「三十七分钟，够做点什么，也刚好够把午饭挤掉。」',
    ],
    choices: [
      ['就地开电脑改报告，午饭路上解决', [8, -8, -3, 4], '洗衣机切到脱水程序时，我正好圈完报告里两处数据。走出洗衣房才想起来，早上那顿也吃得很敷衍。'],
      ['设好闹钟去吃饭，回来晾完衣服再走', [1, 7, 5, 7], '手机震动时还剩一口饭。我吃完才起身，到洗衣房刚好听见提示音。'],
      ['照原计划走，衣服下课再回来取', [7, 3, -4, -6], '下课回来，衣服已经被放进一旁的筐里，湿成一团。外套口袋里忘拿的纸巾散得到处都是，我多花了十分钟清理。'],
    ],
  },
  {
    id: 'report', day: '周五', short: '限时提交', title: '零点前的版本', art: 'night', place: '清华园 · 宿舍书桌', time: '21:54',
    lines: [
      '报告已经能交，但排版还乱着，结论也有一句我不太有把握。修一部分很容易，每一处都修完是另一回事。',
      '「我现在最想改的是这份报告，还是这周的进度条？」',
    ],
    notes: {
      assignment: ['周二那条没查到的引用还留在浏览器历史里。'],
      laundry: ['午饭前圈出来的两处数据还标着黄，找起来挺快。'],
    },
    choices: [
      ['继续改到最后一刻，查完所有数据', [16, -20, -6, 1], '23:58，上传进度慢得像卡住了。确认提交以后，我才发现一直攥着鼠标没松手。'],
      ['先改会影响结论的错误，设个停手时间', [9, -3, 4, 11], '十点四十，闹钟响了。我把正文读到最后一行，按下提交，关了那十几个标签页。'],
      ['直接交现成版本，剩下的时间刷视频', [-5, -4, 10, -10], '报告早就交了，视频倒是一个没少看。屏幕自动调暗时，时间比我原先打算晚了将近一小时。'],
    ],
  },
  {
    id: 'free-afternoon', day: '周六', short: '自由半天', title: '计划以外的半天', art: 'lake', place: '清华园 · 近春园', time: '14:10',
    lines: [
      '荷塘边的石阶还晒着太阳。我原本在日历里写了「补一切没做完的事」，现在看起来，这行字比下午还长。',
      '「先决定一件吧。只决定一件。」',
    ],
    choices: [
      ['把落下的课和错题集中清一轮', [13, -14, -3, 5], '错题本多了两页，耳机也没电了。我回到湖边时，阳光已经从石阶上退下去了。'],
      ['留半天做自己的事，走累了就回去睡', [-5, 17, 18, -2], '沿池边多绕了一圈，回去睡到天色发蓝。日历没少一项，醒来却有力气打开它了。'],
      ['只补最紧急的一项，剩下的时间留白', [6, 7, 7, 11], '我把清单上最急的那件划掉，剩下两件挪进下周。绕到荷塘边时，天还亮着。'],
    ],
  },
  {
    id: 'parcel', added: true, day: '周日', short: '取件路线', title: '十五分钟能来回吗', art: 'lake', place: '清华园 · 近春园', time: '16:28',
    lines: [
      '短信说，上周买的东西今天得取走。地图上驿站不远，可我没算找车、排队，还有把箱子搬回宿舍的工夫。',
      '「每次写进日历的时候，取快递都只有十五分钟。」',
    ],
    choices: [
      ['现在就去，顺路把晚饭和日用品一起买了', [-2, -4, 5, 9], '回来时车篮满了，顺路的三件事确实只走了一趟。预留的十五分钟里，我刚刚找到了车。'],
      ['先把手上的事做完，关门前再赶过去', [6, -8, -3, -6], '手里的事收了尾，骑到驿站时门还开着。进门前心跳得很快，明明今天本来没有什么非赶不可。'],
      ['用短信里的入口延长保管，今天继续散步', [0, 6, 7, -2], '页面显示续存成功。我把手机放回口袋，多走了一段路。快回到宿舍时，才记得给明天写上取件提醒。'],
    ],
  },
  {
    id: 'next-week', day: '周日', short: '下周计划', title: '下周二，07:42', art: 'library', place: '清华园 · 图书馆', time: '20:33',
    lines: [
      '日历翻到下一周。《大学生思想文化素养》还是那个颜色，系统问我要不要重复早八的闹钟。',
      '「这次，从哪一件事开始改？」',
    ],
    notes: {
      parcel: ['我试着把每一趟路也填进日历，几格空白立刻就不见了。', '', '明天的日程里多了一项取件，这回我给它留了半小时。'],
    },
    choices: [
      ['把下周的课和作业提前一格，今晚先预习', [13, -11, -2, 8], '我把下一次早八的讨论材料翻了一页，才设好闹钟。起码下次进教室时，知道要先翻哪一页。'],
      ['把今晚留给睡觉，闹钟只设一次', [-4, 18, 12, 2], '我把充电线插好，手机屏幕朝下。日历还有空白，枕头上也终于有了这一晚。'],
      ['只写三件必须做的事，给意外留时间', [6, 6, 5, 15], '删掉第四项以后，日历终于看得进去。明天的第一件事很具体：出门前，把水杯装满。'],
    ],
  },
];

const [mondayNotifications, tuesdayEarlyClass, ...laterScenes] = expandedStory;
const legacyExpandedStory = [
  { ...tuesdayEarlyClass, day: '周一' },
  mondayNotifications,
  ...laterScenes.map(scene => scene.id === 'next-week' ? { ...scene, title: '下次早八，07:42' } : scene),
];
const originalStory = legacyExpandedStory.filter(scene => !scene.added);

const deadlinePenalty = 10;
const failedBattle = 'battle-failed';

const earlyDeadline = {
  id: 'deadline-wednesday', deadline: 'early', day: '周三', short: '提前交作业',
  title: '提交窗口已开放', art: 'night', place: '清华园 · 宿舍书桌', time: '21:08',
  lines: [
    '微积分、线性代数、程设和写沟的书在桌上摊了一圈。我从书页底下抽出震动的手机。',
    '「离截止还有四天。今晚交掉，周日就能少等一声提醒。」',
  ],
  cue: { speaker: '课程平台', text: '本周四份作业已开放提交，截止时间为周日 23:59。' },
  choices: [
    ['完成 DDL', [9, -7, 4, 9], '最后一本书啪地合上。四份作业的提交记录都打上了绿勾。我顺手删掉周日 23:59 的提醒。'],
    ['挪到周日，先补明天要用的笔记', [3, -3, 1, -4], '笔记有了开头。作业继续留在待办列表里，周日还可以交。'],
    ['先关掉平台，今晚早点收工', [0, 6, 4, -4], '屏幕暗下去，四本书还摊在桌上。提交窗口会开到周日 23:59。'],
  ],
  failure: ['挑战未完成', [0, -5, -3, -4], '提交进度停在最后一格。今晚这批作业还没交上，周日 23:59 前还有最后一次机会。'],
};

const finalDeadline = {
  id: 'deadline-sunday', deadline: 'final', day: '周日', short: '最后提交',
  title: '最后一分钟', art: 'night', place: '清华园 · 宿舍书桌', time: '23:59',
  lines: [
    '电脑右下角跳到了 23:59。周三那四份作业还挂在待交列表里，鼠标停在提交键上。',
    '「现在动手还有机会。窗口一关，这批就算缺交，要扣 ' + deadlinePenalty + ' 分平时分。」',
  ],
  cue: { speaker: '课程平台', text: '这是最后的提交时间。窗口关闭后，逾期作业记为未提交。' },
  choices: [
    ['完成 DDL', [9, -10, 3, -2], '页面在最后一秒刷出了四个绿勾。我松开鼠标，提交记录上的时间还是 23:59。'],
    ['合上电脑，接受这次缺交', [0, 6, 0, -6], '我把电脑盖合上。到点后，平台把这批作业标记为「未提交」，平时分扣了 ' + deadlinePenalty + ' 分。'],
    ['继续做手上的事，放过这次截止', [3, -2, -3, -7], '我把手头那道题写到了最后一行。再切回平台时，窗口已经关闭。这批作业记为未提交，平时分扣了 ' + deadlinePenalty + ' 分。'],
  ],
  failure: ['挑战未完成', [0, -6, -5, -6], '进度条还在转，提交窗口已经关闭。平台把这批作业记为「未提交」，平时分扣了 ' + deadlinePenalty + ' 分。'],
};

function insertDeadlines(scenes) {
  return scenes.flatMap(scene => scene.id === 'screen-time' ? [earlyDeadline, scene] : [scene]).concat(finalDeadline);
}

const deadlineStory = insertDeadlines(expandedStory);
const legacyDeadlineStory = insertDeadlines(legacyExpandedStory);
const earlyDeadlineIndex = deadlineStory.indexOf(earlyDeadline);

const steadyMinimums = [67, 54, 55, 70];
const steadyHint = steadyMinimums.map((minimum, i) => attributes[i].name + ' ≥ ' + minimum).join('、');

function hasSteadyProfile(stats) {
  return steadyMinimums.every((minimum, i) => stats[i] >= minimum);
}

const endings = [
  {
    id: 'steady', title: '时间有余地', hint: steadyHint + '。本局有 DDL 时须已提交。',
    line: '下周的日历里有几格是空的。你知道要先做什么，也知道什么时候可以合上电脑。',
    matches: (stats, submission) => (submission === 'submitted' || submission === 'unknown') && hasSteadyProfile(stats),
  },
  {
    id: 'missed', title: '这周漏了提交', hint: steadyHint + '，但本周 DDL 缺交。',
    line: '这一周的大部分安排都有了着落，四份作业却留到了提交窗口关闭。下周的日历里，得专门留一段时间来确认提交。',
    matches: (stats, submission) => submission === 'missed' && hasSteadyProfile(stats),
  },
  {
    id: 'overdrive', title: '燃尽式学霸', hint: '学业进度 ≥ 77，精力储备 ≤ 40。',
    line: '这周大半精力都投进了课业。到了周日，你最期待手机响起的那条提醒，是系统建议的就寝时间。',
    matches: ([academic, energy]) => academic >= 77 && energy <= 40,
  },
  {
    id: 'restored', title: '电量已回满', hint: '精力储备和心情指数均 ≥ 72，节奏掌控 ≥ 35。',
    line: '周日晚合上日历时，你难得有点期待明天醒来。手上的几件事，也有精神留到下一周接着做。',
    matches: ([, energy, mood, rhythm]) => energy >= 72 && mood >= 72 && rhythm >= 35,
  },
  {
    id: 'deadline', title: '临期赶工人', hint: '节奏掌控 ≤ 49。',
    line: '这周好几次，都是提醒响了才想起该动手。翻到下周那几格塞满的晚上，你想起了那些原本可以早点开始的事。',
    matches: ([, , , rhythm]) => rhythm <= 49,
  },
  {
    id: 'scholar', title: '知识点收藏家', hint: '学业进度 ≥ 80。',
    line: '笔记边上多了几行自己的话。以后再遇到那道似曾相识的题，你大概能想起自己在哪一页卡过。',
    matches: ([academic]) => academic >= 80,
  },
  {
    id: 'bright', title: '忙里有点开心', hint: '心情指数 ≥ 76。',
    line: '这周的安排挤得挺紧。回想起来，还有好几个让你高兴起来的时刻。',
    matches: ([, , mood]) => mood >= 76,
  },
  {
    id: 'survivor', title: '本周已存档', hint: '完成本周，且未触发其他称号。',
    line: '有些安排赶上了，有些已经过期。周日的最后一条提醒消失以后，日历翻到了下一周。',
    matches: () => true,
  },
];

function getWeekEnding(stats, submission) {
  return endings.find(ending => ending.matches(stats, submission));
}
