const storageKey = 'navdiv-filmclub-demo-v1';
const watchLabels = { watchlist: 'Watchlist', watched: 'Watched', skipped: 'Skipped' };

function readDemoState() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    return { paused: saved?.paused === true, films: saved?.films ?? {} };
  } catch {
    return { paused: false, films: {} };
  }
}

for (const filmclub of document.querySelectorAll('[data-filmclub-demo]')) {
  const tabs = [...filmclub.querySelectorAll('[data-filmclub-tab]')];
  const cards = [...filmclub.querySelectorAll('[data-film-id]')];
  const collection = filmclub.querySelector('[data-filmclub-cards]');
  const search = filmclub.querySelector('[data-filmclub-search]');
  const filter = filmclub.querySelector('[data-filmclub-filter]');
  const sort = filmclub.querySelector('[data-filmclub-sort]');
  const tools = filmclub.querySelector('[data-filmclub-tools]');
  const heading = filmclub.querySelector('[data-filmclub-heading]');
  const results = filmclub.querySelector('[data-filmclub-results]');
  const workflow = filmclub.querySelector('[data-filmclub-workflow]');
  const workflowStatus = filmclub.querySelector('[data-filmclub-workflow-status]');
  const workflowSummary = filmclub.querySelector('[data-filmclub-workflow-summary]');
  const pause = filmclub.querySelector('[data-filmclub-pause]');
  const saved = readDemoState();
  const records = new Map(cards.map((card, index) => {
    const { filmId, title, year, genre } = card.dataset;
    const record = saved.films[filmId];
    return [filmId, {
      card, index, title, year: Number(year), genre, weekly: card.hasAttribute('data-weekly'),
      status: Object.hasOwn(watchLabels, record?.status) ? record.status : '',
      rating: Number.isInteger(record?.rating) && record.rating >= 1 && record.rating <= 5 ? record.rating : 0,
    }];
  }));
  let view = 'week';

  function save() {
    try {
      const films = Object.fromEntries([...records].map(([id, { status, rating }]) => [id, { status, rating }]));
      localStorage.setItem(storageKey, JSON.stringify({ paused: saved.paused, films }));
      return 'Saved on this device.';
    } catch {
      return 'Saved for this visit.';
    }
  }

  function updateCard(record) {
    const { card, status, rating, weekly } = record;
    card.querySelector('[data-filmclub-status]').value = status;
    card.querySelector('[data-filmclub-card-status]').textContent = [
      watchLabels[status] || (weekly ? 'New pick' : 'Archive'),
      rating ? `★ ${rating}/5` : '',
    ].filter(Boolean).join(' · ');
    for (const star of card.querySelectorAll('[data-filmclub-star]')) star.checked = Number(star.value) === rating;
    card.querySelector('[data-filmclub-clear]').hidden = rating === 0;
  }

  function refreshView() {
    const query = search.value.trim().toLowerCase();
    const library = view === 'library';
    heading.textContent = { week: 'New recommendations', library: 'Your film library', ratings: 'Rating check' }[view];
    tools.hidden = !library;
    workflow.hidden = view !== 'week';
    workflow.classList.toggle('is-paused', saved.paused);
    workflowStatus.textContent = saved.paused ? 'Weekly picks paused' : 'Weekly picks active';
    pause.textContent = saved.paused ? 'Resume picks' : 'Pause picks';
    const watchCount = [...records.values()].filter((record) => record.status === 'watchlist').length;
    workflowSummary.textContent = `${watchCount} on your watchlist${saved.paused ? ' · automatic picks paused in this demo' : ''}`;

    const ordered = [...records.values()];
    if (library) {
      const comparators = {
        default: (a, b) => a.index - b.index,
        title: (a, b) => a.title.localeCompare(b.title),
        year: (a, b) => b.year - a.year || a.title.localeCompare(b.title),
        rating: (a, b) => b.rating - a.rating || a.title.localeCompare(b.title),
      };
      ordered.sort(comparators[sort.value]);
    }
    let count = 0;
    for (const record of ordered) {
      const matchesSearch = `${record.title} ${record.year} ${record.genre}`.toLowerCase().includes(query);
      const matchesFilter = filter.value === 'all' ||
        (filter.value === 'unrated' ? !record.rating : record.status === filter.value);
      const visible = library ? matchesSearch && matchesFilter :
        view === 'week' ? record.weekly : record.status === 'watched' || Boolean(record.rating);
      record.card.hidden = !visible;
      if (visible) count += 1;
    }
    const orderedCards = ordered.map(({ card }) => card);
    if (orderedCards.some((card, index) => collection.children[index] !== card)) {
      const focused = document.activeElement;
      collection.append(...orderedCards);
      if (collection.contains(focused)) focused.focus({ preventScroll: true });
    }
    results.textContent = count ? `${count} ${count === 1 ? 'film' : 'films'}` :
      view === 'ratings' ? 'Mark a film as watched or give it a rating to see it here.' : 'No films match these filters.';
  }

  function selectView(next) {
    view = next;
    tabs.forEach((tab) => tab.setAttribute('aria-pressed', String(tab.dataset.filmclubTab === view)));
    refreshView();
  }

  for (const tab of tabs) tab.addEventListener('click', () => selectView(tab.dataset.filmclubTab));
  search.addEventListener('input', () => {
    filter.value = 'all';
    selectView('library');
  });
  filter.addEventListener('change', refreshView);
  sort.addEventListener('change', refreshView);
  pause.addEventListener('click', () => {
    saved.paused = !saved.paused;
    save();
    refreshView();
  });
  for (const record of records.values()) {
    const { card } = record;
    const feedback = card.querySelector('[data-filmclub-card-feedback]');
    function applyChange() {
      updateCard(record);
      feedback.textContent = save();
      refreshView();
    }
    card.querySelector('[data-filmclub-status]').addEventListener('change', (event) => {
      record.status = event.target.value;
      applyChange();
    });
    for (const star of card.querySelectorAll('[data-filmclub-star]')) {
      star.addEventListener('change', () => {
        record.rating = Number(star.value);
        if (!record.status) record.status = 'watched';
        applyChange();
      });
    }
    card.querySelector('[data-filmclub-clear]').addEventListener('click', () => {
      record.rating = 0;
      applyChange();
      card.querySelector('[data-filmclub-star]').focus();
    });
    updateCard(record);
  }
  for (const element of filmclub.querySelectorAll('[data-filmclub-enhanced]')) element.hidden = false;
  selectView('week');
}
