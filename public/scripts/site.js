import { mountBeatgrid } from './beatgrid.js';

document.querySelectorAll('[data-beatgrid]').forEach(mountBeatgrid);

for (const gallery of document.querySelectorAll('[data-gallery]')) {
  const nav = gallery.querySelector('[data-gallery-nav]');
  const choices = [...nav.querySelectorAll('button')];
  const panels = [...gallery.querySelectorAll('[data-media-panel]')];
  function show(index) {
    panels.forEach((panel, position) => {
      const active = position === index;
      panel.hidden = !active;
      choices[position].setAttribute('aria-pressed', String(active));
      if (!active) panel.querySelector('video')?.pause();
    });
  }
  choices.forEach((button, index) => button.addEventListener('click', () => show(index)));
  show(0);
  nav.hidden = false;
}

const dialog = document.querySelector('.image-dialog');
if (dialog?.showModal) {
  for (const link of document.querySelectorAll('[data-view-image]')) {
    link.addEventListener('click', (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const enlarged = dialog.querySelector('img');
      enlarged.src = link.href;
      enlarged.alt = link.querySelector('img').alt;
      dialog.showModal();
    });
  }
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
}

const navLinks = [...document.querySelectorAll('.navigation a')];
function setActiveLocation() {
  navLinks.forEach((link) => {
    if (link.hash === location.hash) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
window.addEventListener('hashchange', setActiveLocation);
setActiveLocation();
