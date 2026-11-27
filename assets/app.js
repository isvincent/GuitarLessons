'use strict';

const $ = id => document.getElementById(id);
const iconPaths = {
  music:'<path d="M9 18V5l12-2v13M9 9l12-2"/><ellipse cx="6" cy="18" rx="3" ry="2"/><ellipse cx="18" cy="16" rx="3" ry="2"/>',
  sound:'<path d="M11 4 6 8H3v8h3l5 4zM15 9a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12"/>',
  pause:'<path d="M9 5v14m6-14v14" stroke-width="3"/>',
  mic:'<rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0m-7 7v3m-3 0h6"/>',
  mute:'<path d="M11 4 6 8H3v8h3l5 4zM16 9l5 6m0-6-5 6"/>',
  cube:'<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Zm0 9 8-4.5M12 12 4 7.5M12 12v9"/>',
  wave:'<path d="M3 10v4m4-7v10m5-14v18m5-14v10m4-7v4"/>',
  cursor:'<path d="m5 3 14 10-7 1-4 6z"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  minus:'<path d="M5 12h14"/>',
  reset:'<path d="M3 10a9 9 0 1 1 2 7M3 5v5h5"/>',
  play:'<path d="m8 5 12 7-12 7z" fill="currentColor" stroke="none"/>'
};
const icon = name => '<svg viewBox="0 0 24 24" aria-hidden="true">'+iconPaths[name]+'</svg>';
document.querySelectorAll('[data-icon]').forEach(node => node.innerHTML=icon(node.dataset.icon));

