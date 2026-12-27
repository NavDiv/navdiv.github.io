for (const dashboard of document.querySelectorAll('[data-hypno-demo]')) {
  const play = dashboard.querySelector('[data-hypno-play]');
  const chart = [...dashboard.querySelectorAll('.hypno-chart span')];
  const levels = chart.map((bar) => Number.parseInt(bar.style.getPropertyValue('--level'), 10));
  const readings = [
    [43, '0.42', '2.1', '0.4', 36], [44, '0.48', '3.7', '0.6', 54],
    [46, '0.61', '6.5', '0.9', 82], [45, '0.57', '4.4', '0.7', 64],
    [44, '0.46', '3.0', '0.4', 46], [42, '0.33', '1.2', '0.2', 23],
    [42, '0.38', '1.9', '0.3', 34], [43, '0.51', '4.1', '0.6', 60]
  ];
  const cpu = dashboard.querySelector('[data-hypno-cpu]');
  const load = dashboard.querySelector('[data-hypno-load]');
  const down = dashboard.querySelector('[data-hypno-down]');
  const up = dashboard.querySelector('[data-hypno-up]');
  let playing = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  let sample = 0;

  function showPlaybackState() {
    play.textContent = playing ? 'Pause activity' : 'Play activity';
    dashboard.classList.toggle('is-playing', playing);
  }

  play.addEventListener('click', () => {
    playing = !playing;
    showPlaybackState();
  });
  showPlaybackState();
  play.hidden = false;

  setInterval(() => {
    if (!playing || document.hidden || dashboard.closest('[hidden]')) return;
    const [temperature, average, download, upload, level] = readings[sample];
    sample = (sample + 1) % readings.length;
    cpu.textContent = `${temperature} °C`;
    load.textContent = average;
    down.textContent = download;
    up.textContent = upload;
    levels.shift();
    levels.push(level);
    chart.forEach((bar, index) => bar.style.setProperty('--level', `${levels[index]}%`));
  }, 1400);
}

for (const filmclub of document.querySelectorAll('[data-filmclub-demo]')) {
  const tabs = [...filmclub.querySelectorAll('[data-filmclub-tab]')];
  const views = [...filmclub.querySelectorAll('[data-filmclub-view]')];
  const search = filmclub.querySelector('[data-filmclub-search]');
  const library = filmclub.querySelector('[data-filmclub-view="library"]');
  const cards = [...library.querySelectorAll('[data-film-title]')];
  const results = filmclub.querySelector('[data-filmclub-results]');

  function show(view) {
    tabs.forEach((tab) => tab.setAttribute('aria-pressed', String(tab.dataset.filmclubTab === view)));
    views.forEach((panel) => { panel.hidden = panel.dataset.filmclubView !== view; });
  }

  tabs.forEach((tab) => tab.addEventListener('click', () => show(tab.dataset.filmclubTab)));
  search.addEventListener('input', () => {
    const query = search.value.trim().toLowerCase();
    let count = 0;
    for (const card of cards) {
      card.hidden = !card.dataset.filmTitle.toLowerCase().includes(query);
      if (!card.hidden) count += 1;
    }
    results.textContent = count === 1 ? '1 film' : `${count} films`;
    show('library');
  });

  for (const select of filmclub.querySelectorAll('.filmclub-rating select')) {
    select.addEventListener('change', () => {
      const status = select.closest('.filmclub-card').querySelector('.filmclub-status');
      status.textContent = select.value ? `${select.value}/5` : 'Unrated';
    });
  }

  show('week');
  filmclub.querySelector('.filmclub-nav').hidden = false;
  search.closest('label').hidden = false;
}
