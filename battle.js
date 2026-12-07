const deadlineBattle = document.getElementById('ddl-battle');

const openDeadlineBattle = (() => {
  const element = id => document.getElementById(id);
  const arena = element('battle-arena');
  const player = element('battle-player');
  const laneGlow = element('battle-lane-glow');
  const overlay = element('battle-overlay');
  const main = element('battle-main');
  const back = element('battle-back');
  const feedback = element('battle-feedback');
  const attack = element('battle-attack');
  const dodge = element('battle-dodge');
  const skill = element('battle-skill');
  const left = element('battle-left');
  const right = element('battle-right');
  const pauseButton = element('battle-pause');
  const controls = [left, right, attack, dodge, skill, pauseButton];

  const courses = ['微积分', '线性代数', '程设', '写沟'];
  const laneCount = battleLaneCount;
  const duration = 36;
  const maxHealth = 5;
  const attackRange = 45;
  const attackCooldown = .36;
  const dodgeCooldown = 2.6;
  const skillCooldown = 18;

  let run;
  let frame;

  function laneCenter(lane) {
    return (lane + .5) * 100 / laneCount;
  }

  function setText(node, value) {
    if (node.textContent !== value) node.textContent = value;
  }

  function showFeedback(text, kind = '') {
    setText(feedback, text);
    feedback.dataset.kind = kind;
  }

  function updateCooldown(button, readyAt, key) {
    const seconds = Math.max(0, Math.ceil(readyAt - run.time));
    button.setAttribute('aria-disabled', String(seconds > 0));
    setText(button.querySelector('.battle-key'), seconds > 0 ? seconds + '秒' : key);
  }

  function updateHUD() {
    const remaining = Math.max(0, Math.ceil(duration - run.time));
    setText(element('battle-timer'), remaining + ' 秒');
    setText(element('battle-hp'), run.health + ' / ' + maxHealth);
    setText(element('battle-kills'), run.kills + ' / ' + (battleWaveCount * laneCount));
    setText(element('battle-wave'), run.wave + 1 + ' / ' + battleWaveCount);
    element('battle-timer').dataset.urgent = String(remaining <= 8);
    element('battle-hp').dataset.urgent = String(run.health <= 2);
    updateCooldown(dodge, run.dodgeReady, 'K');
    updateCooldown(skill, run.skillReady, 'L');
  }

  function showMessage(title, copy, primary, onMain, secondary, onBack) {
    element('battle-message-title').textContent = title;
    element('battle-message-text').textContent = copy;
    main.textContent = primary;
    main.onclick = onMain;
    back.hidden = !secondary;
    if (secondary) {
      back.textContent = secondary;
      back.onclick = onBack;
    }
    overlay.hidden = false;
    controls.forEach(button => { button.disabled = true; });
  }

  function paintPlayer() {
    const position = laneCenter(run.lane) + '%';
    player.style.left = position;
    player.style.top = '82%';
    laneGlow.style.left = position;
    player.dataset.mode = run.time < run.dodgeUntil ? 'dodging' : run.time < run.effectUntil ? run.effect : 'ready';
  }

  function closeBattle() {
    cancelAnimationFrame(frame);
    arena.querySelectorAll('.monster, .battle-spark, .battle-sweep, .battle-telegraph').forEach(node => node.remove());
    player.hidden = true;
    laneGlow.hidden = true;
    run = undefined;
    deadlineBattle.close();
  }

  function returnToStory() {
    closeBattle();
    element('continue').focus({ preventScroll: true });
  }

  function showFailure(reason, adFailed = false) {
    const copy = reason + (adFailed ? '广告图片加载失败，可重试。' : '') +
      '看满 10 秒广告可跳过挑战。直接返回剧情的话，' + run.failureConsequence;
    showMessage('挑战未完成', copy, '看广告跳过', async () => {
      if (run?.phase !== 'result') return;
      const current = run;
      current.phase = 'ad';
      const watched = await showBattleAd();
      if (run !== current) return;
      if (watched && current.onAdComplete()) {
        returnToStory();
        return;
      }
      current.phase = 'result';
      showFailure(reason, !watched);
    }, '返回剧情', returnToStory);
    main.focus();
  }

  function finish(won, reason) {
    if (!run || (run.phase !== 'running' && run.phase !== 'paused')) return;
    cancelAnimationFrame(frame);
    run.phase = 'result';
    run.onResult(won);
    if (!won) {
      showFailure(reason);
      return;
    }
    showMessage('提交成功', '三波作业小怪全部击倒，四门课的作业已提交。', '返回剧情', returnToStory);
    main.focus();
  }

  function prepareWave(wave, time) {
    run.wave = wave;
    run.nextWaveAt = null;
    run.monsters = createBattleWave(wave, time);
    showFeedback('第 ' + (wave + 1) + ' 波乱序入场。普攻只命中同列近身小怪。');
  }

  function spawn(monster) {
    const node = document.createElement('div');
    node.className = 'monster';
    node.dataset.course = monster.course;
    node.dataset.health = monster.health;
    node.setAttribute('aria-hidden', 'true');
    node.innerHTML = '<span class="monster-book"><span>' + courses[monster.course] +
      '</span></span><span class="monster-body"><i></i><i></i><i></i><i></i><i></i></span>' +
      '<span class="monster-health"><i></i><i></i></span>';
    monster.node = node;

    const telegraph = document.createElement('div');
    telegraph.className = 'battle-telegraph';
    telegraph.style.left = laneCenter(monster.lane) + '%';
    telegraph.setAttribute('aria-hidden', 'true');
    telegraph.hidden = true;
    monster.telegraph = telegraph;
    arena.append(telegraph, node);
  }

  function paintMonster(monster) {
    const time = run.time;
    const phaseProgress = Math.min(1, (time - monster.arrives) / (monster.reaches - monster.arrives));
    monster.y = 14 + phaseProgress * 45;
    monster.node.style.left = laneCenter(monster.lane) + '%';
    monster.node.style.top = monster.y + '%';
    monster.node.dataset.inRange = String(monster.lane === run.lane && monster.y >= attackRange);
    const mode = time < monster.staggerUntil ? 'staggered' :
      time < monster.strikeUntil ? 'strike' :
        time >= monster.strikeAt - monster.warning ? 'warning' : 'advance';
    monster.node.dataset.mode = mode;
    monster.telegraph.hidden = mode !== 'warning' && mode !== 'strike';
    if (!monster.telegraph.hidden) monster.telegraph.dataset.kind = mode === 'strike' ? 'strike' : 'warn';
  }

  function flash(className, x, y, text, kind = '') {
    const effect = document.createElement('span');
    effect.className = className;
    effect.dataset.kind = kind;
    effect.textContent = text;
    effect.setAttribute('aria-hidden', 'true');
    effect.style.left = x + '%';
    effect.style.top = y + '%';
    arena.append(effect);
    setTimeout(() => effect.remove(), 420);
  }

  function damage(monster, amount) {
    monster.health = Math.max(0, monster.health - amount);
    flash('battle-spark' + (monster.health === 0 ? ' defeated' : ''),
      laneCenter(monster.lane), monster.y, monster.health === 0 ? '✦' : '×');
    if (monster.health > 0) {
      monster.node.dataset.health = monster.health;
      monster.staggerUntil = run.time + .24;
      monster.strikeAt = Math.max(monster.strikeAt, run.time + 1.1);
      paintMonster(monster);
      return;
    }
    monster.node.remove();
    monster.telegraph.remove();
    monster.node = null;
    run.kills++;
  }

  function checkWave() {
    updateHUD();
    if (run.monsters.some(monster => monster.health > 0)) return;
    if (run.wave === battleWaveCount - 1) {
      finish(true);
      return;
    }
    run.nextWaveAt = run.time + .85;
    showFeedback('第 ' + (run.wave + 1) + ' 波已击退，下一波即将入场。', 'skill');
  }

  function moveTo(lane) {
    if (run?.phase !== 'running' || lane < 0 || lane >= laneCount || lane === run.lane) return;
    run.direction = Math.sign(lane - run.lane);
    run.lane = lane;
    paintPlayer();
  }

  function setEffect(effect, durationSeconds) {
    run.effect = effect;
    run.effectUntil = run.time + durationSeconds;
    paintPlayer();
  }

  function strike() {
    if (run?.phase !== 'running' || run.time < run.attackReady) return;
    run.attackReady = run.time + attackCooldown;
    setEffect('attacking', .24);
    flash('battle-sweep', laneCenter(run.lane), 68, '', 'attack');
    const target = run.monsters.find(monster => monster.node && monster.lane === run.lane && monster.y >= attackRange);
    if (!target) {
      showFeedback('挥空了。等小怪靠近，或移到它所在的列。');
      return;
    }
    showFeedback('命中' + courses[target.course] + '。');
    damage(target, 1);
    checkWave();
  }

  function evade() {
    if (run?.phase !== 'running' || run.time < run.dodgeReady) return;
    run.dodgeReady = run.time + dodgeCooldown;
    run.dodgeUntil = run.time + .72;
    const nextLane = run.lane + run.direction;
    moveTo(nextLane < 0 || nextLane >= laneCount ? run.lane - run.direction : nextLane);
    showFeedback('闪避中，短时间内免受攻击。', 'skill');
    updateHUD();
  }

  function useSkill() {
    if (run?.phase !== 'running' || run.time < run.skillReady) return;
    const targets = run.monsters.filter(monster => monster.node);
    if (!targets.length) {
      showFeedback('等小怪入场，再释放「清空待办」。');
      return;
    }
    run.skillReady = run.time + skillCooldown;
    setEffect('skill', .4);
    flash('battle-sweep', 50, 50, '', 'skill');
    showFeedback('「清空待办」命中 ' + targets.length + ' 只小怪。', 'skill');
    targets.forEach(monster => damage(monster, 2));
    checkWave();
  }

  function enemyStrike(monster) {
    monster.strikeUntil = run.time + .26;
    monster.strikeAt = run.time + 2.5 - run.wave * .16 + monster.lane * .07;
    if (monster.lane !== run.lane) return;
    if (run.time < run.dodgeUntil) {
      showFeedback('闪避成功，躲过了' + courses[monster.course] + '。', 'skill');
      return;
    }
    if (run.time < run.guardUntil) return;
    run.health--;
    run.guardUntil = run.time + .68;
    setEffect('hit', .42);
    showFeedback('被' + courses[monster.course] + '命中，生命 −1。', 'hit');
    updateHUD();
    if (run.health === 0) finish(false, '生命耗尽。');
  }

  function tick(now) {
    if (run?.phase !== 'running') return;
    run.time = (now - run.started) / 1000;
    updateHUD();
    if (run.time >= duration) {
      finish(false, '倒计时结束，场上还有作业小怪。');
      return;
    }
    if (run.nextWaveAt !== null && run.time >= run.nextWaveAt) {
      prepareWave(run.wave + 1, run.time);
      updateHUD();
    }
    paintPlayer();
    for (const monster of run.monsters) {
      if (monster.health === 0 || run.time < monster.arrives) continue;
      if (!monster.node) spawn(monster);
      if (run.time >= monster.strikeAt) enemyStrike(monster);
      if (run.phase !== 'running') return;
      paintMonster(monster);
    }
    frame = requestAnimationFrame(tick);
  }

  function play() {
    const now = performance.now();
    run.started = run.phase === 'paused' ? now - run.time * 1000 : now;
    run.phase = 'running';
    overlay.hidden = true;
    player.hidden = false;
    laneGlow.hidden = false;
    controls.forEach(button => { button.disabled = false; });
    paintPlayer();
    deadlineBattle.focus({ preventScroll: true });
    frame = requestAnimationFrame(tick);
  }

  function pause() {
    if (run?.phase !== 'running') return;
    run.phase = 'paused';
    cancelAnimationFrame(frame);
    showMessage('挑战已暂停', '继续当前战斗，或放弃这次提交机会。', '继续挑战', play, '放弃挑战',
      () => finish(false, '挑战提前结束。'));
    main.focus();
  }

  const moveLeft = () => moveTo(run?.lane - 1);
  const moveRight = () => moveTo(run?.lane + 1);
  left.addEventListener('click', moveLeft);
  right.addEventListener('click', moveRight);
  attack.addEventListener('click', strike);
  dodge.addEventListener('click', evade);
  skill.addEventListener('click', useSkill);
  pauseButton.addEventListener('click', pause);
  arena.addEventListener('click', event => {
    if (run?.phase !== 'running') return;
    const rect = arena.getBoundingClientRect();
    moveTo(Math.min(laneCount - 1, Math.floor((event.clientX - rect.left) * laneCount / rect.width)));
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pause();
  });
  const keyActions = {
    KeyA: moveLeft, ArrowLeft: moveLeft, KeyD: moveRight, ArrowRight: moveRight,
    KeyJ: strike, Space: strike, KeyK: evade, ShiftLeft: evade, ShiftRight: evade, KeyL: useSkill,
  };
  deadlineBattle.addEventListener('keydown', event => {
    if (run?.phase !== 'running' || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.code === 'Space' && controls.includes(event.target)) return;
    const action = keyActions[event.code];
    if (!action) return;
    event.preventDefault();
    if (!event.repeat || action === strike) action();
  });
  deadlineBattle.addEventListener('cancel', event => {
    event.preventDefault();
    if (run?.phase === 'running') pause();
    else if (run?.phase === 'paused') play();
    else if (run?.phase === 'result') returnToStory();
    else if (run?.phase === 'ready') closeBattle();
  });

  return (scene, onResult, onAdComplete) => {
    if (deadlineBattle.open) return;
    const final = scene.deadline === 'final';
    const failureConsequence = final ? '这批作业记为未提交，平时分扣 ' + deadlinePenalty + ' 分。' :
      '周日 23:59 还有最后一次提交机会。';
    run = {
      phase: 'ready', onResult, onAdComplete, failureConsequence, time: 0, kills: 0, health: maxHealth, lane: 1, direction: 1,
      attackReady: 0, dodgeReady: 0, skillReady: 0, dodgeUntil: 0, guardUntil: 0, effectUntil: 0,
    };
    prepareWave(0, 0);
    updateHUD();
    element('battle-date').textContent = final ? '周日 23:59 · 最后提交' : '周三 · 提前提交';
    showMessage('击退三波作业小怪',
      '小怪会从不同列乱序落下。普攻可命中同列亮框的小怪，看到地面预警就换列或闪避。「清空待办」打击全场，冷却 ' + skillCooldown + ' 秒。失败后可以选择看广告跳过。',
      '开始挑战', play, '返回选项', closeBattle);
    deadlineBattle.showModal();
    main.focus();
  };
})();
