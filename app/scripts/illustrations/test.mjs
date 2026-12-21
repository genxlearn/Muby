import assert from 'node:assert/strict';
import {readFileSync, readdirSync, statSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {dirname, resolve} from 'node:path';
import sharp from 'sharp';
import ts from 'typescript';

// Validate the bytes Metro actually resolves, including the deferred factories.
const registry = fileURLToPath(new URL('../../src/mascot/poses.ts', import.meta.url));
const {outputText} = ts.transpileModule(readFileSync(registry,'utf8'), {
  compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}
});
const files = new Set();
const exported = {};
new Function('exports','require',outputText)(exported, relative => {
  const file = resolve(dirname(registry), relative);
  files.add(file);
  return file;
});
assert.equal(files.size,0,'initial import must not resolve any images');
const {poses, GRID} = exported;
assert.equal(GRID,5);

// Run Film's actual transform graph with a fractional native playback clock.
// Quantizing easing only fails here: iOS interpolates its 60 Hz timing samples.
function checkPlayback() {
  let clock, timing;
  const Animated = {
    Value: class { constructor(initial) { clock = this; this.initial = initial; } },
    modulo: (node, divisor) => () => node.value % divisor,
    subtract: (node, fraction) => ({
      interpolate: ({inputRange, outputRange}) => () => {
        const index = inputRange.indexOf(node.value - fraction());
        assert.ok(index >= 0, 'fractional atlas position');
        return outputRange[index];
      },
    }),
    timing: (_, config) => { timing = config; return { start() {} }; },
  };
  const source = readFileSync(new URL('../../src/mascot/Illustration.tsx', import.meta.url), 'utf8');
  const {outputText} = ts.transpileModule(source + '\nexport { Film };', {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.React }
  });
  const react = {
    createElement: (_, props) => props,
    useState: () => [true], useEffect: f => f(), useRef: current => ({current}), useMemo: f => f(),
  };
  const modules = { react, './poses': exported, 'react-native': { Animated, Easing: {linear: t => t} } };
  const mod = {};
  new Function('exports', 'require', outputText)(mod, name => modules[name]);
  const {style} = mod.Film({clip: {motion: () => null}, width: 160, height: 192});
  assert.equal(timing.useNativeDriver, true);
  const [{translateX}, {translateY}] = style.transform;
  const last = GRID * GRID - 1;
  const ticks = Math.round(timing.duration * 60 / 1000);
  const samples = Array.from({length: ticks + 1}, (_, i) => timing.easing(i / ticks));
  for (const hz of [60, 90, 120]) {
    const count = Math.ceil(ticks * hz / 60);
    for (let i = 0; i <= count; i++) {
      const tick = Math.min(ticks, (i + 0.37) * 60 / hz);
      const t = tick / ticks;
      const low = Math.floor(tick);
      const value = samples[low] + (samples[Math.ceil(tick)] - samples[low]) * (tick - low);
      clock.value = clock.initial + value * (timing.toValue - clock.initial);
      const index = Math.round(last * t);
      assert.equal(translateX(), -(index % GRID) * 160);
      assert.equal(translateY(), -Math.floor(index / GRID) * 192);
    }
  }
}
checkPlayback();

for(const [name,clip] of Object.entries(poses)) {
  const poster = clip.still(), atlas = clip.motion();
  const {width,height} = await sharp(poster).metadata();
  const film = sharp(atlas);
  const m = await film.metadata();
  assert.equal(m.width,width*GRID);
  assert.equal(m.height,height*GRID);
  assert.ok(m.width*m.height*4<=12*1024*1024, name+' decoded size');
  assert.ok(m.hasAlpha && m.format==='png');
  const frame = i => film.clone().extract({left:i%GRID*width,top:Math.floor(i/GRID)*height,width,height}).ensureAlpha().raw().toBuffer();
  const first=await frame(0);
  assert.ok(first.equals(await frame(GRID*GRID-1)),name+' must return to rest');
  assert.ok(!first.equals(await frame(7)),name+' must move');
  const rest=await sharp(poster).ensureAlpha().raw().toBuffer();
  // Transparent palette entries can carry arbitrary RGB. Compare visible colors.
  const visible=(pixels,i)=>i%4===3 ? pixels[i] : pixels[i]*pixels[i|3]/255;
  const difference=first.reduce((sum,_,i)=>sum+Math.abs(visible(first,i)-visible(rest,i)),0)/first.length;
  assert.ok(difference<4,name+' poster does not match first frame');
}
const bytes=[...files].reduce((sum,file)=>sum+statSync(file).size,0);
const folder=fileURLToPath(new URL('../../assets/bong/',import.meta.url));
assert.equal(files.size,readdirSync(folder).filter(f=>f.endsWith('.png')).length);
assert.ok(bytes<4*1024*1024,'asset budget');
console.log('PASS',Object.keys(poses).length,'clips, deferred access, dimensions, motion, endpoints,',bytes,'bytes');
