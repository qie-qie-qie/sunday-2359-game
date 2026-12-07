const storageKey = 'before-eight-v1';
const get = id => document.getElementById(id);
const modal = get('modal');
const weekSetup = get('week-setup');
const romanceNotice = get('romance-notice');
const sideDialog = get('side-story');
const historyDialog = get('history-dialog');
const keys = ['1', '2', '3'];
const icon = name => '<svg class="icon" aria-hidden="true"><use href="#' + name + '"/></svg>';

function storyFor(edition, picks, legacySchedule) {
  if (edition === 'original') return originalStory;
  if (edition === 'expanded') return legacyExpandedStory;
  const scenes = legacySchedule ? legacyDeadlineStory : deadlineStory;
  return picks[earlyDeadlineIndex] === 0 ? scenes.slice(0, -1) : scenes;
}

function choiceFor(scene, pick) {
  return pick === failedBattle ? scene?.failure : scene?.choices[pick];
}

function lastDialogueStep(scene) {
  return scene.cue ? 2 : 1;
}

function readSave() {
  try {
    const value = JSON.parse(localStorage.getItem(storageKey));
    if (value && Array.isArray(value.picks)) {
      const { picks } = value;
      const unlocked = Array.isArray(value.unlocked) ? endings.filter(e => value.unlocked.includes(e.id)).map(e => e.id) : [];
      // Older runs past the insertion point finish in their original scene order.
      let edition = value.edition === 'expanded' ? 'expanded' : 'original';
      if (value.edition === 'deadline' || picks.length === 0 || (edition === 'expanded' && picks.length <= earlyDeadlineIndex)) {
        edition = 'deadline';
      }
      // Existing choices and the dialogue cursor are positional. Finish those weeks in the order they started.
      const hasProgress = picks.length > 0 || (Number.isInteger(value.dialogueStep) && value.dialogueStep > 0);
      const legacySchedule = typeof value.legacySchedule === 'boolean' ? value.legacySchedule : hasProgress;
      const scenes = storyFor(edition, picks, legacySchedule);
      const valid = picks.length <= scenes.length && picks.every((pick, i) =>
        (Number.isInteger(pick) || pick === failedBattle) && Boolean(choiceFor(scenes[i], pick)));
      const reviewing = valid && picks.length > 0 && value.reviewing === true;
      const scene = valid && !reviewing ? scenes[picks.length] : undefined;
      const dialogueStep = scene && Number.isInteger(value.dialogueStep)
        ? Math.max(0, Math.min(lastDialogueStep(scene), value.dialogueStep)) : 0;
      return {
        edition: valid ? edition : 'deadline',
        legacySchedule: valid && legacySchedule,
        picks: valid ? picks : [],
        reviewing,
        dialogueStep,
        unlocked,
        side: readSideWeek(valid ? value.side : null, valid && (picks.length > 0 || dialogueStep > 0)),
      };
    }
  } catch {
    // The current playthrough still works when the browser blocks storage.
  }
  return { edition: 'deadline', legacySchedule: false, picks: [], reviewing: false, dialogueStep: 0, unlocked: [], side: emptySideWeek() };
}

let state = readSave();

function currentStory() {
  return storyFor(state.edition, state.picks, state.legacySchedule);
}

function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(state));
  } catch {
    // Keep the current session playable.
  }
}

function getStats(picks, scenes) {
  return picks.reduce((stats, choice, i) => applyChoice(stats, choiceFor(scenes[i], choice)[1]), initialStats);
}

function formatDelta(change) {
  return change > 0 ? '+' + change : '−' + Math.abs(change);
}

function showStats(stats, changes) {
  get('stats').innerHTML = attributes.map((attribute, i) => {
    const delta = changes[i];
    return '<div class="stat" style="--tint:' + attribute.tint + '">' +
      '<div class="stat-line">' + icon(attribute.icon) + '<span class="stat-label">' + attribute.name + '</span>' +
      (delta ? '<span class="delta">' + formatDelta(delta) + '</span>' : '') +
      '<span class="stat-value">' + stats[i] + '<span class="sr-only"> / 100</span></span></div>' +
      '<div class="track" aria-hidden="true"><div class="fill" style="width:' + stats[i] + '%"></div></div></div>';
  }).join('');
}

function assignmentStatus() {
  const sunday = state.picks[deadlineStory.length - 1];
  if (state.picks[earlyDeadlineIndex] === 0 || sunday === 0) return 'submitted';
  return sunday === undefined ? 'pending' : 'missed';
}