const tuning = [40,45,50,55,59,64];
const notes = ['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];
const midiHz=midi=>440*Math.pow(2,(midi-69)/12);
const hzMidi=hz=>69+12*Math.log2(hz/440);
const noteName = midi => notes[midi%12]+(Math.floor(midi/12)-1);
const chordData = {
  C:  {name:'C 大和弦', tones:'C・E・G', positions:[-1,3,2,0,1,0], fingers:[0,3,2,0,1,0], hint:'從第 5 弦刷到第 1 弦。第 6 弦標記 ×，這次略過。'},
  G:  {name:'G 大和弦', tones:'G・B・D', positions:[3,2,0,0,0,3], fingers:[2,1,0,0,0,3], hint:'六弦都彈。先按第 6 弦與第 5 弦，再放上第 1 弦的指位。'},
  Am: {name:'A 小和弦', tones:'A・C・E', positions:[-1,0,2,2,1,0], fingers:[0,0,2,3,1,0], hint:'保留第 2 弦第 1 格，試試從 C 和弦換到 Am。'},
  Em: {name:'E 小和弦', tones:'E・G・B', positions:[0,2,2,0,0,0], fingers:[0,2,3,0,0,0], hint:'只要按第 5、4 弦的第 2 格，就能刷響全部六弦。'},
  D:  {name:'D 大和弦', tones:'D・F♯・A', positions:[-1,-1,0,2,3,2], fingers:[0,0,0,1,3,2], hint:'從第 4 弦開始刷。注意第 3、2、1 弦上的三角形指位。'},
  E:  {name:'E 大和弦', tones:'E・G♯・B', positions:[0,2,2,1,0,0], fingers:[0,2,3,1,0,0], hint:'從 Em 加按第 3 弦第 1 格，聽聽大、小和弦的音色差異。'}
};
const chordGroups = {
  basics:['C','G','Am','Em','D','E','A','Dm','Asus2','Dsus2','Cadd9','G/B'],
  color:['A7','B7','C7','D7','E7','G7','Am7','Dm7','Em7','Amaj7','Cmaj7','Dsus4'],
  barre:['F','Fm','F♯m','B','Bm','B♭','Cm','Gm','A♭','C♯m','D♯m','Fmaj7']
};

const addedChords = {
  A:     ['A 大和弦','A・C♯・E',[-1,0,2,2,2,0],[0,0,1,2,3,0],'第 4、3、2 弦都按第 2 格。從第 5 弦刷起。'],
  Dm:    ['D 小和弦','D・F・A',[-1,-1,0,2,3,1],[0,0,0,2,3,1],'從第 4 弦刷起。第 1 弦改按第 1 格，聽聽與 D 的差別。'],
  Asus2: ['A 掛二和弦','A・B・E',[-1,0,2,2,0,0],[0,0,1,2,0,0],'保留 A 和弦的第 4、3 弦指位，放開第 2 弦。'],
  Dsus2: ['D 掛二和弦','D・E・A',[-1,-1,0,2,3,0],[0,0,0,1,3,0],'從 D 放開第 1 弦，讓空弦 E 加進來。'],
  Cadd9: ['C 加九和弦','C・E・G・D',[-1,3,2,0,3,3],[0,2,1,0,3,4],'由第 5 弦下刷。第 2、1 弦同在第 3 格。'],
  'G/B': ['G 大和弦／B 低音','G・B・D',[-1,2,0,0,0,3],[0,1,0,0,0,3],'由第 5 弦下刷，讓 B 成為最低音。'],
  A7:    ['A 屬七和弦','A・C♯・E・G',[-1,0,2,0,2,0],[0,0,2,0,3,0],'放開第 3 弦，聽空弦 G 如何改變 A 和弦。'],
  B7:    ['B 屬七和弦','B・D♯・F♯・A',[-1,2,1,2,0,2],[0,2,1,3,0,4],'以第 5 弦為低音。先固定第 4 弦第 1 格，再放其他手指。'],
  C7:    ['C 屬七和弦','C・E・G・B♭',[-1,3,2,3,1,0],[0,3,2,4,1,0],'在 C 上用小指加按第 3 弦第 3 格。這個常用指法省略五度音 G。'],
  D7:    ['D 屬七和弦','D・F♯・A・C',[-1,-1,0,2,1,2],[0,0,0,2,1,3],'從第 4 弦刷起，先找出第 2 弦第 1 格的 C。'],
  E7:    ['E 屬七和弦','E・G♯・B・D',[0,2,0,1,0,0],[0,2,0,1,0,0],'放開 E 和弦的第 4 弦，就會多出空弦 D。'],
  G7:    ['G 屬七和弦','G・B・D・F',[3,2,0,0,0,1],[3,2,0,0,0,1],'第 1 弦按第 1 格，聽聽 F 帶來的張力。'],
  Am7:   ['A 小七和弦','A・C・E・G',[-1,0,2,0,1,0],[0,0,2,0,1,0],'從 Am 放開第 3 弦，由第 5 弦開始刷。'],
  Dm7:   ['D 小七和弦','D・F・A・C',[-1,-1,0,2,1,1],[0,0,0,2,1,1],'食指橫按第 2、1 弦，第 3 弦按第 2 格。',[1,4,5]],
  Em7:   ['E 小七和弦','E・G・B・D',[0,2,0,0,0,0],[0,2,0,0,0,0],'保留第 5 弦第 2 格，讓第 4 弦發出 D。'],
  Amaj7: ['A 大七和弦','A・C♯・E・G♯',[-1,0,2,1,2,0],[0,0,2,1,3,0],'第 3 弦按第 1 格。由第 5 弦開始刷。'],
  Cmaj7: ['C 大七和弦','C・E・G・B',[-1,3,2,0,0,0],[0,3,2,0,0,0],'從 C 放開第 2 弦，試聽空弦 B。'],
  Dsus4: ['D 掛四和弦','D・G・A',[-1,-1,0,2,3,3],[0,0,0,1,3,4],'在 D 和弦上加按第 1 弦第 3 格，試著再回到 D。'],
  F:     ['F 大和弦','F・A・C',[1,3,3,2,1,1],[1,3,4,2,1,1],'食指橫按第 1 格的六條弦，再逐弦檢查是否清楚。',[1,0,5]],
  Fm:    ['F 小和弦','F・A♭・C',[1,3,3,1,1,1],[1,3,4,1,1,1],'保留第 1 格的橫按，放開 F 和弦的中指。',[1,0,5]],
  'F♯m': ['F♯ 小和弦','F♯・A・C♯',[2,4,4,2,2,2],[1,3,4,1,1,1],'把 Fm 的形狀整組移到第 2 格。',[2,0,5]],
  B:     ['B 大和弦','B・D♯・F♯',[-1,2,4,4,4,2],[0,1,2,3,4,1],'食指從第 5 弦橫按到第 1 弦，第 6 弦略過。',[2,1,5]],
  Bm:    ['B 小和弦','B・D・F♯',[-1,2,4,4,3,2],[0,1,3,4,2,1],'食指橫按第 2 格的第 5 至第 1 弦，第 2 弦另按第 3 格。',[2,1,5]],
  'B♭':  ['B♭ 大和弦','B♭・D・F',[-1,1,3,3,3,1],[0,1,2,3,4,1],'將 B 大和弦的指法往琴頭方向移一格。',[1,1,5]],
  Cm:    ['C 小和弦','C・E♭・G',[-1,3,5,5,4,3],[0,1,3,4,2,1],'將 Bm 的指法往琴身方向移一格，由第 5 弦開始刷。',[3,1,5]],
  Gm:    ['G 小和弦','G・B♭・D',[3,5,5,3,3,3],[1,3,4,1,1,1],'將 Fm 的形狀移到第 3 格，先彈最粗與最細兩條弦。',[3,0,5]],
  'A♭':  ['A♭ 大和弦','A♭・C・E♭',[4,6,6,5,4,4],[1,3,4,2,1,1],'以第 4 格作為橫按起點，對照指法圖左側的格數。',[4,0,5]],
  'C♯m': ['C♯ 小和弦','C♯・E・G♯',[-1,4,6,6,5,4],[0,1,3,4,2,1],'以第 4 格作為橫按起點，第 6 弦略過。',[4,1,5]],
  'D♯m': ['D♯ 小和弦','D♯・F♯・A♯',[-1,6,8,8,7,6],[0,1,3,4,2,1],'以第 6 格作為橫按起點，第 6 弦略過。',[6,1,5]],
  Fmaj7: ['F 大七和弦','F・A・C・E',[-1,-1,3,2,1,0],[0,0,3,2,1,0],'從第 4 弦刷起，讓最細的空弦 E 保持響亮。']
};

for(const [symbol,[name,tones,positions,fingers,hint,barre]] of Object.entries(addedChords)){
  chordData[symbol]={name,tones,positions,fingers,hint,barre};
}

const partData = [
  {name:'琴頭與弦鈕',position:[.36,4.04,.48],detail:'轉動弦鈕會改變琴弦張力，讓音高變高或變低。標準調弦由粗弦到細弦依序為 E、A、D、G、B、E。'},
  {name:'上弦枕',position:[-.27,3.55,.49],detail:'位於琴頭與指板交界，固定琴弦的間距。彈空弦時，琴弦在上弦枕與琴橋的下弦枕之間振動。'},
  {name:'指板與琴格',position:[.32,2.05,.51],detail:'在琴格內按弦，指尖靠近朝琴橋方向的那條金屬格線，可以讓音更清楚。按弦也會縮短振動弦長。每往琴身移一格就提高半音。'},
  {name:'音孔',position:[-.40,-.27,.34],detail:'音孔讓箱內空氣的振動與外部空氣耦合，影響木吉他的聲音。面板也會振動並向外輻射聲音。'},
  {name:'琴橋',position:[-.53,-1.81,.37],detail:'琴橋固定琴弦的另一端，並把琴弦振動傳到面板。琴橋上的淺色細條是下弦枕。'},
  {name:'共鳴箱',position:[.94,-2.29,.33],detail:'琴身面板、背板、側板及箱內空氣共同影響音量和音色，這也是木吉他能直接發聲的原因。'}
];
const questions = [
  {ask:'依標準調弦，最粗的第 6 弦空弦音是什麼？',options:['A2','E2','E4'],answer:1,explain:'第 6 弦是最低音的 E2，第 1 弦則是較高的 E4。'},
  {ask:'同一條弦從第 1 格移到第 2 格，音高有什麼變化？',options:['下降半音','上升全音','上升半音'],answer:2,explain:'吉他相鄰琴格相差半音，往琴身方向移動時，振動弦長縮短，音高提高。'},
  {ask:'依照教材的 C 大和弦指法，下刷時從哪一條弦開始？',options:['第 5 弦','第 6 弦','第 4 弦'],answer:0,explain:'常用的 C 開放和弦從第 5 弦下刷。指法圖上第 6 弦的 × 表示略過。'}
];

let activeChord='C', activePart=0, mode='chords', rangeStart=0, lastPlayed=null;
const groupChoice={basics:'C',color:'A7',barre:'F'};
let view=null, answerIndex=0, quizScore=0, quizLocked=false;
let soundSetting='auto', audio=null, master=null;
const noteBuffers=new Map();
const storageKey='guitar-practice-room-v1';
let progress={rounds:0,best:0};

try {
  const prior=JSON.parse(localStorage.getItem(storageKey));
  if (Number.isInteger(prior?.rounds) && prior.rounds>=0 && Number.isInteger(prior.best) && prior.best>=0 && prior.best<=questions.length) progress=prior;
} catch {}

function showProgress(){
  const summary=progress.rounds?'已完成 '+progress.rounds+' 次　最高 '+progress.best+' / '+questions.length+' 題':'測驗紀錄尚未建立';
  $('progress').textContent=summary;
  $('quiz-stats').textContent=progress.rounds?'最高 '+progress.best+' / '+questions.length+' 題':'共 '+questions.length+' 題';
}

function setSoundLabel(){
  const enabled=soundSetting==='on';
  $('sound').setAttribute('aria-pressed',enabled);
  $('sound').querySelector('.ico').innerHTML=icon(enabled?'sound':'mute');
  $('sound-label').textContent=enabled?'音效開啟':soundSetting==='mute'?'音效關閉':'開啟音效';
}
function ensureAudio(){
  const Audio=window.AudioContext||window.webkitAudioContext;
  if (!Audio) throw Error('Web Audio unavailable');
  if (!audio){
    audio=new Audio();
    master=audio.createGain();
    master.gain.value=.78;
    const limiter=audio.createDynamicsCompressor();
    limiter.threshold.value=-15;
    limiter.ratio.value=4;
    master.connect(limiter).connect(audio.destination);
  }
}
async function readyAudio(){
  ensureAudio();
  if(audio.state!=='running') await audio.resume();
  if(soundSetting==='mute') return false;
  soundSetting='on';
  master.gain.setTargetAtTime(.78,audio.currentTime,.012);
  setSoundLabel();
  return true;
}
$('sound').addEventListener('click', async()=>{
  if(soundSetting==='on'){
    soundSetting='mute';
    master.gain.setTargetAtTime(0,audio.currentTime,.012);
    setSoundLabel();
    return;
  }
  soundSetting='auto';
  try { await readyAudio(); }
  catch { $('sound-label').textContent='音效無法開啟'; }
});

const voices = {
  steel: {label:'鋼弦木吉他',partials:[1,.46,.28,.18,.095,.073,.04,.026,.018],decay:2.25,damping:.75,pick:.075,attack:.005,seconds:1.85},
  nylon: {label:'尼龍古典吉他',partials:[1,.25,.13,.07,.027,.014],decay:2.65,damping:1.35,pick:.018,attack:.008,seconds:1.75},
  clean: {label:'乾淨電吉他',partials:[1,.42,.33,.13,.15,.06,.08,.032,.037],decay:1.53,damping:.46,pick:.045,attack:.003,seconds:2.30},
  drive: {label:'過載電吉他',partials:[1,.51,.42,.31,.16,.13,.08,.065,.043],decay:1.85,damping:.46,pick:.036,attack:.004,seconds:2.10,drive:2.8},
  twelve: {label:'十二弦木吉他',partials:[1,.41,.28,.18,.12,.073,.062,.044,.028],decay:2.08,damping:.77,pick:.056,attack:.005,seconds:2.06,double:true},
  muted: {label:'掌根悶音',partials:[1,.52,.21,.12,.046,.022],decay:14.8,damping:4.60,pick:.10,attack:.002,seconds:.54}
};
let selectedVoice='steel';
try {
  const savedVoice=localStorage.getItem('guitar-practice-voice-v1');
  if(Object.hasOwn(voices,savedVoice)) selectedVoice=savedVoice;
} catch {}
for(const [value,{label}] of Object.entries(voices)) $('voice').append(new Option(label,value));
$('voice').value=selectedVoice;
$('voice').addEventListener('change',()=>{
  selectedVoice=$('voice').value;
  try{localStorage.setItem('guitar-practice-voice-v1',selectedVoice);}catch{}
});

function addHarmonics(samples,rate,frequency,profile,strength=1){
  profile.partials.forEach((amplitude,index)=>{
    const harmonic=index+1;
    const step=2*Math.PI*frequency*harmonic*Math.sqrt(1+.000035*index*index)/rate;
    const cos=Math.cos(step),sin=Math.sin(step);
    const decay=Math.exp(-(profile.decay+index*profile.damping)/rate);
    let wave=Math.sin(index*.17), phase=Math.cos(index*.17), level=amplitude*.39*strength;
    for(let i=0;i<samples.length;i++){
      samples[i]+=wave*level;
      const next=wave*cos+phase*sin;
      phase=phase*cos-wave*sin;
      wave=next;
      level*=decay;
    }
  });
}
function makeNote(midi,voice=selectedVoice,string=-1){
  const profile=voices[voice];
  const doubled=profile.double&&string>=0;
  const octave=doubled&&string<4;
  const cacheKey=voice+':'+midi+(doubled?(octave?':octave':':unison'):'');
  if(noteBuffers.has(cacheKey)) return noteBuffers.get(cacheKey);
  const rate=audio.sampleRate;
  const buffer=audio.createBuffer(1,Math.round(rate*profile.seconds),rate);
  const samples=buffer.getChannelData(0);
  const frequency=midiHz(midi);
  addHarmonics(samples,rate,frequency,profile);
  if(doubled) addHarmonics(samples,rate,frequency*(octave?2:1)*1.0028,profile,.39);
  let noise=midi*179;
  for(let i=0;i<samples.length;i++){
    noise=(Math.imul(noise,1664525)+1013904223)>>>0;
    const attack=Math.min(1,i/(rate*profile.attack));
    const tail=Math.min(1,(samples.length-i)/(rate*.09));
    const sample=samples[i]+(noise/2147483648-1)*profile.pick*Math.exp(-i/(rate*.012));
    samples[i]=(profile.drive?Math.tanh(sample*profile.drive)*.58:sample)*attack*tail;
  }
  // Bound memory if students try every note in every voice.
  if(noteBuffers.size>=96) noteBuffers.delete(noteBuffers.keys().next().value);
  noteBuffers.set(cacheKey,buffer);
  return buffer;
}
function soundNote(buffer,time,volume,length){
  const source=audio.createBufferSource();
  const gain=audio.createGain();
  source.buffer=buffer;
  gain.gain.value=volume;
  if(length!==undefined){
    const release=Math.min(.065,length*.4);
    gain.gain.setValueAtTime(volume,time+length-release);
    gain.gain.linearRampToValueAtTime(0,time+length);
  }
  source.connect(gain).connect(master);
  source.onended=()=>{source.disconnect();gain.disconnect();};
  source.start(time);
  if(length!==undefined) source.stop(time+length+.004);
  return source;
}

let noteTimer=0;
let playbackId=0;
function showNote(string,fret){
  const name=noteName(tuning[string]+fret);
  lastPlayed={string,fret};
  $('last-note').textContent='第 '+(6-string)+' 弦・'+(fret?fret+' 格':'空弦')+'・'+name;
  syncFretboard();
  view?.pulse(string,fret);
  clearTimeout(noteTimer);
  noteTimer=setTimeout(()=>{
    lastPlayed=null;
    syncFretboard();
  },870);
}
async function playSequence(events, gap=0, volume=.69){
  if(!events.length) return;
  const id=++playbackId;
  const voice=selectedVoice;
  const started=performance.now();
  events.forEach(([string,fret],index)=>{
    if(index===0) showNote(string,fret);
    else setTimeout(()=>{if(id===playbackId) showNote(string,fret);},gap*index*1000);
  });
  if(soundSetting==='mute') return;
  try{
    if(!await readyAudio()||id!==playbackId) return;
    const buffers=events.map(([string,fret])=>makeNote(tuning[string]+fret,voice,string));
    const elapsed=(performance.now()-started)/1000;
    const start=audio.currentTime+Math.max(.018,.034-elapsed);
    pauseTunerForSound((buffers.length-1)*gap+voices[voice].seconds);
    buffers.forEach((buffer,index)=>soundNote(buffer,start+index*gap,volume));
  }catch{ $('sound-label').textContent='音效無法開啟'; }
}
function pluck(string,fret){
  if(fret<0){
    playbackId++;
    $('last-note').textContent='第 '+(6-string)+' 弦・略過';
    return;
  }
  playSequence([[string,fret]]);
}
function playChord(gap){
  const events=chordData[activeChord].positions.map((fret,string)=>[string,fret]).filter(([,fret])=>fret>=0);
  playSequence(events,gap,gap>.1?.58:.34);
}
$('strum').addEventListener('click',()=>playChord(.043));
$('arpeggio').addEventListener('click',()=>playChord(.24));

function diagramMarkup(chord){
  const x=s=>24+s*24;
  const y=f=>33+f*25;
  const firstFret=Math.max(1,chord.barre?.[0]??1);
  const row=f=>y(f-firstFret+1)-12.5;
  const grid=[0,1,2,3,4].map(f=>'<line x1="24" y1="'+y(f)+'" x2="144" y2="'+y(f)+'" stroke="#9c8eb7" stroke-width="'+(f===0&&firstFret===1?3:1)+'"/>');
  const strings=chord.positions.map((_,s)=>'<line x1="'+x(s)+'" x2="'+x(s)+'" y1="33" y2="133" stroke="#a59bb9" stroke-width="1.2"/>');
  const fretLabel=firstFret>1?'<text x="12" y="'+row(firstFret)+'" dominant-baseline="central" text-anchor="end" fill="#5e566d" font-size="10">'+firstFret+'</text>':'';
  const barre=chord.barre?'<line x1="'+x(chord.barre[1])+'" x2="'+x(chord.barre[2])+'" y1="'+row(chord.barre[0])+'" y2="'+row(chord.barre[0])+'" stroke="#6037c7" stroke-width="10" stroke-linecap="round"/>':'';
  const positions=chord.positions.map((f,s)=>{
    const column=x(s);
    let indicator='';
    if(f<0) indicator='<text x="'+column+'" y="22" text-anchor="middle" fill="#7c647f" font-size="17">×</text>';
    if(f===0) indicator='<circle cx="'+column+'" cy="17" r="4" fill="none" stroke="#6143a2" stroke-width="1.7"/>';
    if(f>0) indicator='<circle cx="'+column+'" cy="'+row(f)+'" r="8.4" fill="#6037c7"/><text x="'+column+'" y="'+row(f)+'" text-anchor="middle" dominant-baseline="central" fill="white" font-size="10" font-weight="800">'+chord.fingers[s]+'</text>';
    return indicator+'<text x="'+column+'" y="152" text-anchor="middle" fill="#5e566d" font-size="11" font-weight="750">'+(6-s)+'</text>';
  });
  return '<g>'+grid.join('')+strings.join('')+fretLabel+barre+positions.join('')+'</g>';
}
function setChord(name){
  activeChord=name;
  groupChoice[$('chord-group').value]=name;
  const chord=chordData[name];
  $('chord-big').textContent=name;
  $('chord-title').textContent=chord.name;
  $('chord-tones').textContent='組成音 '+chord.tones;
  $('chord-hint').textContent=chord.hint;
  const barre=chord.barre?'，第 '+chord.barre[0]+' 格橫按第 '+(6-chord.barre[1])+' 至第 '+(6-chord.barre[2])+' 弦':'';
  $('diagram').setAttribute('aria-label',name+' 和弦指法，第 6 弦到第 1 弦依序 '+chord.positions.map(f=>f<0?'略過':f===0?'空弦':f+' 格').join('、')+barre);
  $('diagram').innerHTML=diagramMarkup(chord);
  document.querySelectorAll('[data-chord]').forEach(button=>button.setAttribute('aria-pressed',button.dataset.chord===name));
  const nextRange=Math.min(...chord.positions.filter(fret=>fret>0))>=6?6:0;
  if(nextRange!==rangeStart){rangeStart=nextRange;drawFretboard();}
  else syncFretboard();
  view?.sync();
}
function drawChordGroup(){
  const group=$('chord-group').value;
  $('chord-picker').replaceChildren(...chordGroups[group].map(name=>{
    const button=document.createElement('button');
    button.type='button';
    button.className='choice';
    button.dataset.chord=name;
    button.textContent=name;
    button.addEventListener('click',()=>setChord(name));
    return button;
  }));
  setChord(groupChoice[group]);
}
$('chord-group').addEventListener('change',drawChordGroup);

function setPart(index){
  activePart=index;
  const part=partData[index];
  $('part-detail').innerHTML='<strong>'+part.name+'</strong>'+part.detail;
  document.querySelectorAll('[data-part]').forEach(button=>button.setAttribute('aria-pressed',Number(button.dataset.part)===index));
  view?.sync();
}
partData.forEach((part,index)=>{
  const button=document.createElement('button');
  button.type='button';
  button.dataset.part=index;
  button.textContent=part.name;
  button.addEventListener('click',()=>setPart(index));
  $('part-list').append(button);
});

function drawFretboard(){
  const grid=$('fret-grid');
  grid.innerHTML='<span class="fret-number">琴格</span>'+tuning.map((midi,s)=>'<span class="string-label">'+(6-s)+' 弦<br>'+noteName(midi)+'</span>').join('');
  const last=rangeStart===0?5:12;
  for(let fret=rangeStart;fret<=last;fret++){
    const label=document.createElement('span');
    label.className='fret-number';
    label.textContent=fret===0?'空弦':fret+' 格';
    grid.append(label);
    tuning.forEach((midi,string)=>{
      const button=document.createElement('button');
      button.type='button';
      button.className='fret-cell';
      button.dataset.fret=fret;
      button.dataset.string=string;
      const note=noteName(midi+fret);
      button.setAttribute('aria-label','第 '+(6-string)+' 弦，'+(fret?fret+' 格':'空弦')+'，'+note);
      button.innerHTML='<span>'+note+'</span>';
      button.addEventListener('click',()=>pluck(string,fret));
      grid.append(button);
    });
  }
  $('frets-low').setAttribute('aria-pressed',rangeStart===0);
  $('frets-high').setAttribute('aria-pressed',rangeStart===6);
  syncFretboard();
}
function syncFretboard(){
  document.querySelectorAll('.fret-cell').forEach(button=>{
    const string=Number(button.dataset.string), fret=Number(button.dataset.fret);
    button.classList.toggle('target',mode==='chords'&&chordData[activeChord].positions[string]===fret);
    const highlight=mode==='song'?(songPlayer.fret??lastPlayed):lastPlayed;
    button.classList.toggle('active',highlight?.string===string&&highlight?.fret===fret);
  });
}
$('frets-low').addEventListener('click',()=>{rangeStart=0;drawFretboard();});
$('frets-high').addEventListener('click',()=>{rangeStart=6;drawFretboard();});

function handleQuiz(){
  quizLocked=false;
  showProgress();
  $('quiz-next').hidden=true;
  $('quiz-feedback').hidden=true;
  $('quiz-options').replaceChildren();
  if(answerIndex===questions.length){
    $('quiz-title').textContent='測驗完成';
    $('quiz-question').textContent='答對 '+quizScore+' / '+questions.length+' 題';
    $('quiz-feedback').textContent=quizScore===questions.length?'你已掌握空弦、半音和 C 和弦的刷弦範圍。':'可以回到和弦或指板再試一次，接著重新測驗。';
    $('quiz-feedback').hidden=false;
    $('quiz-next').textContent='再挑戰一次';
    $('quiz-next').hidden=false;
    return;
  }
  const item=questions[answerIndex];
  $('quiz-title').textContent='小測驗 · 第 '+(answerIndex+1)+' 題';
  $('quiz-question').textContent=item.ask;
  item.options.forEach((option,index)=>{
    const button=document.createElement('button');
    button.type='button';
    button.textContent=option;
    button.addEventListener('click',()=>{
      if(quizLocked) return;
      quizLocked=true;
      const correct=index===item.answer;
      if(correct) quizScore++;
      for(const [i,choice] of [...$('quiz-options').children].entries()){
        choice.disabled=true;
        if(i===item.answer) choice.classList.add('correct');
        else if(i===index) choice.classList.add('incorrect');
      }
      $('quiz-feedback').innerHTML='<strong>'+(correct?'答對了':'正解是 '+item.options[item.answer])+'</strong>'+item.explain;
      $('quiz-feedback').hidden=false;
      $('quiz-next').textContent=answerIndex===questions.length-1?'查看成績':'下一題';
      $('quiz-next').hidden=false;
      $('quiz-next').focus();
    });
    $('quiz-options').append(button);
  });
}
$('quiz-next').addEventListener('click',()=>{
  if(answerIndex===questions.length){answerIndex=0;quizScore=0;}
  else if(quizLocked){
    answerIndex++;
    if(answerIndex===questions.length){
      progress={rounds:progress.rounds+1,best:Math.max(quizScore,progress.best)};
      try{localStorage.setItem(storageKey,JSON.stringify(progress));}catch{}
    }
  }
  handleQuiz();
  ($('quiz-options').firstElementChild||$('quiz-next')).focus();
});
const guitarTunings={standard:tuning,dropD:[38,...tuning.slice(1)]};
const tuner={
  tuning:'standard',mode:'auto',string:0,view:'idle',request:0,stream:null,
  source:null,analyser:null,loop:0,samples:null,detector:null,tones:[],lastPitch:0,
  reference:null,referenceUntil:0,lastFrame:0,referenceStatus:false
};
const centsBetween=(hz,target)=>1200*Math.log2(hz/target);
const formatter=hz=>hz.toFixed(2)+' Hz';
const closestString=(midi,targets)=>targets.reduce((closest,target,i)=>Math.abs(target-midi)<Math.abs(targets[closest]-midi)?i:closest,0);

function buildPitchDetector(length,rate){
  // Cumulative-mean-normalized difference with a sub-sample estimate (YIN).
  const step=Math.max(1,Math.floor(rate/11000));
  const sampleRate=rate/step;
  const reduced=new Float32Array(Math.floor(length/step));
  const maxLag=Math.ceil(sampleRate/53);
  const minLag=Math.max(2,Math.floor(sampleRate/430));
  const windowSize=reduced.length-maxLag;
  const differences=new Float32Array(maxLag+1);
  if(windowSize<maxLag) return ()=>null;
  return raw=>{
    let total=0,power=0;
    for(let i=0;i<reduced.length;i++){
      let sum=0;
      for(let j=0;j<step;j++) sum+=raw[i*step+j];
      const sample=sum/step;
      reduced[i]=sample;
      total+=sample;
      power+=sample*sample;
    }
    const dc=total/reduced.length;
    const deviation=Math.sqrt(Math.max(0,power/reduced.length-dc*dc));
    if(deviation<.0025) return null;

    let cumulative=0;
    differences[0]=1;
    for(let lag=1;lag<=maxLag;lag++){
      let difference=0;
      for(let i=0;i<windowSize;i++){
        const delta=reduced[i]-reduced[i+lag];
        difference+=delta*delta;
      }
      cumulative+=difference;
      differences[lag]=cumulative>0?difference*lag/cumulative:1;
    }
    let candidate=minLag;
    for(;candidate<maxLag-1;candidate++){
      if(differences[candidate]>=.20) continue;
      while(candidate<maxLag-1&&differences[candidate+1]<differences[candidate]) candidate++;
      const prev=differences[candidate-1],current=differences[candidate],next=differences[candidate+1];
      const curve=prev-2*current+next;
      const adjusted=candidate+(curve>0?Math.max(-.5,Math.min(.5,.5*(prev-next)/curve)):0);
      const hz=sampleRate/adjusted;
      if(hz>=53&&hz<=440) return hz;
      break;
    }
    return null;
  };
}

function setTunerTarget(){
  const targets=guitarTunings[tuner.tuning];
  const midi=targets[tuner.string];
  $('tuner-target').textContent=noteName(midi);
  $('tuner-target-hz').textContent=formatter(midiHz(midi));
  [...$('tuner-strings').children].forEach((button,i)=>button.setAttribute('aria-pressed',i===tuner.string));
}
function clearTunerReading(label='等待撥弦'){
  $('tuner-current').textContent='—';
  $('tuner-current-hz').textContent='— Hz';
  $('tuner-needle').hidden=true;
  $('tuner-meter').removeAttribute('data-tone');
  $('tuner-feedback').textContent=label;
}
function drawTunerStrings(){
  const targets=guitarTunings[tuner.tuning];
  $('tuner-strings').replaceChildren(...targets.map((midi,i)=>{
    const button=document.createElement('button');
    button.type='button';
    button.className='choice';
    const label=noteName(midi);
    button.innerHTML=label+'<small>第 '+(6-i)+' 弦</small>';
    button.setAttribute('aria-label','第 '+(6-i)+' 弦 '+label);
    button.addEventListener('click',()=>{
      tuner.mode='manual';
      $('tuner-mode').value='manual';
      tuner.string=i;
      resetTunerReading();
      setTunerTarget();
    });
    return button;
  }));
  setTunerTarget();
}
function resetTunerReading(){
  tuner.tones.length=0;
  tuner.lastPitch=0;
  clearTunerReading();
}
$('tuner-tuning').addEventListener('change',()=>{
  stopTunerReference();
  tuner.tuning=$('tuner-tuning').value;
  resetTunerReading();
  drawTunerStrings();
});
$('tuner-mode').addEventListener('change',()=>{
  tuner.mode=$('tuner-mode').value;
  resetTunerReading();
});

function displayPitch(hz){
  const targets=guitarTunings[tuner.tuning];
  const midi=hzMidi(hz);
  const estimate=closestString(midi,targets);
  $('tuner-current').textContent=noteName(Math.round(midi));
  $('tuner-current-hz').textContent=formatter(hz);
  if(tuner.mode==='auto'&&Math.abs(midi-targets[estimate])>2.65){
    $('tuner-needle').hidden=true;
    $('tuner-meter').removeAttribute('data-tone');
    $('tuner-feedback').textContent='音高離空弦較遠，可改用手動選弦';
    return;
  }
  if(tuner.mode==='auto'&&tuner.string!==estimate){
    tuner.string=estimate;
    setTunerTarget();
  }
  const cents=centsBetween(hz,midiHz(targets[tuner.string]));
  const rounded=Math.round(cents);
  const direction=cents<0?'偏低':'偏高';
  const inTune=Math.abs(cents)<=5;
  const needle=$('tuner-needle');
  needle.style.setProperty('--needle',Math.max(2,Math.min(98,cents+50))+'%');
  needle.hidden=false;
  $('tuner-meter').dataset.tone=inTune?'in-tune':cents<0?'flat':'sharp';
  $('tuner-feedback').textContent=(inTune?'已調準':direction)+'　'+(rounded>0?'+':'')+rounded+' 音分';
}
function watchTuner(time){
  if(tuner.view!=='listening') return;
  tuner.loop=requestAnimationFrame(watchTuner);
  if(time-tuner.lastFrame<81) return;
  tuner.lastFrame=time;
  if(time<tuner.referenceUntil){
    clearTunerReading('暫停收音判讀');
    return;
  }
  if(tuner.referenceStatus){
    tuner.referenceStatus=false;
    $('tuner-status').textContent='收音中。請單獨撥響一條空弦。';
  }
  tuner.analyser.getFloatTimeDomainData(tuner.samples);
  const hz=tuner.detector(tuner.samples);
  if(!hz){
    if(time-tuner.lastPitch>380) resetTunerReading();
    return;
  }
  const previous=tuner.tones.at(-1);
  if(previous&&Math.abs(centsBetween(hz,previous))>85) tuner.tones.length=0;
  tuner.lastPitch=time;
  tuner.tones.push(hz);
  if(tuner.tones.length>4) tuner.tones.shift();
  if(tuner.tones.length<2) return;
  const sorted=[...tuner.tones].sort((a,b)=>a-b);
  const center=Math.floor(sorted.length/2);
  displayPitch(sorted.length%2?sorted[center]:(sorted[center-1]+sorted[center])/2);
}
function setMicState(state,label){
  tuner.view=state;
  $('tuner-mic').setAttribute('aria-pressed',state==='listening');
  $('tuner-mic-label').textContent=state==='listening'?'停止收音':state==='starting'?'取消開啟':'開啟麥克風';
  $('tuner-status').textContent=label;
}
function stopTuner(message='開啟麥克風後再撥弦。'){
  tuner.request++;
  cancelAnimationFrame(tuner.loop);
  tuner.source?.disconnect();
  tuner.analyser?.disconnect();
  tuner.stream?.getTracks().forEach(track=>track.stop());
  tuner.stream=tuner.source=tuner.analyser=tuner.detector=tuner.samples=null;
  resetTunerReading();
  tuner.referenceStatus=false;
  setMicState('idle',message);
}
function micError(error){
  if(error?.name==='NotAllowedError'||error?.name==='SecurityError') return '麥克風未獲授權。可在瀏覽器允許麥克風，或播放參考音手動比較。';
  if(error?.name==='NotFoundError'||error?.name==='DevicesNotFoundError') return '找不到麥克風。可連接麥克風，或播放參考音手動比較。';
  if(error?.name==='NotReadableError'||error?.name==='AbortError') return '麥克風目前無法讀取。請確認裝置可用後再試一次。';
  return '目前無法開啟麥克風。可用參考音手動比較。';
}
async function startTuner(){
  if(!navigator.mediaDevices?.getUserMedia){
    setMicState('idle','請用支援麥克風的瀏覽器開啟 HTTPS 教材，或播放參考音手動比較。');
    return;
  }
  const request=++tuner.request;
  setMicState('starting','請在瀏覽器允許使用麥克風。');
  try{
    ensureAudio();
    const resumed=audio.state==='running'?Promise.resolve():audio.resume();
    resumed.catch(()=>{});
    const stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:{ideal:false},autoGainControl:{ideal:false},noiseSuppression:{ideal:false}}});
    if(request!==tuner.request){
      stream.getTracks().forEach(track=>track.stop());
      return;
    }
    tuner.stream=stream;
    await resumed;
    if(request!==tuner.request) return;
    tuner.source=audio.createMediaStreamSource(stream);
    tuner.analyser=audio.createAnalyser();
    tuner.analyser.fftSize=8192;
    tuner.source.connect(tuner.analyser);
    tuner.samples=new Float32Array(tuner.analyser.fftSize);
    tuner.detector=buildPitchDetector(tuner.samples.length,audio.sampleRate);
    stream.getAudioTracks().forEach(track=>track.addEventListener('ended',()=>{
      if(tuner.stream===stream) stopTuner('麥克風已中斷。可再開啟一次。');
    },{once:true}));
    setMicState('listening','收音中。請單獨撥響一條空弦。');
    tuner.loop=requestAnimationFrame(watchTuner);
  }catch(error){
    if(request===tuner.request) stopTuner(micError(error));
  }
}
$('tuner-mic').addEventListener('click',()=>{
  if(tuner.view!=='idle') stopTuner();
  else startTuner();
});
function pauseTunerForSound(seconds){
  tuner.referenceUntil=Math.max(tuner.referenceUntil,performance.now()+(seconds+.19)*1000);
  tuner.tones.length=0;
}
function stopTunerReference(){
  const note=tuner.reference;
  if(!note) return;
  tuner.reference=null;
  note.gain.gain.cancelScheduledValues(audio.currentTime);
  note.gain.gain.setTargetAtTime(0,audio.currentTime,.012);
  note.source.stop(audio.currentTime+.055);
}
$('tuner-ref').addEventListener('click',async()=>{
  if(soundSetting==='mute'){
    $('tuner-status').textContent='請先開啟頁首音效，再播放參考音。';
    return;
  }
  try{
    if(!await readyAudio()||mode!=='tuner') return;
    stopTunerReference();
    const target=guitarTunings[tuner.tuning][tuner.string];
    const source=audio.createOscillator(),gain=audio.createGain(),now=audio.currentTime;
    source.type='sine';
    source.frequency.value=midiHz(target);
    gain.gain.setValueAtTime(0,now);
    gain.gain.linearRampToValueAtTime(.24,now+.07);
    gain.gain.setValueAtTime(.24,now+1.02);
    gain.gain.linearRampToValueAtTime(0,now+1.23);
    source.connect(gain).connect(master);
    const note={source,gain};
    tuner.reference=note;
    source.onended=()=>{
      source.disconnect();
      gain.disconnect();
      if(tuner.reference===note) tuner.reference=null;
    };
    pauseTunerForSound(1.23);
    source.start();
    source.stop(now+1.25);
    tuner.referenceStatus=tuner.view==='listening';
    $('tuner-status').textContent='參考音 '+noteName(target)+'。聽完後再撥弦。';
  }catch{
    $('tuner-status').textContent='目前無法播放參考音。';
  }
});
document.addEventListener('visibilitychange',()=>{
  if(document.hidden && mode==='tuner'){
    stopTuner();
    stopTunerReference();
  }
});
window.addEventListener('pagehide',()=>{
  if(mode==='tuner'){
    stopTuner();
    stopTunerReference();
  }
});
drawTunerStrings();

