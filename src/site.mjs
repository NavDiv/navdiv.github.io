import { media } from './components/media.mjs';
import { filmclubPreview } from './components/filmclub.mjs';
import { serverDashboard } from './components/home-server.mjs';

export const title = 'Navid Divana | Portfolio';
export const description = 'Portfolio of Navid Divana, an Amsterdam-based professional DJ, DJ instructor, Dutch language teacher and independent software developer.';

const projects = [
  ['prepdeck', 'PrepDeck'],
  ['accounting-workflow', 'Accounting Workflow'],
  ['home-server', 'Home Server'],
  ['divana-music', 'Divana Music']
];

const sectionBar = (label, id) => `<div class="section-bar"><h2 id="${id}">${label}</h2></div>`;

const accounting = {
  en: {
    title: 'Accounting Workflow', subtitle: 'AI-assisted business automation',
    first: 'I built this accounting workflow for my DJ and teaching business. It connects <strong>invoices, ledger entries and bank imports</strong> using Google Sheets, Apps Script and a Node.js invoice generator.',
    second: 'An assistant can gather billing details from previous records and calendar entries. The workflow numbers the invoice, checks that the ledger entry balances and <strong>prepares a Gmail draft for my review</strong>.',
    labels: ['Workflow', 'Overview', 'Balance sheet', 'Profit & loss', 'Sample invoice'],
    heading: 'From request to review',
    steps: [['Prepare', 'Check dates, rates and client details against existing records.'], ['Generate', 'Build the PDF, assign an invoice number and add the ledger entries.'], ['Review', 'Check the entries and review the prepared email before sending it.']],
    dashboard: 'bookkeeping-dashboard-en.html', invoice: 'sample-invoice.html',
  },
  nl: {
    title: 'Boekhoudworkflow', subtitle: 'Bedrijfsautomatisering met AI',
    first: 'Ik bouwde deze boekhoudworkflow voor mijn dj- en lespraktijk. Met Google Sheets, Apps Script en een factuurgenerator in Node.js komen <strong>facturen, boekingen en bankimports</strong> samen.',
    second: 'Een assistent kan factuurgegevens uit eerdere administratie en agenda-afspraken verzamelen. De workflow nummert de factuur, controleert of de boeking in balans is en <strong>zet een conceptmail in Gmail klaar ter controle</strong>.',
    labels: ['Workflow', 'Overzicht', 'Balans', 'Winst & verlies', 'Voorbeeldfactuur'],
    heading: 'Van aanvraag tot controle',
    steps: [['Voorbereiden', 'Controleer data, tarieven en klantgegevens aan de hand van de administratie.'], ['Genereren', 'Maak de pdf, wijs een factuurnummer toe en voeg de boekingen toe.'], ['Controleren', 'Controleer de boekingen en lees de conceptmail na voordat je die verstuurt.']],
    dashboard: 'bookkeeping-dashboard.html', invoice: 'sample-invoice-nl.html',
  },
};

function accountingMedia(lang, base) {
  const { labels, heading, steps, dashboard, invoice } = accounting[lang];
  const frame = (label, src) => ({ type: 'html', label, html: `<iframe class="invoice-frame" title="${label}" src="${base}media/${src}" sandbox loading="lazy"></iframe>` });
  return media([
    { type: 'html', label: labels[0], html: `<div class="accounting-workflow"><h4>${heading}</h4>
      <ol>${steps.map(([title, detail]) => `<li><strong>${title}</strong><span>${detail}</span></li>`).join('')}</ol></div>` },
    ...['overview', 'balance', 'profit'].map((view, index) => frame(labels[index + 1], `${dashboard}?v=4#${view}`)),
    frame(labels[4], `${invoice}?v=3`),
  ], base);
}

