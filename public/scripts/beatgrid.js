const duration = 14;
const sampleRate = 22_050;
const twoPi = 2 * Math.PI;
const beatLength = 60 / 118;
const startingOffset = 0;
const straightBeats = Array.from({ length: 28 }, (_, index) => .24 + beatLength * index);
const dynamicBeats = [.24];
for (let index = 1; index < straightBeats.length; index += 1) {
  dynamicBeats.push(dynamicBeats[index - 1] + beatLength + .052 * Math.sin(index * .63));
}

function makeAudio() {
  const samples = new Float32Array(sampleRate * duration);
  let seed = 16919;
  const noise = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 0x80000000 - 1;
  };

  function addHit(start, length, render) {
    const first = Math.round(start * sampleRate);
    const end = Math.min(samples.length, first + Math.round(length * sampleRate));
    for (let index = first; index < end; index += 1) {
      samples[index] += render((index - first) / sampleRate);
    }
  }

  dynamicBeats.forEach((start, beat) => {
    const halfBeat = ((dynamicBeats[beat + 1] ?? start + beatLength) - start) / 2;
    const note = [55, 55, 65.4, 49][Math.floor(beat / 2) % 4];
    addHit(start, .24, (t) => .68 * Math.sin(twoPi * (49 * t + 2.45 * (1 - Math.exp(-t * 29)))) * Math.exp(-t * 18));
    addHit(start + .045, .19, (t) => .21 * (Math.sin(twoPi * note * t) + .21 * Math.sin(twoPi * note * 3 * t)) * Math.min(1, t * 190) * Math.exp(-t * 9));
    if (beat % 2 === 1) {
      addHit(start, .13, (t) => (.24 * noise() + .09 * Math.sin(twoPi * 174 * t)) * Math.exp(-t * 30));
    }
    addHit(start + halfBeat, .085, (t) => .17 * noise() * Math.exp(-t * 49));
  });

  for (let index = 0; index < samples.length; index += 1) {
    samples[index] = Math.tanh(samples[index]);
  }
  return samples;
}

function peakColumns(samples, width) {
  const columns = Array.from({length:width},()=>[0,0,0,0]);
  let low=0, mid=0;
  const a=1-Math.exp(-twoPi*180/sampleRate), b=1-Math.exp(-twoPi*2200/sampleRate);
  for(let i=0;i<samples.length;i++){
    const v=samples[i]; low+=a*(v-low); mid+=b*(v-mid);
    const c=columns[Math.min(width-1,Math.floor(i*width/samples.length))];
    c[0]=Math.max(c[0],Math.abs(low)); c[1]=Math.max(c[1],Math.abs(mid-low)); c[2]=Math.max(c[2],Math.abs(v-mid)); c[3]=Math.max(c[3],Math.abs(v));
  }
  return columns;
}

function closestBeat(time, beats) {
  return beats.reduce((best, beat) => Math.abs(beat - time) < Math.abs(best - time) ? beat : best);
}