function showAssignment() {
  const assignment = get('assignment');
  assignment.hidden = state.edition !== 'deadline';
  if (assignment.hidden) return;
  const status = assignmentStatus();
  const label = { submitted: '作业已提交', pending: '待提交 · 周日 23:59 截止', missed: '作业未提交 · 扣 ' + deadlinePenalty + ' 分' }[status];
  const score = status === 'missed' ? 100 - deadlinePenalty : 100;
  assignment.dataset.status = status;
  assignment.innerHTML = '<div class="stat-line">' + icon('book') + '<span class="stat-label">平时分</span>' +
    '<span class="stat-value">' + score + ' / 100</span></div><div class="assignment-label">' + label + '</div>';
}

function renderTimeline(scenes, chapter, completed) {
  const days = new Map();
  scenes.forEach((scene, index) => {
    const entry = days.get(scene.day);
    if (entry) entry.lastIndex = index;
    else days.set(scene.day, { firstScene: scene, lastIndex: index });
  });
  const completedDays = [...days.values()].filter(entry => entry.lastIndex < completed).length;
  get('week-progress').textContent = '已完成 ' + completedDays + ' / ' + days.size + ' 天';
  const activeScene = scenes[chapter];
  get('timeline').innerHTML = [...days.values()].map(({ firstScene, lastIndex }) => {
    const current = activeScene?.day === firstScene.day;
    const done = lastIndex < completed;
    const entry = current ? activeScene : firstScene;
    return '<li class="day' + (current ? ' current' : done ? ' done' : '') + '"' +
      (current ? ' aria-current="step"' : '') + '><span class="day-icon">' +
      icon(done ? 'check' : current ? 'clock' : 'lock') + '</span><span class="day-name">' + entry.day +
      '</span><span class="day-caption">' + entry.short + '</span></li>';
  }).join('');
}

function showScene(scene, chapter, total) {
  get('chapter-title').textContent = scene.title;
  get('chapter-count').textContent = scene.day + ' · ' + String(chapter + 1).padStart(2, '0') + ' / ' + String(total).padStart(2, '0');
  get('scene').className = 'scene ' + scene.art;
  get('place').textContent = scene.place;
  get('time').textContent = scene.time;
  get('time').dateTime = scene.time;
}

function showSpeaker(name, tone) {
  get('speaker').textContent = name;
  get('dialogue-card').dataset.tone = tone;
}

function dialogueBeats(scene, scenes, picks) {
  const notes = Object.entries(scene.notes ?? {}).map(([id, options]) => {
    const previousChapter = scenes.findIndex(entry => entry.id === id);
    return options[picks[previousChapter]];
  }).filter(Boolean);
  const lines = [{ speaker: '旁白', text: [scene.lines[0], ...notes].join(' '), tone: 'narration' }];
  if (scene.cue) lines.push({ ...scene.cue, tone: 'notice' });
  lines.push({ speaker: '我', text: scene.lines[1], tone: 'thought' });
  return lines;
}

function openHistory() {
  const { side, picks, reviewing, dialogueStep } = state;
  const scenes = currentStory();
  const groups = [];
  for (const [index, scene] of scenes.entries()) {
    if (index > picks.length) break;
    if (scenes[index - 1]?.day !== scene.day) {
      for (const id of sideStoriesForDay(side, scene.day)) {
        const path = side.seen[id];
        if (!path?.length) continue;
        const story = sideStories.get(id);
        const entries = path.flatMap((node, i) => {
          const { speaker, text, paragraphs, choices } = story.nodes[node];
          const result = [{ speaker, text: paragraphs ? paragraphs.join('\n\n') : text }];
          const chosen = choices?.find(option => option.next === path[i + 1]);
          if (chosen) result.push({ speaker: '我的选择', text: chosen.label });
          return result;
        });
        groups.push({ title: story.title, day: scene.day, entries });
      }
    }
    if (index < picks.length) {
      const entries = dialogueBeats(scene, scenes, picks);
      const [label, , reaction] = choiceFor(scene, picks[index]);
      entries.push({ speaker: '我的选择', text: label }, { speaker: '选择之后', text: reaction });
      groups.push({ title: scene.title, day: scene.day, entries });
    } else if (!reviewing && side.phase === 'play' && !side.active) {
      const entries = dialogueBeats(scene, scenes, picks).slice(0, dialogueStep + 1);
      groups.push({ title: scene.title, day: scene.day, entries });
    }
  }
  if (!reviewing && picks.length === scenes.length) {
    const ending = currentEnding(getStats(picks, scenes));
    groups.push({ title: '一周结束', day: '结局', entries: [{ speaker: ending.title, text: ending.line }] });
  }
  showStoryHistory(groups);
}

