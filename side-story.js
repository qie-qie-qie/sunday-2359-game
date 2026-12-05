const weekDays = originalStory.map(scene => scene.day);
const campusEventChance = .2;
const sideStories = new Map([
  ['personal', { ...personalWeekend, kind: '周末插曲' }],
  ...Object.entries(romanceStories).map(([id, story]) => [id, { ...story, kind: '恋爱 IF' }]),
  ...campusEvents.map(story => [story.id, { ...story, kind: '校园偶遇' }]),
]);

function emptySideWeek() {
  return { phase: 'choose', romance: null, encounter: null, completed: [], active: null };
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
  const active = value.active;
  const activeStory = assigned.includes(active?.id) && !completed.includes(active.id) ? sideStories.get(active.id) : null;
  return {
    phase: value.phase === 'notice' && romance ? 'notice' : 'play',
    romance,
    encounter,
    completed,
    active: activeStory && Object.hasOwn(activeStory.nodes, active.node) ? active : null,
  };
}

function scheduledSideStory(side, day) {
  const today = [
    day === '周日' ? 'personal' : null,
    day === '周四' ? side.romance : null,
    day === side.encounter?.day ? side.encounter.id : null,
  ];
  return today.find(id => id && !side.completed.includes(id));
}