export function mountBeatgrid(root) {
  const find = (name) => root.querySelector(`[data-${name}]`);
  const canvas = find('wave');
  const paint = canvas.getContext('2d');
  const seek = find('seek');
  const play = find('play');
  const click = find('click');
  const jump = find('jump');
  const status = find('deck-status');
  const gridButtons = [...root.querySelectorAll('[data-grid]')];
  const samples = makeAudio();
  const runningClicks = new Set();

  let context;
  let audioBuffer;
  let source;
  let frame = 0;
  let time = 0;
  let anchor = 0;
  let offset = startingOffset;
  let grid = 'dynamic';
  let metronome = false;
  let cue = null;
  let peaks = new Float32Array(0);
  let metronomeIndex = 0;
  let beats = [];

  const label = (seconds) => `0:${seconds.toFixed(1).padStart(4, '0')}`;
  const position = () => source ? Math.min(duration, context.currentTime - anchor) : time;

  function updateBeats() {
    const timings = grid === 'straight' ? straightBeats : dynamicBeats;
    beats = timings.map((beat) => beat + offset / 1000);
  }

  function render() {
    const now = position();
    find('time').value = label(now);
    seek.value = now;
    seek.setAttribute('aria-valuetext', label(now));
    if (!paint || !peaks.length) return;

    const width = peaks.length;
    const height = canvas.clientHeight;
    const bottom = height - 23;
    const center = bottom / 2;
    const toX = (seconds) => seconds / duration * width;

    paint.fillStyle = '#05060a';
    paint.fillRect(0,0,width,height);
    for(let x=0;x<width;x++){
      const [r,g,b,h]=peaks[x], m=Math.max(r,g,b)||1;
      const n=[r,g,b].map(v=>Math.pow(v/m,1.6)), grey=n.reduce((s,v)=>s+v,0)/3;
      paint.fillStyle='rgb('+n.map(v=>Math.round(255*Math.min(1,1.04*(v*.82+grey*.18)))).join(',')+')';
      const amp=h*center*1.35;
      paint.fillRect(x,center-amp,1,Math.max(1,amp*2));
    }
    beats.forEach((beat,index)=>{
      const x=toX(beat), one=index%4===0;
      paint.fillStyle=one?'#ff4a3d':'rgba(255,255,255,.82)';
      paint.fillRect(x-(one?1:.5),0,one?2:1,bottom);
      paint.fillStyle=one?'#ff3b30':'#9a9aa2';
      for(const [y,dir] of [[0,1],[bottom,-1]]){
        paint.beginPath();paint.moveTo(x-4,y);paint.lineTo(x+4,y);paint.lineTo(x,y+dir*6);paint.fill();
      }
    });
    if (cue !== null) {
      const x = Math.min(width - 17, toX(cue));
      paint.fillStyle = '#2bff88';
      paint.fillRect(toX(cue), 0, 1, bottom);
      paint.fillRect(x, 2, 17, 15);
      paint.fillStyle = '#07080b';
      paint.font = 'bold 10px sans-serif';
      paint.fillText('A', x + 5, 13);
    }
    paint.fillStyle = '#ffffff';
    paint.fillRect(Math.min(width - 1, toX(now)), 0, 1.5, height);
  }

  function resize() {
    if (!paint) return;
    const ratio = window.devicePixelRatio || 1;
    const width = Math.floor(canvas.clientWidth);
    const height = canvas.clientHeight;
    if (!width || !height) return;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    paint.setTransform(ratio, 0, 0, ratio, 0, 0);
    peaks = peakColumns(samples, width);
    render();
  }

  function stopMetronome() {
    for (const { oscillator, gain } of runningClicks) {
      oscillator.onended = null;
      oscillator.stop();
      oscillator.disconnect();
      gain.disconnect();
    }
    runningClicks.clear();
    metronomeIndex = beats.findIndex((beat) => beat >= position() + .005);
    if (metronomeIndex === -1) metronomeIndex = beats.length;
  }

  function scheduleMetronome() {
    if (!metronome) return;
    while (metronomeIndex < beats.length && anchor + beats[metronomeIndex] < context.currentTime + .13) {
      const beat = anchor + beats[metronomeIndex];
      const accent = metronomeIndex % 4 === 0;
      metronomeIndex += 1;
      if (beat < context.currentTime) continue;
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.frequency.value = accent ? 1430 : 960;
      gain.gain.setValueAtTime(accent ? .2 : .13, beat);
      gain.gain.exponentialRampToValueAtTime(.001, beat + .055);
      oscillator.connect(gain).connect(context.destination);
      const click = { oscillator, gain };
      runningClicks.add(click);
      oscillator.onended = () => {
        oscillator.disconnect();
        gain.disconnect();
        runningClicks.delete(click);
      };
      oscillator.start(beat);
      oscillator.stop(beat + .06);
    }
  }

  function tick() {
    if (!source) return;
    scheduleMetronome();
    render();
    frame = requestAnimationFrame(tick);
  }

  function pause() {
    time = position();
    if (source) {
      source.onended = null;
      source.stop();
      source.disconnect();
      source = undefined;
    }
    cancelAnimationFrame(frame);
    stopMetronome();
    play.textContent = 'Play';
    render();
  }

  function start() {
    if (time >= duration - .01) time = 0;
    source = context.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(context.destination);
    anchor = context.currentTime - time;
    const playing = source;
    playing.onended = () => {
      if (source !== playing) return;
      playing.disconnect();
      source = undefined;
      time = duration;
      pause();
    };
    source.start(0, time);
    stopMetronome();
    play.textContent = 'Pause';
    tick();
  }

  function moveTo(target) {
    const wasPlaying = Boolean(source);
    if (wasPlaying) pause();
    time = Math.max(0, Math.min(duration, target));
    if (wasPlaying && time < duration) start();
    else render();
  }

  function updateControls() {
    gridButtons.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.grid === grid)));
    click.setAttribute('aria-pressed', String(metronome));
    find('offset').value = `${offset > 0 ? '+' : ''}${offset} ms`;
    jump.hidden = cue === null;
    status.textContent = `${grid === 'straight' ? 'Straight' : 'Dynamic'} grid selected. ${cue === null ? 'Cue A is unset.' : `Cue A at ${label(cue)}.`}`;
    updateBeats();
    stopMetronome();
    render();
  }

  play.addEventListener('click', async () => {
    if (source) {
      pause();
      return;
    }
    play.disabled = true;
    try {
      context ??= new AudioContext();
      if (!audioBuffer) {
        audioBuffer = context.createBuffer(1, samples.length, sampleRate);
        audioBuffer.copyToChannel(samples, 0);
      }
      await context.resume();
      start();
    } catch {
      status.textContent = 'Audio could not start in this browser. You can still adjust the grid and cue.';
    } finally {
      play.disabled = false;
    }
  });

  seek.addEventListener('input', () => moveTo(Number(seek.value)));
  click.addEventListener('click', () => {
    metronome = !metronome;
    updateControls();
  });
  find('cue').addEventListener('click', () => {
    cue = closestBeat(position(), beats.filter(beat => beat >= 0 && beat <= duration));
    updateControls();
  });
  jump.addEventListener('click', () => moveTo(cue));
  gridButtons.forEach((button) => button.addEventListener('click', () => {
    grid = button.dataset.grid;
    updateControls();
  }));
  root.querySelectorAll('[data-shift]').forEach((button) => button.addEventListener('click', () => {
    offset = Math.max(-480, Math.min(480, offset + Number(button.dataset.shift)));
    updateControls();
  }));
  find('reset').addEventListener('click', () => {
    pause();
    time = 0;
    offset = startingOffset;
    grid = 'dynamic';
    metronome = false;
    cue = null;
    updateControls();
  });

  updateControls();
  new ResizeObserver(resize).observe(canvas);
}