function renderDialogue(scene, scenes) {
  const line = dialogueBeats(scene, scenes, state.picks)[state.dialogueStep];
  showSpeaker(line.speaker, line.tone);
  get('dialogue').textContent = line.text;
  const ready = state.dialogueStep === lastDialogueStep(scene);
  get('dialogue-next').hidden = ready;
  get('decision').hidden = !ready;
  get('history-choice').hidden = !ready;
  if (!ready) return;

  get('decision-title').textContent = '接下来，怎么安排？';
  get('decision-hint').textContent = scene.deadline ? '完成 DDL 将进入打怪挑战' : '选择将影响角色属性';
  get('choices').innerHTML = scene.choices.map(([label], i) =>
    '<button class="choice' + (scene.deadline && i === 0 ? ' deadline-choice' : '') + '" data-choice="' + i + '" aria-keyshortcuts="' + keys[i] + '">' +
    '<span class="choice-key" aria-hidden="true">' + keys[i] + '</span><span>' + label + '</span>' +
    (scene.deadline && i === 0 ? icon('zap') : '') + '</button>'
  ).join('');
}

function currentEnding(stats) {
  return getWeekEnding(stats, state.edition === 'deadline' ? assignmentStatus() : 'unknown');
}

function awardEnding(scenes) {
  if (state.reviewing || state.picks.length !== scenes.length) return false;
  const { id } = currentEnding(getStats(state.picks, scenes));
  if (state.unlocked.includes(id)) return false;
  state.unlocked.push(id);
  return true;
}

function renderEnding(stats, total) {
  const ending = currentEnding(stats);
  const newEdition = state.edition === 'deadline';
  const setting = newEdition ? { art: 'night', place: '清华园 · 宿舍书桌', time: '23:59' } :
    { art: 'lake', place: '清华园 · 荷塘', time: '23:00' };
  showScene({ title: '一周结束', day: '结局', ...setting }, total - 1, total);
  showSpeaker('本周称号', 'ending');
  get('dialogue').innerHTML = '<p class="ending-title">' + ending.title + '</p><p>' + ending.line + '</p>';
  get('decision-title').textContent = '本周日程已结算';
  get('decision-hint').textContent = '称号已收录至成就图鉴';
  const assignment = assignmentStatus() === 'missed' ? '作业未提交 · 平时分扣 ' + deadlinePenalty + ' 分' : '作业已提交 · 平时分 100 / 100';
  get('choices').innerHTML = '<div class="outcome">' + (newEdition ? assignment + '<br>' : '') +
    '称号依据 · <span>' + ending.hint + '</span></div>' +
    '<div class="actions"><button class="primary" id="play-again">' +
    (newEdition ? '再过一周' : '体验 DDL 版') + '</button>' +
    '<button class="nav-button" id="ending-collection">' + icon('trophy') + '成就图鉴</button></div>';
  get('play-again').addEventListener('click', resetWeek);
  get('ending-collection').addEventListener('click', showCollection);
}

function setDialogOpen(dialog, shown) {
  if (shown && !dialog.open) dialog.showModal();
  if (!shown && dialog.open) dialog.close();
}

function renderSideStory(day) {
  const { id, node } = state.side.active;
  const story = sideStories.get(id);
  const beat = story.nodes[node];
  sideDialog.className = 'side-story ' + story.art;
  get('side-kicker').textContent = day + ' · ' + story.kind;
  get('side-title').textContent = story.title;
  get('side-place').textContent = beat.place ?? story.place;
  get('side-speaker').textContent = beat.speaker;
  get('side-copy').replaceChildren(...(beat.paragraphs ?? [beat.text]).map(text => {
    const paragraph = document.createElement('p');
    if (text.startsWith('【') && text.endsWith('】')) paragraph.className = 'side-subheading';
    paragraph.textContent = text;
    return paragraph;
  }));

  const options = beat.choices ?? [{ label: beat.next ? '继续阅读' : '回到本周', next: beat.next ?? '' }];
  get('side-actions').replaceChildren(...options.map(option => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = beat.choices ? 'choice' : 'primary';
    if (!beat.choices) button.id = 'side-continue';
    button.textContent = option.label;
    button.dataset.sideNext = option.next;
    return button;
  }));
  setDialogOpen(sideDialog, true);
  sideDialog.scrollTop = 0;
  get('side-beat').focus({ preventScroll: true });
}

