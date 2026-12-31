// Echte multitracks: ingebouwde nummers en eigen opnames. Bestanden blijven in de browser van de gebruiker.
const SONGS = [
  { id: 'fv', name: 'In the Meantime', artist: 'Fredy V', sec: 27.41, files: {0: 'muziek/fv-01.mp3', 1: 'muziek/fv-02.mp3', 3: 'muziek/fv-04.mp3', 4: 'muziek/fv-05.mp3', 5: 'muziek/fv-06.mp3', 6: 'muziek/fv-07.mp3', 7: 'muziek/fv-08.mp3', 8: 'muziek/fv-09.mp3', 10: 'muziek/fv-11.mp3', 11: 'muziek/fv-12.mp3', 13: 'muziek/fv-14.mp3', 14: 'muziek/fv-15.mp3', 15: 'muziek/fv-16.mp3', 16: 'muziek/fv-17.mp3', 17: 'muziek/fv-18.mp3', 18: 'muziek/fv-19.mp3', 19: 'muziek/fv-20.mp3', 21: 'muziek/fv-22.mp3', 22: 'muziek/fv-23.mp3'},
    note: 'Leadzang en achtergrondkoor, drums per microfoon, bas, gitaar, toetsen en orgel. Het orgel zit op Synth. Dubbel ingezongen koor zit op Tracks.',
    credit: '<a href="https://archive.org/details/AudioFiles_201402">In the Meantime</a> van Fredy V, <a href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</a>. Bijgedragen door Richard King en George Massenburg, McGill University. Bron: De Man, Leonard, King en Reiss, ISMIR 2014. Ingekort tot twaalf maten, per spoor op niveau gebracht en omgezet naar MP3. Enkele sporen zijn samengevoegd.' },
  { id: 'lm', name: 'Lead Me', artist: 'The DoneFors', sec: 25.53, files: {0: 'muziek/lm-01.mp3', 1: 'muziek/lm-02.mp3', 3: 'muziek/lm-04.mp3', 4: 'muziek/lm-05.mp3', 5: 'muziek/lm-06.mp3', 6: 'muziek/lm-07.mp3', 7: 'muziek/lm-08.mp3', 8: 'muziek/lm-09.mp3', 10: 'muziek/lm-11.mp3', 11: 'muziek/lm-12.mp3', 12: 'muziek/lm-13.mp3', 13: 'muziek/lm-14.mp3', 15: 'muziek/lm-16.mp3', 16: 'muziek/lm-17.mp3', 17: 'muziek/lm-18.mp3', 18: 'muziek/lm-19.mp3', 19: 'muziek/lm-20.mp3'},
    note: 'Twee zangers en een zanggroep, met akoestische gitaar, elektrische gitaren, bas, drums en accordeon. De accordeon zit op Synth.',
    credit: '<a href="https://archive.org/details/LeadMe_201402">Lead Me</a> van The DoneFors, <a href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</a>. Ingekort tot twaalf maten, per spoor op niveau gebracht en omgezet naar MP3. Enkele sporen zijn samengevoegd.' }
];
const Song = (() => {
  const SR = Band.SR;
  // Volgorde telt: de eerste regel die past wint. Kanaalnummers beginnen bij 0.
  const RULE = [
    [/click|klik|metronome|cue/, [23]], [/kick|kik|bass ?drum|\bbd\b|\bkd\b/, [0]], [/sn(are|r)?.*(bot|btm|under|down|onder|bttm)|\bsnb\b/, [2]], [/snare|\bsnr?\b|\bsd\b/, [1, 2]], [/hi ?-?hat|\bhh\b|\bhat/, [3]],
    [/floor|tom ?(3|4|lo)|\bft\b/, [5, 4]], [/tom|rack/, [4, 5]], [/over ?head|\boh|cymbal|drum ?room|\broom/, [6, 7]], [/bass? ?.*(mic|amp|cab)/, [9, 8]], [/\bbas/, [8, 9]],
    [/a(c|k)o?u?s|\bagt?r?\b|nylon/, [12]], [/g(ui)?t(a|r)|gtr|\begt?r?\b/, [10, 11, 12]], [/organ|synth|pad|string|hammond/, [15, 13, 14]], [/piano|key|rhodes|wurl|nord/, [13, 14, 15]],
    [/back|bgv|\bbv|harm|choir|\bbk/, [17, 18, 19]], [/speak|pastor|talk|preach|\bmc\b/, [20]], [/lead ?v|vo(x|c)|sing|zang/, [16, 17, 18, 19]], [/track|loop|perc|shaker|tamb|horn|brass|sax|trumpet|violin|sfx|\bfx/, [21, 22]]
  ];
  const clean = n => n.split('/').pop().replace(/\.[^.]+$/, '').replace(/([a-z])([A-Z0-9])/g, '$1 $2').replace(/[_\-.]+/g, ' ').replace(/^\s*\d+\s*/, '').toLowerCase().trim();
  function guess(names) {
    const used = new Set(), out = names.map(() => -1), put = (i, l) => { const c = l.find(x => !used.has(x)); if (c != null) { used.add(c); out[i] = c; } };
    const R = names.map(n => RULE.findIndex(r => r[0].test(clean(n))));
    // rechts-kanalen achteraan, zodat L/R op de juiste plek landt
    names.map((n, i) => i).sort((a, b) => R[a] - R[b] || /\b(r|right|2)$/.test(clean(names[a])) - /\b(r|right|2)$/.test(clean(names[b])) || a - b).forEach(i => { if (R[i] >= 0) put(i, RULE[R[i]][1]); });
    return out;
  }
  const AUDIO = /\.(wav|mp3|flac|ogg|m4a|aac|aiff?)$/i, junk = n => /(^|\/)(__MACOSX|\.)/.test(n);
  // Zip lezen zonder bibliotheek en zonder het hele bestand in het geheugen te laden
  async function unzip(f) {
    const tail = f.slice(Math.max(0, f.size - 66000)), v = new DataView(await tail.arrayBuffer()); let e = v.byteLength - 22; while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--;
    if (e < 0) throw Error('Dit zipbestand kan ik niet lezen.');
    const size = v.getUint32(e + 12, true), off = v.getUint32(e + 16, true); if (off === 0xffffffff) throw Error('Deze zip is te groot. Pak hem eerst uit en kies de losse bestanden.');
    const d = new DataView(await f.slice(off, off + size).arrayBuffer()), out = [];
    for (let p = 0; p + 46 <= d.byteLength && d.getUint32(p, true) === 0x02014b50;) {
      const m = d.getUint16(p + 10, true), cs = d.getUint32(p + 20, true), nl = d.getUint16(p + 28, true), xl = d.getUint16(p + 30, true), cl = d.getUint16(p + 32, true), lo = d.getUint32(p + 42, true), name = new TextDecoder().decode(new Uint8Array(d.buffer, p + 46, nl));
      if (AUDIO.test(name) && !junk(name)) out.push({ name, read: async () => { const h = new DataView(await f.slice(lo, lo + 30).arrayBuffer()), s = lo + 30 + h.getUint16(26, true) + h.getUint16(28, true), b = f.slice(s, s + cs); if (m === 0) return b.arrayBuffer(); if (m !== 8) throw Error('Onbekende compressie in de zip.'); return new Response(b.stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer(); } });
      p += 46 + nl + xl + cl;
    }
    return out;
  }
  async function list(files) { const out = []; for (const f of files) { if (/\.zip$/i.test(f.name)) out.push(...await unzip(f)); else if (AUDIO.test(f.name)) out.push({ name: f.name, read: () => f.arrayBuffer() }); } return out; }
  const decode = async ab => new OfflineAudioContext(1, 1, SR).decodeAudioData(ab);
  // Drukste stuk van de zang: hoogste som van energie per seconde
  function busiest(d, sec) { const n = Math.floor(d.length / SR), e = []; for (let i = 0; i < n; i++) { let s = 0; for (let j = i * SR; j < (i + 1) * SR; j += 8) s += Math.abs(d[j]); e.push(s); } let best = 0, at = 0, cur = 0; for (let i = 0; i < n; i++) { cur += e[i] - (i >= sec ? e[i - sec] : 0); if (i >= sec - 1 && cur > best) { best = cur; at = i - sec + 1; } } return at; }
  function cut(src, start, sec) { // fragment met korte overgang, zodat de lus niet tikt
    const n = Math.round(sec * SR), a = Math.round(start * SR), x = SR * .04 | 0, o = new Float32Array(n); for (let i = 0; i < n; i++) o[i] = src[a + i] || 0;
    for (let i = 0; i < x; i++) o[i] = o[i] * (i / x) + (src[a + n + i] || 0) * (1 - i / x); return o;
  }
  async function build(items, map, sec, start, cb) {
    const order = items.map((_, i) => i).filter(i => map[i] >= 0).sort((a, b) => (map[b] === 16) - (map[a] === 16)), data = Array(24).fill(null), bad = []; let at = start, done = 0;
    if (!order.length) throw Error('Koppel minstens één bestand aan een kanaal.');
    for (const i of order) {
      cb?.(++done, order.length); let b; try { b = await decode(await items[i].read()); } catch { bad.push(items[i].name); continue; }
      const c = map[i], l = b.getChannelData(0), r = b.numberOfChannels > 1 ? b.getChannelData(1) : null;
      if (at == null) at = busiest(l, sec);
      const pair = { 6: 7, 13: 14, 21: 22 }[c];
      if (r && pair && !order.some(j => map[j] === pair)) { data[c] = cut(l, at, sec); data[pair] = cut(r, at, sec); }
      else if (r) { const m = new Float32Array(l.length); for (let j = 0; j < m.length; j++) m[j] = (l[j] + r[j]) / 2; data[c] = cut(m, at, sec); } else data[c] = cut(l, at, sec);
      await new Promise(q => setTimeout(q));
    }
    if (!data.some(Boolean)) throw Error('Geen van de bestanden kon worden gelezen. Probeer WAV of MP3.');
    return { data, at, bad };
  }
  // Bewaren in deze browser, als 16-bits audio
  const idb = (mode, fn) => new Promise((ok, no) => { const r = indexedDB.open('showtwin', 1); r.onupgradeneeded = () => r.result.createObjectStore('s'); r.onerror = () => no(r.error); r.onsuccess = () => { const t = r.result.transaction('s', mode), q = fn(t.objectStore('s')); t.oncomplete = () => { r.result.close(); ok(q.result); }; t.onerror = t.onabort = () => { r.result.close(); no(t.error); }; }; });
  const store = (name, data) => idb('readwrite', s => s.put({ name, data: data.map(d => d && Int16Array.from(d, v => Math.max(-1, Math.min(1, v)) * 32767)) }, 'own'));
  const recall = async () => { const o = await idb('readonly', s => s.get('own')); return o && { name: o.name, data: o.data.map(d => d && Float32Array.from(d, v => v / 32767)) }; };
  const forget = () => idb('readwrite', s => s.delete('own'));
  async function builtin(s, cb) { const data = Array(24).fill(null); let n = 0; const L = Object.entries(s.files); await Promise.all(L.map(async ([c, u]) => { const r = await fetch(u); if (!r.ok) throw Error('Een spoor kon niet worden geladen.'); data[c] = cut((await decode(await r.arrayBuffer())).getChannelData(0), 0, s.sec); cb?.(++n, L.length); })); return data; }
  return { guess, list, build, store, recall, forget, builtin };
})();
