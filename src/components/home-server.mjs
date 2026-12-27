const panelRows = (rows) => rows.map(([name, status]) =>
  `<li><span>${name}</span><strong>${status}</strong></li>`
).join('');

const storage = (name, percentage, description) => `<div class="hypno-drive">
  <div><strong>${name}</strong><span>${percentage}% used</span></div>
  <div class="hypno-meter" role="meter" aria-label="${name}" aria-valuenow="${percentage}" aria-valuemin="0" aria-valuemax="100">
    <span style="--usage:${percentage}%"></span>
  </div>
  <small>${description}</small>
</div>`;

const initialTraffic = [16, 24, 19, 32, 29, 46, 37, 22, 34, 41, 28, 54, 40, 30, 43, 52, 33, 25];

export const serverDashboard = `<div class="server-preview hypno-preview" role="region" aria-label="Scrollable Hypno dashboard demo" tabindex="0" data-hypno-demo>
  <header class="hypno-header">
    <h4>Hypno</h4>
    <div><span class="hypno-signal">● Online</span><span>Simulation</span></div>
  </header>
  <div class="hypno-content">
    <div class="hypno-system"><strong>Ubuntu Server</strong><span>Sample telemetry</span></div>
    <fieldset class="hypno-box">
      <legend>System readings</legend>
      <dl class="hypno-metrics">
        <div><dt>Uptime</dt><dd>12d 08h</dd></div>
        <div><dt>CPU package</dt><dd data-hypno-cpu>43 °C</dd></div>
        <div><dt>Memory in use</dt><dd>2.8 GB</dd></div>
        <div><dt>System load</dt><dd data-hypno-load>0.42</dd></div>
      </dl>
    </fieldset>
    <fieldset class="hypno-box">
      <legend>Network traffic</legend>
      <div class="hypno-traffic">
        <div><span>↓ <span data-hypno-down>2.1</span> Mb/s</span><span>↑ <span data-hypno-up>0.4</span> Mb/s</span></div>
        <button type="button" class="hypno-play" data-hypno-play hidden>Pause activity</button>
      </div>
      <div class="hypno-chart" aria-hidden="true">${initialTraffic.map((level) =>
        `<span style="--level:${level}%"></span>`
      ).join('')}</div>
    </fieldset>
    <div class="hypno-panel-grid">
      <fieldset class="hypno-box">
        <legend>Storage</legend>
        ${storage('System drive', 34, 'Operating system and service data')}
        ${storage('Media drive', 62, 'Mounted · separate from system storage')}
      </fieldset>
      <fieldset class="hypno-box">
        <legend>Maintenance</legend>
        <ul class="hypno-rows">${panelRows([['System updates', 'Up to date'], ['Disk health', 'Passed'], ['Last backup', 'Completed']])}</ul>
      </fieldset>
      <fieldset class="hypno-box">
        <legend>Applications</legend>
        <ul class="hypno-rows">${panelRows([['Media player', 'Available'], ['Filmclub', 'Available']])}</ul>
      </fieldset>
      <fieldset class="hypno-box">
        <legend>Services</legend>
        <ul class="hypno-rows">${panelRows([['Read-only share', 'Running'], ['Media library', 'Running'], ['Scheduled jobs', 'Running']])}</ul>
      </fieldset>
    </div>
  </div>
</div>`;

const films = [
  { title: 'Northbound', year: 2025, type: 'Drama', duration: 94, art: 'ridge', description: 'A sound recordist takes a winter train north to document the last radio broadcast from a remote mountain town.' },
  { title: 'The Quiet Room', year: 2024, type: 'Documentary', duration: 82, art: 'sun', description: 'Three projectionists reflect on the cinemas they kept open and the communities that grew around them.' },
  { title: 'After the Last Tram', year: 2025, type: 'Comedy', duration: 102, art: 'city', description: 'Two strangers miss the last tram and cross a sleeping city with a misdelivered birthday cake.' },
  { title: 'Low Tide Letters', year: 2023, type: 'Mystery', duration: 91, art: 'sea', description: 'A coastal archivist finds a box of undelivered letters that tells a different story each time the tide goes out.' },
  { title: 'A Map of Small Things', year: 2022, type: 'Animation', duration: 76, art: 'sun', description: 'A young mapmaker charts a neighbourhood through the tiny things its residents have lost.' },
  { title: 'Night Signal', year: 2024, type: 'Science fiction', duration: 106, art: 'city', description: 'An amateur radio operator picks up an impossible weather report and follows its signal through the night.' }
];

const filmCards = (items, status, ratings = false) => items.map((film, index) => `<details class="filmclub-card" data-film-title="${film.title} ${film.year}">
  <summary>
    <span class="filmclub-art filmclub-art-${film.art}" aria-hidden="true"></span>
    <span class="filmclub-card-title"><strong>${film.title}</strong><small>${film.year} · ${film.duration} min · ${film.type}</small></span>
    <span class="filmclub-status">${status}</span>
  </summary>
  <div class="filmclub-details">
    <p>${film.description}</p>
    ${ratings ? `<label class="filmclub-rating">Your rating
      <select aria-label="Rate ${film.title}" name="film-rating-${index}">
        <option value="">Unrated</option>
        ${[1, 2, 3, 4, 5].map((rating) => `<option value="${rating}">${'★'.repeat(rating)} (${rating}/5)</option>`).join('')}
      </select>
    </label>` : ''}
  </div>
</details>`).join('');

export const filmclubPreview = `<div class="server-preview filmclub-preview" role="region" aria-label="Scrollable Filmclub demo" tabindex="0" data-filmclub-demo>
  <header class="filmclub-header">
    <div class="filmclub-nav" role="group" aria-label="Filmclub views" hidden>
      <button type="button" data-filmclub-tab="week" aria-pressed="true" aria-controls="filmclub-week">This week</button>
      <button type="button" data-filmclub-tab="library" aria-pressed="false" aria-controls="filmclub-library">Library</button>
      <button type="button" data-filmclub-tab="ratings" aria-pressed="false" aria-controls="filmclub-ratings">Rating check</button>
    </div>
    <p class="filmclub-eyebrow">HYPNOSERVER</p>
    <h4>Filmclub<span>.</span></h4>
    <p>Demo edition · Fictional films</p>
    <label class="filmclub-search" hidden>Search all films<input type="search" data-filmclub-search placeholder="Title or year"></label>
  </header>
  <section class="filmclub-content" id="filmclub-week" data-filmclub-view="week">
    <h5>New recommendations</h5>
    ${filmCards(films.slice(0, 3), 'New pick')}
    <h5>From the archive</h5>
    ${filmCards(films.slice(3, 5), 'Archive')}
  </section>
  <section class="filmclub-content" id="filmclub-library" data-filmclub-view="library">
    <h5>Your film library</h5>
    <p class="filmclub-results" data-filmclub-results role="status">6 films</p>
    ${filmCards(films, 'In library')}
  </section>
  <section class="filmclub-content" id="filmclub-ratings" data-filmclub-view="ratings">
    <h5>Rating check</h5>
    <p>Open a film to try a rating in this preview.</p>
    ${filmCards(films.slice(0, 3), 'Unrated', true)}
  </section>
</div>`;
