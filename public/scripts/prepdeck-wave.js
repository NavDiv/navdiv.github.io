const WAVE_BRIGHT = 1.3;   // Increase waveform brightness while preserving its hue.
// Rekordbox-style zoom colours: saturated on black. Bass = red, mids = green, highs = blue (mixes: pink, teal, orange).
function rbColor(r, g, b, bright = 0.8) {
  const R = r,
    G = g,
    B = b,
    m = Math.max(R, G, B) || 1; // no green suppression: mids (pads, keys, guitars) must show green, like the overview
  const n = [R, G, B].map(v => Math.pow(v / m, 1.6)),
    grey = (n[0] + n[1] + n[2]) / 3;
  const f = Math.min(1, WAVE_BRIGHT * bright); // brighter, but never past full → colours keep their hue
  const k = v => Math.min(255, Math.round(255 * f * (v * 0.82 + grey * 0.18))); // a bit duller + slightly less saturated
  return `rgb(${k(n[0])},${k(n[1])},${k(n[2])})`;
}
// Use the playback buffer as the time reference at every zoom. Two block sizes
// keep wide views fast. Only whole blocks inside a pixel may supply its peaks.
function indexWave(buffer) {
  const channels = Array.from({length: buffer.numberOfChannels}, (_, i) => buffer.getChannelData(i));
  const size = 32, coarseSize = size * size;
  const count = Math.ceil(buffer.length / size);
  const low = new Float32Array(count), high = new Float32Array(count);
  const coarseLow = new Float32Array(Math.ceil(count / size)), coarseHigh = new Float32Array(coarseLow.length);
  for (const data of channels) {
    for (let b = 0; b < count; b++) {
      let lo = low[b], hi = high[b];
      const end = Math.min(data.length, (b + 1) * size);
      for (let i = b * size; i < end; i++) {
        const v = data[i];
        if (v < lo) lo = v;
        if (v > hi) hi = v;
      }
      low[b] = lo;
      high[b] = hi;
    }
  }
  for (let b = 0; b < count; b++) {
    const k = Math.floor(b / size);
    coarseLow[k] = Math.min(coarseLow[k], low[b]);
    coarseHigh[k] = Math.max(coarseHigh[k], high[b]);
  }
  const sample = Array.from({length: Math.min(count, 20000)}, (_, i) => {
    const b = Math.floor(i * count / Math.min(count, 20000));
    return Math.max(-low[b], high[b]);
  }).sort((a, b) => a - b);
  return {buffer, channels, size, coarseSize, low, high, coarseLow, coarseHigh,
    peak: sample[Math.floor(sample.length * 0.999)] || 1};
}
function drawSampleColumns(index, start, span, width, columns, paint) {
  const {buffer, channels, size, coarseSize, low, high, coarseLow, coarseHigh} = index;
  const boundary = x => Math.max(0, Math.min(buffer.length,
    Math.ceil((start + span * (x / columns)) * buffer.sampleRate - 1e-7)));
  let first = boundary(0);
  for (let x = 0; x < columns; x++) {
    const end = boundary(x + 1);
    if (end === first) continue;
    let lo = 0, hi = 0, i = first;
    while (i < end) {
      if (i % coarseSize === 0 && i + coarseSize <= end) {
        const k = i / coarseSize;
        lo = Math.min(lo, coarseLow[k]);
        hi = Math.max(hi, coarseHigh[k]);
        i += coarseSize;
      } else if (i % size === 0 && i + size <= end) {
        const k = i / size;
        lo = Math.min(lo, low[k]);
        hi = Math.max(hi, high[k]);
        i += size;
      } else {
        for (let channel = 0; channel < channels.length; channel++) {
          const v = channels[channel][i];
          lo = Math.min(lo, v);
          hi = Math.max(hi, v);
        }
        i++;
      }
    }
    paint(width * x / columns, width / columns, lo, hi, (first + end - 1) / (2 * buffer.sampleRate));
    first = end;
  }
}

export {rbColor,indexWave,drawSampleColumns};
