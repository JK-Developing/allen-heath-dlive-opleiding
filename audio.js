// Oefenband (24 gegenereerde mono-loops) of een echte multitrack, en de Web Audio-keten.
const Band = (() => {
  const SR = 32000, BT = .6, LEN = SR * BT * 16 | 0, R = (() => { let s = 5; return () => (s = (s * 16807) % 2147483647) / 1073741823.5 - 1; })();
  const CH = [[48, 52, 55], [43, 47, 50], [45, 48, 52], [41, 45, 48]], hz = m => 440 * 2 ** ((m - 69) / 12);
  const buf = () => new Float32Array(LEN), S = b => b * BT * SR | 0;
  const put = (o, at, n, f) => { for (let i = 0; i < n; i++) o[(at + i) % LEN] += f(i / SR, i / n); };
  const beats = (o, list, n, f) => list.forEach(b => put(o, S(b), n * SR | 0, f(b)));
  const all = (step, off = 0) => { const a = []; for (let b = off; b < 16; b += step) a.push(b); return a; };
  const KICK = [0, 2.5, 4, 6, 8, 10.5, 12, 14], SNARE = [1, 3, 5, 7, 9, 11, 13, 15];
  const kick = v => () => (t) => v * Math.sin(2 * Math.PI * (50 * t + 5 * (1 - Math.exp(-t * 32)))) * Math.exp(-t * 9);
  const snare = (v, nz) => () => { let l = 0; return t => { const n = R(); const h = n - l; l = n; return v * (Math.sin(2 * Math.PI * 190 * t) * Math.exp(-t * 20) + nz * h * Math.exp(-t * 15)); }; };
  const hat = (v, d) => () => { let a = 0, b = 0; return t => { const n = R(), h = n - 2 * a + b; b = a; a = n; return v * h * .3 * Math.exp(-t * d); }; };
  const saw = (f, t, n) => { let y = 0; for (let k = 1; k <= n; k++) y += Math.sin(2 * Math.PI * f * k * t) / k; return y; };
  const lp = (o, c) => { let y = 0; const a = 1 - Math.exp(-2 * Math.PI * c / SR); for (let q = 0; q < 2; q++) for (let i = 0; i < LEN; i++) o[i] = y += a * (o[i] - y); return o; };
  const MEL = [[0, 1.5, 67], [1.5, .5, 64], [2, 2, 67], [4, 1.5, 67], [5.5, .5, 69], [6, 2, 71], [8, 1.5, 72], [9.5, .5, 71], [10, 2, 69], [12, 1, 69], [13, 1, 67], [14, 1.7, 65]];
  const voice = (sh, det) => { const o = buf(), F = [700, 1150, 2700]; MEL.forEach(([b, d, m]) => { const f = hz(m + sh), nh = Math.min(16, 5000 / f | 0);
    const A = Array.from({ length: nh }, (_, k) => F.reduce((s, c, j) => s + [1, .6, .3][j] * Math.exp(-(((k + 1) * f - c) ** 2) / 90000), .06)); let ph = 0;
    put(o, S(b), d * BT * SR | 0, (t, u) => { ph += f * (1 + det + .008 * Math.sin(34 * t) * Math.min(1, t * 3)) / SR; let y = 0; for (let k = 0; k < nh; k++) y += A[k] * Math.sin(2 * Math.PI * ph * (k + 1)); return y * Math.min(1, t * 25, (1 - u) * 9); }); }); return o; };
  const chords = (sh, n, env, per, det = 0) => { const o = buf(); all(per).forEach(b => { const c = CH[b / 4 | 0]; put(o, S(b), per * BT * SR | 0, (t, u) => c.reduce((s, m) => s + saw(hz(m + sh) * (1 + det), t, n), 0) * env(t, u)); }); return o; };
  const GEN = [
    () => { const o = buf(); beats(o, KICK, .5, kick(1)); return o; },
    () => { const o = buf(); beats(o, SNARE, .35, snare(1, .5)); return o; },
    () => { const o = buf(); beats(o, SNARE, .35, snare(-1, .9)); return o; },
    () => { const o = buf(); beats(o, all(.5), .15, hat(1, 45)); return o; },
    () => { const o = buf(); beats(o, [14.5, 14.75, 7.5], .5, () => t => Math.sin(2 * Math.PI * (130 * t + 1.2 * (1 - Math.exp(-t * 20)))) * Math.exp(-t * 8)); return o; },
    () => { const o = buf(); beats(o, [15.25, 15.5, 7.75], .6, () => t => Math.sin(2 * Math.PI * (82 * t + 1.2 * (1 - Math.exp(-t * 20)))) * Math.exp(-t * 7)); return o; },
    () => { const o = buf(); beats(o, [0, 8], 2, hat(1, 2.4)); beats(o, all(.5), .15, hat(.25, 40)); beats(o, SNARE, .2, snare(.3, .5)); return o; },
    () => { const o = buf(); beats(o, [0, 12], 2, hat(1, 2.8)); beats(o, all(.5), .15, hat(.2, 40)); beats(o, SNARE, .2, snare(.3, .5)); return o; },
    () => bass(1800), () => bass(600),
    () => lp(chords(12, 9, (t, u) => Math.exp(-t * 2.2) * Math.min(1, t * 200), 1), 2600), () => lp(chords(12, 11, (t, u) => Math.exp(-t * .5) * Math.min(1, (1 - u) * 20), 4, .004), 2200),
    () => { const o = buf(); all(.5).forEach(b => { const c = CH[b / 4 | 0], f = hz(c[(b * 2) % 3] + 12); put(o, S(b), .7 * SR | 0, t => saw(f, t, 8) * Math.exp(-t * 6)); }); return o; },
    () => chords(12, 2, (t, u) => Math.exp(-t * 1.1) * Math.min(1, t * 90, (1 - u) * 20), 2), () => chords(24, 2, (t, u) => Math.exp(-t * 1.4) * Math.min(1, t * 90, (1 - u) * 20), 2),
    () => lp(chords(12, 7, (t, u) => Math.min(1, t * 1.5, (1 - u) * 6), 4, .003), 900),
    () => voice(0, 0), () => voice(-3, .002), () => voice(-7, -.002), () => voice(5, .001),
    () => { const o = buf(); for (let b = 0; b < 15.5; b += .42 + .15 * R()) { const f = 115 + 25 * R(), c = 600 + 350 * R(); put(o, S(b), .2 * SR | 0, (t, u) => { let y = 0; for (let k = 1; k < 22; k++) y += Math.sin(2 * Math.PI * f * k * t) * (Math.exp(-((k * f - c) ** 2) / 60000) + .3 * Math.exp(-((k * f - 1900) ** 2) / 90000)); return y * Math.sin(Math.PI * u); }); } return o; },
    () => arp(0), () => arp(1),
    () => { const o = buf(); all(1).forEach(b => put(o, S(b), .04 * SR | 0, t => Math.sin(2 * Math.PI * (b % 4 ? 1000 : 1500) * t) * Math.exp(-t * 90))); return o; }
  ];
  function bass(c) { const o = buf(); all(.5).forEach(b => { const f = hz(CH[b / 4 | 0][0] - 12); put(o, S(b), .3 * SR | 0, (t, u) => saw(f, t, 8) * Math.exp(-t * 3) * Math.min(1, t * 200, (1 - u) * 15)); }); return lp(o, c); }
  function arp(p) { const o = buf(); all(.5, p * .25).forEach(b => { const f = hz(CH[b / 4 | 0][(b * 2 | 0) % 3] + 24); put(o, S(b), .3 * SR | 0, t => Math.sin(2 * Math.PI * f * t) * Math.exp(-t * 9)); }); return o; }
  let data = [], env = [], own = null, len = LEN; const STEP = SR * .04 | 0; // own: gegenereerde band, bewaard om terug te kunnen
  // Normaliseert op piek 1 (0 dB) en geeft de omhullende voor de meters
  function follow(o) { let m = 0; for (const x of o) { const a = x < 0 ? -x : x; if (a > m) m = a; } const g = m > .0005 ? 1 / m : 0, e = new Float32Array(Math.ceil(o.length / STEP)); for (let j = 0; j < o.length; j++) { o[j] *= g; const k = j / STEP | 0, a = Math.abs(o[j]); if (a > e[k]) e[k] = a; } return e; }
  // Echte opnames hebben hogere pieken en klinken dus zachter: maak ze even luid als de oefenband
  let boost = 1;
  const power = d => Math.sqrt(d.reduce((a, x) => { let q = 0; for (let i = 0; i < x.length; i += 7) q += x[i] * x[i]; return a + q * 7 / x.length; }, 0));
  // Wisselt de muziek. null = terug naar de oefenband. Ontbrekende sporen blijven stil.
  function use(d) {
    own ??= { data, env }; if (d) { len = d.find(Boolean).length; data = d.map(x => x || new Float32Array(len)); env = data.map(follow); boost = Math.max(1, Math.min(5, power(own.data) / (power(data) || 1))); } else { ({ data, env } = own); len = LEN; boost = 1; }
    if (ctx) { load(ctx.currentTime + .08); tA = t0; if (!on) t0 = performance.now() / 1000; } else t0 = performance.now() / 1000;
  }
  function load(at) {
    make.src?.forEach(s => { s.stop(); s.disconnect(); }); C.forEach(n => n.cur = -1); t0 = at;
    make.src = data.map(d => { const b = ctx.createBuffer(1, len, SR); b.copyToChannel(d, 0); const s = ctx.createBufferSource(); s.buffer = b; s.loop = true; s.start(at); return s; });
  }
  async function build(cb) {
    for (let i = 0; i < 24; i++) {
      const o = GEN[i](); data[i] = o; env[i] = follow(o); cb?.(i + 1); await new Promise(r => setTimeout(r));
    }
  }
  // meters lopen op de omhullende, ook zonder geluid
  let ctx, tA = 0, t0 = performance.now() / 1000, on = false, C = [], foh, me, meGate, meDrop, out, nz = {};
  const pos = () => ((on ? ctx.currentTime : performance.now() / 1000) - t0 + 100 * len / SR) % (len / SR);
  const peak = i => env[i] ? env[i][Math.min(env[i].length - 1, pos() * SR / STEP | 0)] : 0;
  const lin = db => db <= -90 ? 0 : 10 ** (db / 20);
  function make() {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    const lim = ctx.createDynamicsCompressor(); lim.threshold.value = -6; lim.ratio.value = 12; lim.attack.value = .003;
    out = ctx.createGain(); out.gain.value = 0; out.connect(lim).connect(ctx.destination);
    foh = ctx.createGain(); me = ctx.createGain(); foh.connect(out);
    const noise = f => { const b = ctx.createBuffer(1, SR * 2, SR), d = b.getChannelData(0); f(d); const s = ctx.createBufferSource(); s.buffer = b; s.loop = true; s.start(); return s; };
    nz.hum = noise(d => { for (let i = 0; i < d.length; i++) d[i] = .5 * Math.sin(2 * Math.PI * 50 * i / SR) + .35 * Math.sin(2 * Math.PI * 100 * i / SR) + .25 * Math.sin(2 * Math.PI * 150 * i / SR); });
    nz.crackle = noise(d => { let v = 0; for (let i = 0; i < d.length; i++) { if (Math.random() < .0012) v = Math.random() * 2 - 1; v *= .93; d[i] = v; } });
    nz.drop = noise(d => { for (let i = 0; i < d.length; i++) { const t = i / SR; d[i] = (t > .3 && t < .62) || (t > .95 && t < 1.08) || (t > 1.5 && t < 1.85) ? -1 : 0; } }); // uitval van digitaal draadloos
    meGate = ctx.createGain(); meDrop = ctx.createGain(); meDrop.gain.value = 0; nz.drop.connect(meDrop).connect(meGate.gain);
    const curve = new Float32Array(1025).map((_, i) => Math.max(-.25, Math.min(.25, (i - 512) / 512))); // knipt op 0 dBFS (schaal 4)
    me.connect(meGate).connect(out);
    const ir = ctx.createBuffer(2, ctx.sampleRate * 1.8 | 0, ctx.sampleRate); // galm: samplerate moet gelijk zijn aan de context
    for (const c of [0, 1]) { const d = ir.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / ctx.sampleRate * 3.4); }
    const rev = ctx.createConvolver(); rev.buffer = ir; rev.connect(foh);
    C = E.SRC.map((_, c) => {
      const n = { src: E.SRC.map(() => null), pre: ctx.createGain(), hum: ctx.createGain(), crackle: ctx.createGain(), clip: ctx.createWaveShaper(), hpf: ctx.createBiquadFilter(), lo: ctx.createBiquadFilter(), mid: ctx.createBiquadFilter(), mid2: ctx.createBiquadFilter(), gt: ctx.createGain(), fx: ctx.createGain(), hi: ctx.createBiquadFilter(), comp: ctx.createDynamicsCompressor(), wet: ctx.createGain(), dry: ctx.createGain(), fad: ctx.createGain(), pan: ctx.createStereoPanner(), mg: ctx.createGain(), mp: ctx.createStereoPanner(), gate: ctx.createGain(), dm: ctx.createGain(), cur: -1 };
      n.dm.gain.value = 0; nz.drop.connect(n.dm).connect(n.gate.gain);
      n.clip.curve = curve; n.hpf.type = 'highpass'; n.lo.type = 'lowshelf'; n.lo.frequency.value = 160; n.mid.type = 'peaking'; n.mid.frequency.value = 900; n.mid.Q.value = .9; n.mid2.type = 'peaking'; n.mid2.frequency.value = 2500; n.fx.gain.value = 0; n.hi.type = 'highshelf'; n.hi.frequency.value = 4500;
      n.comp.threshold.value = -26; n.comp.ratio.value = 4; const up = ctx.createGain(); up.gain.value = 4;
      for (const k of ['hum', 'crackle']) { n[k].gain.value = 0; nz[k].connect(n[k]).connect(n.clip); }
      n.pre.connect(n.gate).connect(n.clip); n.clip.connect(up); up.connect(n.hpf).connect(n.gt).connect(n.lo).connect(n.mid).connect(n.mid2).connect(n.hi); n.hi.connect(n.dry).connect(n.fad); n.hi.connect(n.comp).connect(n.wet).connect(n.fad); n.dry.connect(n.fx); n.wet.connect(n.fx); n.fx.connect(rev); n.fad.connect(n.pan).connect(foh);
      up.connect(n.mg).connect(n.mp).connect(me); return n;
    });
    load(ctx.currentTime + .08);
  }
  function sync(w, d, M, listen, vol) {
    if (!ctx) return; const now = ctx.currentTime, set = (p, v) => p.setTargetAtTime(v, now, .015), kn = {};
    if (listen >= 0) E.KEYS.forEach((k, i) => k.ch.forEach((c, j) => kn[c] = [w.mePatch[i] && !E.ear(w, listen).off ? lin(E.meDb(M[listen].vol[i])) : 0, k.ch.length === 2 ? (j ? .7 : -.7) : k.ch.length > 2 ? d[c].pan : M[listen].pan[i]]));
    C.forEach((n, c) => {
      const s = E.signal(w, d, c), ch = d[c];
      if (s.src !== n.cur) { if (n.cur >= 0) make.src[n.cur].disconnect(n.pre); if (s.src >= 0) make.src[s.src].connect(n.pre); n.cur = s.src; }
      const g = s.src < 0 ? 0 : lin(s.db), f = ch.mute || ch.fader <= -60 ? 0 : lin(ch.fader);
      set(n.pre.gain, g * .25 * (ch.pol ? -1 : 1)); set(n.hum.gain, s.noise === 'hum' ? .05 : 0); set(n.dm.gain, s.noise === 'drop' ? 1 : 0); set(n.crackle.gain, s.noise === 'crackle' ? .12 : 0);
      set(n.hpf.frequency, ch.hpf); const q = ch.eq || [{ f: 160, g: ch.lo }, { f: 900, g: ch.mid, q: .9 }, { f: 2500, g: 0, q: 1 }, { f: 4500, g: ch.hi }]; [n.lo, n.mid, n.mid2, n.hi].forEach((x, i) => { set(x.frequency, Math.min(q[i].f, SR / 2 - 200)); set(x.gain, q[i].g); if (q[i].q) set(x.Q, q[i].q); });
      set(n.comp.threshold, ch.cmp ? ch.cmp.thr : -26); set(n.comp.ratio, ch.cmp ? ch.cmp.ratio : 4); set(n.fx.gain, ch.fx || 0); set(n.wet.gain, ch.comp ? (ch.cmp ? lin(ch.cmp.gain) : 1.3) : 0); set(n.dry.gain, ch.comp ? 0 : 1);
      set(n.fad.gain, f); set(n.pan.pan, ch.pan); set(n.mg.gain, (kn[c]?.[0] || 0) * (w.tap === 'post' ? f : 1)); set(n.mp.pan, kn[c]?.[1] || 0);
    });
    set(meDrop.gain, listen >= 0 && E.ear(w, listen).drop ? 1 : 0);
    set(foh.gain, listen < 0 ? .8 * boost : 0); set(me.gain, listen < 0 ? 0 : (M[listen].master / 100) ** 2 * 1.6 * boost); set(out.gain, on ? (vol / 100) ** 2 * 1.4 : 0);
  }
  const gate = (c, open) => { if (!C[c] || C[c].open === open) return; C[c].open = open; C[c].gt.gain.setTargetAtTime(open ? 1 : .03, ctx.currentTime, open ? .002 : .05); };
  async function toggle() {
    if (!ctx) { make(); tA = t0; }
    if (on) { const p = pos(); on = false; t0 = performance.now() / 1000 - p; await ctx.suspend(); }
    else { on = true; t0 = tA; await ctx.resume(); }
    return on;
  }
  return { SR, use, build, sync, toggle, peak, gate, get on() { return on; }, get ready() { return env.length === 24; } };
})();
