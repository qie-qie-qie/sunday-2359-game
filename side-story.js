const weekDays = originalStory.map(scene => scene.day);
const campusEventChance = .2;
const sideStories = new Map([
  ['personal', { ...personalWeekend, kind: '周末插曲' }],
  ...Object.entries(romanceStories).map(([id, story]) => [id, { ...story, kind: '恋爱 IF' }]),
  ...campusEvents.map(story => [story.id, { ...story, kind: '校园偶遇' }]),
]);

function emptySideWeek() {
  return { phase: 'choose', romance: null, encounter: null, completed: [], active: null, seen: {} };
}

function startSideWeek(withRomance, random = Math.random) {
  const romance = withRomance ? (random() < .5 ? 'friend' : 'ai') : null;
  const roll = random();
  const encounter = roll < campusEventChance ? {
    day: weekDays[Math.floor(roll / campusEventChance * weekDays.length)],
    id: campusEvents[Math.floor(random() * campusEvents.length)].id,
  } : null;
  return { ...emptySideWeek(), phase: romance ? 'notice' : 'play', romance, encounter };
}

function readSidePath(story, savedPath, activeNode) {
  const path = [];
  let node = story.start;
  while (node) {
    path.push(node);
    if (node === activeNode) break;
    const beat = story.nodes[node];
    // Older saves remember the current node but not which ending a completed encounter showed.
    const savedNext = savedPath?.[path.length] ?? activeNode;
    const branch = beat.choices?.length === 1 ? beat.choices[0] : beat.choices?.find(option => option.next === savedNext);
    node = beat.next ?? branch?.next;
  }
  return path;
}

function readSideWeek(value, hasProgress) {
  const initial = emptySideWeek();
  if (value?.phase !== 'play' && value?.phase !== 'notice') {
    return hasProgress ? { ...initial, phase: 'play' } : initial;
  }

  const romance = Object.hasOwn(romanceStories, value.romance) ? value.romance : null;
  const encounter = weekDays.includes(value.encounter?.day) && campusEvents.some(story => story.id === value.encounter.id)
    ? value.encounter : null;
  const assigned = ['personal', romance, encounter?.id].filter(Boolean);
  const completed = Array.isArray(value.completed) ? assigned.filter(id => value.completed.includes(id)) : [];
  const activeStory = assigned.includes(value.active?.id) && !completed.includes(value.active.id) ? sideStories.get(value.active.id) : null;
  const active = activeStory && Object.hasOwn(activeStory.nodes, value.active.node) ? value.active : null;
  const seen = Object.fromEntries([...completed, ...(active ? [active.id] : [])].map(id => {
    const path = value.seen?.[id];
    return [id, readSidePath(sideStories.get(id), Array.isArray(path) ? path : null, active?.id === id ? active.node : null)];
  }));
  return {
    phase: value.phase === 'notice' && romance ? 'notice' : 'play',
    romance,
    encounter,
    completed,
    active,
    seen,
  };
}

function sideStoriesForDay(side, day) {
  const today = [
    day === '周日' ? 'personal' : null,
    day === '周四' ? side.romance : null,
    day === side.encounter?.day ? side.encounter.id : null,
  ];
  return today.filter(Boolean);
}

function scheduledSideStory(side, day) {
  return sideStoriesForDay(side, day).find(id => !side.completed.includes(id));
}
