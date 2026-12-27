const films = [
  {
    id: 'sintel', title: 'Sintel', year: 2010, genre: 'Fantasy animation', weekly: true,
    description: 'A young traveller searches for the dragon she once rescued. An open animated short from the Blender Foundation.',
    poster: 'Sintel_poster.jpg', credit: 'Blender Foundation · Durian Open Movie Project', cc: true,
  },
  {
    id: 'tears-of-steel', title: 'Tears of Steel', year: 2012, genre: 'Science fiction', weekly: true,
    description: 'In a future Amsterdam, a group of engineers revisits an old encounter in an attempt to stop a robot uprising.',
    poster: 'Tos-poster.png', credit: 'Blender Foundation · Project Mango', cc: true,
  },
  {
    id: 'the-general', title: 'The General', year: 1926, genre: 'Silent comedy', weekly: true,
    description: 'Buster Keaton plays a railroad engineer who gives chase after his locomotive is stolen during the American Civil War.',
    poster: 'Buster_Keaton_in_The_General;_poster.jpg', credit: 'United Artists pressbook',
  },
  {
    id: 'the-kid', title: 'The Kid', year: 1921, genre: 'Silent comedy-drama',
    description: 'Charlie Chaplin’s Tramp raises an abandoned child, then tries to keep their makeshift family together.',
    poster: 'The_Kid_(1921)_poster.jpg', credit: 'Original theatrical poster',
  },
  {
    id: 'safety-last', title: 'Safety Last!', year: 1923, genre: 'Silent comedy',
    description: 'A department-store publicity stunt sends Harold Lloyd climbing a skyscraper and clinging to a clock.',
    poster: 'Safety_last_poster.jpg', credit: 'Original theatrical poster',
  },
  {
    id: 'a-trip-to-the-moon', title: 'A Trip to the Moon', year: 1902, genre: 'Silent fantasy',
    description: 'Georges Méliès sends a group of astronomers to the Moon in a capsule launched from a giant cannon.',
    poster: 'Trip-to-moon-1902.jpg', credit: 'Georges Méliès',
  },
];

const stars = (film) => [1, 2, 3, 4, 5].map((rating) => `<label class="filmclub-star">
  <input type="radio" name="film-rating-${film.id}" value="${rating}" data-filmclub-star aria-label="${rating} out of 5 stars">
  <span aria-hidden="true">★</span>
</label>`).join('');

function filmCard(base, film) {
  const source = `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(film.poster)}`;
  return `<details class="filmclub-card" data-film-id="${film.id}" data-title="${film.title}" data-year="${film.year}" data-genre="${film.genre}"${film.weekly ? ' data-weekly' : ''}>
    <summary>
      <img class="filmclub-art" src="${base}media/filmclub/${film.id}.jpg" width="60" height="90" alt="" loading="lazy" decoding="async">
      <span class="filmclub-card-title"><strong>${film.title}</strong><small>${film.year} · ${film.genre}</small></span>
      <span class="filmclub-status" data-filmclub-card-status>${film.weekly ? 'New pick' : 'Archive'}</span>
    </summary>
    <div class="filmclub-details">
      <p>${film.description}</p>
      <div class="filmclub-card-actions" data-filmclub-enhanced hidden>
        <label class="filmclub-rating">Watch status
          <select data-filmclub-status>
            <option value="">Unmarked</option>
            <option value="watchlist">Watchlist</option>
            <option value="watched">Watched</option>
            <option value="skipped">Skipped</option>
          </select>
        </label>
        <fieldset class="filmclub-stars">
          <legend>Your rating</legend>
          <div>${stars(film)}</div>
          <button type="button" class="filmclub-text-button" data-filmclub-clear hidden>Clear rating</button>
        </fieldset>
        <p data-filmclub-card-feedback role="status"></p>
      </div>
      <small class="filmclub-credit">Poster: <a href="${source}">${film.credit}</a>${film.cc ? ' · <a href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</a> · resized' : ''}</small>
    </div>
  </details>`;
}

export function filmclubPreview(base) {
  return `<div class="server-preview filmclub-preview" role="region" aria-label="Scrollable Filmclub demo" tabindex="0" data-filmclub-demo>
    <header class="filmclub-header">
      <div class="filmclub-nav" role="group" aria-label="Filmclub views" data-filmclub-enhanced hidden>
        <button type="button" data-filmclub-tab="week" aria-pressed="true" aria-controls="filmclub-collection">This week</button>
        <button type="button" data-filmclub-tab="library" aria-pressed="false" aria-controls="filmclub-collection">Library</button>
        <button type="button" data-filmclub-tab="ratings" aria-pressed="false" aria-controls="filmclub-collection">Rating check</button>
      </div>
      <p class="filmclub-eyebrow">HYPNOSERVER</p>
      <h4>Filmclub<span>.</span></h4>
      <p>Demo edition · Changes stay on this device</p>
      <label class="filmclub-search" data-filmclub-enhanced hidden>Search all films
        <input type="search" data-filmclub-search list="filmclub-titles" placeholder="Title, year or genre">
      </label>
      <datalist id="filmclub-titles">${films.map(({ title }) => `<option value="${title}"></option>`).join('')}</datalist>
    </header>
    <section class="filmclub-content" id="filmclub-collection" aria-labelledby="filmclub-view-title">
      <div class="filmclub-workflow" data-filmclub-workflow data-filmclub-enhanced hidden>
        <div><strong data-filmclub-workflow-status>Weekly picks active</strong><small data-filmclub-workflow-summary></small></div>
        <button type="button" data-filmclub-pause>Pause picks</button>
      </div>
      <h5 id="filmclub-view-title" data-filmclub-heading>New recommendations</h5>
      <div class="filmclub-tools" data-filmclub-tools hidden>
        <label>Show
          <select data-filmclub-filter>
            <option value="all">All films</option>
            <option value="watchlist">Watchlist</option>
            <option value="watched">Watched</option>
            <option value="skipped">Skipped</option>
            <option value="unrated">Unrated</option>
          </select>
        </label>
        <label>Sort by
          <select data-filmclub-sort>
            <option value="default">Featured</option>
            <option value="title">Title</option>
            <option value="year">Newest first</option>
            <option value="rating">Highest rated</option>
          </select>
        </label>
      </div>
      <p class="filmclub-results" data-filmclub-results role="status" data-filmclub-enhanced hidden></p>
      <div data-filmclub-cards>${films.map((film) => filmCard(base, film)).join('')}</div>
    </section>
  </div>`;
}
