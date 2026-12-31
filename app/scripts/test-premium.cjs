// node scripts/test-premium.cjs. No simulator, network or StoreKit required.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
const path = require('node:path');
function load(name, globals={}) {
  const filename = require.resolve('../src/data/' + name + '.ts');
  const js = ts.transpileModule(fs.readFileSync(filename,'utf8'), {
    compilerOptions:{target:ts.ScriptTarget.ES2022, module:ts.ModuleKind.CommonJS}
  }).outputText;
  const exports = {};
  new Function('exports','require',...Object.keys(globals),js)(
    exports, key => key.startsWith('@react-native-async-storage') ? {} : key.endsWith('.wav') ? path.resolve(path.dirname(filename),key) : load(path.basename(key)),
    ...Object.values(globals));
  return exports;
}
async function testAudio() {
  let now = 0, poll, status;
  const {SoothingPlayer, sounds, isLocked, durations} = load('soothing',{
    Date: {now:()=>now}, setInterval: f=>{ poll=f;return 1; }, clearInterval:()=>{poll=null;}
  });
  assert.equal(sounds.length,6);
  assert.equal(new Set(sounds.map(s=>s.about)).size,6);
  assert.deepEqual(sounds.filter(s=>!isLocked(s,false)).map(s=>s.id),['shh']);
  assert(sounds.every(s=>!isLocked(s,true)));
  for (const {source} of sounds) {
    const b=fs.readFileSync(source);
    assert.equal(b.toString('ascii',0,4),'RIFF');
    assert.equal(b.toString('ascii',8,12),'WAVE');
    assert.equal(b.readUInt32LE(40),b.length-44);
    assert.equal(b.readUInt32LE(24),24000);
    const data = new Int16Array(b.buffer,b.byteOffset+44,(b.length-44)/2);
    assert.equal(data.length,16*24000);
    const peak=data.reduce((p,x)=>Math.max(p,Math.abs(x)),0);
    const rms=Math.sqrt(data.reduce((s,x)=>s+x*x,0)/data.length);
    assert(peak < 21000 && rms>1400 && rms<3600);
    assert(Math.abs(data[0]-data.at(-1))<peak*0.5);
  }
  const players=[], modes=[];
  let state;
  const audio={
    async setAudioModeAsync(m){ modes.push(m); },
    createAudioPlayer(source,options){
      // Without this a pause switches the phone's sound off under the next one.
      assert.equal(options.keepAudioSessionActive,true);
      const p={source, plays:0, play(){this.plays++;if(this.refuse)throw Error('call');this.playing=!this.dead;},pause(){this.playing=false;},remove(){this.removed=true;},
        addListener(type,fn){ assert.equal(type,'playbackStatusUpdate'); status=fn; return {remove(){}}; }};
      players.push(p);return p;
    }
  };
  const session=new SoothingPlayer(audio,s=>{state=s;});
  await Promise.all([session.toggle(sounds[0]),session.toggle(sounds[1])]);
  assert.equal(players.length,1);
  assert.equal(players[0].source,sounds[1].source);
  assert.equal(players[0].loop,true);
  assert.equal(players[0].volume,0.3);
  status({playing:true});assert.equal(state.playback.loading,false);
  session.setVolume(40);assert.equal(players[0].volume,0.4);
  const stale=status;
  await session.toggle(sounds[2]);
  assert(players[0].removed && !players[0].playing);
  stale({playbackState:'failed'});assert(players[1].playing);
  status({playing:true});session.onAppState(true);assert(players[1].playing);
  session.setBackground(false);session.onAppState(true);
  assert(players[1].removed && !poll);
  for (const n of durations) {
    await session.toggle(sounds[3]);status({playing:true});session.setMinutes(n);
    now+=n*60000-1;poll();assert.equal(state.playback.seconds,1);
    now++;poll();assert(!poll && !state.playback && players.at(-1).removed);
  }
  // A second tap while it is still opening gives up on it.
  await session.toggle(sounds[0]);await session.toggle(sounds[0]);assert(!poll);
  // Pausing holds the player and the time left; playing goes on from there.
  await session.toggle(sounds[0]);status({playing:true});session.setMinutes(15);
  const held=players.at(-1);
  now+=60000;poll();assert.equal(state.playback.seconds,14*60);
  await session.toggle(sounds[0]);
  assert(state.playback.paused && !held.playing && !held.removed);
  now+=600000;poll();assert.equal(state.playback.seconds,14*60);
  status({timeControlStatus:'paused',playing:false});assert(state.playback.paused);
  session.setMinutes(30);assert.equal(state.playback.seconds,30*60);
  await session.toggle(sounds[0]);
  assert(!state.playback.paused && held.playing && players.at(-1)===held);
  // A late status from before that must not pause it again.
  now+=500;held.playing=false;status({timeControlStatus:'paused',playing:false});assert(!state.playback.paused);held.playing=true;
  now+=59500;poll();assert.equal(state.playback.seconds,29*60);
  await session.toggle(sounds[0]);await session.toggle(sounds[1]);
  assert(held.removed && !state.playback.paused && state.playback.sound===sounds[1]);
  session.stop();assert(!state.playback && !poll);
  await session.toggle(sounds[0]);status({playbackState:'failed'});assert(state.error && !poll);
  await session.toggle(sounds[1]);status({playing:true});
  status({playbackState:'readyToPlay',error:'Item failed'});assert(state.error && !poll);
  await session.toggle(sounds[2]);status({timeControlStatus:'paused'});assert(state.playback.loading);
  status({playing:true});status({timeControlStatus:'paused',isBuffering:true});assert(state.playback);
  now+=2000;
  // A stale word that it stopped, while it plays, changes nothing.
  status({timeControlStatus:'paused',playing:false});assert(!state.playback.paused);
  // A call stops it; when iOS hands it back the words and the timer go on too.
  const called=players.at(-1), left=state.playback.seconds;
  called.playing=false;status({timeControlStatus:'paused',playing:false});assert(state.playback.paused && !called.removed);
  now+=300000;poll();assert.equal(state.playback.seconds,left);
  called.playing=true;status({playing:true});assert(!state.playback.paused);
  now+=1000;poll();assert.equal(state.playback.seconds,left-1);
  // Her own pause is never undone by a late word.
  await session.toggle(sounds[2]);status({playing:true});assert(state.playback.paused);
  // Refused during a call: still paused, she is told, the next tap works.
  called.refuse=true;await session.toggle(sounds[2]);assert(state.playback.paused && state.error);
  called.refuse=false;await session.toggle(sounds[2]);assert(!state.playback.paused && !state.error && called.playing);
  // It went silent without a word: asked again, and that brings it back.
  called.playing=false;const asked=called.plays;poll();poll();
  assert.equal(called.plays,asked+1);assert(called.playing);poll();assert(!state.playback.paused);
  // It stays silent: never "Đang phát" over silence.
  called.playing=false;called.dead=true;for(let i=0;i<6;i++)poll();assert(state.playback.paused);
  session.stop();assert(!poll && called.removed);
  await session.toggle(sounds[0]);players.at(-1).playing=false;players.at(-1).dead=true;now+=10000;poll();assert(state.error && !poll);
  await new SoothingPlayer(null,s=>{state=s;}).toggle(sounds[0]);assert(state.error && !state.playback);
  assert.equal(modes.at(-1).shouldPlayInBackground,false);
  console.log('PASS: six PCM loops, access, switches, pause and resume, volume, background, deadlines, cleanup, errors');
}
testAudio().catch(e=>{console.error(e);process.exitCode=1;});
function testContent() {
  const {LEAPS} = load('sampleData');
  const {library,featured} = load('library');
  const {leapArt,restArt} = load('leapArt');
  const {computeBabyState} = load('leapEngine');
  assert.equal(LEAPS.length,10);
  const games=LEAPS.flatMap(l=>l.sunnyPlay);
  assert.equal(games.length,30);
  assert.equal(new Set(games.map(g=>g.title)).size,30);
  assert.equal(new Set(games.flatMap(g=>g.steps)).size,90);
  for(const leap of LEAPS){
    const now = new Date(2026,0,1+leap.wk*7);
    const s = computeBabyState('2025-12-10','2026-01-01',now);
    assert.equal(s.sunny.refLeap.n,leap.n);
    assert.equal(s.leap.n,leap.n);
    assert(featured[s.leap.n]);
    assert.equal(leap.sunnyPlay.length,3);
    for(const g of leap.sunnyPlay)assert(g.steps.length===3 && g.steps.every(step=>step.trim().length>10));
  }
  const between = computeBabyState('2026-01-01',null,new Date(2026,0,1+6*7));
  assert.equal(between.sunny.refLeap.n,1);
  assert.equal(between.leap.n,2);
  const all=[...library,...Object.values(featured)];
  assert.equal(all.length,15);
  assert.equal(new Set(all.map(a=>a.title)).size,15);
  assert.equal(new Set(all.flatMap(a=>a.paragraphs)).size,45);
  assert.equal(library.filter(a=>a.premium).length,2);
  for(const a of all) {
    assert(a.paragraphs.length===3 && a.paragraphs.every(p=>p.trim()));
    if(a.headings) assert(a.headings.length===3 && a.headings.every(h=>h.trim()));
  }
  /* Every drawing a page asks for is on file. */
  const drawn=name=>assert(fs.existsSync(path.join(__dirname,'../assets/wonder/art',name+'.png')),name);
  library.forEach(a=>drawn(a.art));
  Object.values(restArt).forEach(drawn);
  for(const leap of LEAPS){
    const {signs,sheets=signs,skills=[],today,skillsTop,easyTop,detail,read,article}=leapArt[leap.n];
    assert(signs.length===3 && sheets.length===3);
    [...signs,...sheets,...skills.filter(n=>n!=='box'),today,detail,read,article].forEach(drawn);
    assert(leap.sunnyPlay[skillsTop] && leap.sunnyPlay[easyTop]);
    for(const i of [1,2,3]) assert(fs.existsSync(path.join(__dirname,`../assets/wonder/games/${leap.n}-${i}.png`)));
  }
  console.log('PASS: 10 leaps, 30 games, 90 steps, due date, between leaps, 15 distinct articles');
}
testContent();
