// node scripts/make-sounds.cjs. Original, deterministic mono PCM loops.
const fs = require('node:fs');
const path = require('node:path');
const rate = 24000, length = 16 * rate, tau = 2 * Math.PI;
let seed = 161226;
const random = () => ((seed = (1664525 * seed + 1013904223) >>> 0) / 2 ** 32);
function save(name, samples, rms) {
  const wav = Buffer.alloc(44 + length * 2);
  wav.write('RIFF'); wav.writeUInt32LE(wav.length - 8, 4); wav.write('WAVEfmt ', 8);
  wav.writeUInt32LE(16, 16); wav.writeUInt16LE(1, 20); wav.writeUInt16LE(1, 22);
  wav.writeUInt32LE(rate, 24); wav.writeUInt32LE(rate * 2, 28);
  wav.writeUInt16LE(2, 32); wav.writeUInt16LE(16, 34); wav.write('data', 36);
  wav.writeUInt32LE(length * 2, 40);
  let energy = 0, peak = 0;
  for (let i = 0; i < length; i++) {
    // Equal-power crossfade across the loop boundary.
    if (i < rate && samples.length > length) {
      const angle = Math.PI * i / (2 * rate);
      samples[i] = samples[i] * Math.sin(angle) + samples[length+i] * Math.cos(angle);
    }
    energy += samples[i] ** 2;
    peak = Math.max(peak, Math.abs(samples[i]));
  }
  const gain = Math.min(0.6 / peak, rms / Math.sqrt(energy / length));
  for (let i = 0; i < length; i++) wav.writeInt16LE(Math.round(samples[i] * gain * 32767), 44 + 2*i);
  fs.writeFileSync(path.join(__dirname, '../assets/sounds', name+'.wav'), wav);
}
for (const name of ['shh', 'rain', 'stream']) {
  const samples = new Float64Array(length + rate);
  let low = 0, mid = 0, high = 0;
  for (let i=0; i<samples.length; i++) {
    const t=i/rate, noise=random()*2-1;
    low += 0.024 * (noise-low);
    mid += 0.16 * (noise-mid);
    high += 0.52 * (noise-high);
    samples[i] = name === 'shh'
      ? (mid-low + 0.45*(high-mid)) * (0.12 + 0.88*Math.sin(Math.PI*t/2)**2)
      : name === 'rain' ? mid + 0.23*high : 1.3*low + 0.35*mid;
  }
  if (name !== 'shh') {
    const stream = name === 'stream';
    for (let k=0; k<(stream ? 1050 : 3400); k++) {
      const start = Math.floor(random()*samples.length);
      const hz = stream ? 300 + random()**2 * 1050 : 900 + random()*3200;
      const amp = random()**2 * (stream ? 0.22 : 0.34);
      const decay = stream ? 55 : 130;
      for (let j=0; j<rate*5/decay && j+start<samples.length; j++) {
        const t=j/rate;
        samples[start+j] += amp*(1-Math.exp(-800*t))*Math.exp(-decay*t)*
          Math.sin(tau*hz*t*(1+(stream?2.8:-1.4)*t));
      }
    }
  }
  save(name, samples, 0.082);
}
const heart = new Float64Array(length);
for (let beat=0;beat<20;beat++) {
  for (const [offset, pitch, level] of [[0.03,78,1],[0.31,92,0.66]]) {
    const start=Math.round(rate*(0.8*beat+offset+0.012*Math.sin(tau*beat/5)));
    for (let j=0;j<rate*0.23;j++) {
      const t=j/rate, phase=tau*pitch*t*(1-0.9*t);
      heart[start+j] += level*Math.sin(Math.PI*t/0.23)**2*Math.exp(-22*t)*
        (Math.sin(phase) + 0.52*Math.sin(phase*2) + 0.23*Math.sin(phase*3));
    }
  }
}
save('heartbeat', heart, 0.10);
