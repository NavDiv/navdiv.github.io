import {rbColor,indexWave,drawSampleColumns} from './prepdeck-wave.js';
const duration=14, sampleRate=44100, twoPi=2*Math.PI, startingOffset=0;
const tracks=[
 {name:'Loose Signals',genre:'Live-style jazz',bpm:108,variation:.085,kind:'jazz'},
 {name:'Night Transit',genre:'Electronic',bpm:124,variation:0,kind:'house'},
 {name:'Broken Circuit',genre:'Breakbeat',bpm:136,variation:.045,kind:'break'}
];
function makeTrack(track){
 const period=60/track.bpm, dynamicBeats=[.24];
 for(let i=1;i<40;i++){const t=dynamicBeats[i-1]+period+track.variation*Math.sin(i*.47);if(t>=duration-.08)break;dynamicBeats.push(t);}
 const straightBeats=Array.from({length:Math.ceil(duration/period)},(_,i)=>.24+i*period).filter(t=>t<duration);
 const samples=new Float32Array(sampleRate*duration);
 const bands=Array.from({length:3},()=>new Float32Array(samples.length));
 let seed=8123;
 const noise=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2147483648-1;};
 function hit(start,length,band,fn){let first=Math.round(start*sampleRate);for(let i=first;i<Math.min(samples.length,first+Math.round(length*sampleRate));i++){let v=fn((i-first)/sampleRate);bands[band][i]+=v;samples[i]+=v;}}
 dynamicBeats.forEach((start,i)=>{
 const step=(dynamicBeats[i+1]??start+period)-start;
 const jazz=track.kind==='jazz', broken=track.kind==='break';
 const note=[55,65.4,73.4,49][Math.floor(i/2)%4];
 hit(start,.19,0,t=>(jazz?.40:.72)*Math.sin(twoPi*(53*t+1.5*(1-Math.exp(-t*40))))*Math.exp(-t*22));
 hit(start,.34,0,t=>.26*Math.sin(twoPi*note*t)*Math.min(1,t*200)*Math.exp(-t*8));
 hit(start+.018,.30,1,t=>(jazz?.36:.20)*(Math.sin(twoPi*note*5*t)+.55*Math.sin(twoPi*note*8*t)+.3*Math.sin(twoPi*note*12*t))*Math.min(1,t*100)*Math.exp(-t*9));
 if(i%2===1)hit(start,.14,1,t=>.35*(noise()*.5+Math.sin(twoPi*185*t))*Math.exp(-t*27));
 hit(start+step*(jazz?2/3:.5),.12,2,t=>.34*noise()*Math.sin(twoPi*6400*t)*Math.exp(-t*35));
 if(broken)hit(start+step*.75,.08,2,t=>.22*noise()*Math.exp(-t*55));
 });
 for(let i=0;i<samples.length;i++)samples[i]=Math.tanh(samples[i]);
 const fps=150,n=Math.ceil(duration*fps),detail=Array.from({length:n},()=>[0,0,0]);
 for(let i=0;i<samples.length;i++){const f=detail[Math.floor(i*fps/sampleRate)];for(let b=0;b<3;b++)f[b]=Math.max(f[b],Math.abs(bands[b][i]));}
 const buffer={numberOfChannels:1,length:samples.length,sampleRate,getChannelData:()=>samples};
 return {samples,detail,fps,index:indexWave(buffer),dynamicBeats,straightBeats};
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
  let selected=0, track=makeTrack(tracks[selected]), zoom=8;
  const runningClicks = new Set();

  let context;
  let audioBuffer;
  let source;
  let frame = 0;
  let time = 0;
  let anchor = 0;
  let offset = startingOffset;
  let grid = 'dynamic';
  let metronome = true;
  let cue = null;
  let width=0;
  let metronomeIndex = 0;
  let beats = [];

  const label = (seconds) => `0:${seconds.toFixed(1).padStart(4, '0')}`;
  const position = () => source ? Math.min(duration, context.currentTime - anchor) : time;

  function updateBeats() {
    const timings = grid === 'straight' ? track.straightBeats : track.dynamicBeats;
    beats = timings.map((beat) => beat + offset / 1000);
  }

  function render() {
    const now = position();
    find('time').value = label(now);
    seek.value = now;
    seek.setAttribute('aria-valuetext', label(now));
    if (!paint || !width) return;

    const height = canvas.clientHeight;
    const bottom = height - 23;
    const center = bottom / 2;
    const span=Math.min(duration,zoom*60/tracks[selected].bpm), left=Math.max(0,Math.min(duration-span,now-span/2));
    const toX = seconds => (seconds-left)/span*width;

    paint.fillStyle = '#05060a';
    paint.fillRect(0,0,width,height);
    const scale=center*.88/Math.max(2/3,track.index.peak);
    drawSampleColumns(track.index,left,span,width,canvas.width,(x,w,lo,hi,t)=>{
      const f=track.detail[Math.min(track.detail.length-1,Math.floor(t*track.fps))]||[0,0,0];
      paint.fillStyle=rbColor(...f);
      paint.fillRect(x,center-hi*scale,w,Math.max(1,(hi-lo)*scale));
    });
    const overview=find('overview'), oc=overview.getContext('2d'), ow=overview.width, oh=overview.height;
    oc.fillStyle='#05060a';oc.fillRect(0,0,ow,oh);
    drawSampleColumns(track.index,0,duration,ow,ow,(x,w,lo,hi,t)=>{oc.fillStyle=rbColor(...track.detail[Math.min(track.detail.length-1,Math.floor(t*track.fps))]);let h=Math.max(-lo,hi)*oh*.9;oc.fillRect(x,oh-h,w,Math.max(1,h));});
    oc.fillStyle='#ffffff22';oc.fillRect(left/duration*ow,0,span/duration*ow,oh);
    oc.fillStyle='#fff';oc.fillRect(now/duration*ow,0,1,oh);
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
    width = Math.floor(canvas.clientWidth);
    const height = canvas.clientHeight;
    if (!width || !height) return;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    paint.setTransform(ratio, 0, 0, ratio, 0, 0);
    const overview=find('overview');overview.width=Math.max(1,Math.floor(overview.clientWidth));overview.height=64;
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
        audioBuffer = context.createBuffer(1, track.samples.length, sampleRate);
        audioBuffer.copyToChannel(track.samples, 0);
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
    metronome = true;
    cue = null;
    updateControls();
  });

  find('track').addEventListener('change',e=>{
    pause(); selected=Number(e.target.value);track=makeTrack(tracks[selected]);audioBuffer=undefined;time=0;offset=0;cue=null;grid='dynamic';
    find('name').textContent=tracks[selected].name;find('meta').textContent=tracks[selected].genre+' · '+tracks[selected].bpm+' BPM reference';
    updateControls();
  });
  find('zoom').addEventListener('change',e=>{zoom=Number(e.target.value);render();});
  find('overview').addEventListener('click',e=>{const r=e.currentTarget.getBoundingClientRect();moveTo((e.clientX-r.left)/r.width*duration);});
  updateControls();
  new ResizeObserver(resize).observe(canvas);
}
