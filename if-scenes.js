const personalWeekend = {
  title: '撞在同一小时',
  place: '清华园',
  art: 'morning',
  start: 'intro',
  nodes: {
    intro: {
      speaker: '旁白',
      text: '周日早上。我刚上大一，这阵子总是把事情拖到很晚。翻开周末的日历一对，原本的计划乱了。',
      next: 'calendar',
    },
    calendar: {
      speaker: '日历',
      paragraphs: [
        '周六 17:00　社会实践团队面试',
        '周日 11:00—12:00　写沟课辩论小组讨论',
        '周日 11:10—11:25　战雪垒（打雪仗）',
        '周二截止　大学生思想文化素养小组作业，完成一半',
        '周三截止　英语阅读写作 A 作业，未开始',
        '周四截止　微积分 A(1)作业、线性代数作业，均未开始',
      ],
      next: 'conflict',
    },
    conflict: {
      speaker: '我',
      text: '打雪仗的十五分钟，全在已经约好的写沟小组讨论里。翻一眼下周，作业也一件跟着一件。我越看越着急。',
      choices: [{ label: '参加写沟小组讨论，放弃打雪仗', next: 'outcome' }],
    },
    outcome: {
      speaker: '我',
      paragraphs: [
        '我选了去讨论。和小组说好的时间不用改，只是少了一次去雪地放松的机会。',
        '错过打雪仗有些可惜。往后几天怎么腾出时间写作业，我心里还是没底。',
      ],
    },
  },
};

const romanceStories = {
  friend: {
    title: '舞会门口',
    place: '清华园',
    art: 'night',
    start: 'intro',
    nodes: {
      intro: {
        speaker: '回忆',
        place: '校道 · 晚上',
        text: '开学还不到一个月，我和 ta 偶尔会一起走。那天我们各自推着自行车，聊到该分开的路口，谁也没先拐弯。',
        next: 'bicycles',
      },
      bicycles: {
        speaker: '回忆',
        place: '校道 · 晚上',
        paragraphs: [
          '我捏了一下刹车。ta 也停下来，回过头问：「你刚才说到哪儿了？」',
          '其实我已经讲完了。我想了一下，又补了件本来没打算说的小事。等这件事也讲完，ta 又问了我一句。',
        ],
        next: 'dance',
      },
      dance: {
        speaker: '回忆',
        place: '新生舞会培训',
        paragraphs: [
          '我和 ta 被分到一起练舞。换步时我踩错了方向，搭着的手一下松开了。',
          '「从头来？」ta 把手重新伸过来，「这遍我数拍子。」',
          '练到第三遍，旁边有人压低声音说：「我赌他俩快官宣了。」我刚好听见，下一拍又抢早了。ta 还是从头数了一遍。我不知道那句话 ta 听见没有。',
        ],
        next: 'goodbye',
      },
      goodbye: {
        speaker: '回忆',
        place: '培训结束 · 门口',
        text: '「刚才……」我开了个头。ta 停下来等我说。',
        choices: [
          { label: '「刚才谢谢你带我数拍子。」', next: 'thank' },
          { label: '「明天见。」', next: 'farewell' },
        ],
        previousNext: 'hesitation',
      },
      thank: {
        speaker: '回忆',
        place: '培训结束 · 门口',
        text: 'ta 笑了一下。「最后那遍是你帮我找回来的。」',
        next: 'hesitation',
      },
      farewell: {
        speaker: '回忆',
        place: '培训结束 · 门口',
        text: 'ta 把背包往肩上提了提。「嗯，明天见。」',
        next: 'hesitation',
      },
      hesitation: {
        speaker: '我',
        place: '培训结束 · 门口',
        text: '我差点问 ta，走到路口那天，是不是也想再多待一会儿。可 ta 也许跟谁都这么聊。万一是我想多了，以后见面该说什么？',
        next: 'afterwards',
      },
      afterwards: {
        speaker: '回忆',
        text: '我最后没问。大半个学期过去，我们还是关系很好的朋友。偶尔想到舞会培训那晚，我还是会想，要是当时把那句话说完了呢？',
      },
    },
  },
  ai: {
    title: '训练后的夜宵',
    place: '清华园',
    art: 'night',
    start: 'intro',
    nodes: {
      intro: {
        speaker: '回忆',
        place: '东大排球场 · 那次训练',
        text: '线代周一截止，我一笔没写。热身的时候，我还想着训练一结束就回宿舍。',
        next: 'pressure',
      },
      pressure: {
        speaker: '回忆',
        place: '东大排球场 · 那次训练',
        text: '对抗赛里，ta 救起一个重扣，我把球垫回去，ta 跟上扣杀得分。球刚落地，我们同时伸手击掌。',
        next: 'match',
      },
      match: {
        speaker: '回忆',
        place: '东大排球场 · 那次训练',
        paragraphs: [
          '「配合不错。」ta 说。',
          '旁边有人吹口哨，说我们挺默契。我低头拽了拽护膝，明明没松，还是拽了两下。',
        ],
        next: 'reaction',
      },
      reaction: {
        speaker: '回忆',
        place: '散场 · 食堂',
        paragraphs: [
          '队友问有没有人去吃夜宵。我本来想走，抬眼看见 ta 还在慢慢收东西，就多等了一会儿。',
          '人散得差不多了，ta 才问我：「要不要一起去？」',
        ],
        next: 'decision',
      },
      decision: {
        speaker: '回忆',
        place: '散场 · 食堂',
        text: '我答应了。到了食堂，手机还亮着，屏幕上是线代作业。',
        choices: [
          { label: '记下回宿舍先做哪道题。', next: 'note' },
          { label: '收起手机，先聊一会儿。', next: 'chat' },
        ],
        previousNext: 'consequences',
      },
      note: {
        speaker: '回忆',
        place: '散场 · 食堂',
        text: '我在备忘录里打了个「第一题」，把手机扣在桌上。ta 把筷子递过来，问我想不想听刚才那球是怎么救回来的。',
        next: 'consequences',
      },
      chat: {
        speaker: '回忆',
        place: '散场 · 食堂',
        text: '我问 ta 刚才那球是怎么救回来的。ta 说：「我以为接不到，手已经伸出去了。」',
        next: 'consequences',
      },
      consequences: {
        speaker: '回忆',
        place: '散场 · 食堂',
        text: '我们聊了一个多小时，直到有人来收最后一排桌子。那晚我们加了微信。我回到宿舍已经快十一点，线代只写了半道题，第二天起床还是没写完。后来，每周两次训练结束，我们总会并肩走一段路。',
        next: 'endOfSeason',
      },
      endOfSeason: {
        speaker: '回忆',
        place: '学期末 · 庆功聚餐',
        paragraphs: [
          '书院间的比赛打完，我们队拿了不错的名次。庆功时又有人起哄：「你俩到底什么时候在一起？」',
          '这次 ta 放下筷子，转过来看着我。「我也想问你。」',
          '吃完饭，我们才把话说清楚。原来 ta 早就留意到我，怕耽误我学习，连那次问我要不要去吃夜宵，都攒了好一阵勇气。',
        ],
        next: 'afterwards',
      },
      afterwards: {
        speaker: '回忆',
        text: '后来我们在一起了。训练得分还是会击掌，队友还是会起哄。考试周一起去图书馆时，我把不会的线代题推给 ta，再把两个人明早的闹钟都设好。',
      },
    },
  },
};
