import {rbColor,indexWave,drawSampleColumns} from './prepdeck-wave.js';
const tracks=[{"title":"Night Jazz","artist":"Ketsa","style":"Jazz / hip-hop","url":"https://files.freemusicarchive.org/storage-freemusicarchive-org/tracks/ablvayacORvt0NdELY7NRbzm8lMlXoKoqqdSDKtf.mp3","source":"https://freemusicarchive.org/music/Ketsa/cc-by-free-to-use-for-anything/night-jazz/","license":"CC BY 4.0","licenseUrl":"https://creativecommons.org/licenses/by/4.0/","start":45.035,"duration":12.636,"bpm":75.9,"beats":[0,0.798,1.581,2.385,3.173,3.956,4.754,5.527,6.321,7.109,7.897,8.695,9.478,10.262,11.05,11.863],"tags":["Jazz","Hip-hop","Instrumental","Groovy","Mellow"],"energy":2},{"title":"Funk America Instrumental","artist":"Antti Luode","style":"Funk","url":"https://upload.wikimedia.org/wikipedia/commons/2/29/Funk_America_Instrumental_%28Antti_Luode%29.mp3","source":"https://commons.wikimedia.org/wiki/File:Funk_America_Instrumental_(Antti_Luode).mp3","license":"CC BY 3.0","licenseUrl":"https://creativecommons.org/licenses/by/3.0/","start":15.404,"duration":12.342,"bpm":116.8,"beats":[0,0.499,1.048,1.572,2.055,2.559,3.108,3.572,4.101,4.59,5.123,5.662,6.171,6.66,7.179,7.703,8.206,8.705,9.244,9.778,10.262,10.756,11.309,11.828],"tags":["Funk","Instrumental","Groovy","Warm","Danceable"],"energy":3},{"title":"Electro House Loop","artist":"Diskon","style":"Electro house","url":"https://upload.wikimedia.org/wikipedia/commons/4/4c/Electro_House_Loop.ogg","source":"https://commons.wikimedia.org/wiki/File:Electro_House_Loop.ogg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0/","start":0.06,"duration":15.14,"bpm":126.8,"beats":[0,0.47318611987381703,0.9463722397476341,1.4195583596214512,1.8927444794952681,2.365930599369085,2.8391167192429023,3.3123028391167195,3.7854889589905363,4.2586750788643535,4.73186119873817,5.205047318611988,5.678233438485805,6.151419558359621,6.624605678233439,7.097791798107256,7.570977917981073,8.04416403785489,8.517350157728707,8.990536277602525,9.46372239747634,9.936908517350158,10.410094637223976,10.883280757097792,11.35646687697161,11.829652996845427,12.302839116719243,12.77602523659306,13.249211356466878,13.722397476340694,14.195583596214512,14.66876971608833],"tags":["Electronic","House","Instrumental","Driving","Danceable"],"energy":4}];
const gridTime = t => Math.round(t * 10000) / 10000;

function resetGridAt(g, playhead) {
  const t = gridTime(playhead);
  const points = g.reset_points || [];
  const previous = points.filter(point => point < t).at(-1) ?? -Infinity;
  const next = points.find(point => point > t) ?? Infinity;
  // A reset aligns the nearest line inside this section. Existing reset lines are fixed.
  const source = g.beats.reduce((best, beat) => {
    if (gridTime(beat) <= previous || gridTime(beat) >= next) return best;
    return best === null || Math.abs(beat - t) < Math.abs(best - t) ? beat : best;
  }, null);
  if (source === null) return null;
  const delta = t - source;
  const move = lines => lines.flatMap(line => {
    if (line < source || gridTime(line) >= next) return [line];
    const shifted = gridTime(line + delta);
    return shifted < next ? [shifted] : [];
  });
  return {
    beats: move(g.beats),
    downbeats: move(g.downbeats),
    points: points.includes(t) ? points : [...points, t].sort((a, b) => a - b)
  };
}