function renderWeekDialogs(scenes) {
  const { side, picks, reviewing, dialogueStep } = state;
  setDialogOpen(weekSetup, side.phase === 'choose');
  setDialogOpen(romanceNotice, side.phase === 'notice');
  const day = scenes[picks.length]?.day;
  if (side.phase === 'play' && day && !reviewing && dialogueStep === 0 && scenes[picks.length - 1]?.day !== day && !side.active) {
    const id = scheduledSideStory(side, day);
    if (id) {
      side.active = { id, node: sideStories.get(id).start };
      side.seen[id] = [side.active.node];
      save();
    }
  }
  if (side.active) renderSideStory(day);
  else setDialogOpen(sideDialog, false);
}

function startWeek(withRomance) {
  if (state.side.phase !== 'choose') return;
  state.side = startSideWeek(withRomance);
  save();
  render();
  focusChapter();
}

function selectSideOption(event) {
  const button = event.target.closest('[data-side-next]');
  const { side } = state;
  if (!button || !side.active) return;
  const next = button.dataset.sideNext;
  if (next) {
    side.active.node = next;
    side.seen[side.active.id].push(next);
    save();
    renderSideStory(currentStory()[state.picks.length].day);
    return;
  }
  side.completed.push(side.active.id);
  side.active = null;
  save();
  renderWeekDialogs(currentStory());
  focusChapter();
}

function render() {
  const scenes = currentStory();
  const count = state.picks.length;
  const finished = count === scenes.length && !state.reviewing;
  const chapter = state.reviewing ? count - 1 : count;
  const stats = getStats(state.picks, scenes);
  const previous = state.reviewing ? getStats(state.picks.slice(0, -1), scenes) : stats;
  const changes = stats.map((value, i) => value - previous[i]);
  get('dialogue-next').hidden = true;
  get('decision').hidden = false;
  get('history-choice').hidden = true;

  if (finished) {
    renderEnding(stats, scenes.length);
  } else {
    const scene = scenes[chapter];
    showScene(scene, chapter, scenes.length);
    if (state.reviewing) {
      const [choice, , reaction] = choiceFor(scene, state.picks[chapter]);
      const summary = changes.flatMap((change, i) => change ? [attributes[i].name + ' ' + formatDelta(change)] : []);
      if (scene.deadline === 'final' && assignmentStatus() === 'missed') summary.push('平时分 −' + deadlinePenalty);
      const next = scenes[chapter + 1];
      const nextLabel = !next ? '查看本周称号' : next.day === scene.day ? '继续' + scene.day : '进入' + next.day;
      showSpeaker('选择之后', 'narration');
      get('dialogue').textContent = reaction;
      get('decision-title').textContent = '这次的选择';
      get('decision-hint').textContent = '';
      get('choices').innerHTML = '<div class="outcome">' + choice + '<br><span>' +
        (summary.join('　') || '当前属性维持原值') + '</span></div>' +
        '<div class="actions"><button class="primary" id="continue">' +
        nextLabel + '</button></div>';
      get('continue').addEventListener('click', advance);
    } else {
      renderDialogue(scene, scenes);
    }
  }
  showStats(stats, changes);
  showAssignment();
  renderTimeline(scenes, finished ? -1 : chapter, count);
  get('collection-count').textContent = state.unlocked.length + ' / ' + endings.length;
  renderWeekDialogs(scenes);
}

function advanceDialogue() {
  const scenes = currentStory();
  const scene = scenes[state.picks.length];
  if (historyDialog.open || weekDialogOpen() || state.reviewing || !scene || state.dialogueStep >= lastDialogueStep(scene)) return;
  state.dialogueStep++;
  save();
  renderDialogue(scene, scenes);
  if (state.dialogueStep === lastDialogueStep(scene)) get('decision-title').focus({ preventScroll: true });
}

function choose(index) {
  const scene = currentStory()[state.picks.length];
  if (historyDialog.open || weekDialogOpen() || state.reviewing || !scene?.choices[index] || deadlineBattle.open || state.dialogueStep !== lastDialogueStep(scene)) return;
  if (scene.deadline && index === 0) {
    openDeadlineBattle(scene, won => recordChoice(won ? index : failedBattle), () => completeAfterAd(scene, index));
    return;
  }
  recordChoice(index);
}