// 《梅岡寄情》，李子恆詞曲。音高為 MIDI，時值以十六分音符為一單位。
const openingMeasure=[[67,1],[67,2],[67,1],[69,2],[72,2],[69,2],[67,4],[64,2]];
const answerMeasure=[[62,1],[62,2],[64,1],[62,2],[60,2],[57,8]];
const songScore=[
  {melody:openingMeasure, harmony:['C']},
  {melody:answerMeasure, harmony:['G','Am']},
  {melody:[[60,1],[60,2],[57,1],[60,2],[69,2],[67,4],[64,2],[67,2]], harmony:['Am','C']},
  {melody:[[62,16]], harmony:['G7']},
  {melody:openingMeasure, harmony:['C']},
  {melody:answerMeasure, harmony:['G','Am']},
  {melody:[[60,1],[60,2],[57,1],[60,2],[69,2],[67,6],[64,2]], harmony:['Am','C']},
  {melody:[[62,2],[62,1],[64,1],[62,1],[60,1],[57,2],[60,8]], harmony:['G7','C']},
  {melody:[[64,2],[67,2],[67,2],[64,1],[62,1],[60,6],[62,2]], harmony:['C','Am']},
  {melody:[[64,2],[67,1],[64,1],[67,3],[72,1],[67,6],[67,2]], harmony:['C']},
  {melody:[[69,2],[72,4],[69,2],[67,2],[67,1],[69,1],[67,2],[64,2]], harmony:['Am','C']},
  {melody:[[62,2],[62,1],[64,1],[62,2],[60,1],[57,1],[62,8]], harmony:['G7']},
  {melody:openingMeasure, harmony:['C']},
  {melody:answerMeasure, harmony:['G','Am']},
  {melody:[[60,1],[60,2],[57,1],[60,2],[69,2],[67,6],[67,2]], harmony:['Am','C']},
  {melody:[[62,1],[62,2],[64,1],[62,1],[60,1],[57,2],[60,8]], harmony:['G7','C']}
];
const songFingering={57:[3,2],60:[4,1],62:[4,3],64:[5,0],67:[5,3],69:[5,5],72:[5,8]};
const songDuration={1:'¼ 拍',2:'½ 拍',3:'¾ 拍',4:'1 拍',6:'1½ 拍',8:'2 拍',16:'4 拍'};
const unitsInBar=16;
const songLength=songScore.length*unitsInBar;
const songBars=songScore.map(({melody,harmony},bar)=>{
  let at=bar*unitsInBar;
  const notes=melody.map(([midi,length])=>{
    const [string,fret]=songFingering[midi];
    const note={at,length,midi,string,fret,track:'melody'};
    at+=length;
    return note;
  });
  return {notes,harmony};
});
const songEvents=songBars.flatMap(({notes,harmony},bar)=>[
  ...notes,
  ...[0,8].map((beat,index)=>({at:bar*unitsInBar+beat,length:8,chord:harmony[index]??harmony[0],track:'chords'}))
]).sort((a,b)=>a.at-b.at);
const songPlayer={
  bpm:76,track:'melody',loop:false,from:0,to:songLength,position:0,
  playing:false,starting:false,ticket:0,timer:0,anchor:0,origin:0,
  audible:false,voice:'steel',pass:0,index:0,events:[],sources:new Set(),
  bar:-1,note:-1,fret:null,end:false
};
const secondsPerUnit=()=>60/(songPlayer.bpm*4);
const songClock=()=>songPlayer.audible?audio.currentTime:performance.now()/1000;