const $=id=>document.getElementById(id);
const by=(q,root=document)=>Array.from(root.querySelectorAll(q));
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const trackGain=i=>.72*Math.pow(10,(tracks[i].title==='Electro House Loop'?-7:0)/20);
const format=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+(t%60).toFixed(2).padStart(5,'0');
let ctx;
function context(){return ctx??=new (window.AudioContext||window.webkitAudioContext)()}
const cache=new Map();
async function loadTrack(i){
 if(cache.has(i))return cache.get(i);
 const job=(async()=>{
  const t=tracks[i],c=context();
  const response=await fetch(t.url);if(!response.ok)throw Error('Audio download failed');
  const full=await c.decodeAudioData(await response.arrayBuffer());
  const sr=full.sampleRate,start=Math.round(t.start*sr),n=Math.min(Math.round(t.duration*sr),full.length-start);
  if(n<=0)throw Error('Invalid excerpt');
  const buf=c.createBuffer(full.numberOfChannels,n,sr);
  for(let ch=0;ch<buf.numberOfChannels;ch++)buf.copyToChannel(full.getChannelData(ch).subarray(start,start+n),ch);
  // Compute true three-band amplitude from the actual playback samples, at 150 frames/s.
  const fps=150,detail=Array.from({length:Math.ceil(n*fps/sr)},()=>[0,0,0]);
  const a=1-Math.exp(-2*Math.PI*180/sr),b=1-Math.exp(-2*Math.PI*2400/sr);
  const channels=Array.from({length:buf.numberOfChannels},(_,ch)=>buf.getChannelData(ch));
  let lo=0,mid=0;
  for(let j=0;j<n;j++){
    let v=0;for(const ch of channels)v+=ch[j]/channels.length;
    lo+=a*(v-lo);mid+=b*(v-mid);
    const f=detail[Math.floor(j*fps/sr)];
    f[0]=Math.max(f[0],Math.abs(lo));f[1]=Math.max(f[1],Math.abs(mid-lo));f[2]=Math.max(f[2],Math.abs(v-mid));
  }
  return {buf,fps,detail,index:indexWave(buf),duration:buf.duration};
 })();cache.set(i,job);job.catch(()=>cache.delete(i));return job;
}
function drawWave(canvas,track,start,span,beats=[],head=null,points=[],overview=false,duration=track?.duration){
 const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
 const d=Math.min(2,window.devicePixelRatio||1),px=Math.round(w*d),py=Math.round(h*d);
 if(canvas.width!==px||canvas.height!==py){canvas.width=px;canvas.height=py}
 const c=canvas.getContext('2d');c.setTransform(d,0,0,d,0,0);c.fillStyle='#050609';c.fillRect(0,0,w,h);
 const x=t=>(t-start)/span*w,mid=h/2;
 // Keep the zoomed view centered even at the edges of the excerpt.
 // Show a faint center line and extrapolated beat marks in the empty padding.
 if(!overview&&duration>0){
  c.fillStyle='#414650';
  if(start<0)c.fillRect(0,mid,clamp(x(0),0,w),1);
  if(start+span>duration){const end=clamp(x(duration),0,w);c.fillRect(end,mid,w-end,1)}
  if(beats.length>1){
   const firstStep=beats[1]-beats[0],lastStep=beats.at(-1)-beats.at(-2);
   const mark=(time,index)=>{
    const pos=x(time);if(pos<0||pos>w)return;
    const one=index%4===0;c.fillStyle=one?'#734044':'#ffffff32';
    c.fillRect(pos-(one?1:.4),0,one?2:.8,h);
   };
   if(firstStep>0)for(let t=beats[0]-firstStep,i=-1;t>=start;t-=firstStep,i--)if(t<0)mark(t,i);
   if(lastStep>0)for(let t=beats.at(-1)+lastStep,i=beats.length;t<=start+span;t+=lastStep,i++)if(t>=duration)mark(t,i);
  }
 }
 if(track){
  const scale=h*.44/Math.max(.35,track.index.peak);
  drawSampleColumns(track.index,start,span,w,px,(left,width,lo,hi,t)=>{
    if(t<0||t>=track.duration)return;
    const f=track.detail[Math.min(track.detail.length-1,Math.max(0,Math.floor(t*track.fps)))];
    c.fillStyle=rbColor(...f);c.fillRect(left,mid-hi*scale,width,Math.max(.7,(hi-lo)*scale));
  });
 }
 for(let i=0;i<beats.length;i++){
  const t=beats[i],pos=x(t);if(pos<0||pos>w)continue;
  const one=i%4===0;c.fillStyle=one?'#ff4a3d':'#ffffffae';c.fillRect(pos-(one?1:.4),0,one?2:.8,h);
  if(!overview){c.beginPath();c.moveTo(pos-4,0);c.lineTo(pos+4,0);c.lineTo(pos,6);c.fill();if(one){c.font='10px monospace';c.fillText(String(i/4+1),pos+4,13);}}
 }
 for(const p of points){const pos=x(p);c.fillStyle='#ffc23d';c.fillRect(pos-1,0,2,h);c.fillRect(pos-2,0,8,7)}
 if(head!==null){c.fillStyle='#fff';c.fillRect(clamp(x(head),0,w-1),0,1.5,h)}
}
function clickBuffer(duration,beats){
 const c=context(),sr=c.sampleRate,n=Math.round(duration*sr),buf=c.createBuffer(1,n,sr),out=buf.getChannelData(0);
 beats.forEach((time,i)=>{const t=(time%duration+duration)%duration,at=Math.round(t*sr),f=i%4===0?1440:980;
  for(let j=0;j<Math.round(.043*sr);j++){const x=j/sr;out[(at+j)%n]+=(i%4===0?.34:.24)*Math.sin(2*Math.PI*f*x)*Math.exp(-x*105);}
 });return buf;
}
let active=null;
function player(prefix,render){
 let i=0,data=null,src=null,metroSrc=null,anchor=0,pos=0,beatList=[],metro=false,seq=0,raf=0,playing=false;
 const button=$(prefix+'-play');
 const api={get data(){return data},get i(){return i},get playing(){return playing},get pos(){return playing&&data?((Math.max(0,context().currentTime-anchor))%data.duration):pos},
 async select(next){const token=++seq;api.pause();i=next;pos=0;data=null;button.disabled=true;button.textContent='Loading…';render();
 try{const item=await loadTrack(i);if(token!==seq)return false;data=item;return true}
 catch(e){if(token===seq){button.textContent='Retry audio';console.error(e)}return false}
 finally{if(token===seq){button.disabled=false;if(data)button.textContent='▶ Play';render()}}},
 async play(){if(!data){if(!await api.select(i))return}if(active&&active!==api)active.pause();const token=seq,c=context();await c.resume();
 if(playing||token!==seq||!data)return;active=api;const when=c.currentTime+.035;anchor=when-pos;
 src=c.createBufferSource();src.buffer=data.buf;src.loop=true;const gain=c.createGain();gain.gain.value=trackGain(i);src.connect(gain).connect(c.destination);src.start(when,pos);playing=true;
 api.syncMetro(when,pos);button.textContent='Ⅱ Pause';const tick=()=>{if(!playing)return;render();raf=requestAnimationFrame(tick)};tick()},
 pause(){if(playing)pos=api.pos;playing=false;cancelAnimationFrame(raf);if(src){try{src.stop()}catch{}src.disconnect();src=null}if(metroSrc){try{metroSrc.stop()}catch{}metroSrc.disconnect();metroSrc=null}if(active===api)active=null;if(!button.disabled)button.textContent='▶ Play';render()},
 seek(p){const was=playing;api.pause();pos=clamp(p,0,Math.max(0,(data?.duration??tracks[i].duration)-.001));render();if(was)api.play()},
 grid(beats,on){beatList=beats;metro=on;if(playing)api.syncMetro()},
 syncMetro(when=context().currentTime+.025,offset=(when-anchor)%data.duration){if(metroSrc){try{metroSrc.stop()}catch{}metroSrc.disconnect();metroSrc=null}if(!metro||!playing)return;
 metroSrc=context().createBufferSource();metroSrc.buffer=clickBuffer(data.duration,beatList);metroSrc.loop=true;metroSrc.connect(context().destination);metroSrc.start(when,(offset+data.duration)%data.duration)}
 };button.addEventListener('click',()=>api.playing?api.pause():api.play().catch(e=>{console.error(e);button.textContent='Retry audio'}));return api;
}
function fillList(id,onSelect){
 const el=$(id);el.replaceChildren();tracks.forEach((t,i)=>{
 const b=document.createElement('button');b.type='button';b.dataset.track=i;
 const title=document.createElement('strong');title.textContent=t.title;const artist=document.createElement('small');artist.textContent=t.artist+' · '+t.style;
 b.append(title,artist);b.addEventListener('click',()=>onSelect(i));el.append(b);
 });
}
function selectedList(id,i){by('button',$(id)).forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.track)===i)))}
const ref=t=>t.beats.map(gridTime);
function baseGrid(t,which){
 const beats=ref(t),straight=beats.map((_,i)=>gridTime(i*t.duration/beats.length));
 // Deliberately different, scripted practice grids from measured timing. These are not engine results.
 if(which==='drums')return beats;
 if(which==='straight')return straight;
 if(which==='rb')return straight.map((v,i)=>gridTime(v+.055+(i>=beats.length/2?.07:0)));
 return beats.map((v,i)=>gridTime(v+(i%4===1?.048:i%4===3?-.034:.012)));
}
let choice='rb',mode='compare',shift=0,points=[],beats=[],history=[],zoom=8,metronome=true;
const grid=player('grid',renderGrid);
function save(){history.push({beats:[...beats],points:[...points],shift,choice});if(history.length>60)history.shift()}
function setup(){
 const t=tracks[grid.i];history=[];shift=0;points=[];choice=mode==='compare'?'rb':'drums';beats=baseGrid(t,choice);
 if(mode==='shift'){shift=-80;beats=beats.map(v=>gridTime(v+shift/1000))}
 if(mode==='reset'){const j=Math.floor(beats.length/8)*4;beats=beats.map((v,i)=>gridTime(v+(i>=j?.135:0)))}
 $('task').textContent=mode==='compare'?'Switch between Plain, Drums, RB and Straight while listening. Which click best matches the rhythm?':mode==='shift'?'The entire grid is 80 ms early. Use ◀ / ▶ to shift it until the metronome matches the track.': 'The grid slips halfway through the loop. Find the drift, place the playhead on a transient and click Reset here.';
 $('grid-tip').hidden=mode!=='compare';
 $('offset-tip').hidden=mode!=='shift';
 $('reset-tip').hidden=mode!=='reset';
 const tip=$(mode==='compare'?'grid-tip':mode==='shift'?'offset-tip':'reset-tip');
 tip.getAnimations().forEach(animation=>animation.cancel());
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
  tip.animate([
   {opacity:0,translate:'0 -5px',filter:'brightness(1.65)'},
   {opacity:.85,translate:'0 0',filter:'brightness(1.25)',offset:.55},
   {opacity:1,translate:'0 0',filter:'brightness(1)'}
  ],{duration:480,easing:'cubic-bezier(.2,.7,.25,1)'});
  tip.animate([
   {'--hint-scan':'-15%', '--hint-glow':'.75'},
   {'--hint-scan':'115%', '--hint-glow':'0'}
  ],{duration:560,easing:'ease-out'});
 }
 $('jump-drift').hidden=mode!=='reset';$('grid-feedback').value='';grid.pause();grid.seek(0);updateGrid();
}
function updateGrid(){
 by('[data-choice]').forEach(b=>{b.setAttribute('aria-pressed',String(b.dataset.choice===choice));b.disabled=mode!=='compare'});
 by('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
 $('metro').setAttribute('aria-pressed',String(metronome));$('shift-value').value=(shift>0?'+':'')+shift+' ms';
 $('undo').disabled=!history.length;$('reset-here').disabled=mode==='compare';$('nudge-left').disabled=$('nudge-right').disabled=mode==='compare';
 grid.grid(beats,metronome);renderGrid();
}
function renderGrid(){
 const t=tracks[grid.i],d=grid.data,now=grid.pos;
 if($('grid-title').textContent!==t.title){$('grid-title').textContent=t.title;}const artist=t.artist+' · '+t.style;if($('grid-artist').textContent!==artist)$('grid-artist').textContent=artist;const bpm=t.bpm.toFixed(1)+' <small>BPM</small>';if($('grid-bpm').innerHTML!==bpm)$('grid-bpm').innerHTML=bpm;
 $('grid-time').value=format(now);$('grid-seek').max=d?.duration??t.duration;$('grid-seek').value=now;
 $('wave-loading').hidden=!!d;$('wave-loading').textContent=$('grid-play').disabled?'Loading audio waveform…':'Audio unavailable. Click Play to retry.';
 $('zoom-label').textContent=zoom+' beats';const duration=d?.duration??t.duration,span=Math.min(duration,zoom*60/t.bpm),left=now-span/2;
 drawWave($('grid-wave'),d,left,span,beats,now,points,false,duration);
 drawWave($('grid-overview'),d,0,d?.duration??t.duration,[],now,points,true);
}
async function selectGrid(i){selectedList('grid-tracks',i);const job=grid.select(i);setup();if(await job)prepareScrub(grid.data.buf).catch(console.warn);}
fillList('grid-tracks',selectGrid);selectedList('grid-tracks',0);
by('[data-mode]').forEach(b=>b.addEventListener('click',()=>{mode=b.dataset.mode;setup()}));
by('[data-choice]').forEach(b=>b.addEventListener('click',()=>{save();choice=b.dataset.choice;beats=baseGrid(tracks[grid.i],choice);points=[];shift=0;$('grid-feedback').value='';updateGrid()}));
$('metro').addEventListener('click',()=>{metronome=!metronome;updateGrid()});
function nudge(dir,e){save();const n=dir*(e.shiftKey?1:10);shift+=n;beats=beats.map(t=>gridTime(t+n/1000));points=points.map(t=>gridTime(t+n/1000));$('grid-feedback').value='';updateGrid()}
$('nudge-left').addEventListener('click',e=>nudge(-1,e));$('nudge-right').addEventListener('click',e=>nudge(1,e));
$('reset-here').addEventListener('click',()=>{
 const result=resetGridAt({beats,downbeats:beats.filter((_,i)=>i%4===0),reset_points:points},grid.pos);
 if(!result){$('grid-feedback').value='No grid line here.';return}save();beats=result.beats;points=result.points;$('grid-feedback').value='Grid reset at the playhead.';updateGrid()
});
$('undo').addEventListener('click',()=>{const h=history.pop();if(!h)return;({beats,points,shift,choice}=h);$('grid-feedback').value='';updateGrid()});
$('restart').addEventListener('click',setup);
$('jump-drift').addEventListener('click',()=>{grid.pause();const r=ref(tracks[grid.i]);grid.seek(r[Math.floor(r.length/8)*4]);$('grid-feedback').value='Playhead on the reference transient. Try Reset here.'});
$('check').addEventListener('click',()=>{
 const r=ref(tracks[grid.i]),errors=r.map((v,i)=>Math.abs(v-(beats[i]??(v+1)))*1000),avg=errors.reduce((a,b)=>a+b,0)/r.length,max=Math.max(...errors);
 $('grid-feedback').value=avg<12&&max<30?'Aligned! The grid follows the reference.':('Average error: '+Math.round(avg)+' ms. '+(mode==='compare'?'Try another grid.':mode==='shift'?'Keep nudging and listening.':'Reset at the drift transient.'));
});
const seekInput=$('grid-seek'),overview=$('grid-overview'),wave=$('grid-wave');
let scrub=null;
let scrubModule,scrubNode,scrubBuffer, scrubFrame=0;

function prepareScrub(buffer){
 const audio=context();
 if(!buffer||!audio.audioWorklet)return Promise.resolve(null);
 scrubModule??=audio.audioWorklet.addModule(new URL('./prepdeck-scrub.js?v=1',import.meta.url));
 return scrubModule.then(()=>{
  if(grid.data?.buf!==buffer)return null;
  if(scrubBuffer===buffer)return scrubNode;
  if(scrubNode){scrubNode.disconnect();scrubNode.port.close()}
  scrubNode=new AudioWorkletNode(audio,'prepdeck-waveform-scrub',{outputChannelCount:[1]});
  const level=audio.createGain();
  level.gain.value=trackGain(grid.i);
  scrubNode.connect(level).connect(audio.destination);
  const left=buffer.getChannelData(0),right=buffer.getChannelData(Math.min(1,buffer.numberOfChannels-1));
  const samples=new Float32Array(buffer.length);
  for(let i=0;i<samples.length;i++)samples[i]=(left[i]+right[i])*.5;
  scrubNode.port.postMessage({samples},[samples.buffer]);
  scrubBuffer=buffer;
  return scrubNode;
 });
}

function sendScrub(drag,command,seconds){
 drag.node?.port.postMessage({command,seconds});
}

function beginScrub(event){
 if(!event.isPrimary||event.button!==0||scrub)return;
 const control=event.currentTarget;
 const drag={pointer:event.pointerId,resume:grid.playing,control,x:event.clientX,node:null,moved:false};
 scrub=drag;
 grid.pause();
 drag.start=drag.position=grid.pos;
 if(control===seekInput)return;
 const duration=grid.data?.duration??tracks[grid.i].duration;
 drag.span=control===wave?Math.min(duration,zoom*60/tracks[grid.i].bpm):duration;
 drag.left=control===wave?grid.pos-drag.span/2:0;
 control.setPointerCapture(event.pointerId);
 if(control===overview){seekWave(event);return}
 if(!grid.data)return;
 const audio=context();
 Promise.all([audio.resume(),prepareScrub(grid.data.buf)]).then(([,node])=>{
  if(scrub!==drag||!node)return;
  drag.node=node;
  sendScrub(drag,'start',drag.start);
  sendScrub(drag,'move',drag.position);
 }).catch(console.warn);
}

function endScrub(event){
 const drag=scrub;
 if(event.pointerId!==drag?.pointer)return;
 cancelAnimationFrame(scrubFrame);
 scrubFrame=0;
 scrub=null;
 sendScrub(drag,'stop');
 if(drag.control===wave){
  const rect=wave.getBoundingClientRect();
  const clickPosition=drag.left+(event.clientX-rect.left)/rect.width*drag.span;
  grid.seek(!drag.moved&&event.type==='pointerup'?clickPosition:drag.position);
 }
 if(drag.resume)grid.play().catch(console.error);
}

function seekWave(event){
 const drag=scrub;
 const rect=drag.control.getBoundingClientRect();
 if(drag.control===overview){
  grid.seek((event.clientX-rect.left)/rect.width*drag.span);
  return;
 }
 if(!drag.moved&&Math.abs(event.clientX-drag.x)<2)return;
 drag.moved=true;
 const duration=grid.data?.duration??tracks[grid.i].duration;
 drag.position=clamp(drag.start-(event.clientX-drag.x)/rect.width*drag.span,0,Math.max(0,duration-.001));
 sendScrub(drag,'move',drag.position);
 if(!scrubFrame)scrubFrame=requestAnimationFrame(()=>{
  scrubFrame=0;
  if(scrub===drag)grid.seek(drag.position);
 });
}

for(const control of [seekInput,overview,wave]){
 control.addEventListener('pointerdown',beginScrub);
 control.addEventListener('lostpointercapture',endScrub);
}
window.addEventListener('pointerup',endScrub);
window.addEventListener('pointercancel',endScrub);
for(const canvas of [overview,wave]){
 canvas.addEventListener('pointermove',event=>{
  if(scrub?.pointer===event.pointerId&&canvas.hasPointerCapture(event.pointerId))seekWave(event);
 });
}
seekInput.addEventListener('input',event=>grid.seek(Number(event.currentTarget.value)));
function clickSeek(canvas,player){
 canvas.addEventListener('click',event=>{
  const rect=canvas.getBoundingClientRect();
  const duration=player.data?.duration??tracks[player.i].duration;
  player.seek((event.clientX-rect.left)/rect.width*duration);
 });
}
$('zoom-in').addEventListener('click',()=>{zoom=Math.max(2,zoom/2);renderGrid()});$('zoom-out').addEventListener('click',()=>{zoom=Math.min(32,zoom*2);renderGrid()});
const groups={Genre:['Jazz','Hip-hop','Funk','Electronic','House'],Character:['Groovy','Mellow','Warm','Driving','Danceable'],Sound:['Instrumental','Vocals','Live drums','Synths']};
const states=tracks.map(t=>({tags:new Set(t.tags),energy:t.energy,approved:false}));
const tags=player('tag',renderTagWave);
function renderTagWave(){
 const t=tracks[tags.i];if($('tag-title').textContent!==t.title)$('tag-title').textContent=t.title;const artist=t.artist+' · '+t.style;if($('tag-artist').textContent!==artist)$('tag-artist').textContent=artist;
 drawWave($('tag-wave'),tags.data,0,tags.data?.duration??t.duration,[],tags.pos,[],true)
}
function tagButton(label,pressed,handler){const b=document.createElement('button');b.textContent=label;b.setAttribute('aria-pressed',String(pressed));b.addEventListener('click',handler);return b}
function renderTags(){
 const s=states[tags.i],picked=$('selected-tags'),levels=$('energy'),groupsEl=$('tag-groups');picked.replaceChildren();levels.replaceChildren();groupsEl.replaceChildren();
 for(const tag of s.tags)picked.append(tagButton('#'+tag+' ×',true,()=>{s.tags.delete(tag);s.approved=false;renderTags()}));
 if(!s.tags.size)picked.textContent='No tags selected';
 for(let i=0;i<=5;i++)levels.append(tagButton(String(i),s.energy===i,()=>{s.energy=i;s.approved=false;renderTags()}));
 for(const [name,items] of Object.entries(groups)){const title=document.createElement('p');title.className='muted small';title.textContent=name;const list=document.createElement('div');list.className='chips';for(const tag of items)list.append(tagButton('#'+tag,s.tags.has(tag),()=>{s.tags.has(tag)?s.tags.delete(tag):s.tags.add(tag);s.approved=false;renderTags()}));groupsEl.append(title,list)}
 $('tag-save').textContent=s.approved?'✓ Approved → Next':'OK → Next';selectedList('tag-tracks',tags.i);renderTagWave();
}
async function selectTags(i){const job=tags.select(i);$('tag-feedback').value='';renderTags();await job;renderTags()}
fillList('tag-tracks',selectTags);
$('tag-restore').addEventListener('click',()=>{const t=tracks[tags.i];states[tags.i]={tags:new Set(t.tags),energy:t.energy,approved:false};$('tag-feedback').value='Suggestions restored.';renderTags()});
$('tag-save').addEventListener('click',()=>{states[tags.i].approved=true;const count=states.filter(x=>x.approved).length;const next=states.findIndex((s,i)=>i!==tags.i&&!s.approved);if(next>=0)selectTags(next);else renderTags();$('tag-feedback').value=count===tracks.length?'All three tracks reviewed.':count+' of 3 reviewed. Next track selected.'});
clickSeek($('tag-wave'),tags);
for(const t of tracks){const li=document.createElement('li'),a=document.createElement('a'),l=document.createElement('a');a.textContent=t.title+' — '+t.artist;a.href=t.source;l.textContent=t.license;l.href=t.licenseUrl;li.append(a,' · ',l,t.title==='Electro House Loop'?' · excerpt looped for practice; playback gain reduced by 7 dB.':' · excerpt looped for practice; audio otherwise unchanged.');$('credits').append(li)}
new ResizeObserver(renderGrid).observe($('grid-wave'));new ResizeObserver(renderTagWave).observe($('tag-wave'));
setup();selectGrid(0);selectTags(0);