function recordChoice(pick) {
  state.picks.push(pick);
  state.reviewing = true;
  state.dialogueStep = 0;
  save();
  render();
  get('continue').focus({ preventScroll: true });
}

function completeAfterAd(scene, pick) {
  const last = state.picks.length - 1;
  if (!state.reviewing || state.picks[last] !== failedBattle || currentStory()[last] !== scene) return false;
  state.picks[last] = pick;
  save();
  render();
  return true;
}

function focusChapter() {
  if (weekDialogOpen()) return;
  get('chapter-title').focus({ preventScroll: true });
  get('chapter-title').scrollIntoView({ block: 'nearest' });
}

function weekDialogOpen() {
  return weekSetup.open || romanceNotice.open || sideDialog.open;
}

function advance() {
  if (!state.reviewing) return;
  const scenes = currentStory();
  state.reviewing = false;
  awardEnding(scenes);
  save();
  render();
  focusChapter();
}

function resetWeek() {
  if (modal.open) modal.close();
  state = { ...state, edition: 'deadline', legacySchedule: false, picks: [], reviewing: false, dialogueStep: 0, side: emptySideWeek() };
  save();
  render();
  focusChapter();
}

function showModal(kicker, title, body) {
  get('modal-kicker').textContent = kicker;
  get('modal-title').textContent = title;
  get('modal-body').innerHTML = body;
  modal.showModal();
}

function showCollection() {
  showModal('已解锁 ' + state.unlocked.length + ' / ' + endings.length, '成就图鉴',
    '<p>周日会结合四项属性和 DDL 提交结果颁发称号。同时符合多项时，授予图鉴中靠前的一项。</p><div class="achievements">' +
    endings.map(ending => {
      const unlocked = state.unlocked.includes(ending.id);
      return '<article class="achievement' + (unlocked ? '' : ' locked') + '"><strong>' +
        icon(unlocked ? 'trophy' : 'lock') + '<span class="sr-only">' + (unlocked ? '已解锁' : '未解锁') +
        '</span>' + ending.title + '</strong><p>' + ending.hint + '</p></article>';
    }).join('') + '</div>');
}

get('start-with-romance').addEventListener('click', () => startWeek(true));
get('start-without-romance').addEventListener('click', () => startWeek(false));
['history-open', 'history-choice', 'side-history'].forEach(id => get(id).addEventListener('click', openHistory));
get('confirm-romance').addEventListener('click', () => {
  if (state.side.phase !== 'notice') return;
  state.side.phase = 'play';
  save();
  render();
  focusChapter();
});
get('side-actions').addEventListener('click', selectSideOption);
[weekSetup, romanceNotice, sideDialog].forEach(dialog => {
  dialog.addEventListener('cancel', event => event.preventDefault());
});
get('dialogue-next').addEventListener('click', advanceDialogue);
get('choices').addEventListener('click', event => {
  const choice = event.target.closest('[data-choice]');
  if (choice) choose(Number(choice.dataset.choice));
});
get('collection').addEventListener('click', showCollection);
get('restart').addEventListener('click', () => {
  if (state.picks.length === 0 || (state.picks.length === currentStory().length && !state.reviewing)) {
    resetWeek();
    return;
  }
  showModal('本周日程', '重新开始？',
    '<p>本周的选择将清空，已解锁的称号仍会保存在图鉴中。</p>' +
    (state.edition !== 'deadline' ? '<p>新一局会加入 DDL 打怪事件。</p>' : '') +
    '<div class="actions"><button class="primary" id="confirm-restart">重新开始</button>' +
    '<button class="nav-button" id="cancel-restart">继续本周</button></div>');
  get('confirm-restart').addEventListener('click', resetWeek);
  get('cancel-restart').addEventListener('click', () => modal.close());
  get('cancel-restart').focus();
});
get('close-modal').addEventListener('click', () => modal.close());
document.addEventListener('keydown', event => {
  if (modal.open || historyDialog.open || deadlineBattle.open || weekDialogOpen() || event.repeat || event.altKey || event.ctrlKey || event.metaKey) return;
  const index = keys.indexOf(event.key);
  if (index !== -1) choose(index);
});

// Reconcile the displayed result and the collection for completed saves from before the balance update.
if (awardEnding(currentStory())) save();
render();
