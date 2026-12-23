import { media } from './components/media.mjs';

export const title = 'Navid Divana | Portfolio';
export const description = 'Selected software, automation and web projects by Navid Divana, an Amsterdam-based educator and independent developer with a background in cognitive neuroscience.';

const projects = [
  ['prepdeck', 'PrepDeck'],
  ['accounting-workflow', 'Accounting Workflow'],
  ['home-server', 'Home Server'],
  ['divana-music', 'Divana Music']
];

const sectionBar = (label, id) => `<div class="section-bar"><h2 id="${id}">${label}</h2></div>`;

const accountingWorkflow = `<div class="accounting-workflow">
  <h4>From request to review</h4>
  <ol>
    <li><strong>Prepare</strong><span>Check dates, rates and client details against existing records.</span></li>
    <li><strong>Generate</strong><span>Build the PDF, assign an invoice number and add the ledger entries.</span></li>
    <li><strong>Review</strong><span>Check the entries and review the prepared email before sending it.</span></li>
  </ol>
</div>`;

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
      <nav class="navigation" aria-label="Portfolio">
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
            <p class="role">Software, automation &amp; education</p>
            <p class="intro-note">I build software for the work I know firsthand, from preparing DJ sets to running a small business. My background is in cognitive neuroscience, teaching and course design.</p>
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
              <p>I built PrepDeck to prepare tracks for Rekordbox. It brings tagging, tempo analysis, beatgrid review and cue placement into one workflow, including tracks whose tempo changes as they play.</p>
            </header>
            <a class="text-link" href="${base}prepdeck/">Explore PrepDeck <span aria-hidden="true">→</span></a>
          </article>

          <article class="case case-split" id="accounting-workflow" aria-labelledby="accounting-workflow-title">
            <div class="case-copy">
              <h3 id="accounting-workflow-title">Accounting Workflow</h3>
              <p class="project-type">AI-assisted business automation</p>
              <p>I built this accounting workflow for my DJ and teaching business. It uses Google Sheets, Apps Script and a Node.js invoice generator to connect invoices, ledger entries and bank imports.</p>
              <p>An assistant can gather billing details from previous records and calendar entries. The workflow numbers the invoice, checks that the booking balances and prepares a Gmail draft for my review.</p>
            </div>
            ${media([
              { type: 'html', label: 'Workflow', html: accountingWorkflow },
              { type: 'html', label: 'Overzicht', html: `<iframe class="invoice-frame" style="height:36rem" title="Overzicht · fictional bookkeeping preview" src="${base}media/bookkeeping-dashboard.html#overview" sandbox loading="lazy"></iframe>`, caption: 'Monthly revenue and costs, tax reserves and available cash. Fictional data.' },
              { type: 'html', label: 'Balans', html: `<iframe class="invoice-frame" style="height:36rem" title="Balans · fictional bookkeeping preview" src="${base}media/bookkeeping-dashboard.html#balance" sandbox loading="lazy"></iframe>`, caption: 'Fictional balance sheet showing assets, liabilities and equity.' },
              { type: 'html', label: 'Winst & verlies', html: `<iframe class="invoice-frame" style="height:36rem" title="Winst & verlies · fictional bookkeeping preview" src="${base}media/bookkeeping-dashboard.html#profit" sandbox loading="lazy"></iframe>`, caption: 'Fictional profit and loss report grouped by account.' },
              { type: 'html', label: 'Sample invoice', html: `<iframe class="invoice-frame" title="Sample invoice with fictional data" src="${base}media/sample-invoice.html" sandbox loading="lazy"></iframe>`, caption: 'Sample invoice generated with fictional transaction data.' }
            ], base)}
          </article>

          <article class="case case-split reverse" id="home-server" aria-labelledby="home-server-title">
            <div class="case-copy">
              <h3 id="home-server-title">Home Server</h3>
              <p class="project-type">Self-hosted infrastructure</p>
              <p>I set up a headless Ubuntu server to run a home media library and its supporting services. I manage services with systemd and use key-based SSH for administration.</p>
              <p>The OS and service state live on internal storage. Media lives on a separate drive. Services that need it wait for the mount, so a missing drive cannot silently send media writes to the system disk.</p>
            </div>
            ${media([{ type: 'html', html: architecture, caption: 'Logical architecture of the home server.' }], base)}
          </article>

          <article class="case case-split" id="divana-music" aria-labelledby="divana-music-title">
            <div class="case-copy">
              <h3 id="divana-music-title">Divana Music</h3>
              <p class="project-type">AI-assisted web design and development</p>
              <p>I used AI tools while designing and building the website for my DJ lessons. The site gives students a way to see how I teach, compare lesson options and book or get in touch.</p>
              <a class="text-link" href="https://divanamusic.com/">Visit Divana Music <span aria-hidden="true">↗</span></a>
            </div>
            ${media([{
              type: 'image', label: 'Divana Music homepage', src: 'media/divana-home.jpg',
              alt: 'Divana Music homepage with a live DJ photograph and an introduction to one-to-one DJ classes',
              width: 1420, height: 927, caption: 'Divana Music homepage.'
            }], base)}
          </article>
        </section>

        <section class="about" id="about" aria-labelledby="about-title">
          ${sectionBar('About', 'about-title')}
          <div class="about-grid">
            <p class="about-lead">Research, teaching and hands-on development.</p>
            <div>
              <p>I have an MSc in Brain &amp; Cognition from Erasmus University Rotterdam and worked as a neuropsychology research assistant at AMC Amsterdam. My research involved experimental design, programming tasks and analysing data.</p>
              <p>I’ve taught Dutch as a second language, coached job seekers and co-developed an online DJ course with more than 70 video lessons. Teaching has given me practice in breaking technical material down and adapting it to what people already know.</p>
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