function formatSongTime(seconds){
  const whole=Math.floor(seconds+.0001);
  return Math.floor(whole/60)+':'+String(whole%60).padStart(2,'0');
}
function songControls(){
  const running=songPlayer.playing||songPlayer.starting;
  $('song-play-label').textContent=running?'暫停':songPlayer.end?'重新播放':'播放';
  $('song-play').querySelector('.ico').innerHTML=icon(running?'pause':'play');
  $('song-loop').setAttribute('aria-pressed',songPlayer.loop);
}
function buildSongButtons(){
  $('song-bars').replaceChildren(...songBars.map(({harmony},index)=>{
    const button=document.createElement('button');
    button.type='button';
    button.className='song-bar';
    button.setAttribute('aria-label','第 '+(index+1)+' 小節，伴奏 '+harmony.join(' 接 '));
    button.innerHTML='<small>第 '+(index+1)+' 小節</small><strong>'+harmony.join(' · ')+'</strong>';
    button.addEventListener('click',()=>seekSongBar(index));
    return button;
  }));
}
function drawSongTab(bar){
  const grid=$('song-tab-grid');
  const notes=songBars[bar].notes;
  $('song-tab-title').textContent='第 '+(bar+1)+' 小節六線譜';
  grid.style.setProperty('--song-steps',notes.length);
  const names=document.createElement('div');
  names.className='song-tab-names';
  names.setAttribute('aria-hidden','true');
  names.innerHTML='<span>音名</span>'+[1,2,3,4,5,6].map(s=>'<span>'+s+' 弦</span>').join('')+'<span>拍長</span>';
  grid.replaceChildren(names,...notes.map((note,index)=>{
    const button=document.createElement('button');
    button.type='button';
    button.className='song-tab-note';
    const name=noteName(note.midi);
    const place=note.fret===0?'空弦':note.fret+' 格';
    button.setAttribute('aria-label','音符 '+(index+1)+'，'+name+'，第 '+(6-note.string)+' 弦，'+place+'，'+songDuration[note.length]);
    const lines=Array.from({length:6},(_,row)=>'<span class="tab-string">'+(row===5-note.string?'<b>'+note.fret+'</b>':'')+'</span>');
    button.innerHTML='<span class="tab-pitch">'+name+'</span>'+lines.join('')+'<span class="tab-duration">'+songDuration[note.length]+'</span>';
    button.addEventListener('click',()=>{
      pauseSong();
      songPlayer.end=false;
      songPlayer.position=note.at;
      renderSong(note);
      pluck(note.string,note.fret);
    });
    return button;
  }));
}
function showSongFret(note){
  const next=note?{string:note.string,fret:note.fret}:null;
  if(songPlayer.fret?.string===next?.string&&songPlayer.fret?.fret===next?.fret) return;
  songPlayer.fret=next;
  syncFretboard();
  view?.sync();
}
function renderSong(previewNote=null){
  const {position,from,to,track,playing,end}=songPlayer;
  const bar=Math.floor(Math.min(position,to-.001)/unitsInBar);
  const changed=bar!==songPlayer.bar;
  if(changed){
    songPlayer.bar=bar;
    songPlayer.note=-2;
    drawSongTab(bar);
  }
  [...$('song-bars').children].forEach((button,index)=>{
    button.setAttribute('aria-current',index===bar);
    button.classList.toggle('in-range',index*unitsInBar>=from&&index*unitsInBar<to);
  });
  const notes=songBars[bar].notes;
  const note=previewNote??(playing&&track!=='chords'?notes.find(item=>item.at<=position+.001&&item.at+item.length>position):null);
  const index=note?notes.indexOf(note):-1;
  if(songPlayer.note!==index){
    songPlayer.note=index;
    [...$('song-tab-grid').querySelectorAll('.song-tab-note')].forEach((button,i)=>button.classList.toggle('current-note',i===index));
    if(note){
      const nextRange=note.fret>=6?6:0;
      if(rangeStart!==nextRange){rangeStart=nextRange;drawFretboard();}
      showNote(note.string,note.fret);
    }
    showSongFret(note);
  }
  const songMeasure='第 '+(bar+1)+' 小節';
  if($('song-measure').textContent!==songMeasure) $('song-measure').textContent=songMeasure;
  $('song-progress').value=(position-from)/(to-from)*100;
  const time=formatSongTime((position-from)*secondsPerUnit())+' / '+formatSongTime((to-from)*secondsPerUnit());
  if($('song-time').textContent!==time) $('song-time').textContent=time;
  const harmony=songBars[bar].harmony[position-bar*unitsInBar>=8?1:0]??songBars[bar].harmony[0];
  const status=note?noteName(note.midi)+'・第 '+(6-note.string)+' 弦・'+(note.fret?note.fret+' 格':'空弦'):
    end?'播放完成':playing?'伴奏和弦 '+harmony:'按下播放，跟著六線譜找指位。';
  if($('song-note-status').textContent!==status) $('song-note-status').textContent=status;
}

