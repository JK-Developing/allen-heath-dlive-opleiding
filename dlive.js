// Oefentafel met drie indelingen (dLive C3500, dLive CTi1500, SQ7+): eigen toestand (L), eigen lessen, geluid via Band.
const DLive = (() => {
  const MIX = ['Mon 1', 'Mon 2', 'Mon 3', 'Mon 4', 'FX 1 Galm'], FX = 4;
  const DCA = [['Drums', [0, 1, 2, 3, 4, 5, 6, 7]], ['Band', [8, 9, 10, 11, 12, 13, 14, 15]], ['Zang', [16, 17, 18, 19]], ['Tracks', [21, 22]]];
  const COL = c => c < 8 ? '#6fe08a' : c < 10 ? '#8fb4ff' : c < 13 ? '#ffb35c' : c < 16 ? '#c9a6ff' : c < 21 ? '#ff97a5' : '#7fd8e6';
  const KORT = ['Kick', 'Snare b', 'Snare o', 'Hi-hat', 'Tom', 'Floor', 'OH L', 'OH R', 'Bas DI', 'Bas mic', 'Gtr 1', 'Gtr 2', 'Akoest', 'Keys L', 'Keys R', 'Synth', 'Lead', 'Zang 2', 'Zang 3', 'Zang 4', 'Spreker', 'Track L', 'Track R', 'Klik'];
  const KSQ = ['Kick', 'Sn bov', 'Sn ond', 'Hihat', 'Tom', 'Floor', 'OH L', 'OH R', 'BasDI', 'BasM', 'Gtr 1', 'Gtr 2', 'Akst', 'KeyL', 'KeyR', 'Synth', 'Lead', 'Zng2', 'Zng3', 'Zng4', 'Spkr', 'TrkL', 'TrkR', 'Klik'];
  // ---------- Modellen: welke strips liggen op welke laag, per bank ----------
  const INP = [...Array(24).keys()], MAST = ['M0', 'M1', 'M2', 'M3', 'M4', 'R', 'D0', 'D1', 'D2', 'D3', 'LR'];
  const TF = {
    c35: { n: 'dLive C3500', s: '24 faders, 2 schermen', banks: [{ A: INP.slice(0, 12), B: MAST }, { A: INP.slice(12), B: MAST }], w: 12, scr: ['Meters', 'FX', 'I/O', 'Scenes', 'Ganging', 'MixRack', 'Surface', 'Util', 'Routing'] },
    cti: { n: 'dLive CTi1500', s: 'nieuwste dLive, 12 faders', banks: [{ A: INP.slice(0, 12), B: INP.slice(12), C: MAST }], w: 12, scr: ['Meters', 'FX', 'I/O', 'Scenes', 'Ganging', 'MixRack', 'Surface', 'Util', 'Routing', 'Processing'] },
    sq: { n: 'SQ7+', s: 'nieuwste SQ, 33 faders', banks: [{ A: [...INP, 'R', 'D0', 'D1', 'D2', 'D3'], B: ['M0', 'M1', 'M2', 'M3', 'M4'] }], w: 32, scr: ['Processing', 'Routing', 'Meters', 'FX', 'Scenes', 'Setup', 'Utility', 'I/O'] }
  };
  let mod = 'c35';
  const sq = () => mod === 'sq', two = () => mod === 'c35', T0 = () => TF[mod], RK = () => sq() ? 'stagebox' : 'MixRack', lid = l => (sq() ? 'sq-' : '') + l.id;
  const page = b => sq() && U.all ? ['M0', 'M1', 'M2', 'M3', 'M4'] : T0().banks[b][U.lay[b]] || [];
  const seen = k => T0().banks.some((_, b) => page(b).includes(k)) || (sq() && (k[0] === 'M' || k === 'LR'));
  const home = k => { for (let b = T0().banks.length - 1; b >= 0; b--) for (const l in T0().banks[b]) if (T0().banks[b][l].includes(k)) return b + l; };
  const TABS = ['Preamp', 'Filters', 'Gate', 'PEQ', 'Compressor'];
  const EQN = ['Laag', 'Laag-midden', 'Hoog-midden', 'Hoog'], EQF = [100, 350, 2500, 8000];
  const clone = x => JSON.parse(JSON.stringify(x)), cl = (v, a, b) => Math.min(b, Math.max(a, v)), lin = d => d <= -60 ? 0 : 10 ** (d / 20);
  const flat = () => ({ hpfOn: false, hpf: 100, gate: { on: false, thr: -60 }, eqOn: true, eq: EQF.map((f, i) => ({ f, g: 0, q: 1 })), cmp: { on: false, thr: -10, ratio: 3, gain: 0 } });
  function fresh() {
    return { ch: E.desk('band').map((c, i) => ({ ...flat(), patch: c.patch, gain: c.gain, p48: c.p48, pol: c.pol, hpfOn: c.hpf > 20, hpf: c.hpf > 20 ? c.hpf : 100, pan: c.pan, fader: c.fader, mute: c.mute, lr: true, safe: false })),
      send: MIX.map((_, m) => E.SRC.map(() => ({ lv: -60, pre: m !== FX }))), mix: MIX.map(() => ({ lv: 0, mute: false })), dca: DCA.map(() => ({ lv: 0, mute: false })), lr: { lv: 0, mute: false }, ret: { lv: -6, mute: false }, scenes: ['Begin', 'Lied 1', 'Lied 2', 'Spreker'].map(n => ({ n, s: null })) };
  }
  const U0 = () => ({ lay: T0().banks.map(() => 'A'), all: false, view: 0, wid: false, sr: 0, cue: 1, sel: 0, scr: two() ? 'Meters' : 'Processing', tab: 'Preamp', act: -1, rot: 'gain', fn: '', par: 'gain', pafl: [], pm: -1, clip: null, msg: '', last: '' });
  let drag = null, L = fresh(), U = U0(), W = E.world('band'), les = null, step = 0, exam = null, api, root, box, out = [];

  // ---------- Parameters: [naam, min, max, stap, eenheid, logaritmisch] ----------
  const db = v => v <= -60 ? '−∞' : (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(Math.round(v * 10) / 10).toString().replace('.', ',');
  const hz = f => f >= 1000 ? (f / 1000).toFixed(1).replace('.', ',') + ' kHz' : Math.round(f) + ' Hz';
  function par(k, c = U.sel) {
    const x = L.ch[c], da = E.isDante(x.patch), P = (n, o, p, a, b, f, log) => ({ n, a, b, log, get: () => o[p], set: v => { o[p] = Math.round(cl(v, a, b) * (log ? 1 : 10)) / (log ? 1 : 10); }, f: () => f(o[p]) }), d = v => db(v) + ' dB';
    if (k === 'gain') return P(da ? 'Trim' : 'Gain', x, 'gain', da ? -20 : 0, da ? 20 : 60, d);
    if (k === 'pan') return { ...P('Pan', x, 'pan', -1, 1, v => Math.abs(v) < .05 ? 'midden' : (v < 0 ? 'L ' : 'R ') + Math.round(Math.abs(v) * 100)) };
    if (k === 'hpf') return P('HPF-frequentie', x, 'hpf', 20, 800, hz, true);
    if (k === 'gthr') return P('Threshold', x.gate, 'thr', -60, 0, d);
    if (k === 'cthr') return P('Threshold', x.cmp, 'thr', -40, 0, d);
    if (k === 'crat') return P('Ratio', x.cmp, 'ratio', 1, 10, v => v.toString().replace('.', ',') + ' : 1');
    if (k === 'cgain') return P('Gain', x.cmp, 'gain', 0, 12, d);
    if (k[0] === 'e') { const b = x.eq[k[2]], t = k[1]; return t === 'f' ? P(EQN[k[2]] + ', frequentie', b, 'f', 20, 18000, hz, true) : t === 'g' ? P(EQN[k[2]] + ', gain', b, 'g', -15, 15, d) : P(EQN[k[2]] + ', breedte (Q)', b, 'q', .4, 6, v => v.toString().replace('.', ',')); }
    if (k[0] === 's') { const s = L.send[k[1]][c]; return P('Send naar ' + MIX[k[1]], s, 'lv', -60, 10, d); }
  }
  const norm = p => p.log ? Math.log(p.get() / p.a) / Math.log(p.b / p.a) : (p.get() - p.a) / (p.b - p.a);
  const denorm = (p, n) => p.set(p.log ? p.a * (p.b / p.a) ** cl(n, 0, 1) : p.a + cl(n, 0, 1) * (p.b - p.a));
  const f2p = v => v <= -60 ? 0 : v >= -20 ? 40 + (v + 20) * 2 : v + 60, p2f = p => p <= 0 ? -60 : p >= 40 ? (p - 40) / 2 - 20 : p - 60;

  // ---------- Wat hoor je? ----------
  const dcaOf = c => DCA.reduce((a, [, l], i) => l.includes(c) ? { lv: a.lv + (L.dca[i].lv <= -60 ? -99 : L.dca[i].lv), mute: a.mute || L.dca[i].mute } : a, { lv: 0, mute: false });
  const plus = (...a) => a.some(v => v <= -60) ? -60 : cl(a.reduce((x, y) => x + y, 0), -60, 20);
  function calc() {
    out = L.ch.map((x, c) => {
      const g = dcaOf(c), dead = x.mute || g.mute, main = plus(x.fader, g.lv); let f = plus(main, L.lr.lv), m = dead || !x.lr || L.lr.mute, fx = dead ? 0 : lin(plus(L.send[FX][c].lv, L.send[FX][c].pre ? 0 : main, L.mix[FX].lv, L.ret.lv));
      if (L.mix[FX].mute || L.ret.mute) fx = 0;
      if (U.pafl.length) { f = 0; m = !U.pafl.includes(c); fx = 0; }
      else if (U.pm >= 0) { const s = L.send[U.pm][c]; f = plus(s.lv, s.pre ? 0 : main, L.mix[U.pm].lv); m = dead; fx = 0; }
      return { patch: x.patch, gain: x.gain, p48: x.p48, pol: x.pol, hpf: x.hpfOn ? x.hpf : 20, lo: 0, mid: 0, hi: 0, eq: x.eqOn ? x.eq : x.eq.map(b => ({ ...b, g: 0 })), comp: x.cmp.on, cmp: x.cmp, fader: f, mute: m, pan: x.pan, fx };
    });
  }
  const pk = c => { const s = E.signal(W, out, c); return s.src < 0 ? -Infinity : s.db; };
  const lvl = c => { const s = E.signal(W, out, c); return s.src < 0 ? -90 : 20 * Math.log10(Band.peak(s.src) + 1e-5) + s.db; };
  const gr = (c, l) => { const p = L.ch[c].cmp; return p.on ? Math.max(0, l - p.thr) * (1 - 1 / p.ratio) : 0; };

  // ---------- Lessen ----------
  const ch = n => L.ch[n], proc = t => (two() || U.scr === 'Processing') && U.tab === t, sel = (c, t) => ({ t, at: `[data-sel="${c}"]`, ok: () => U.sel === c }), tab = t => ({ t: `Open de tab ${t}.`, at: `[data-tab="${t}"]`, ok: () => proc(t) }), see = (k, t = '') => ({ t: () => { const h = home(k), l = h[1]; return (two() ? `Zet bank ${+h[0] + 1} op laag ${l}.` : `Ga naar laag ${l}.`) + (t && ' ' + t); }, at: () => `[data-layer="${home(k)}"]`, ok: () => seen(k) }), mix = (m, t) => ({ t: () => (sq() ? m === FX ? 'Druk op FX 1. Dat is de galm.' : `Druk op Mix ${m + 1}. Dat is ${MIX[m]}.` : `Druk op Mix bij ${MIX[m]}.`) + (t ? ' ' + t : ''), at: `[data-mix="${m}"]`, ok: () => U.act === m }),
    terug = (a, b) => ({ t: () => sq() ? b : a, at: () => sq() ? '#dl-lr' : '#dl-home', ok: () => U.act < 0 && U.last === 'home' }), touch = (k, t) => ({ t, at: `[data-par="${k}"]`, ok: () => U.par === k });
  const KN = '#dl-turn', V = x => typeof x === 'function' ? x() : x;
  const LES = [
    { id: 'weg', n: 'De weg vinden', why: 'Een dLive heeft meer kanalen dan faders. Daarom liggen ze in lagen. Wat je selecteert, verschijnt op het scherm.', init: () => { if (mod !== 'cti') U.lay[U.lay.length - 1] = 'B'; }, steps: [
      { t: 'Start de band met de knop bovenaan, dan zie en hoor je wat je doet.', at: '#play', ok: () => Band.on }, see(16, 'Daar ligt Leadzang, kanaal 17.'), sel(16, 'Druk op Sel bij Leadzang. Het scherm volgt je keuze.'), tab('PEQ'),
      terug('Verdwaald? Druk op Home. Je krijgt je begininstelling terug.', 'Verdwaald? Druk op LR. De faders regelen dan weer de zaal.')] },
    { id: 'preamp', n: 'Voorversterker', why: 'Alles begint met een goed ingangsniveau. Te zacht geeft ruis, te hard vervormt.', init: () => { ch(3).gain = 0; ch(3).p48 = false; }, steps: [
      sel(3, 'Selecteer Hi-hat met Sel.'), { t: 'De hi-hat heeft een condensatormicrofoon. Zet 48V aan.', at: '[data-tg="p48"]', ok: () => ch(3).p48 }, touch('gain', 'Tik op het scherm op Gain. De grote draaiknop bestuurt nu die waarde.'),
      { t: 'Draai tot de pieken tussen −18 en −6 dBFS liggen.', at: KN, ok: () => pk(3) >= -18 && pk(3) <= -6 }] },
    { id: 'eq', n: 'Filter en EQ', why: 'Haal eerst weg wat je niet nodig hebt. Pas daarna maak je iets mooier.', init: () => { ch(16).hpfOn = false; ch(16).hpf = 40; }, steps: [
      see(16), sel(16, 'Selecteer Leadzang.'), tab('Filters'), { t: 'Zet het laagaf-filter (HPF) aan.', at: '[data-tg="hpfOn"]', ok: () => ch(16).hpfOn }, touch('hpf', 'Tik op HPF-frequentie.'), { t: 'Draai naar ongeveer 100 Hz. Tussen 80 en 160 is goed.', at: KN, ok: () => ch(16).hpf >= 80 && ch(16).hpf <= 160 },
      tab('PEQ'), { t: 'Sleep het punt Laag-midden iets naar beneden: 2 tot 6 dB minder tussen 200 en 500 Hz. Zo wordt de stem minder dof.', at: '[data-dot="1"]', ok: () => { const b = ch(16).eq[1]; return b.g <= -2 && b.g >= -6 && b.f >= 200 && b.f <= 500; } }] },
    { id: 'comp', n: 'Compressor', why: 'Een compressor maakt harde stukken zachter. Zo blijft een stem verstaanbaar boven de band.', init: () => { ch(16).cmp = { on: false, thr: -5, ratio: 2, gain: 0 }; }, steps: [
      see(16), sel(16, 'Selecteer Leadzang.'), tab('Compressor'), { t: 'Zet de compressor aan.', at: '[data-tg="cmp.on"]', ok: () => ch(16).cmp.on }, touch('crat', 'Tik op Ratio.'), { t: 'Draai naar 3 of 4 op 1.', at: KN, ok: () => ch(16).cmp.ratio >= 2.8 && ch(16).cmp.ratio <= 4.2 }, touch('cthr', 'Tik op Threshold.'),
      { t: 'Draai de threshold omlaag tot de compressor op de pieken 3 tot 8 dB wegneemt.', at: KN, ok: () => { const g = gr(16, pk(16)); return g >= 3 && g <= 8; } }] },
    { id: 'gate', n: 'Gate', why: 'Een gate sluit het kanaal tussen de slagen. Zo hoor je minder van de rest van het podium in je kickmicrofoon.', steps: [
      sel(0, 'Selecteer Kick.'), tab('Gate'), { t: 'Zet de gate aan.', at: '[data-tg="gate.on"]', ok: () => ch(0).gate.on }, touch('gthr', 'Tik op Threshold.'), { t: 'Zet de threshold tussen −40 en −20 dB. De gate opent dan bij elke slag en sluit erna.', at: KN, ok: () => ch(0).gate.thr >= -40 && ch(0).gate.thr <= -20 }], init: () => { ch(0).gate = { on: false, thr: -60 }; U.sel = 5; } },
    { id: 'pafl', n: 'Luisteren met PAFL', why: 'Met PAFL hoor je één kanaal, zonder dat de zaal iets merkt. In ShowTwin hoor je dat via dezelfde uitgang.', steps: [
      { t: 'Druk op PAFL bij Snare boven.', at: '[data-pafl="1"]', ok: () => U.pafl.includes(1) }, { t: 'Zet Snare onder erbij en hoor het verschil.', at: '[data-pafl="2"]', ok: () => U.pafl.includes(2) }, { t: 'Zet alles weer uit met PAFL Clear. Vergeet dit niet tijdens een show.', at: '#dl-clr', ok: () => !U.pafl.length }] },
    { id: 'sends', n: 'Monitormix op de faders', why: 'Kies een monitormix en de faders regelen wat daarheen gaat. Dit heet sends on faders.', steps: [
      see('M0', 'Daar liggen de uitgangen.'), mix(0, 'De faders worden nu sends.'), see(16), { t: 'Schuif Leadzang omhoog naar ongeveer 0 dB.', at: '[data-fd="16"]', ok: () => L.send[0][16].lv >= -5 }, { t: 'Geef Keys L ook wat, tussen −20 en −5 dB.', at: '[data-fd="13"]', ok: () => L.send[0][13].lv >= -20 && L.send[0][13].lv <= -5 },
      { t: () => `Zet nu Leadzang post-fader. Tik op ${sq() ? 'Pre Fade' : 'Pre/Post'}, en daarna op Sel bij Leadzang.`, at: '[data-fn="prepost"], [data-sel="16"]', ok: () => !L.send[0][16].pre }, { t: 'Zet hem terug op pre-fader. Zo merkt de zanger niets van jouw zaalmix.', at: '[data-sel="16"]', ok: () => L.send[0][16].pre },
      terug('Belangrijk: druk op Home, zodat de faders weer de zaal regelen.', 'Belangrijk: druk op LR, zodat de faders weer de zaal regelen.')] },
    { id: 'dca', n: 'DCA’s', why: 'Een DCA is een afstandsbediening voor een groep faders. Eén vinger voor alle zang.', steps: [
      see('D2', 'Daar liggen de DCA’s.'), { t: 'Schuif DCA Zang 3 tot 8 dB omlaag. Alle zang zakt, de onderlinge balans blijft.', at: '[data-fd="D2"]', ok: () => L.dca[2].lv <= -3 && L.dca[2].lv >= -8 }, { t: 'Mute DCA Drums en luister.', at: '[data-mu="D0"]', ok: () => L.dca[0].mute }, { t: 'Zet Drums weer open.', at: '[data-mu="D0"]', ok: () => !L.dca[0].mute }] },
    { id: 'galm', n: 'Galm toevoegen', why: 'Een effect krijgt zijn signaal via een eigen mix en komt terug op een eigen fader.', steps: [
      see('M4'), mix(4), see(16), { t: 'Schuif Leadzang omhoog tot tussen −12 en 0 dB.', at: '[data-fd="16"]', ok: () => L.send[FX][16].lv >= -12 && L.send[FX][16].lv <= 0 }, terug('Druk op Home.', 'Druk op LR.'), see('R'), { t: 'Regel met Galm retour hoeveel galm je hoort. Zet hem op −10 dB of lager.', at: '[data-fd="R"]', ok: () => L.ret.lv <= -10 && L.ret.lv > -60 }] },
    { id: 'io', n: 'Patchen in I/O', why: 'Op het I/O-scherm bepaal je welke ingang bij welk kanaal hoort. Hier zijn Zang 2 en Zang 3 verwisseld.', init: () => { ch(17).patch = 'MR9'; ch(18).patch = 'MR8'; }, steps: [
      see(16), sel(17, 'Selecteer Zang 2.'), { t: 'Open het scherm I/O.', at: '[data-scr="I/O"]', ok: () => U.scr === 'I/O' }, { t: () => `Tik op de ingang waar Zang 2 in zit: ${RK()} 8.`, at: '[data-so="MR8"]', ok: () => ch(17).patch === 'MR8' }, sel(18, 'Selecteer Zang 3.'), { t: () => `Geef Zang 3 de ingang ${RK()} 9.`, at: '[data-so="MR9"]', ok: () => ch(18).patch === 'MR9' }] },
    { id: 'copy', n: 'Kopiëren en plakken', why: 'Stel één zangkanaal goed in en gebruik het als start voor de rest.', init: () => { Object.assign(ch(17), { hpfOn: true, hpf: 120 }); ch(17).eq[1].g = -4; ch(17).eq[2].g = 3; ch(17).cmp = { on: true, thr: -20, ratio: 3, gain: 0 }; }, steps: [
      see(16), { t: 'Tik op Copy.', at: '[data-fn="copy"]', ok: () => U.fn === 'copy' || !!U.clip }, { t: 'Tik op Sel bij Zang 2. De bewerking is gekopieerd.', at: '[data-sel="17"]', ok: () => U.clip?.from === 17 }, { t: 'Tik op Paste.', at: '[data-fn="paste"]', ok: () => U.fn === 'paste' }, { t: 'Plak op Zang 3.', at: '[data-sel="18"]', ok: () => same(17, 18) }, { t: 'Plak ook op Zang 4.', at: '[data-sel="19"]', ok: () => same(17, 19) }] },
    { id: 'scene', n: 'Scènes en Safe', why: 'Een scène zet de tafel in één keer goed. Safe beschermt een kanaal, zodat een scène het niet verandert.', steps: [
      see(16), { t: () => sq() ? 'De spreker mag nooit zomaar dichtgaan. Open het scherm Scenes en tik onderaan op Safe bij Spreker.' : 'De spreker mag nooit zomaar dichtgaan. Tik op Safe en daarna op Mix bij Spreker.', at: () => !sq() ? '[data-fn="safe"], [data-mix="c20"]' : U.scr === 'Scenes' ? '[data-safe="20"]' : '[data-scr="Scenes"]', ok: () => ch(20).safe }, { t: 'Open het scherm Scenes.', at: '[data-scr="Scenes"]', ok: () => U.scr === 'Scenes' }, { t: 'Bewaar de tafel in Lied 1 met Store.', at: '[data-store="1"]', ok: () => !!L.scenes[1].s },
      { t: 'Verander iets: mute Leadzang en zet Spreker open.', at: '[data-mu="16"], [data-mu="20"]', ok: () => ch(16).mute && !ch(20).mute }, { t: 'Roep Lied 1 op met Recall. Leadzang komt terug, Spreker blijft zoals hij stond.', at: '[data-recall="1"]', ok: () => U.last === 'recall1' && !ch(16).mute && !ch(20).mute }] }
  ];
  const pick = x => { const { hpfOn, hpf, gate, eqOn, eq, cmp } = x; return clone({ hpfOn, hpf, gate, eqOn, eq, cmp }); }, same = (a, b) => JSON.stringify(pick(ch(a))) === JSON.stringify(pick(ch(b)));
  const GOAL = [
    ['Zang 3 is te zacht ingeregeld. Breng de pieken tussen −18 en −6 dBFS.', () => { ch(18).gain = 0; ch(18).patch = 'MR9'; }, () => pk(18) >= -18 && pk(18) <= -6 && ch(18).gain !== 0],
    ['De overheads geven niets. Los het op.', () => { ch(6).p48 = ch(7).p48 = false; }, () => ch(6).p48 && ch(7).p48],
    ['Zet op Akoestisch een laagaf-filter tussen 80 en 150 Hz.', () => { ch(12).hpfOn = false; }, () => ch(12).hpfOn && ch(12).hpf >= 80 && ch(12).hpf <= 150],
    ['Geef Mon 2 de Bas DI, op −10 dB of harder.', () => { L.send[1][8].lv = -60; }, () => L.send[1][8].lv >= -10],
    ['Zet alle zang samen 2 tot 5 dB zachter, met één fader.', () => { L.dca[2].lv = 0; }, () => L.dca[2].lv <= -2 && L.dca[2].lv >= -5],
    ['Bescherm Spreker tegen scènes.', () => { ch(20).safe = false; }, () => ch(20).safe],
    ['Laat de compressor op Leadzang 3 tot 8 dB wegnemen.', () => { ch(16).cmp = { on: false, thr: -2, ratio: 3, gain: 0 }; }, () => { const g = gr(16, pk(16)); return g >= 3 && g <= 8; }],
    ['Bewaar de tafel in scène Lied 2.', () => { L.scenes[2].s = null; }, () => !!L.scenes[2].s],
    ['Geef Leadzang galm: send tussen −15 en 0 dB.', () => { L.send[FX][16].lv = -60; }, () => L.send[FX][16].lv >= -15 && L.send[FX][16].lv <= 0]
  ];
  const begin = i => { L = fresh(); U = U0(); les = i; step = 0; exam = null; LES[i].init?.(); draw(); bring(); };
  function startExam() { L = fresh(); U = U0(); les = null; const p = [...GOAL].sort(() => Math.random() - .5).slice(0, 5); p.forEach(g => g[1]()); exam = { g: p, t: Date.now(), done: 0 }; draw(); }

  // ---------- Tekenen ----------
  const esc = s => String(s).replace(/[&<>"]/g, c => '&#' + c.charCodeAt() + ';');
  const knob = (k, c, big, hw) => { const p = par(k, c), n = norm(p); return `<div class="kn ${big ? 'big' : ''} ${hw ? 'hw' : ''}" role="slider" tabindex="0" ${big === true ? 'id="dl-turn"' : ''} data-kn="${k}" data-kc="${c}" aria-label="${p.n} ${E.SRC[c].name}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(n * 100)}" aria-valuetext="${p.f()}" style="--a:${-135 + n * 270}deg"><i></i></div>`; };
  const tile = k => { const p = par(k); return `<button class="pt" data-par="${k}" aria-pressed="${U.par === k}"><small>${p.n}</small><b data-pv="${k}">${p.f()}</b><i style="width:${norm(p) * 100}%"></i></button>`; };
  const tg = (k, n, v, dis) => `<button class="tg" data-tg="${k}" aria-pressed="${!!v}" ${dis ? 'disabled' : ''}>${n}</button>`;
  const GW = 600, GH = 220, X = f => Math.log(f / 20) / Math.log(1000) * GW, Y = g => GH / 2 - g * 6;
  const curve = x => { let s = ''; for (let i = 0; i <= 120; i++) { const f = 20 * 1000 ** (i / 120); let g = x.hpfOn ? -10 * Math.log10(1 + (x.hpf / f) ** 4) : 0; if (x.eqOn) x.eq.forEach((b, j) => { const o = Math.log2(f / b.f); g += b.g * (j === 0 ? 1 / (1 + 2 ** (o * 3)) : j === 3 ? 1 / (1 + 2 ** (-o * 3)) : Math.exp(-((o * b.q) ** 2))); }); s += (i ? 'L' : 'M') + X(f).toFixed(1) + ' ' + cl(Y(g), 0, GH).toFixed(1); } return s; };
  function screen(scr) {
    const c = U.sel, x = ch(c), s = E.SRC[c], da = E.isDante(x.patch);
    if (scr === 'Processing') {
      const T = { Preamp: () => `<div class="tiles">${tile('gain')}${tile('pan')}</div><div class="row">${tg('p48', '48V', x.p48, da)}${tg('pol', 'Polariteit', x.pol)}${tg('mute', 'Mute', x.mute)}</div><p class="hlp" id="dl-lv"></p>`,
        Filters: () => `<div class="tiles">${tile('hpf')}</div><div class="row">${tg('hpfOn', 'HPF aan', x.hpfOn)}</div>${graph(x, false)}`,
        Gate: () => `<div class="tiles">${tile('gthr')}</div><div class="row">${tg('gate.on', 'Gate aan', x.gate.on)}<span id="dl-gt" class="lamp"></span></div><div class="bar"><i id="dl-lb"></i><u style="left:${(x.gate.thr + 60) / 60 * 100}%"></u></div><p class="hlp">De balk is het signaal, de witte lijn is de threshold.</p>`,
        PEQ: () => `${graph(x, true)}<div class="tiles four">${[0, 1, 2, 3].map(b => `<div>${tile('ef' + b)}${tile('eg' + b)}${b % 3 ? tile('eq' + b) : ''}</div>`).join('')}</div><div class="row">${tg('eqOn', 'PEQ aan', x.eqOn)}</div>`,
        Compressor: () => `<div class="tiles">${tile('cthr')}${tile('crat')}${tile('cgain')}</div><div class="row">${tg('cmp.on', 'Compressor aan', x.cmp.on)}<span>Neemt weg: <b id="dl-gr">0 dB</b></span></div><div class="bar red"><i id="dl-gb"></i></div><p class="hlp">De balk toont hoeveel dB de compressor nu wegneemt.</p>` };
      return `<div class="tabs">${TABS.map(t => `<button data-tab="${t}" aria-pressed="${t === U.tab}">${t}</button>`).join('')}</div>${T[U.tab]()}`;
    }
    if (scr === 'Routing') return `<p class="hlp">Paars is post-fader, groen is pre-fader. Tik op een send en draai.</p><div class="tiles">${MIX.map((n, m) => { const p = L.send[m][c].pre; return `<div class="${p ? 'pre' : 'post'}">${tile('s' + m)}<button class="tg" data-pp="${m}">${p ? 'Pre' : 'Post'}</button></div>`; }).join('')}</div><div class="row">${tg('lr', 'Naar de zaal (LR)', x.lr)}<span>DCA: ${DCA.filter(d => d[1].includes(c)).map(d => d[0]).join(', ') || 'geen'}</span></div>`;
    if (scr === 'I/O') return `<p class="hlp">Kies de ingang voor ${s.name}. Onder elk nummer staat wat er op het podium in zit.</p><div class="ios">${[['DX', sq() ? 'DX168, via DX1 op de stagebox' : 'DX168', 10], ['MR', sq() ? 'Stagebox GX4816, via SLink' : 'MixRack', 12], ['DA', 'Dante', 3]].map(([k, n, z]) => `<b>${n}</b>` + [...Array(z)].map((_, i) => { const id = k + (k === 'DA' ? 22 + i : i + 1), q = W.plug.indexOf(id); return `<button data-so="${id}" aria-pressed="${x.patch === id}">${id.slice(2)}<small>${q < 0 ? 'vrij' : E.SRC[q].name}</small></button>`; }).join('')).join('')}</div>`;
    if (scr === 'Scenes') return `<div class="scn">${L.scenes.map((q, i) => `<div><b>${esc(q.n)}</b><span>${q.s ? 'bewaard' : 'leeg'}</span><button class="tg" data-store="${i}">Store</button><button class="tg" data-recall="${i}" ${q.s ? '' : 'disabled'}>Recall</button></div>`).join('')}</div>${sq() ? `<p class="hlp">Safe: een scène verandert dit kanaal niet.</p><div class="sfs">${L.ch.map((q, i) => `<button class="tg" data-safe="${i}" aria-pressed="${q.safe}">${KORT[i]}</button>`).join('')}</div>` : `<p class="hlp">Safe: ${L.ch.map((q, i) => q.safe ? E.SRC[i].name : 0).filter(Boolean).join(', ') || 'geen kanalen'}.</p>`}`;
    const UIT = { FX: ['Effecten', 'Hier laad je galm, delay en andere effecten in een rack. In ShowTwin staat er één galm klaar op FX 1.'], Ganging: ['Ganging', 'Hier koppel je kanalen, zodat bijvoorbeeld een stereopaar samen verandert.'], MixRack: ['MixRack-instellingen', 'Hier stel je in hoeveel mixen, groepen en effectbussen de show heeft. Ook Audio Sync voor Dante staat hier.'], Surface: ['Surface-instellingen', 'Hier kies je welk kanaal op welke fader ligt en wat de SoftKeys doen.'], Util: ['Utility en shows', 'Hier bewaar en laad je complete shows, en werk je firmware bij.'], Setup: ['Setup', 'Hier kies je welk kanaal op welke fader ligt, wat de SoftKeys doen en hoe de mixen zijn ingedeeld.'], Utility: ['Utility', 'Hier bewaar en laad je complete shows, en werk je firmware bij.'] };
    if (UIT[scr]) return `<h3>${UIT[scr][0]}</h3><p class="hlp">${UIT[scr][1]}</p><p class="hlp">Dit scherm is in ShowTwin alleen uitleg.</p>`;
    return `<div class="mts">${E.SRC.map((q, i) => `<div><div class="mt"><i data-mt="${i}"></i></div><small>${i + 1}</small></div>`).join('')}</div><p class="hlp">Ingangsniveau van alle 24 kanalen. Rood is oversturing.</p>`;
  }
  const graph = (x, dots) => `<svg id="dl-eq" viewBox="0 0 ${GW} ${GH}" role="img" aria-label="Klankcurve">${[50, 100, 200, 500, 1000, 2000, 5000, 10000].map(f => `<path d="M${X(f)} 0V${GH}" stroke="#3b3842"/><text x="${X(f) + 4}" y="${GH - 6}">${f >= 1000 ? f / 1000 + 'k' : f}</text>`).join('')}${[-12, -6, 0, 6, 12].map(g => `<path d="M0 ${Y(g)}H${GW}" stroke="${g ? '#3b3842' : '#77727f'}"/>`).join('')}<path id="dl-cv" d="${curve(x)}" fill="none" stroke="#7fd3ff" stroke-width="3"/>${dots ? x.eq.map((b, i) => `<g data-dot="${i}" transform="translate(${X(b.f)} ${Y(b.g)})"><circle r="22" fill="transparent"/><circle class="dt" r="13" fill="${['#ff9aa8', '#ffe08a', '#8fe0a5', '#c9b8ff'][i]}"/><text class="dn" y="5">${i + 1}</text></g>`).join('') : ''}</svg>`;
  // strips: kanaal (getal), M0-4 mix, R retour, D0-3 dca, LR
  const obj = k => typeof k === 'number' || /^\d+$/.test(k) ? (U.act >= 0 ? L.send[U.act][+k] : null) : k === 'LR' ? L.lr : k === 'R' ? L.ret : k[0] === 'M' ? U.all ? L.send[k[1]][U.sel] : L.mix[k[1]] : L.dca[k[1]];
  const fget = k => { const o = obj(k); return o ? o.lv : ch(+k).fader; }, fset = (k, v) => { const o = obj(k); if (o) o.lv = v; else ch(+k).fader = v; };
  const key = (cls, attr, label, on, name) => `<button class="ky ${cls}" ${attr} ${on == null ? '' : `aria-pressed="${!!on}"`} ${name ? `aria-label="${name}"` : ''}>${label}</button>`, dood = '<span class="ky uit"></span>';
  function strip(k) {
    const S = sq(); if (k == null) return `<div class="ks leeg">${S ? '' : '<div class="mt"></div>'}<div class="lcd"></div>${S ? '' : '<div class="kn no"></div>'}${dood.repeat(S ? 3 : 4)}<div class="fd"></div><output>&nbsp;</output></div>`;
    const inp = typeof k === 'number', m = !inp && k[0] === 'M' ? +k[1] : -1, n = inp ? E.SRC[k].name : k === 'LR' ? 'Zaal LR' : k === 'R' ? 'Galm retour' : m >= 0 ? MIX[m] : 'DCA ' + DCA[k[1]][0], kn = inp ? (S ? KSQ : KORT)[k] : k === 'LR' ? 'LR' : k === 'R' ? 'Galm<br>ret.' : k[0] === 'D' ? 'DCA<br>' + (k === 'D3' ? 'Tracks' : DCA[k[1]][0]) : k === 'M4' ? 'FX 1<br>Galm' : n, mu = inp ? ch(k).mute : (k === 'LR' ? L.lr : k === 'R' ? L.ret : m >= 0 ? L.mix[m] : L.dca[k[1]]).mute, rk = U.rot === 'sends' ? 's' + Math.max(0, U.act) : U.rot;
    const sub = inp ? U.view === 1 ? k + 1 : U.view === 2 ? (ch(k).patch || '–').replace('MR', S ? 'GX ' : 'R ').replace('DX', 'DX ').replace('DA', 'Dante ') : S ? '' : `<span data-kv="${k}">${par(rk, k).f()}</span>` : '';
    const lcd = `<div class="lcd" style="background:${inp ? COL(k) : m >= 0 ? '#f3a6dc' : k[0] === 'D' ? '#ffe08a' : '#eeedf2'}"><b>${kn}</b>${sub === '' ? '' : `<em>${sub}</em>`}${inp && ch(k).safe ? '<em class="sf">Safe</em>' : ''}${inp && U.act >= 0 ? `<em>${L.send[U.act][k].pre ? 'Pre' : 'Post'}</em>` : ''}</div>`;
    const kMu = key('mu', `data-mu="${k}"`, 'Mute', mu, 'Mute ' + n), kSe = inp ? key('se', `data-sel="${k}"`, 'Sel', k === U.sel, 'Sel ' + n) : dood, kPf = inp ? key('pf', `data-pafl="${k}"`, 'PAFL', U.pafl.includes(k), 'PAFL ' + n) : m >= 0 && m < 4 ? key('pf', `data-pm="${m}"`, 'PAFL', U.pm === m, 'PAFL ' + n) : dood;
    const kMx = inp ? key('mx', `data-mix="c${k}"`, 'Mix', null, 'Mix ' + n) : m >= 0 ? key('mx', `data-mix="${m}"`, 'Mix', U.act === m, 'Mix ' + n) : dood;
    return `<div class="ks ${inp && k === U.sel ? 'sel' : ''} ${(inp && U.act >= 0) || (U.all && m >= 0) ? 'snd' : ''}">${S ? lcd + kMu + kSe + kPf + `<i class="led" ${inp ? `data-led="${k}"` : ''}></i>` : `<div class="mt">${inp ? `<i data-mt="${k}"></i>` : ''}</div>${lcd}${inp ? knob(rk, k) : '<div class="kn no"></div>'}${kMu}${kSe}${kMx}${kPf}`}
    <div class="fd"><input type="range" data-fd="${k}" min="0" max="100" step="0.5" value="${f2p(fget(k))}" aria-label="Fader ${n}" aria-valuetext="${db(fget(k))} dB"></div><output>${db(fget(k))}</output></div>`;
  }
  const FT = { copy: 'Tik nu op Sel bij het kanaal dat je wilt kopiëren.', paste: 'Tik op Sel bij elk kanaal waar je wilt plakken.', reset: 'Tik op Sel bij het kanaal dat je wilt terugzetten.', prepost: 'Tik op Sel om de send naar de actieve mix pre of post te zetten.', safe: 'Tik op Mix bij een kanaal om het te beschermen.', assign: 'Tik op Sel om een kanaal wel of niet naar de zaal te sturen.' };
  // ---------- Bedieningspaneel ----------
  const kn1 = (cls, attr, label, on) => `<button class="kt ${cls}" ${attr} ${on == null ? '' : `aria-pressed="${!!on}"`}>${label}</button>`;
  const nop = (label, t, cls = '') => kn1(cls, `data-nop="${t}"`, label);
  const fn = (k, n) => kn1('', `data-fn="${k}"`, n, U.fn === k);
  const hw = (k, n, c) => `<div class="hk" style="--c:${c}">${knob(k, U.sel, false, true)}<span>${n}<b data-hv="${k}">${par(k).f()}</b></span></div>`;
  const inK = (k, v) => kn1('in', `data-tg="${k}"`, 'In', v);
  const layers = b => `<div class="kg"><u>Layers${two() ? ' ' + (b + 1) : ''}</u>${[...'ABCDEF'].map(l => kn1('ly' + (T0().banks[b][l] ? '' : ' vrij'), `data-layer="${b}${l}"`, l, U.lay[b] === l)).join('')}</div>`;
  const scrBox = (scr, tag) => `<div class="scr"><div class="sh"><b>${U.sel + 1}. ${E.SRC[U.sel].name}</b><span>${tag || (U.act >= 0 ? 'Faders regelen: ' + MIX[U.act] : U.all ? 'Faders tonen alle sends' : 'Faders regelen: zaal')}</span></div><div class="sb">${screen(scr)}</div></div>`;
  const scrKeys = () => T0().scr.map(s => kn1('', `data-scr="${s}"`, s, s === U.scr)).join('');
  const turn = () => { const p = par(U.par); return `<div class="tt">${knob(U.par, U.sel, true)}<div><small id="dl-tn">${p.n}</small><b id="dl-tv">${p.f()}</b></div></div>`; };
  const sKey = i => i < 4 ? kn1('rd', `data-mu="D${i}"`, `${i + 1}<small>Mute ${DCA[i][0]}</small>`, L.dca[i].mute) : i < 8 ? kn1('or', `data-recall="${i - 4}"`, `${i + 1}<small>${esc(L.scenes[i - 4].n)}</small>`) : nop(i + 1, `SoftKey ${i + 1} is nog vrij. Op een echte tafel kies jij wat hij doet, bijvoorbeeld een mute-groep of tap tempo.`, 'vrij');
  const MM = '<div class="mm" id="dl-mm" role="img" aria-label="Hoofdmeter"></div>', TALK = nop('Talk', 'Talk zet jouw talkbackmicrofoon op de monitors, zodat je met de band kunt praten.');
  const bank = b => `<div class="bank" data-b="${b}">${Array.from({ length: T0().w }, (_, i) => strip(page(b)[i])).join('')}</div>`;
  const SRP = [[['gain', 'Gain', '#ff5d6c'], ['hpf', 'HPF', '#6db3ff'], ['pan', 'Pan', '#eeedf2'], ['gthr', 'Gate', '#5fe07c'], ['cthr', 'Comp', '#ffb35c'], ['crat', 'Ratio', '#ffb35c']], [['s0', 'Mon 1', '#ff7ccf'], ['s1', 'Mon 2', '#ff7ccf'], ['s2', 'Mon 3', '#ff7ccf'], ['s3', 'Mon 4', '#ff7ccf'], ['s4', 'Galm', '#7fd8e6'], ['cgain', 'Gain', '#ffb35c']]];
  const TOP = {
    dl() {
      const x = ch(U.sel), c3 = two(), pq = ['LF', 'LM', 'HM', 'HF'].map((n, b) => `<div class="pb"><u>${n}</u>${hw('eg' + b, 'Gain', '#ff5d6c')}${hw((U.wid ? 'eq' : 'ef') + b, U.wid ? 'Width' : 'Freq', '#ffb35c')}</div>`).join('');
      return `<div class="lk">${kn1('hm', 'id="dl-home"', 'Home')}${nop('Insert', 'Insert stuurt het kanaal door een extern apparaat of effect.')}${nop('Lib', 'Lib opent de bibliotheek met bewaarde instellingen voor een kanaal of blok.')}${nop('Listen', 'Houd Listen vast en tik op een blok om op dat punt in het kanaal te luisteren.')}<div class="kg pqk"><u>PEQ</u>${inK('eqOn', x.eqOn)}${kn1('', 'id="dl-wid"', 'Width', U.wid)}</div></div>
      <div class="s1">${scrBox(c3 ? 'Processing' : U.scr)}</div><div class="pq">${pq}</div>
      ${c3 ? `<div class="sr"><div class="pgs">${[0, 1].map(i => kn1('pg', `data-sr="${i}"`, i ? 'Sends' : 'Kanaal', U.sr === i)).join('')}</div>${SRP[U.sr].map(q => hw(...q)).join('')}</div>` : ''}<div class="ttb">${turn()}</div>
      ${c3 ? `<div class="s2">${scrBox(U.scr, U.scr)}</div>` : ''}<div class="lg"><p class="logo"><i>d</i>Live <small>${c3 ? 'C3500' : 'CTi1500'}</small></p>${c3 ? `<div class="kg go"><u>Scene: ${esc(L.scenes[U.cue].n)}</u>${kn1('', 'data-cue="-1"', 'Prev')}${kn1('', 'data-cue="1"', 'Next')}${kn1('bl', `data-recall="${U.cue}"`, 'Go')}</div>` : ''}</div>
      <div class="sk"><div class="kc">${scrKeys()}</div><div class="kc">${MM}${kn1('or', 'id="dl-clr"', 'PAFL Clear')}${TALK}</div></div>`;
    },
    sq() {
      const x = ch(U.sel), b = +(/^e[fgq](\d)$/.exec(U.par)?.[1] ?? 1), sr = [...SRP[1].slice(0, 5), SRP[0][3], SRP[0][5], SRP[1][5]].map(([k, n, c]) => `<div class="sq-r"><div class="lcd" style="background:${c}"><b>${n}</b><em data-hv="${k}">${par(k).f()}</em></div>${knob(k, U.sel, false, true)}</div>`);
      return `<div class="amp" aria-hidden="true">&amp;</div><div class="pr"><div class="bk">${hw('gain', 'Preamp', '#ff5d6c')}</div><div class="bk">${inK('hpfOn', x.hpfOn)}${hw('hpf', 'HPF', '#6db3ff')}</div><div class="bk">${inK('gate.on', x.gate.on)}${hw('gthr', 'Gate', '#5fe07c')}</div><div class="bk">${inK('cmp.on', x.cmp.on)}${hw('cthr', 'Comp', '#ffb35c')}</div><div class="sf6">${[0, 1, 2, 3].map(sKey).join('')}</div><div class="bk">${hw('pan', 'Pan', '#eeedf2')}</div></div>
      <div class="s1"><p class="ah">ShowTwin <small>SQ7+</small></p>${scrBox(U.scr)}<div class="kr">${scrKeys()}</div></div>
      <div class="lb7">${nop('Library', 'Library opent bewaarde instellingen, bijvoorbeeld een startpunt voor een kick of zang.')}${MM}${TALK}${turn()}</div>
      <div class="p7"><u>PEQ</u>${inK('eqOn', x.eqOn)}<div class="bd">${[3, 2, 1, 0].map(i => kn1('', `data-band="${i}"`, ['LF', 'LM', 'HM', 'HF'][i], i === b)).join('')}</div>${hw('eq' + b, 'Width', '#6db3ff')}${hw('ef' + b, 'Freq', '#6db3ff')}${hw('eg' + b, 'Gain', '#6db3ff')}</div>
      <div class="r7"><div class="rb">${sr.slice(0, 4).join('')}</div><div class="rb">${sr.slice(4).join('')}</div></div>
      <div class="s7">${[4, 5, 6, 7, 8, 9, 10].map(sKey).join('')}${kn1('rd', 'id="dl-clr"', '16<small>PAFL Clear</small>')}</div>
      <div class="f7"><u>FX en RackUltra</u>${[1, 2, 3, 4].map(i => (i === 1 ? kn1('bl', 'data-mix="4"', 'FX 1', U.act === 4) : nop('FX ' + i, `FX ${i} is nog een vrije effectbus.`, 'bl vrij')) + nop(i, `RackUltra ${i} is een van de vier extra effectmachines van de SQ+.`, 'pk vrij')).join('')}</div>`;
    }
  };
  const VW = () => `<div class="kg"><u>LCD</u>${kn1('', 'data-view="1"', 'Nr', U.view === 1)}${kn1('', 'data-view="2"', 'I/O', U.view === 2)}</div>`, CPR = () => `<div class="kg">${fn('copy', 'Copy')}${fn('paste', 'Paste')}${fn('reset', 'Reset')}</div>`;
  const ROT = () => `<div class="kg"><u>Rotary</u>${[['gain', 'Gain', 'rd'], ['pan', 'Pan', ''], ['sends', 'Sends', 'bl']].map(([k, n, c]) => kn1(c, `data-rot="${k}"`, n, U.rot === k)).join('')}</div>`;
  const SK3 = a => `<div class="kg sfk"><u>SoftKeys</u>${a.map(sKey).join('')}</div>`, PA = () => `<div class="kg">${fn('prepost', 'Pre/Post')}${fn('assign', 'Assign')}${fn('safe', 'Safe')}</div>`;
  function rows() {
    if (two()) return `<div class="col c1">${VW()}${PA()}${CPR()}</div>${bank(0)}<div class="col c2">${ROT()}${layers(0)}</div>${bank(1)}<div class="col c3">${SK3([0, 1, 2, 3, 4, 5, 6, 7])}${layers(1)}</div>`;
    if (!sq()) return `<div class="col c1">${VW()}${ROT()}${CPR()}</div>${bank(0)}<div class="col c3">${PA()}${layers(0)}${SK3([0, 1, 2, 3])}</div>`;
    const m = U.act >= 0 ? 'M' + U.act : 'LR';
    return `<div class="col c1"><div class="kg">${kn1('', 'data-view="1"', 'View', U.view === 1)}</div><div class="kg">${fn('prepost', 'Pre Fade')}${fn('assign', 'Assign')}${kn1('', 'id="dl-all"', 'CH to All Mix', U.all)}</div>${CPR()}${layers(0)}</div>${bank(0)}<div class="bank mst">${kn1('bl', 'id="dl-lr"', 'LR', U.act < 0)}${strip(m)}</div><div class="col c3"><div class="kg"><u>Mix</u>${Array.from({ length: 12 }, (_, i) => i < 4 ? kn1('bl', `data-mix="${i}"`, i + 1, U.act === i) : nop(i + 1, `Mix ${i + 1} is nog vrij in deze show.`, 'bl vrij')).join('')}</div></div>`;
  }
  function draw() {
    calc(); const keep = [...root.querySelectorAll('.bank')].map(e => e.scrollLeft);
    root.innerHTML = `<div class="dk ${mod} ${sq() ? '' : 'dlv'}"><div class="gl"></div><div class="top">${TOP[sq() ? 'sq' : 'dl']()}</div><p class="msg" role="status">${U.msg || FT[U.fn] || 'Tik op een toets: ShowTwin voert hem uit of vertelt wat hij doet. Toetsen die je op een echte tafel ingedrukt houdt, blijven hier aan na één tik.'}</p><div class="rows">${rows()}</div></div>`;
    root.querySelectorAll('.bank').forEach((e, i) => { e.scrollLeft = keep[i] || 0; }); lesson(); api.sync();
  }
  function lesson() {
    const L0 = les != null && LES[les], n = LES.filter(l => api.les()[lid(l)]).length;
    if (exam) { const ok = exam.g.map(g => g[2]()), all = ok.every(Boolean); if (all && !exam.done) { exam.done = Math.max(1, Math.round((Date.now() - exam.t) / 1000)); api.exam(exam.done); } box.innerHTML = `<div><h2>${exam.done ? `Geslaagd in ${exam.done / 60 | 0} min ${exam.done % 60} s` : 'Proef: vijf opdrachten, geen hulp'}</h2><ul class="goals">${exam.g.map((g, i) => `<li class="${ok[i] ? 'ok' : ''}">${g[0]}<b>${ok[i] ? 'Klaar' : 'Nog niet'}</b></li>`).join('')}</ul></div><div class="row"><button data-exam>${exam.done ? 'Nieuwe proef' : 'Andere opdrachten'}</button><button class="ghost" data-stop>Terug naar de lessen</button></div>`; }
    else if (L0) { const end = step >= L0.steps.length; box.innerHTML = `<div><small>Les ${les + 1}: ${L0.n}, ${end ? 'klaar' : `stap ${step + 1} van ${L0.steps.length}`}</small><p class="now" role="status">${end ? 'Goed gedaan. Deze les is klaar.' : V(L0.steps[step].t)}</p>${step || end ? '' : `<p class="why">${L0.why}</p>`}</div><div class="row">${end && les < LES.length - 1 ? `<button data-les="${les + 1}">Volgende les</button>` : end ? '<button data-exam>Doe de proef</button>' : `<button class="ghost" data-les="${les}">Opnieuw</button>`}<button class="ghost" data-stop>Alle lessen</button></div>`; }
    else box.innerHTML = `<div class="wide"><h2>${n ? `${n} van ${LES.length} lessen klaar` : `Kies een les op de ${T0().n}, of probeer vrij`}</h2><div class="lst">${LES.map((l, i) => `<button data-les="${i}" class="${api.les()[lid(l)] ? 'done' : ''}">${i + 1}. ${l.n}<small>${api.les()[lid(l)] ? 'klaar' : l.steps.length + ' stappen'}</small></button>`).join('')}<button data-exam class="ex">Proef<small>vijf opdrachten zonder hulp</small></button></div></div>`;
    hint();
  }
  function hint() { document.querySelectorAll('.hint').forEach(e => e.classList.remove('hint')); const s = les != null && LES[les].steps[step]; if (s) document.querySelectorAll(V(s.at)).forEach(e => e.classList.add('hint')); }
  // Breng de volgende knop in beeld als hij buiten het venster of achter de lesbalk staat
  function bring() { setTimeout(() => { if (drag) return; const e = document.querySelector('.hint'); if (!e || e.id === 'play') return; const r = e.getBoundingClientRect(), top = box.getBoundingClientRect().bottom + 8; if (r.top < top || r.bottom > innerHeight - 8 || r.left < 8 || r.right > innerWidth - 8) e.scrollIntoView({ block: 'center', inline: 'center', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); }, 200); }
  function check() { // schuift door zodra de stap klopt
    if (exam) { const k = exam.g.map(g => g[2]()).join(); if (k !== exam.k) { exam.k = k; lesson(); } return; }
    if (les == null) return; const S = LES[les].steps; let m = false; while (step < S.length && S[step].ok()) { step++; m = true; }
    if (m) { if (step >= S.length) api.done(lid(LES[les]), LES.every(l => l.id === LES[les].id || api.les()[lid(l)])); lesson(); bring(); } else hint();
  }
  // Kleine update tijdens draaien of schuiven, zonder alles opnieuw te tekenen
  function soft() {
    calc(); const x = ch(U.sel); root.querySelectorAll('[data-pv]').forEach(e => { const p = par(e.dataset.pv); e.textContent = p.f(); e.nextElementSibling.style.width = norm(p) * 100 + '%'; });
    root.querySelectorAll('[data-kn]').forEach(e => { const p = par(e.dataset.kn, +e.dataset.kc), n = norm(p); e.style.setProperty('--a', -135 + n * 270 + 'deg'); e.setAttribute('aria-valuenow', Math.round(n * 100)); e.setAttribute('aria-valuetext', p.f()); });
    root.querySelectorAll('[data-kv]').forEach(e => { const k = root.querySelector(`[data-kc="${e.dataset.kv}"]:not(.big):not(.hw)`).dataset.kn; e.textContent = par(k, +e.dataset.kv).f(); });
    root.querySelector('#dl-tv').textContent = par(U.par).f(); root.querySelectorAll('[data-hv]').forEach(e => { e.textContent = par(e.dataset.hv).f(); }); root.querySelector('#dl-cv')?.setAttribute('d', curve(x)); root.querySelectorAll('[data-dot]').forEach(e => { const b = x.eq[e.dataset.dot]; e.setAttribute('transform', `translate(${X(b.f)} ${Y(b.g)})`); });
    const u = root.querySelector('.bar u'); if (u) u.style.left = (x.gate.thr + 60) / 60 * 100 + '%'; api.sync(); check();
  }
  const snap = () => clone({ ch: L.ch, send: L.send, mix: L.mix, dca: L.dca, lr: L.lr, ret: L.ret });
  function click(b) {
    const d = b.dataset, x = ch(U.sel); U.msg = ''; U.last = '';
    if (d.sel) { const c = +d.sel, n = E.SRC[c].name; if (U.fn === 'copy') { U.clip = { from: c, p: pick(ch(c)) }; U.fn = ''; U.msg = `${n} gekopieerd.`; } else if (U.fn === 'paste') { if (U.clip) { Object.assign(ch(c), clone(U.clip.p)); U.msg = `Geplakt op ${n}.`; } else U.msg = 'Er is nog niets gekopieerd.'; } else if (U.fn === 'reset') { Object.assign(ch(c), flat()); U.msg = `Bewerking van ${n} teruggezet.`; } else if (U.fn === 'assign') { ch(c).lr = !ch(c).lr; U.msg = `${n} gaat ${ch(c).lr ? 'weer' : 'niet meer'} naar de zaal.`; } else if (U.fn === 'prepost') { if (U.act < 0) U.msg = 'Kies eerst een mix.'; else { const s = L.send[U.act][c]; s.pre = !s.pre; U.msg = `${n} gaat nu ${s.pre ? 'pre' : 'post'}-fader naar ${MIX[U.act]}.`; } } U.sel = c; if (!U.fn && U.par[0] !== 's') U.par = U.par; }
    else if (d.mix) { if (d.mix[0] === 'c') { const c = +d.mix.slice(1); if (U.fn === 'safe') { ch(c).safe = !ch(c).safe; U.msg = `${E.SRC[c].name} is ${ch(c).safe ? 'beschermd tegen' : 'weer gevoelig voor'} scènes.`; } else { U.sel = c; U.scr = 'Routing'; U.par = 's0'; U.msg = `Je ziet nu waar ${E.SRC[c].name} heen gaat.`; } } else { U.all = false; U.act = U.act === +d.mix ? -1 : +d.mix; if (U.act < 0 && U.rot === 'sends') U.rot = 'gain'; } }
    else if (d.pafl) { const c = +d.pafl; U.pm = -1; U.pafl = U.pafl.includes(c) ? U.pafl.filter(q => q !== c) : [...U.pafl, c]; }
    else if (d.pm) { U.pafl = []; U.pm = U.pm === +d.pm ? -1 : +d.pm; }
    else if (d.mu) { const k = d.mu, o = /^\d+$/.test(k) ? ch(+k) : k === 'LR' ? L.lr : k === 'R' ? L.ret : k[0] === 'M' ? L.mix[k[1]] : L.dca[k[1]]; o.mute = !o.mute; }
    else if (d.layer) { const [b, l] = d.layer; if (T0().banks[b][l]) { U.lay[b] = l; U.all = false; } else U.msg = `Laag ${l} is leeg in deze show. Je mag er zelf kanalen op zetten.`; }
    else if (d.nop) U.msg = d.nop;
    else if (d.safe) { const q = ch(+d.safe); q.safe = !q.safe; }
    else if (d.band) U.par = 'eg' + d.band;
    else if (d.sr) U.sr = +d.sr;
    else if (d.view) U.view = U.view === +d.view ? 0 : +d.view;
    else if (d.cue) U.cue = (U.cue + +d.cue + 4) % 4;
    else if (b.id === 'dl-wid') U.wid = !U.wid;
    else if (b.id === 'dl-all') { U.all = !U.all; U.act = -1; U.msg = U.all ? `De faders tonen nu alle sends van ${E.SRC[U.sel].name}.` : ''; }
    else if (b.id === 'dl-lr') { U.act = -1; U.all = false; U.last = 'home'; }
    else if (d.scr) U.scr = d.scr;
    else if (d.tab) { U.tab = d.tab; U.par = { Preamp: 'pan', Filters: 'gain', Gate: 'gain', PEQ: 'eg1', Compressor: 'gain' }[d.tab]; }
    else if (d.par) U.par = d.par;
    else if (d.tg) { const [a, c] = d.tg.split('.'); if (c) x[a][c] = !x[a][c]; else x[a] = !x[a]; }
    else if (d.pp) L.send[d.pp][U.sel].pre = !L.send[d.pp][U.sel].pre;
    else if (d.so) { x.patch = x.patch === d.so ? null : d.so; if (E.isDante(x.patch) && x.gain > 20) x.gain = 0; }
    else if (d.fn) U.fn = U.fn === d.fn ? '' : d.fn;
    else if (d.rot) { U.rot = d.rot; if (d.rot === 'sends' && U.act < 0) U.msg = 'De draaiknoppen regelen nu de sends naar Mon 1. Kies met Mix een andere mix.'; }
    else if (d.store) { L.scenes[d.store].s = snap(); U.msg = `Tafel bewaard in ${L.scenes[d.store].n}.`; }
    else if (d.recall) { if (!L.scenes[d.recall].s) { U.msg = `${L.scenes[d.recall].n} is nog leeg. Bewaar eerst iets op het scherm Scenes.`; draw(); return; } const s = clone(L.scenes[d.recall].s); s.ch.forEach((q, i) => { if (L.ch[i].safe) { s.ch[i] = L.ch[i]; s.send.forEach((r, m) => { r[i] = L.send[m][i]; }); } }); Object.assign(L, s); U.last = 'recall' + d.recall; U.msg = `${L.scenes[d.recall].n} opgeroepen.`; }
    else if (b.id === 'dl-clr') { U.pafl = []; U.pm = -1; }
    else if (b.id === 'dl-home') { const s = U.sel; Object.assign(U, U0(), { sel: s, clip: U.clip, last: 'home' }); }
    else return;
    const q = b.id ? '#' + b.id : Object.entries(d).map(([k, v]) => `[data-${k}="${v}"]`).join(''), i = [...root.querySelectorAll(q)].indexOf(b), pg = scrollY; draw(); check(); const f = root.querySelectorAll(q); (f[i] || f[0])?.focus({ preventScroll: true }); if (scrollY !== pg && !les) scrollTo(scrollX, pg);
  }
  function choose() { const m = document.getElementById('dl-mod'); m.innerHTML = Object.entries(TF).map(([k, t]) => `<button data-mod="${k}" aria-pressed="${k === mod}">${t.n}<small>${t.s}</small></button>`).join(''); m.onclick = e => { const b = e.target.closest('[data-mod]'); if (!b || b.dataset.mod === mod) return; mod = b.dataset.mod; les = exam = null; step = 0; const s = U.sel; U = { ...U0(), sel: s }; choose(); draw(); m.querySelector('[aria-pressed=true]').focus(); }; }
  function mount(el, bx, a) {
    root = el; box = bx; api = a; U = U0(); choose();
    root.onclick = e => { const b = e.target.closest('button'); if (b && !b.disabled) click(b); };
    root.oninput = e => { const t = e.target, k = t.dataset.fd; if (!k) return; U.last = ''; const v = p2f(+t.value); fset(k, v); t.closest('.ks').querySelector('output').textContent = db(v); t.setAttribute('aria-valuetext', db(v) + ' dB'); soft(); };
    root.onpointerdown = e => { const k = e.target.closest('.kn[data-kn]'), g = e.target.closest('[data-dot]'); if (k) { const p = par(k.dataset.kn, +k.dataset.kc); drag = { p, n: norm(p), x: e.clientX, y: e.clientY, r: k.classList.contains('big') ? 260 : 170 }; k.focus({ preventScroll: true }); } else if (g) { drag = { dot: +g.dataset.dot }; U.par = 'eg' + g.dataset.dot; } else return; e.preventDefault(); root.setPointerCapture(e.pointerId); };
    root.onpointermove = e => { if (!drag) return; if (drag.p) denorm(drag.p, drag.n + (drag.y - e.clientY + e.clientX - drag.x) / drag.r); else { const r = root.querySelector('#dl-eq').getBoundingClientRect(), b = ch(U.sel).eq[drag.dot]; b.f = Math.round(cl(20 * 1000 ** ((e.clientX - r.left) / r.width), 20, 18000)); b.g = Math.round(cl((GH / 2 - (e.clientY - r.top) / r.height * GH) / 6, -15, 15) * 10) / 10; } soft(); };
    root.onpointerup = root.onpointercancel = () => { if (drag) { const d = drag; drag = null; if (d.dot != null) draw(); check(); } };
    root.onkeydown = e => { const k = e.target.closest('.kn[data-kn]'); if (!k) return; const s = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 8, PageDown: -8 }[e.key]; if (!s) return; e.preventDefault(); const p = par(k.dataset.kn, +k.dataset.kc); if (p.log) denorm(p, norm(p) + s * .01); else p.set(p.get() + s * (p.b - p.a > 5 ? 1 : .1)); soft(); };
    box.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.les) begin(+b.dataset.les); else if ('exam' in b.dataset) startExam(); else { les = exam = null; lesson(); api.sync(); } check(); };
  }
  let was = 0;
  function tick() {
    if (!root?.firstChild) return; const c = U.sel, x = ch(c), l = lvl(c), $ = i => root.querySelector('#' + i);
    L.ch.forEach((q, i) => Band.gate(i, !q.gate.on || lvl(i) > q.gate.thr));
    root.querySelectorAll('[data-led]').forEach(e => { const v = lvl(+e.dataset.led); e.style.background = v < -60 ? '' : v < -18 ? '#3ddc74' : v < -6 ? '#ffd23f' : '#ff4a3d'; });
    const mm = $('dl-mm'); if (mm) { let v = -90; out.forEach((o, i) => { if (!o.mute) v = Math.max(v, lvl(i) + o.fader); }); mm.style.setProperty('--v', cl((v + 54) / 54 * 100, 0, 100) + '%'); }
    const a = $('dl-lb'); if (a) { a.style.width = cl((l + 60) / 60 * 100, 0, 100) + '%'; const g = $('dl-gt'), o = !x.gate.on || l > x.gate.thr; g.textContent = o ? 'open' : 'dicht'; g.className = 'lamp ' + (o ? 'on' : ''); }
    const b = $('dl-gb'); if (b) { was = Math.max(gr(c, l), was * .9); b.style.width = cl(was / 20 * 100, 0, 100) + '%'; $('dl-gr').textContent = Math.round(was) + ' dB'; }
    const p = $('dl-lv'); if (p) { const k = pk(c), s = E.signal(W, out, c), t = k === -Infinity ? 'Geen signaal: ' + s.why + '.' : `Pieken rond ${db(Math.round(k))} dBFS` + (k > -6 ? ', te hard.' : k < -18 ? ', te zacht.' : ', goed.'); if (p.textContent !== t) p.textContent = t; }
    check();
  }
  return { mount, draw, tick, leave: () => { for (let i = 0; i < 24; i++) Band.gate(i, true); }, get w() { return W; }, get d() { if (!out.length) calc(); return out; }, get state() { return { L, les, step, mod }; }, get model() { return mod; }, use(m) { if (TF[m] && m !== mod) { mod = m; les = exam = null; step = 0; U = U0(); choose(); } }, load(s) { if (s?.L?.ch?.length === 24) { L = s.L; if (TF[s.mod]) { mod = s.mod; U = U0(); } if (s.mod && LES[s.les]) { les = s.les; step = s.step | 0; } } }, count: LES.length, LES };
})();
