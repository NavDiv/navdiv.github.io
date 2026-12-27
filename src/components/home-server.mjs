export const serverDashboard = `<div class="server-preview">
  <header class="server-preview-header">
    <h4>Service dashboard</h4>
    <span>Demo data</span>
  </header>
  <div class="server-metrics">
    <p><small>Services running</small><strong>3 / 3</strong></p>
    <p><small>Media drive</small><strong>Mounted</strong></p>
  </div>
  <section class="server-storage" aria-labelledby="demo-storage-label">
    <div><h5 id="demo-storage-label">Media storage</h5><span>62% used</span></div>
    <meter min="0" max="100" value="62" aria-labelledby="demo-storage-label">62%</meter>
  </section>
  <ul class="server-services" aria-label="Example service status">
    <li><span>Media playback</span><strong>Running</strong></li>
    <li><span>Read-only file share</span><strong>Running</strong></li>
    <li><span>Scheduled maintenance</span><strong>Running</strong></li>
  </ul>
</div>`;

export const filmclubPreview = `<div class="server-preview filmclub-preview">
  <header class="server-preview-header">
    <h4>Filmclub</h4>
    <span>Sample programme</span>
  </header>
  <ul class="filmclub-programme">
    <li>
      <div class="filmclub-art filmclub-art-blue" aria-hidden="true"></div>
      <div><small>Next screening · Friday, 20:00</small><strong>Northbound</strong><span>Drama · 94 min</span></div>
    </li>
    <li>
      <div class="filmclub-art filmclub-art-gold" aria-hidden="true"></div>
      <div><small>Coming up · Saturday, 19:30</small><strong>The Quiet Room</strong><span>Documentary · 82 min</span></div>
    </li>
  </ul>
</div>`;