function scheduleSongNote(event,when,remaining=event.length){
  const player=songPlayer;
  const play=(midi,string,time,volume,length)=>{
    const source=soundNote(makeNote(midi,player.voice,string),time,volume,length);
    player.sources.add(source);
    source.addEventListener('ended',()=>player.sources.delete(source),{once:true});
  };
  const duration=remaining*secondsPerUnit();
  if(event.track==='melody'){
    play(event.midi,event.string,when,.70,duration*.98);
    return;
  }
  const volume=player.track==='both'?.21:.34;
  chordData[event.chord].positions.forEach((fret,string)=>{
    if(fret<0) return;
    play(tuning[string]+fret,string,when+.025*string,volume,duration+.12);
  });
}
function updateSongPosition(){
  const player=songPlayer;
  const raw=player.origin+Math.max(0,(songClock()-player.anchor)/secondsPerUnit());
  const span=player.to-player.from;
  player.position=player.loop?player.from+((raw-player.from)%span):Math.min(player.to,raw);
  return raw;
}
function tickSong(){
  const player=songPlayer;
  if(!player.playing) return;
  const raw=updateSongPosition();
  if(!player.loop&&raw>=player.to){
    player.playing=false;
    player.end=true;
    clearInterval(player.timer);
    songControls();
    renderSong();
    return;
  }
  if(player.audible&&player.events.length){
    const horizon=raw+.20/secondsPerUnit();
    const span=player.to-player.from;
    while(player.loop||player.index<player.events.length){
      const event=player.events[player.index];
      const position=event.at+player.pass*span;
      if(position>horizon) break;
      const when=player.anchor+(position-player.origin)*secondsPerUnit();
      if(position>=raw-.7) scheduleSongNote(event,Math.max(audio.currentTime+.004,when));
      player.index++;
      if(player.index===player.events.length&&player.loop){
        player.index=0;
        player.pass++;
      }
    }
  }
  renderSong();
}
function prepareSongAudio(){
  for(const event of songPlayer.events){
    if(event.track==='melody') makeNote(event.midi,songPlayer.voice,event.string);
    else chordData[event.chord].positions.forEach((fret,string)=>{
      if(fret>=0) makeNote(tuning[string]+fret,songPlayer.voice,string);
    });
  }
}
async function startSong(){
  const player=songPlayer;
  if(player.playing||player.starting) return;
  if(player.position>=player.to-.001||player.end) player.position=player.from;
  player.end=false;
  const ticket=++player.ticket;
  player.starting=true;
  songControls();
  try { await readyAudio(); } catch {}
  if(ticket!==player.ticket||mode!=='song') return;
  player.audible=audio?.state==='running';
  player.voice=selectedVoice;
  player.events=songEvents.filter(event=>event.at>=player.from&&event.at<player.to&&(player.track==='both'||event.track===player.track));
  if(player.audible) prepareSongAudio();
  player.origin=player.position;
  player.anchor=songClock()+.05;
  player.pass=0;
  player.index=player.events.findIndex(event=>event.at>=player.origin-.001);
  if(player.index<0) player.index=player.events.length;
  if(player.index===player.events.length&&player.loop){
    player.index=0;
    player.pass=1;
  }
  if(player.audible){
    for(const event of player.events){
      const remaining=event.at+event.length-player.origin;
      if(event.at<player.origin-.001&&remaining>.2) scheduleSongNote(event,player.anchor,remaining);
    }
  }
  player.starting=false;
  player.playing=true;
  player.timer=setInterval(tickSong,30);
  songControls();
  tickSong();
}
function pauseSong(){
  const player=songPlayer;
  player.ticket++;
  if(player.playing) updateSongPosition();
  player.starting=false;
  player.playing=false;
  clearInterval(player.timer);
  for(const source of player.sources) source.stop();
  player.sources.clear();
  songControls();
  renderSong();
}
function seekSongBar(index){
  const resume=songPlayer.playing||songPlayer.starting;
  pauseSong();
  const position=index*unitsInBar;
  if(position<songPlayer.from||position>=songPlayer.to){
    $('song-range').value='all';
    songPlayer.from=0;
    songPlayer.to=songLength;
  }
  songPlayer.position=position;
  songPlayer.end=false;
  songControls();
  renderSong();
  if(resume) startSong();
}
$('song-play').addEventListener('click',()=>{
  if(songPlayer.playing||songPlayer.starting) pauseSong();
  else startSong();
});
$('song-reset').addEventListener('click',()=>seekSongBar(songPlayer.from/unitsInBar));
$('song-loop').addEventListener('click',()=>{
  const resume=songPlayer.playing||songPlayer.starting;
  pauseSong();
  songPlayer.loop=!songPlayer.loop;
  songControls();
  if(resume) startSong();
});
$('song-tempo').addEventListener('input',()=>{
  $('song-bpm').textContent=$('song-tempo').value+' BPM';
});
$('song-tempo').addEventListener('change',()=>{
  const resume=songPlayer.playing||songPlayer.starting;
  pauseSong();
  songPlayer.bpm=Number($('song-tempo').value);
  renderSong();
  if(resume) startSong();
});
$('song-track').addEventListener('change',()=>{
  const resume=songPlayer.playing||songPlayer.starting;
  pauseSong();
  songPlayer.track=$('song-track').value;
  if(resume) startSong();
});
$('song-range').addEventListener('change',()=>{
  const resume=songPlayer.playing||songPlayer.starting;
  pauseSong();
  const choice=$('song-range').value;
  const from=choice==='all'?0:(Number(choice)-1)*4*unitsInBar;
  songPlayer.from=songPlayer.position=from;
  songPlayer.to=choice==='all'?songLength:from+4*unitsInBar;
  songPlayer.end=false;
  songControls();
  renderSong();
  if(resume) startSong();
});
document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&mode==='song') pauseSong();
});
window.addEventListener('pagehide',()=>{
  if(mode==='song') pauseSong();
});
buildSongButtons();
renderSong();

const tabs=[...document.querySelectorAll('[role=tab]')];
function selectTab(next){
  if(mode==='tuner'&&next!==mode){stopTuner();stopTunerReference();}
  if(mode==='song'&&next!==mode) pauseSong();
  mode=next;
  $('song-sheet').hidden=mode!=='song';
  tabs.forEach(tab=>{
    const pane=tab.getAttribute('aria-controls');
    tab.setAttribute('aria-selected',pane===mode);
    tab.tabIndex=pane===mode?0:-1;
    $(pane).hidden=pane!==mode;
  });
  $('stage-mode').lastElementChild.textContent=mode==='parts'?'點紫色標記認識部位':mode==='chords'?'點琴身琴弦試聽和弦音':mode==='tuner'?'調音時請撥動實體吉他的空弦':mode==='song'?'播放旋律時會標示按弦位置':'點琴弦可試聽單音';
  syncFretboard();
  view?.sync();
}
tabs.forEach((tab,index)=>{
  tab.addEventListener('click',()=>selectTab(tab.getAttribute('aria-controls')));
  tab.addEventListener('keydown',event=>{
    const key=event.key;
    if(!['ArrowRight','ArrowLeft','Home','End'].includes(key)) return;
    event.preventDefault();
    const destination=key==='Home'?0:key==='End'?tabs.length-1:(index+(key==='ArrowRight'?1:-1)+tabs.length)%tabs.length;
    tabs[destination].focus();
    selectTab(tabs[destination].getAttribute('aria-controls'));
  });
});
window.addEventListener('keydown',event=>{
  if(event.repeat||event.ctrlKey||event.metaKey||event.altKey||['INPUT','TEXTAREA','SELECT'].includes(event.target.tagName)||event.target.isContentEditable) return;
  const string=6-Number(event.key);
  if(!/^[1-6]$/.test(event.key)) return;
  pluck(string,mode==='chords'?chordData[activeChord].positions[string]:0);
});

