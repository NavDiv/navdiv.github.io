export const beatgrid = `<div class="beatgrid" data-beatgrid>
  <div class="deck-top">
    <div>
      <span class="deck-name">Practice loop</span>
      <p class="deck-meta">Synthetic audio · Variable tempo · 118 BPM reference</p>
    </div>
    <output class="deck-time" data-time>0:00.0</output>
  </div>
  <div class="wave-area">
    <canvas data-wave aria-hidden="true"></canvas>
    <div class="timeline" aria-hidden="true"><span>0:00</span><span style="left:28.57%">0:04</span><span style="left:57.14%">0:08</span><span style="left:85.71%">0:12</span></div>
    <input type="range" min="0" max="14" step="0.01" value="0" data-seek aria-label="Seek through the track">
  </div>
  <div class="deck-controls">
    <div class="transport">
      <button class="play" type="button" data-play>Play</button>
      <button type="button" data-click aria-pressed="false">Metronome</button>
      <button type="button" data-cue>Set cue A</button>
    </div>
    <div class="grid-tools">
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
