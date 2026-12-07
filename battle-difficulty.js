const battleLaneCount = 4;
const battleWaveProfiles = [
  { spawnGap: .40, fallTime: 2.25, warning: .96, toughCourses: [1] },
  { spawnGap: .31, fallTime: 1.93, warning: .88, toughCourses: [1, 2] },
  { spawnGap: .23, fallTime: 1.61, warning: .80, toughCourses: [0, 1, 2] },
];
const battleWaveCount = battleWaveProfiles.length;

function shuffleBattleSlots(random) {
  const order = Array.from({ length: battleLaneCount }, (_, lane) => lane);
  for (let index = order.length - 1; index > 0; index--) {
    const other = Math.floor(random() * (index + 1));
    [order[index], order[other]] = [order[other], order[index]];
  }
  return order;
}

function createBattleWave(wave, time, random = Math.random) {
  const profile = battleWaveProfiles[wave];
  const courseByLane = shuffleBattleSlots(random);
  const spawnOrder = shuffleBattleSlots(random);
  const direction = spawnOrder[1] - spawnOrder[0];
  if (spawnOrder.every((lane, index) => lane === spawnOrder[0] + direction * index)) {
    // Keep the approach irregular even when the shuffle produces a straight sweep.
    [spawnOrder[1], spawnOrder[2]] = [spawnOrder[2], spawnOrder[1]];
  }

  return spawnOrder.map((lane, index) => {
    const course = courseByLane[lane];
    const arrives = time + .16 + index * profile.spawnGap + random() * .16;
    const reaches = arrives + profile.fallTime + (random() - .5) * .30;
    return {
      course, lane, arrives, reaches, warning: profile.warning,
      health: profile.toughCourses.includes(course) ? 2 : 1,
      strikeAt: reaches + profile.warning,
      strikeUntil: 0,
      staggerUntil: 0,
      y: 15,
    };
  });
}
