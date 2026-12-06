function showStoryHistory(groups) {
  const dialog = document.getElementById('history-dialog');
  if (dialog.open) return true;

  const scroll = document.getElementById('history-groups');
  const seen = groups.filter(group => group.entries.length).reverse();
  if (seen.length) {
    scroll.replaceChildren(...seen.map(createHistoryGroup));
  } else {
    const empty = document.createElement('p');
    empty.className = 'history-empty';
    empty.textContent = '本周还没有可回看的剧情。';
    scroll.replaceChildren(empty);
  }

  dialog.showModal();
  scroll.scrollTop = 0;
  return dialog.open;
}

function createHistoryGroup(group, index) {
  const details = document.createElement('details');
  details.className = 'history-group';
  details.open = index === 0;

  const summary = document.createElement('summary');
  const title = document.createElement('strong');
  title.textContent = group.title;
  summary.append(title);
  if (group.day) {
    const day = document.createElement('span');
    day.className = 'history-day';
    day.textContent = group.day;
    summary.append(day);
  }

  const entries = document.createElement('ul');
  entries.className = 'history-entries';
  for (const entry of group.entries) {
    const row = document.createElement('li');
    const text = document.createElement('p');
    text.className = 'history-text';
    text.textContent = entry.text;
    if (entry.speaker) {
      const speaker = document.createElement('span');
      speaker.className = 'history-speaker';
      speaker.textContent = entry.speaker;
      row.append(speaker);
    }
    row.append(text);
    entries.append(row);
  }

  details.append(summary, entries);
  return details;
}
