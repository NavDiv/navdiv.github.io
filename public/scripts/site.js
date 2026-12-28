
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
    if (link.hash && link.hash === location.hash) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
window.addEventListener('hashchange', setActiveLocation);
setActiveLocation();

const rail = document.querySelector('.rail');
const menuToggle = rail?.querySelector('.menu-toggle');
const menu = rail?.querySelector('#portfolio-navigation');
if (rail && menuToggle && menu) {
  const narrow = matchMedia('(max-width:37rem)');
  function setMenu(open) {
    rail.classList.toggle('menu-open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  rail.classList.add('menu-ready');
  menuToggle.hidden = false;
  menuToggle.addEventListener('click', () => setMenu(menuToggle.getAttribute('aria-expanded') !== 'true'));
  menu.addEventListener('click', event => { if (event.target.closest('a')) setMenu(false); });
  rail.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
      setMenu(false);
      menuToggle.focus();
    }
  });
  narrow.addEventListener('change', () => setMenu(false));
}

const accounting = document.querySelector('#accounting-workflow');
const languageSwitch = accounting?.querySelector('.accounting-language');
if (languageSwitch) {
  const buttons = [...languageSwitch.querySelectorAll('button')];
  const panels = [...accounting.querySelectorAll('[data-accounting-language]')];
  for (const button of buttons) {
    button.addEventListener('click', () => {
      const language = button.dataset.accountingSwitch;
      const activeTab = accounting.querySelector('[data-accounting-language]:not([hidden]) [data-media-index][aria-pressed="true"]');
      const index = activeTab?.dataset.mediaIndex;
      for (const panel of panels) panel.hidden = panel.dataset.accountingLanguage !== language;
      for (const choice of buttons) choice.setAttribute('aria-pressed', String(choice === button));
      accounting.setAttribute('aria-labelledby', language === 'nl' ? 'accounting-workflow-title-nl' : 'accounting-workflow-title');
      if (index !== undefined) accounting.querySelector(`[data-accounting-language="${language}"] [data-media-index="${index}"]`)?.click();
    });
  }
  languageSwitch.hidden = false;
}
