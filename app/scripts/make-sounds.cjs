// node scripts/make-sounds.cjs. Original, deterministic mono PCM loops.
const fs = require('node:fs');
const path = require('node:path');
const rate = 24000, length = 16 * rate, tau = 2 * Math.PI;
let seed = 161226;
const random = () => ((seed = (1664525 * seed + 1013904223) >>> 0) / 2 ** 32);
/* An iPhone's own speaker gives next to nothing under 400 Hz, and a heartbeat
   is all under it: on the phone it was silence. This is the soft "thup" over
   the beat, in the band the speaker can play. It has its own dice, so the
   other sounds stay the same to the byte. */
let dice = 5021;
const soft = () => ((dice = (1664525 * dice + 1013904223) >>> 0) / 2 ** 32) * 2 - 1;
const band = (from, to) => {
  let a = 0, b = 0, c = 0, d = 0;
  const lo = 1-Math.exp(-tau*from/rate), hi = 1-Math.exp(-tau*to/rate);
  return () => { a += hi*(soft()-a); b += hi*(a-b); c += lo*(b-c); d += lo*(b-c-d); return b-c-d; };
};
const thup = (out, start, seconds, level) => {
  const n = band(420, 1000);
  for (let j=0; j<rate*0.05; j++) n();
  for (let j=0; j<rate*seconds; j++) {
    const t=j/rate;
    out[(start+j)%length] += level*Math.sin(Math.PI*t/seconds)**2*Math.exp(-14*t)*n();
  }
};
// A second of silence: iOS only buzzes for a notice that has a sound, and
// "đổi bên" must not ring over a sleeping baby.
{
  const wav = Buffer.alloc(44 + rate * 2);
  wav.write('RIFF'); wav.writeUInt32LE(wav.length - 8, 4); wav.write('WAVEfmt ', 8);
  wav.writeUInt32LE(16, 16); wav.writeUInt16LE(1, 20); wav.writeUInt16LE(1, 22);
  wav.writeUInt32LE(rate, 24); wav.writeUInt32LE(rate * 2, 28);
  wav.writeUInt16LE(2, 32); wav.writeUInt16LE(16, 34); wav.write('data', 36);
  wav.writeUInt32LE(rate * 2, 40);
  fs.writeFileSync(path.join(__dirname, '../assets/sounds/quiet.wav'), wav);
}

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
    thup(heart, start, 0.2, 4.2*level);
  }
}
save('heartbeat', heart, 0.10);

/* The two below join their own ends, so that the beat and the swell, which
   already repeat exactly, are not doubled by the crossfade in save(). */
const joined = noise => {
  const out = noise.slice(0, length);
  for (let i=0; i<rate; i++) {
    const angle = Math.PI*i/(2*rate);
    out[i] = noise[i]*Math.sin(angle) + noise[length+i]*Math.cos(angle);
  }
  return out;
};
const lowpass = (cut, poles) => {
  const k = 1-Math.exp(-tau*cut/rate), s = new Float64Array(poles);
  return x => { for (let p=0;p<poles;p++) { s[p] += k*(x-s[p]); x = s[p]; } return x; };
};

/* Sea waves: two long swells, dark noise that brightens as each one breaks. */
{
  const deep = new Float64Array(length+rate), foam = new Float64Array(length+rate);
  const a = lowpass(420,2), b = lowpass(2600,1), rumble = lowpass(60,1);
  for (let i=0; i<deep.length; i++) {
    const n = random()*2-1, d = a(n);
    deep[i] = 3*(d-rumble(d));
    foam[i] = b(n)-0.4*d;
  }
  const d = joined(deep), f = joined(foam);
  save('waves', d.map((x,i) => {
    const t = i/rate, p = (t % 8)/8;
    // Rises over 40% of the swell, falls away over the rest.
    const swell = p < 0.4 ? Math.sin(Math.PI*p/0.8)**2 : Math.cos(Math.PI*(p-0.4)/1.2)**2;
    return x*(0.3+0.7*swell) + f[i]*0.55*swell**2.2;
  }), 0.082);
}

/* Inside the womb: the mother's pulse, the blood rushing with it, and the
   gurgles of her stomach, all as if heard through water. */
{
  const rush = new Float64Array(length+rate);
  const lp = lowpass(330,3), rumble = lowpass(45,1), upper = band(420,1000);
  for (let i=0; i<rush.length; i++) { const x = lp(random()*2-1); rush[i] = 9*(x-rumble(x)) + 3.4*upper(); }
  const out = joined(rush).map((x,i) => {
    const p = ((i/rate) % 0.8)/0.8;
    return x*(0.42+0.58*Math.exp(-((p-0.22)**2)/0.022));
  });
  for (let beat=0; beat<20; beat++)
    for (const [offset,pitch,level] of [[0.02,62,1.15],[0.3,78,0.7]]) {
      const start = Math.round(rate*(0.8*beat+offset));
      for (let j=0; j<rate*0.24; j++) {
        const t=j/rate, phase=tau*pitch*t*(1-0.7*t);
        out[(start+j)%length] += 1.5*level*Math.sin(Math.PI*t/0.24)**2*Math.exp(-15*t)*
          (Math.sin(phase)+0.6*Math.sin(phase*2)+0.35*Math.sin(phase*3));
      }
      thup(out, start, 0.22, 9*level);
    }
  for (let g=0; g<5; g++) {
    // A gurgle is a run of slow, low bubbles.
    let at = 16*(g+0.2+0.5*random())/5;
    for (let k=0, n=5+Math.floor(random()*6); k<n; k++) {
      const hz=130+random()*150, amp=0.16+0.2*random(), start=Math.floor(at*rate);
      for (let j=0; j<rate*0.16; j++) {
        const t=j/rate;
        out[(start+j)%length] += amp*Math.sin(Math.PI*t/0.16)**2*Math.sin(tau*hz*t*(1+2.4*t));
      }
      at += 0.06+0.09*random();
    }
  }
  save('womb', out, 0.09);
}
