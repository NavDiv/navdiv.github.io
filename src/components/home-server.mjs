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

export const serverDashboard = `<div class="hypno-frame" data-hypno-frame>
<div class="server-preview hypno-preview" role="region" aria-label="Scrollable Hypno dashboard demo" tabindex="0" data-hypno-demo>
  <header class="hypno-header">
    <h4>Hypno</h4>
    <div><span class="hypno-signal">● Online</span><span>Simulation</span><button type="button" class="hypno-effects-button" data-hypno-effects aria-pressed="false" hidden>CRT effects</button></div>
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
      </div>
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
</div>
<canvas class="hypno-glass" aria-hidden="true"></canvas>
<div class="hypno-glitch-plane" aria-hidden="true"></div>
</div>`;
