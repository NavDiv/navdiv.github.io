const escape = (value) => String(value).replace(/[&<>"']/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[character]);

function mediaContent(item, base) {
  if (item.type === 'html') return item.html;
  if (item.type === 'video') {
    const poster = item.poster ? ` poster="${escape(base + item.poster)}"` : '';
    const captions = item.captions
      ? `<track kind="captions" src="${escape(base + item.captions)}" srclang="en" label="English">`
      : '';
    return `<video controls playsinline preload="none"${poster} aria-label="${escape(item.label)}">
      <source src="${escape(base + item.src)}">${captions}
      <a href="${escape(base + item.src)}">Download the video</a>
    </video>`;
  }
  return `<a class="image-view" href="${escape(base + item.src)}" data-view-image aria-label="Enlarge ${escape(item.label)}">
    <img src="${escape(base + item.src)}" alt="${escape(item.alt)}" width="${Number(item.width)}" height="${Number(item.height)}" loading="lazy" decoding="async">
  </a>`;
}

export function media(items, base) {
  if (items.length === 0) return '';
  const panel = (item) => `<figure class="media-panel" data-media-panel>
    ${mediaContent(item, base)}
    ${item.caption ? `<figcaption>${escape(item.caption)}</figcaption>` : ''}
  </figure>`;
  if (items.length === 1) return panel(items[0]);
  return `<div class="gallery" data-gallery>
    <div class="gallery-nav" data-gallery-nav hidden aria-label="Choose a view">
      ${items.map((item, index) => `<button type="button" data-media-index="${index}" aria-pressed="${index === 0}">${escape(item.label)}</button>`).join('')}
    </div>
    ${items.map(panel).join('')}
  </div>`;
}