setSoundLabel();
drawFretboard();
drawChordGroup();
setPart(activePart);
handleQuiz();
if(location.hash==='#song') selectTab('song');


function softwareRenderer(T,domElement){
  const ctx=domElement.getContext('2d');
  const composite=document.createElement('canvas');
  const layer=composite.getContext('2d');
  const textures=new WeakMap();
  let pixels,rgba,depth;
  if(!ctx) throw Error('Canvas 2D unavailable');
  let scale=1,width=1,height=1;
  const cache=new WeakMap();
  const projection=new T.Matrix4();
  const cameraMatrix=new T.Matrix4();
  const normal=new T.Matrix3();
  const light=new T.Vector3(-.42,.56,.72).normalize();
  const soft=new T.Vector3(.66,-.22,.66).normalize();
  const faceNormal=new T.Vector3();
  const tint=new T.Color();
  function inspect(geometry){
    if(cache.has(geometry)) return cache.get(geometry);
    const {position,uv}=geometry.attributes,index=geometry.index?.array;
    const ranges=geometry.groups.length?geometry.groups:[{start:0,count:index?.length??position.count,materialIndex:0}];
    const triangles=[];
    for(const {start,count,materialIndex} of ranges){
      for(let i=start;i<start+count;i+=3){
        const a=index?index[i]:i,b=index?index[i+1]:i+1,c=index?index[i+2]:i+2;
        const ax=position.getX(a),ay=position.getY(a),az=position.getZ(a);
        const ux=position.getX(b)-ax,uy=position.getY(b)-ay,uz=position.getZ(b)-az;
        const vx=position.getX(c)-ax,vy=position.getY(c)-ay,vz=position.getZ(c)-az;
        triangles.push({a,b,c,materialIndex,n:new T.Vector3(uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx).normalize()});
      }
    }
    const data={triangles,uv,position,projected:new Float64Array(position.count*4)};
    cache.set(geometry,data);
    return data;
  }
  function point(array,index,matrix,x,y,z){
    const reciprocal=1/(matrix[3]*x+matrix[7]*y+matrix[11]*z+matrix[15]);
    array[index]=(matrix[0]*x+matrix[4]*y+matrix[8]*z+matrix[12])*reciprocal*width/2+width/2;
    array[index+1]=height/2-(matrix[1]*x+matrix[5]*y+matrix[9]*z+matrix[13])*reciprocal*height/2;
    array[index+2]=(matrix[2]*x+matrix[6]*y+matrix[10]*z+matrix[14])*reciprocal;
    array[index+3]=reciprocal;
  }
  function affine(u0,v0,u1,v1,u2,v2,x0,y0,x1,y1,x2,y2){
    const dx1=u1-u0,dy1=v1-v0,dx2=u2-u0,dy2=v2-v0;
    const det=dx1*dy2-dx2*dy1;
    if(Math.abs(det)<.000001) return null;
    const a=((x1-x0)*dy2-(x2-x0)*dy1)/det,b=((y1-y0)*dy2-(y2-y0)*dy1)/det;
    const c=((x2-x0)*dx1-(x1-x0)*dx2)/det,d=((y2-y0)*dx1-(y1-y0)*dx2)/det;
    return [a,b,c,d,x0-a*u0-c*v0,y0-b*u0-d*v0];
  }
  function textureData(map){
    if(!textures.has(map)){
      const canvas=map.image;
      textures.set(map,{bytes:canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data,w:canvas.width,h:canvas.height});
    }
    return textures.get(map);
  }
  function paintFace(p,a,b,c,cross,mat,uv,face,lighting){
    const x0=p[a],y0=p[a+1],x1=p[b],y1=p[b+1],x2=p[c],y2=p[c+1];
    const minX=Math.max(0,Math.floor(Math.min(x0,x1,x2)));
    const minY=Math.max(0,Math.floor(Math.min(y0,y1,y2)));
    const maxX=Math.min(width-1,Math.ceil(Math.max(x0,x1,x2)));
    const maxY=Math.min(height-1,Math.ceil(Math.max(y0,y1,y2)));
    if(minX>maxX||minY>maxY) return;
    const inverse=1/cross;
    const dx1=(y2-y0)*inverse,dy1=-(x2-x0)*inverse;
    const dx2=-(y1-y0)*inverse,dy2=(x1-x0)*inverse;
    const z0=p[a+2], zDelta1=p[b+2]-z0,zDelta2=p[c+2]-z0;
    const hex=tint.copy(mat.color).multiplyScalar(lighting).getHex(T.SRGBColorSpace);
    const solid=(255<<24)|((hex&255)<<16)|(hex&65280)|(hex>>>16);
    const map=mat.map;
    const texture=map?textureData(map):null;
    const weight0=p[a+3],weight1=p[b+3],weight2=p[c+3];
    let u0,v0,u1,v1,u2,v2;
    if(texture){
      const u=i=>(uv.getX(i)*map.repeat.x+map.offset.x)*(texture.w-1);
      const v=i=>(1-uv.getY(i)*map.repeat.y-map.offset.y)*(texture.h-1);
      u0=u(face.a)*weight0;u1=u(face.b)*weight1;u2=u(face.c)*weight2;
      v0=v(face.a)*weight0;v1=v(face.b)*weight1;v2=v(face.c)*weight2;
    }
    const shade=Math.min(1.2,Math.sqrt(lighting)*1.04);
    for(let y=minY;y<=maxY;y++){
      const testY=y+.5-y0;
      let f1=(minX+.5-x0)*dx1+testY*dy1,f2=(minX+.5-x0)*dx2+testY*dy2;
      let pixel=y*width+minX;
      for(let x=minX;x<=maxX;x++,f1+=dx1,f2+=dx2,pixel++){
        const f0=1-f1-f2;
        if(f1<-.000001||f2<-.000001||f0<-.000001) continue;
        const z=z0+f1*zDelta1+f2*zDelta2;
        if(z< -1||z>1||z>=depth[pixel]) continue;
        depth[pixel]=z;
        if(!texture){
          rgba[pixel]=solid;
          continue;
        }
        const inv=1/(f0*weight0+f1*weight1+f2*weight2);
        const u=Math.max(0,Math.min(texture.w-1,((f0*u0+f1*u1+f2*u2)*inv)|0));
        const v=Math.max(0,Math.min(texture.h-1,((f0*v0+f1*v1+f2*v2)*inv)|0));
        const k=(v*texture.w+u)*4;
        const r=Math.min(255,texture.bytes[k]*shade)|0;
        const g=Math.min(255,texture.bytes[k+1]*shade)|0;
        const b=Math.min(255,texture.bytes[k+2]*shade)|0;
        rgba[pixel]=(255<<24)|(b<<16)|(g<<8)|r;
      }
    }
  }
  function render(scene,camera){
    scene.updateMatrixWorld();
    cameraMatrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
    ctx.setTransform(1,0,0,1,0,0);
    ctx.clearRect(0,0,width,height);
    rgba.fill(0);
    depth.fill(Infinity);
    const lines=[];
    scene.traverseVisible(item=>{
      if(!item.isMesh&&!item.isLine) return;
      const materials=Array.isArray(item.material)?item.material:[item.material];
      if(!materials.some(m=>m.visible&&m.opacity>0)) return;
      const geometry=item.geometry;
      const {triangles,uv,position,projected}=inspect(geometry);
      const matrix=projection.multiplyMatrices(cameraMatrix,item.matrixWorld).elements;
      for(let i=0,j=0;i<position.count;i++,j+=4) point(projected,j,matrix,position.getX(i),position.getY(i),position.getZ(i));
      const material=materials[0];
      if(item.isLine){
        lines.push({projected,material});
        return;
      }
      if(material.transparent&&material.map){
        const image=material.map.image;
        const p=projected;
        const map=affine(0,0,image.width,0,0,image.height,p[0],p[1],p[4],p[5],p[8],p[9]);
        if(map){
          ctx.save();
          ctx.transform(...map);
          ctx.drawImage(image,0,0);
          ctx.restore();
        }
        return;
      }
      normal.getNormalMatrix(item.matrixWorld);
      for(const face of triangles){
        const {a,b,c,materialIndex,n}=face;
        const au=a*4,bu=b*4,cu=c*4;
        const x0=projected[au],y0=projected[au+1],x1=projected[bu],y1=projected[bu+1],x2=projected[cu],y2=projected[cu+1];
        const cross=(x1-x0)*(y2-y0)-(y1-y0)*(x2-x0);
        if(cross>-.16) continue;
        const z0=projected[au+2],z1=projected[bu+2],z2=projected[cu+2];
        if(z0>1&&z1>1&&z2>1||z0< -1||z1< -1||z2< -1) continue;
        const mat=materials[materialIndex]??materials[0];
        if(!mat.visible||mat.opacity===0) continue;
        faceNormal.copy(n).applyMatrix3(normal).normalize();
        const lighting=mat.isMeshBasicMaterial?1:.49+.49*Math.max(0,faceNormal.dot(light))+.20*Math.max(0,faceNormal.dot(soft));
        paintFace(projected,au,bu,cu,cross,mat,uv,face,lighting);
      }
    });
    layer.putImageData(pixels,0,0);
    ctx.drawImage(composite,0,0);
    ctx.lineWidth=1.1;
    for(const {projected,material} of lines){
      ctx.globalAlpha=material.opacity;
      ctx.strokeStyle=material.color.getStyle();
      ctx.beginPath();
      ctx.moveTo(projected[0],projected[1]);
      for(let i=4;i<projected.length;i+=4) ctx.lineTo(projected[i],projected[i+1]);
      ctx.stroke();
    }
    ctx.globalAlpha=1;
  }
  return {
    domElement,
    capabilities:{getMaxAnisotropy:()=>1},
    setClearColor(){},
    setPixelRatio(value){scale=Math.min(1.25,value);},
    setSize(w,h){
      width=Math.floor(w*scale);
      height=Math.floor(h*scale);
      domElement.width=composite.width=width;
      domElement.height=composite.height=height;
      pixels=layer.createImageData(width,height);
      rgba=new Uint32Array(pixels.data.buffer);
      depth=new Float32Array(width*height);
    },
    render
  };
}