const architecture = `<div class="architecture" aria-label="Home Server architecture">
  <div class="architecture-access">
    <span><strong>Private access</strong><small>LAN and configured Tailscale access</small></span>
    <span><strong>Administration</strong><small>Key-based SSH</small></span>
  </div>
  <div class="architecture-host">
    <div class="architecture-host-label"><strong>Ubuntu Server</strong><small>Dell OptiPlex 3050</small></div>
    <div class="service-grid">
      <div><strong>Jellyfin</strong><small>Media playback</small></div>
      <div><strong>Samba</strong><small>Read-only share</small></div>
      <div><strong>Media services</strong><small>systemd-managed</small></div>
    </div>
  </div>
  <div class="architecture-storage">
    <span><strong>Internal NVMe</strong><small>OS and service state</small></span>
    <span><strong>External USB drive</strong><small>Media storage · mount required</small></span>
  </div>
</div>`;

export function body(base) {
  return `
    <a class="skip" href="#main">Skip to content</a>
    <aside class="rail">
      <a class="wordmark" href="#top" aria-label="Navid Divana, home">Navid<br> Divana</a>
      <button class="menu-toggle" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="portfolio-navigation" hidden><span aria-hidden="true"></span><span aria-hidden="true"></span><span aria-hidden="true"></span></button>
      <nav class="navigation" id="portfolio-navigation" aria-label="Portfolio">
        <ul class="project-links">
          ${projects.map(([id, name]) => `<li><a href="${id === 'prepdeck' ? base + 'prepdeck/' : '#' + id}">${name}</a></li>`).join('')}
        </ul>
        <ul class="profile-links">
          <li><a href="#about">About</a></li>
        </ul>
      </nav>
      <span class="rail-location">Amsterdam, NL</span>
    </aside>

    <main id="main">
      <div class="page">
        <header class="intro" id="top">
          <div class="intro-copy">
            <h1>Navid Divana</h1>
            <p class="role">Professional DJ, DJ instructor &amp; software developer</p>
            <p class="intro-note">I’m an Amsterdam-based <strong>professional DJ and DJ instructor</strong>. I perform at events, teach DJ lessons and workshops, and co-developed an <strong>online course for Ecstatic Dance DJs</strong>. I also <strong>teach Dutch</strong> as a second language and <strong>build software</strong> for the work I know firsthand.</p>
          </div>
          <figure class="portrait">
            <img src="${base}media/navid-divana.png" width="480" height="480" alt="Portrait of Navid Divana" fetchpriority="high">
          </figure>
        </header>

        <section class="work" aria-labelledby="selected-work">
          ${sectionBar('Selected work', 'selected-work')}

          <article class="featured case" id="prepdeck" aria-labelledby="prepdeck-title">
            <header class="feature-header">
              <div>
                <h3 id="prepdeck-title">PrepDeck</h3>
                <p class="project-type">Desktop software for DJs</p>
              </div>
              <p>I built PrepDeck to prepare tracks for Rekordbox. It combines <strong>track tagging, tempo analysis, beatgrid review and cue placement</strong>. It also helps me grid tracks whose tempo changes as they play.</p>
            </header>
            <a class="text-link" href="${base}prepdeck/">Explore PrepDeck <span aria-hidden="true">→</span></a>
          </article>

          <article class="case case-split" id="accounting-workflow" aria-labelledby="accounting-workflow-title">
            <div class="case-copy">
              ${Object.entries(accounting).map(([lang, copy]) => `<div class="accounting-copy" lang="${lang}" data-accounting-language="${lang}" ${lang === 'nl' ? 'hidden' : ''}>
                <h3 id="accounting-workflow-title${lang === 'nl' ? '-nl' : ''}">${copy.title}</h3>
                <p class="project-type">${copy.subtitle}</p>
                <p>${copy.first}</p>
                <p>${copy.second}</p>
              </div>`).join('')}
              <div class="accounting-language" role="group" aria-label="Accounting demo language" hidden>
                <button type="button" lang="en" aria-label="English" aria-pressed="true" data-accounting-switch="en">EN</button>
                <button type="button" lang="nl" aria-label="Nederlands" aria-pressed="false" data-accounting-switch="nl">NL</button>
              </div>
            </div>
            ${Object.keys(accounting).map((lang) => `<div lang="${lang}" data-accounting-language="${lang}" ${lang === 'nl' ? 'hidden' : ''}>${accountingMedia(lang, base)}</div>`).join('')}
          </article>

          <article class="case case-split reverse" id="home-server" aria-labelledby="home-server-title">
            <div class="case-copy">
              <h3 id="home-server-title">Home Server</h3>
              <p class="project-type">Self-hosted infrastructure</p>
              <p>I set up a headless Ubuntu server to run a home media library and its supporting services. I manage services with <strong>systemd</strong> and administer the server over <strong>key-based SSH</strong>.</p>
              <p>The operating system and service data live on internal storage. Media lives on a separate drive. Services that write media <strong>wait for that drive to mount</strong>, so a missing drive won’t send those writes to the system disk.</p>
            </div>
            ${media([
              { type: 'html', label: 'Architecture', html: architecture, caption: 'Logical architecture of the home server.' },
              { type: 'html', label: 'Dashboard', html: serverDashboard, caption: 'Scroll through the Hypno status panel with simulated readings.' },
              { type: 'html', label: 'Filmclub', html: filmclubPreview(base), caption: 'Try the Filmclub watchlist, search and star ratings with a sample film library.' }
            ], base)}
          </article>

          <article class="case case-split" id="divana-music" aria-labelledby="divana-music-title">
            <div class="case-copy">
              <h3 id="divana-music-title">Divana Music</h3>
              <p class="project-type">AI-assisted web design and development</p>
              <p>I designed and built a <strong>website for my DJ lessons</strong> with AI-assisted development. Prospective students can see how I teach, compare lessons and book a session or get in touch.</p>
              <a class="text-link" href="https://divanamusic.com/">Visit Divana Music <span aria-hidden="true">↗</span></a>
            </div>
            ${media([{ type: 'html', html: `<div class="divana-screenshot" role="region" aria-label="Scrollable screenshot of the Divana Music homepage" tabindex="0"><img src="${base}media/divana-full-page.jpg" alt="Full-page screenshot of Divana Music, from the DJ lesson introduction through class options, reviews and contact." loading="lazy" decoding="async"></div>`, caption: 'Scroll to explore the Divana Music homepage screenshot.' }], base)}
          </article>
        </section>

        <section class="about" id="about" aria-labelledby="about-title">
          ${sectionBar('About', 'about-title')}
          <div class="about-grid">
            <p class="about-lead">DJ performance, education and software development.</p>
            <div>
              <p>I have an <strong>MSc in Brain &amp; Cognition</strong> from Erasmus University Rotterdam and worked as a neuropsychology research assistant at AMC Amsterdam. My research involved experimental design, programming tasks and analysing data.</p>
              <p>Through Divana Music, I perform at events and give <strong>one-to-one DJ lessons</strong> online and in Amsterdam, as well as workshops. I’m also a co-developer and instructor of the Ecstatic DJ course, a programme with <strong>more than 70 video lessons</strong> tailored to Ecstatic Dance DJs.</p>
              <p>I teach <strong>Dutch as a second language</strong> and have coached job seekers. Across those roles, I adapt lessons to what each learner already knows and what they want to achieve.</p>
              <p>My software projects grow out of my own daily workflows. <strong>PrepDeck</strong> helps me prepare tracks for Rekordbox, while my accounting tools automate repetitive invoicing and bookkeeping tasks.</p>
              <p><strong>Languages</strong><br>Fluent in Dutch, English and Farsi. Professional working proficiency in German.</p>
              <div class="contact-links" id="contact">
                <a href="mailto:navid@divanamusic.com">navid@divanamusic.com</a>
                <a href="https://www.linkedin.com/in/naviddiv/">LinkedIn <span aria-hidden="true">↗</span></a>
                <a href="https://soundcloud.com/djdivana">SoundCloud <span aria-hidden="true">↗</span></a>
                <a href="https://www.instagram.com/djdivana/">Instagram <span aria-hidden="true">↗</span></a>
                <a href="https://www.ecstatic-dj.com/become-an-ecstatic-dj">Ecstatic DJ course instructor <span aria-hidden="true">↗</span></a>
              </div>
            </div>
          </div>
          <a class="back-to-top" href="#top">Back to top <span aria-hidden="true">↑</span></a>
        </section>
      </div>
    </main>
    <dialog class="image-dialog" aria-label="Enlarged project image">
      <form method="dialog"><button type="submit" autofocus>Close</button></form>
      <img alt="">
    </dialog>
  `;
}
