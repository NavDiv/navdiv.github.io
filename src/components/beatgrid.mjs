export const beatgrid = `<div class="beatgrid" data-beatgrid>
  <div class="demo-picker"><label>1. Choose a track <select data-track><option value="0">Loose Signals · Jazz</option><option value="1">Night Transit · Electronic</option><option value="2">Broken Circuit · Breakbeat</option></select></label><span>2. Press Play · 3. Compare grids</span></div><div class="deck-top">
    <div>
      <span class="deck-name" data-name>Loose Signals</span>
      <p class="deck-meta" data-meta>Live-style jazz · 108 BPM reference</p>
    </div>
    <output class="deck-time" data-time>0:00.0</output>
  </div>
  <canvas class="pd-overview" data-overview aria-label="Track overview, click to seek"></canvas><div class="wave-area">
    <canvas data-wave aria-hidden="true"></canvas>
    
    <input type="range" min="0" max="14" step="0.01" value="0" data-seek aria-label="Seek through the track">
  </div>
  <div class="deck-controls">
    <div class="transport">
      <button class="play" type="button" data-play>Play</button>
      <button type="button" data-click aria-pressed="true">Metronome</button>
      <button type="button" data-cue>Set cue A</button>
    </div>
    <div class="grid-tools"><label class="pd-zoom">Zoom <select data-zoom><option>4</option><option selected>8</option><option>16</option><option>32</option></select> beats</label>
      <div class="grid-switch" role="group" aria-label="Beatgrid type">
        <button type="button" data-grid="straight" aria-pressed="false">Straight</button>
        <button type="button" data-grid="dynamic" aria-pressed="true">Dynamic</button>
      </div>
      <div class="shift" role="group" aria-label="Beatgrid offset">
        <button type="button" data-shift="-20" aria-label="Move grid earlier by 20 milliseconds">−</button>
        <output data-offset aria-label="Grid offset">0 ms</output>
        <button type="button" data-shift="20" aria-label="Move grid later by 20 milliseconds">+</button>
      </div>
    </div>
  </div>
  <div class="deck-bottom">
    <p data-deck-status role="status">Dynamic grid selected. Cue A is unset.</p>
    <div>
      <button type="button" data-jump hidden>Jump to cue A</button>
      <button type="button" data-reset>Reset</button>
    </div>
  </div>
  <noscript><p class="deck-noscript">Enable JavaScript to try the beatgrid.</p></noscript>
</div>`;