function buildScene(){
  const T=THREE;
  const surface=$('viewport');
  const element=document.createElement('canvas');
  const settings={alpha:true,antialias:true,powerPreference:'low-power'};
  const gl=element.getContext('webgl2',settings)||element.getContext('webgl',settings);
  const renderer=gl?new T.WebGLRenderer({...settings,canvas:element,context:gl}):softwareRenderer(T,element);
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));
  renderer.setClearColor(0x000000,0);
  renderer.outputColorSpace=T.SRGBColorSpace;
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.19;
  const canvas=renderer.domElement;
  canvas.tabIndex=0;
  canvas.setAttribute('aria-label','3D 木吉他。方向鍵旋轉，加號與減號縮放，Home 回到全景。');
  surface.prepend(canvas);

  const scene=new T.Scene();
  const camera=new T.PerspectiveCamera(34,1,.09,95);
  scene.add(new T.HemisphereLight(0xfff1e3,0x554357,2.25));
  for(const [position,color,intensity] of [[[ -4,5,8],0xffe1bf,3.4],[[4,-1,5],0xffe9dd,1.02],[[1,5,-5],0xffcd93,2.3]]){
    const light=new T.DirectionalLight(color,intensity);
    light.position.set(...position);
    scene.add(light);
  }

  const roll=new T.Group();
  roll.rotation.z=-1.01;
  scene.add(roll);
  const tilted=new T.Group();
  tilted.rotation.set(-.21,-.16,0);
  roll.add(tilted);
  const guitar=new T.Group();
  guitar.position.set(0,-.62,0);
  tilted.add(guitar);

  const standard=(color,roughness=.57,metalness=0,extra={})=>new T.MeshStandardMaterial({color,roughness,metalness,...extra});
  const deepWood=standard(0x602713,.42,.03);
  const binding=standard(0xc59154,.46);
  const board=standard(0x2e160e,.64);
  const boardEdge=standard(0x632c16,.48);
  const celluloid=standard(0xffdfb7,.34);
  const brass=standard(0x947251,.32,.61);
  const nickel=standard(0xcac1b6,.30,.70);
  const dots=standard(0xd9c3a2,.43,.08);
  const black=standard(0x20100e,.88);
  const pinMaterials=[new T.MeshBasicMaterial({color:0x7952dc}),new T.MeshBasicMaterial({color:0x5931be})];
  const highlightTone=new T.MeshBasicMaterial({color:0xa986ff});
  const purple=new T.MeshBasicMaterial({color:0x6637d3});
  const cream=new T.MeshBasicMaterial({color:0xffeed9});
  const hitMaterial=new T.MeshBasicMaterial({visible:false,side:T.DoubleSide});

  const wood=document.createElement('canvas');
  wood.width=512;
  wood.height=1024;
  const ctx=wood.getContext('2d');
  const color=ctx.createLinearGradient(0,0,512,180);
  color.addColorStop(0,'#b46a2e');
  color.addColorStop(.23,'#dc9650');
  color.addColorStop(.53,'#efb768');
  color.addColorStop(.77,'#e6a356');
  color.addColorStop(1,'#bd7438');
  ctx.fillStyle=color;
  ctx.fillRect(0,0,512,1024);
  let seed=63571;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  for(let i=0;i<1250;i++){
    const x=rand()*512, bend=(rand()-.5)*5, offset=rand()*44;
    ctx.strokeStyle=rand()>.31?'rgba(105,40,17,'+(rand()*.12)+')':'rgba(255,235,164,'+(rand()*.22)+')';
    ctx.lineWidth=.2+rand()*1.5;
    ctx.beginPath();
    ctx.moveTo(x,-10);
    ctx.bezierCurveTo(x+bend,279+offset,x-bend,721+offset,x+bend,1042);
    ctx.stroke();
  }
  ctx.fillStyle='#4d25153b';
  ctx.fillRect(255,0,1,1024);
  const woodMap=new T.CanvasTexture(wood);
  woodMap.wrapS=woodMap.wrapT=T.RepeatWrapping;
  woodMap.colorSpace=T.SRGBColorSpace;
  woodMap.repeat.set(1/3.25,1/4.45);
  woodMap.offset.set(.5,.82);
  woodMap.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
  const spruce=standard(0xf2c88f,.49,.02,{map:woodMap});

  function mesh(geometry,material,parent=guitar,x=0,y=0,z=0){
    const item=new T.Mesh(geometry,material);
    item.position.set(x,y,z);
    parent.add(item);
    return item;
  }
  function shapeMesh(shape,materials,z,depth,bevel=0){
    const geometry=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:bevel>0,bevelThickness:bevel,bevelSize:bevel,bevelSegments:3,curveSegments:44});
    return mesh(geometry,materials,guitar,0,0,z);
  }
  function bodyShape(){
    const s=new T.Shape();
    s.moveTo(0,.72);
    s.bezierCurveTo(.69,.72,1.09,.47,1.03,-.19);
    s.bezierCurveTo(.99,-.51,.75,-.75,.86,-1.03);
    s.bezierCurveTo(.99,-1.39,1.39,-1.62,1.42,-2.26);
    s.bezierCurveTo(1.48,-3.02,.91,-3.29,0,-3.32);
    s.bezierCurveTo(-.91,-3.29,-1.48,-3.02,-1.42,-2.26);
    s.bezierCurveTo(-1.39,-1.62,-.99,-1.39,-.86,-1.03);
    s.bezierCurveTo(-.75,-.75,-.99,-.51,-1.03,-.19);
    s.bezierCurveTo(-1.09,.47,-.69,.72,0,.72);
    return s;
  }
  const holeY=-.42, holeR=.405;
  shapeMesh(bodyShape(),[deepWood,deepWood],-.34,.07,.049);
  const sideWall=bodyShape();
  const inside=bodyShape().getPoints(28).map(point=>new T.Vector2(point.x*.91,(point.y+1.3)*.94-1.3));
  sideWall.holes.push(new T.Path(inside));
  shapeMesh(sideWall,[deepWood,deepWood],-.25,.48,.018);
  shapeMesh(bodyShape(),[binding,binding],-.288,.023,.012);
  const face=bodyShape();
  const hole=new T.Path();
  hole.absarc(0,holeY,holeR,0,Math.PI*2,true);
  face.holes.push(hole);
  shapeMesh(face,[spruce,binding],.235,.052,.028);
  // The opening leads into the hollow body and its dark interior.
  mesh(new T.CircleGeometry(.415,64),black,guitar,0,holeY,-.228);
  function ring(inner,outer,mat,z){
    return mesh(new T.RingGeometry(inner,outer,72),mat,guitar,0,holeY,z);
  }
  ring(.415,.431,board,.318);
  ring(.435,.445,celluloid,.320);
  ring(.451,.477,board,.320);
  ring(.458,.466,binding,.322);
  ring(.484,.492,board,.320);

  const pickGuard=new T.Shape();
  pickGuard.moveTo(.452,-.49);
  pickGuard.bezierCurveTo(.79,-.52,.98,-1.1,.64,-1.51);
  pickGuard.bezierCurveTo(.51,-1.67,.24,-1.66,.26,-1.33);
  pickGuard.bezierCurveTo(.25,-1.05,.36,-.98,.46,-.82);
  pickGuard.bezierCurveTo(.52,-.72,.53,-.60,.452,-.49);
  shapeMesh(pickGuard,[standard(0x42251d,.29,.09),board],.315,.009,.007);

  const nutY=3.49, saddleY=-1.87, stringZ=.483;
  const fretY=fret=>saddleY+(nutY-saddleY)*Math.pow(2,-fret/12);
  const fretCenter=fret=>fret===0?nutY+.04:(fretY(fret-1)+fretY(fret))/2;
  const stringX=(string,y)=>(string-2.5)*(.071+Math.max(0,(nutY-y)/(nutY-saddleY))*.035);
  function neckShape(low,high,bottom,top){
    const s=new T.Shape();
    s.moveTo(-low,bottom);
    s.lineTo(low,bottom);
    s.lineTo(high,top);
    s.lineTo(-high,top);
    s.closePath();
    return s;
  }
  shapeMesh(neckShape(.302,.213,.43,3.52),[deepWood,deepWood],.026,.283,.029);
  shapeMesh(neckShape(.306,.210,.08,3.5),[boardEdge,boardEdge],.316,.067,.009);
  shapeMesh(neckShape(.287,.199,.088,3.512),[board,board],.377,.041,.009);
  function capsule(start,end,radius,mat){
    const a=new T.Vector3(...start),b=new T.Vector3(...end),delta=b.clone().sub(a);
    const item=mesh(new T.CylinderGeometry(radius,radius,delta.length(),8),mat,guitar);
    item.position.copy(a).addScaledVector(delta,.5);
    item.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());
    return item;
  }
  function block(w,h,d,mat,x,y,z){
    return mesh(new T.BoxGeometry(w,h,d),mat,guitar,x,y,z);
  }
  block(.427,.070,.062,celluloid,0,nutY,.434);
  for(let fret=1;fret<=20;fret++){
    const y=fretY(fret);
    const w=.201+(nutY-y)*.028;
    if(y<.10) break;
    capsule([-w,y,.434],[w,y,.434],.010,nickel);
    if([3,5,7,9,12,15,17].includes(fret)){
      for(const x of fret===12?[-.107,.107]:[0]){
        mesh(new T.CircleGeometry(.019,18),dots,guitar,x,fretCenter(fret),.426);
      }
    }
  }

  const head=new T.Shape();
  head.moveTo(-.19,3.42);
  head.bezierCurveTo(-.21,3.65,-.35,3.7,-.35,3.88);
  head.lineTo(-.33,4.51);
  head.bezierCurveTo(-.31,4.67,-.15,4.66,0,4.61);
  head.bezierCurveTo(.15,4.66,.31,4.67,.33,4.51);
  head.lineTo(.35,3.88);
  head.bezierCurveTo(.35,3.7,.21,3.65,.19,3.42);
  head.closePath();
  shapeMesh(head,[deepWood,deepWood],.045,.205,.047);
  shapeMesh(head,[boardEdge,binding],.284,.025,.016);
  for(const side of [-1,1]){
    for(let i=0;i<3;i++){
      const py=3.77+i*.28,px=.22*side;
      const peg=mesh(new T.CylinderGeometry(.046,.052,.085,22),brass,guitar,px,py,.35);
      peg.rotation.x=Math.PI/2;
      const cap=mesh(new T.CylinderGeometry(.024,.024,.095,15),nickel,guitar,px,py,.415);
      cap.rotation.x=Math.PI/2;
      capsule([side*.3,py,.175],[side*.46,py,.175],.032,nickel);
      const knob=mesh(new T.SphereGeometry(1,18,12),celluloid,guitar,side*.481,py,.174);
      knob.scale.set(.069,.072,.043);
    }
  }
  mesh(new T.CircleGeometry(.034,4),celluloid,guitar,0,4.34,.329);

  const bridge=new T.Shape();
  bridge.moveTo(-.62,-2.05);
  bridge.quadraticCurveTo(-.52,-1.89,-.41,-1.83);
  bridge.lineTo(.42,-1.83);
  bridge.quadraticCurveTo(.59,-1.88,.62,-2.05);
  bridge.quadraticCurveTo(0,-2.17,-.62,-2.05);
  shapeMesh(bridge,[board,board],.317,.062,.024);
  const saddle=block(.59,.036,.067,celluloid,0,saddleY,.408);
  saddle.rotation.z=.065;
  const wires=[];
  function mainWire(string,mat){
    const points=[];
    for(let i=0;i<=22;i++){
      const ratio=i/22;
      const y=T.MathUtils.lerp(nutY,-2.027,ratio);
      points.push(new T.Vector3(stringX(string,y),y,stringZ-.024*ratio));
    }
    const geometry=new T.BufferGeometry().setFromPoints(points);
    const wire=new T.Line(geometry,mat);
    wire.frustumCulled=false;
    guitar.add(wire);
    wires.push({wire,points,geometry,base:mat.color.clone(),pulse:0});
  }
  for(let s=0;s<6;s++){
    const x=stringX(s,-2.02);
    const pin=mesh(new T.SphereGeometry(.035,15,10),celluloid,guitar,x,-2.025,.414);
    pin.scale.z=.68;
    mesh(new T.SphereGeometry(.012,12,8),black,guitar,x,-2.025,.44);
    const depth=.0062-.00063*s;
    const color=s<3?0xffd5a4:0xffebd2;
    capsule([stringX(s,nutY),nutY,stringZ],[x,-2.025,.458],depth,standard(color,.31,.43));
    mainWire(s,new T.LineBasicMaterial({color,transparent:true,opacity:0}));
    const side=s<3?-1:1;
    const pegIndex=s<3?s:5-s;
    capsule([stringX(s,nutY),nutY,stringZ],[side*.22,3.77+pegIndex*.28,.444],depth*.7,nickel);
  }

  const shadowCanvas=document.createElement('canvas');
  shadowCanvas.width=256;
  shadowCanvas.height=256;
  const shadowContext=shadowCanvas.getContext('2d');
  const blur=shadowContext.createRadialGradient(128,128,3,128,128,127);
  blur.addColorStop(0,'rgba(73,37,14,.45)');
  blur.addColorStop(.4,'rgba(78,43,25,.27)');
  blur.addColorStop(.74,'rgba(92,64,33,.07)');
  blur.addColorStop(1,'rgba(101,70,36,0)');
  shadowContext.fillStyle=blur;
  shadowContext.fillRect(0,0,256,256);
  const shadowMap=new T.CanvasTexture(shadowCanvas);
  const shadow=new T.Mesh(new T.PlaneGeometry(4.8,6.0),new T.MeshBasicMaterial({map:shadowMap,transparent:true,depthWrite:false}));
  shadow.position.set(-2.03,-1.53,-.98);
  shadow.rotation.z=-.86;
  scene.add(shadow);

  const melodyPin=mesh(new T.SphereGeometry(.064,18,12),purple);
  melodyPin.scale.z=.53;
  melodyPin.visible=false;
  const barrePin=mesh(new T.CylinderGeometry(.024,.024,1,12),purple);
  barrePin.rotation.z=Math.PI/2;
  barrePin.visible=false;
  const chordPins=tuning.map(()=>{
    const marker=new T.Group();
    const base=mesh(new T.SphereGeometry(.049,18,12),purple,marker);
    base.scale.z=.48;
    mesh(new T.SphereGeometry(.012,12,8),cream,marker,0,0,.025);
    guitar.add(marker);
    return marker;
  });
  const pulseMarker=mesh(new T.SphereGeometry(.084,18,12),highlightTone);
  pulseMarker.scale.z=.35;
  pulseMarker.visible=false;
  const partPins=partData.map((part,index)=>{
    const item=mesh(new T.SphereGeometry(.087,20,14),pinMaterials[0],guitar,...part.position);
    const core=mesh(new T.SphereGeometry(.029,16,10),cream,item,0,0,.076);
    core.scale.z=.49;
    const hit=mesh(new T.SphereGeometry(.175,12,8),hitMaterial,item);
    hit.userData.part=index;
    return {item,hit};
  });

  const fretHits=[],stringHits=[];
  for(let s=0;s<6;s++){
    for(let f=1;f<=12;f++){
      const y=fretCenter(f);
      const hit=mesh(new T.PlaneGeometry(.074+(nutY-y)*.016,(fretY(f-1)-fretY(f))*.98),hitMaterial,guitar,stringX(s,y),y,.483);
      hit.userData={string:s,fret:f};
      fretHits.push(hit);
    }
    // Narrow transparent tubes supplement the small visible strings for touch hits.
    const hit=capsule([stringX(s,fretY(12)),fretY(12),.48],[stringX(s,saddleY),saddleY,.47],.042,hitMaterial);
    hit.userData={string:s};
    stringHits.push(hit);
  }

  const raycaster=new T.Raycaster();
  function pick(clientX,clientY){
    const rect=canvas.getBoundingClientRect();
    const cursor=new T.Vector2((clientX-rect.left)/rect.width*2-1,1-(clientY-rect.top)/rect.height*2);
    raycaster.setFromCamera(cursor,camera);
    const worldFront=new T.Vector3(0,0,1).transformDirection(guitar.matrixWorld);
    if(raycaster.ray.direction.dot(worldFront)>-.10) return;
    if(mode==='parts'){
      const mark=raycaster.intersectObjects(partPins.map(pin=>pin.hit),false)[0];
      if(mark){setPart(mark.object.userData.part);return;}
    }
    const fret=raycaster.intersectObjects(fretHits,false)[0];
    if(fret){pluck(fret.object.userData.string,fret.object.userData.fret);return;}
    const string=raycaster.intersectObjects(stringHits,false)[0];
    if(string){
      const s=string.object.userData.string;
      pluck(s,mode==='chords'?chordData[activeChord].positions[s]:0);
    }
  }

  const home={yaw:.07,pitch:.095,zoom:1};
  let yaw=home.yaw,pitch=home.pitch,zoom=home.zoom,fit=11,dirty=true,raf=0,pulseUntil=0;
  const clamp=T.MathUtils.clamp;
  function updateCamera(){
    const r=fit*zoom;
    camera.position.set(r*Math.sin(yaw)*Math.cos(pitch),r*Math.sin(pitch),r*Math.cos(yaw)*Math.cos(pitch));
    camera.lookAt(0,-.26,0);
    camera.updateMatrixWorld();
  }
  function requestRender(){
    dirty=true;
    if(!raf) raf=requestAnimationFrame(render);
  }
  function adapt(){
    const width=surface.clientWidth,height=surface.clientHeight;
    if(!width||!height) return;
    const aspect=width/height;
    camera.aspect=aspect;
    camera.updateProjectionMatrix();
    const tangent=Math.tan(T.MathUtils.degToRad(camera.fov/2));
    fit=Math.max(3.18/tangent,4.03/(tangent*aspect));
    updateCamera();
    renderer.setSize(width,height,false);
    requestRender();
  }
  function setZoom(value){
    zoom=clamp(value,.52,2.35);
    updateCamera();
    requestRender();
  }
  function rotate(dx,dy){
    yaw-=dx;
    pitch=clamp(pitch+dy,-1.33,1.33);
    updateCamera();
    requestRender();
  }
  function reset(){
    yaw=home.yaw;
    pitch=home.pitch;
    setZoom(home.zoom);
  }
  $('zoom-in').addEventListener('click',()=>setZoom(zoom/1.22));
  $('zoom-out').addEventListener('click',()=>setZoom(zoom*1.22));
  $('reset-view').addEventListener('click',reset);
  canvas.addEventListener('wheel',event=>{
    event.preventDefault();
    const multiplier=event.deltaMode===1?16:event.deltaMode===2?canvas.clientHeight:1;
    setZoom(zoom*Math.exp(clamp(event.deltaY*multiplier,-500,500)*.0014));
  },{passive:false});
  canvas.addEventListener('keydown',event=>{
    const options={
      ArrowLeft:()=>rotate(-.11,0),ArrowRight:()=>rotate(.11,0),
      ArrowUp:()=>rotate(0,-.11),ArrowDown:()=>rotate(0,.11),
      '+':()=>setZoom(zoom/1.22),'=':()=>setZoom(zoom/1.22),'-':()=>setZoom(zoom*1.22),Home:reset
    };
    if(Object.hasOwn(options,event.key)){event.preventDefault();options[event.key]();}
  });

  const pointers=new Map();
  let initial=null, dragged=false;
  function span(){
    const [a,b]=[...pointers.values()];
    return Math.hypot(a.x-b.x,a.y-b.y);
  }
  canvas.addEventListener('pointerdown',event=>{
    if(event.pointerType==='mouse'&&event.button!==0) return;
    if(pointers.size===0){initial={x:event.clientX,y:event.clientY};dragged=false;}
    else dragged=true;
    pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
    canvas.setPointerCapture(event.pointerId);
    canvas.classList.add('grab');
  });
  canvas.addEventListener('pointermove',event=>{
    const previous=pointers.get(event.pointerId);
    if(!previous) return;
    const oldSpan=pointers.size===2?span():0;
    pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
    if(oldSpan){
      const distance=span();
      if(oldSpan>6&&distance>6) setZoom(zoom*oldSpan/distance);
      return;
    }
    if(pointers.size!==1) return;
    const distance=Math.hypot(event.clientX-initial.x,event.clientY-initial.y);
    if(!dragged&&distance<6) return;
    dragged=true;
    rotate((event.clientX-previous.x)*.009,(event.clientY-previous.y)*.008);
  });
  function release(event,click){
    if(!pointers.has(event.pointerId)) return;
    pointers.delete(event.pointerId);
    if(pointers.size) return;
    canvas.classList.remove('grab');
    if(click&&!dragged&&Math.hypot(event.clientX-initial.x,event.clientY-initial.y)<7) pick(event.clientX,event.clientY);
  }
  canvas.addEventListener('pointerup',e=>release(e,true));
  canvas.addEventListener('pointercancel',e=>release(e,false));
  canvas.addEventListener('lostpointercapture',e=>release(e,false));

  function render(time){
    raf=0;
    const animation=time<pulseUntil;
    if(!animation&&!dirty&&wires.every(w=>!w.wire.material.opacity)) return;
    dirty=false;
    pulseMarker.visible=animation;
    if(animation) pulseMarker.scale.setScalar(1+(pulseUntil-time)*.00055);
    wires.forEach(({wire,points,geometry,base,pulse},string)=>{
      const age=time-pulse;
      const active=pulse>0&&age<520;
      wire.material.opacity=active?Math.max(0,.95*(1-age/520)):0;
      if(!active) return;
      wire.material.color.copy(base).lerp(new T.Color(0xc289ff),.76);
      const position=geometry.attributes.position;
      points.forEach((p,i)=>{
        const amount=Math.sin(Math.PI*i/(points.length-1))*Math.sin(age*.14+i*.24)*Math.max(0,1-age/520)*.026;
        position.setXYZ(i,p.x+amount,p.y,p.z+.006+string*.0001);
      });
      position.needsUpdate=true;
    });
    renderer.render(scene,camera);
    if(animation||wires.some(w=>w.wire.material.opacity)) raf=requestAnimationFrame(render);
  }
  function sync(){
    melodyPin.visible=mode==='song'&&Boolean(songPlayer.fret);
    if(melodyPin.visible){
      const {string,fret}=songPlayer.fret;
      const y=fretCenter(fret);
      melodyPin.position.set(stringX(string,y),y,.51);
    }
    const chord=chordData[activeChord];
    barrePin.visible=mode==='chords'&&Boolean(chord.barre);
    if(barrePin.visible){
      const [fret,first,last]=chord.barre;
      const y=fretCenter(fret),left=stringX(first,y),right=stringX(last,y);
      barrePin.position.set((left+right)/2,y,.482);
      barrePin.scale.y=right-left;
    }
    chordPins.forEach((marker,s)=>{
      const fret=chord.positions[s];
      marker.visible=mode==='chords'&&fret>=0;
      const y=fretCenter(Math.max(0,fret));
      marker.position.set(stringX(s,y),y,fret===0?.511:.488);
    });
    partPins.forEach(({item},index)=>{
      item.visible=mode==='parts';
      item.material=pinMaterials[index===activePart?1:0];
      item.scale.setScalar(index===activePart?1.33:1);
    });
    requestRender();
  }
  const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
  function pulse(s,fret){
    const time=performance.now();
    const y=fret===0?-.52:fretCenter(fret);
    pulseMarker.position.set(stringX(s,y),y,.538);
    pulseUntil=time+520;
    if(!reduceMotion.matches) wires[s].pulse=time;
    requestRender();
  }
  const observer=new ResizeObserver(adapt);
  observer.observe(surface);
  canvas.addEventListener('webglcontextlost',event=>{
    event.preventDefault();
    $('canvas-error').hidden=false;
  });
  canvas.addEventListener('webglcontextrestored',()=>{
    $('canvas-error').hidden=true;
    adapt();
  });
  adapt();
  sync();
  return {sync,pulse};
}

try {
  view=buildScene();
} catch(error) {
  console.warn('3D renderer unavailable',error);
  $('canvas-error').hidden=false;
  ['zoom-in','zoom-out','reset-view'].forEach(id=>$(id).disabled=true);
}
