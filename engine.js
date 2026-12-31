// Rekenmodel van ShowTwin: signaalketen, storingen, bouwplanning. Geen DOM, dus los te testen.
const E = (() => {
  // lvl = piekniveau in dBFS bij 0 dB gain; p48 = bron heeft fantoomvoeding nodig
  const SRC = [
    ['Kick', 'Dynamische mic', -34, 0], ['Snare boven', 'Dynamische mic', -36, 0], ['Snare onder', 'Dynamische mic', -40, 0],
    ['Hi-hat', 'Condensatormic', -38, 1], ['Tom', 'Dynamische mic', -37, 0], ['Floortom', 'Dynamische mic', -37, 0],
    ['Overhead L', 'Condensatormic', -37, 1], ['Overhead R', 'Condensatormic', -37, 1], ['Bas DI', 'Actieve DI', -32, 1],
    ['Bas mic', 'Dynamische mic', -36, 0], ['Gitaar 1', 'Dynamische mic', -36, 0], ['Gitaar 2', 'Dynamische mic', -36, 0],
    ['Akoestisch', 'Actieve DI', -34, 1], ['Keys L', 'Actieve DI', -30, 1], ['Keys R', 'Actieve DI', -30, 1],
    ['Synth', 'Actieve DI', -30, 1], ['Leadzang', 'Shure ADX2', -20, 0], ['Zang 2', 'Shure ADX2', -22, 0],
    ['Zang 3', 'Shure ADX2', -22, 0], ['Zang 4', 'Shure ADX2', -22, 0], ['Spreker', 'Shure ADX1 met headset', -22, 0],
    ['Tracks L', 'Laptop', -14, 0], ['Tracks R', 'Laptop', -14, 0], ['Klik', 'Laptop', -14, 0]
  ].map(([name, kind, lvl, p48], i) => ({ i, name, kind, lvl, p48: !!p48 }));
  const N = 24, KLIK = 23, SPREKER = 20, LEAD = 16;
  const home = (i, mode) => mode === 'dante' || i > 20 ? 'DA' + (i + 1) : i < 10 ? 'DX' + (i + 1) : 'MR' + (i - 9);
  const FAD = [-4, -4, -12, -16, -8, -8, -13, -13, -6, -10, -11, -12, -11, -12, -12, -14, -1, -8, -8, -9, -3, -12, -12, -10];
  const PAN = [0, 0, 0, .3, -.3, .4, -.8, .8, 0, 0, -.6, .6, .2, -.7, .7, 0, 0, -.35, .35, .15, 0, -.8, .8, 0];

  // ---------- Draadloos: 5 microfoonkanalen (AD4Q + AD4D) en 4 in-earkanalen (ADTQ) ----------
  // Bezette tv-kanalen per locatie zijn verzonnen oefendata. Kanaal k = 470 + 8 * (k - 21) MHz.
  const LOC = { kerk: ['Kerk in de stad', [24, 27, 31, 35, 38]], hal: ['Sporthal', [22, 25, 28, 30, 33, 36, 40]], festival: ['Festivalterrein', [21, 23, 26, 27, 29, 32, 34, 37, 39, 41]] };
  const RFMIN = 470.2, RFMAX = 635.8, GAP = .6, tv = f => 21 + Math.floor((f - 470) / 8), busy = (loc, f) => LOC[loc][1].includes(tv(f));
  function coordinate(loc) {
    const free = []; for (let k = 21; k <= 40; k++) if (!LOC[loc][1].includes(k)) free.push(470 + 8 * (k - 21) + 4);
    return { mic: free.slice(0, 5), iem: free.slice(-4) };
  }
  const rfNew = loc => { const c = coordinate(loc), L = f => ({ tx: f, rx: f, bat: 100, on: true }); return { loc, ant: true, mic: c.mic.map(L), iem: c.iem.map(L) }; };
  const rfAll = r => [...r.mic.map((x, i) => ({ k: 'mic', i, f: x.tx, live: x.on && x.bat > 0 })), ...r.iem.map((x, i) => ({ k: 'iem', i, f: x.tx, live: true }))];
  const rfName = (k, i) => k === 'mic' ? SRC[16 + i].name : 'in-ear ' + SRC[16 + i].name;
  // off = geen geluid, drop = geluid valt steeds weg
  function rfState(w, k, i) {
    const r = w.rf, x = r[k][i], what = k === 'mic' ? 'de zender' : 'de beltpack';
    if (x.bat <= 0) return { off: `${what} heeft een lege accu` };
    if (!x.on) return { off: `${what} staat uit` };
    if (Math.abs(x.tx - x.rx) > .001) return { off: 'zender en ontvanger staan op een andere frequentie' };
    if (k === 'mic' && !r.ant) return { drop: 'te weinig antennesignaal' };
    if (busy(r.loc, x.tx)) return { drop: `tv-kanaal ${tv(x.tx)} is hier bezet` };
    const c = rfAll(r).find(o => o.live && !(o.k === k && o.i === i) && Math.abs(o.f - x.tx) < GAP - 1e-6);
    return c ? { drop: `botst met ${rfName(c.k, c.i)}` } : {};
  }

  const world = (mode = 'band') => ({
    mode, plug: SRC.map((s, i) => home(i, mode)), cable: Array(N).fill('ok'), hum: Array(N).fill(false), rf: rfNew('kerk'),
    dx: true, me: true, conn: ['P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'P7', 'P8'], psu: Array(8).fill(false), hub: true, bad: [], sub: Array(N).fill(true), laptopRate: 48, cardRate: 48,
    leader: 'dlive', sync: 'intern', tap: 'pre', mePatch: Array(14).fill(true)
  });
  const isDante = p => !!p && p.startsWith('DA');
  const desk = (mode = 'band') => SRC.map((s, i) => {
    const patch = home(i, mode), da = isDante(patch);
    return { patch, gain: da ? (i > 20 ? 0 : 0) : -12 - s.lvl, p48: s.p48 && !da, pol: i === 2, hpf: i > 15 && i < 21 ? 110 : i === 3 || i === 6 || i === 7 ? 200 : 20,
      lo: 0, mid: 0, hi: 0, comp: i === 16, mute: i === KLIK || i === SPREKER, fader: FAD[i], pan: PAN[i] };
  });
  const blank = (mode) => desk(mode).map(c => ({ ...c, gain: 0, p48: false, hpf: 20, comp: false, pol: false, mute: true, fader: -60, pan: 0 }));
  const danteOk = w => w.laptopRate === w.cardRate;
  const clockOk = w => (w.leader === 'dlive' && w.sync === 'intern') || (w.leader === 'laptop' && w.sync === 'io');

  // Wat komt er werkelijk binnen op mengtafelkanaal c?
  function signal(w, d, c) {
    const ch = d[c], none = why => ({ src: -1, db: -Infinity, noise: null, why });
    if (!ch.patch) return none('geen ingang gekozen');
    const i = w.plug.indexOf(ch.patch);
    if (i < 0) return none('er zit niets in deze ingang');
    const s = SRC[i], da = isDante(ch.patch);
    if (da) {
      const tx = +ch.patch.slice(2) - 1;
      if (!w.sub[tx]) return none('geen Dante-abonnement');
      if (!danteOk(w)) return none('samplerates verschillen');
      return { src: i, db: -14 + ch.gain, noise: clockOk(w) ? null : 'crackle', why: '' };
    }
    if (ch.patch.startsWith('DX') && !w.dx) return none('DX168 niet verbonden');
    if (w.cable[i] === 'dead') return none('kabel onderbroken');
    if (s.p48 && !ch.p48) return none('geen 48V');
    const rf = i >= LEAD && i <= SPREKER ? rfState(w, 'mic', i - LEAD) : {};
    if (rf.off) return none(rf.off);
    return { src: i, db: s.lvl + ch.gain, noise: rf.drop ? 'drop' : w.cable[i] === 'crackle' ? 'crackle' : w.hum[i] ? 'hum' : null, why: '' };
  }

  // ME: 14 toetsen, stereo of groep waar dat logisch is
  const KEYS = [['Drums', [0, 1, 2, 3, 4, 5, 6, 7]], ['Bas', [8]], ['Bas mic', [9]], ['Gitaar 1', [10]], ['Gitaar 2', [11]], ['Akoestisch', [12]],
    ['Keys', [13, 14]], ['Synth', [15]], ['Leadzang', [16]], ['Zang 2', [17]], ['Zang 3', [18]], ['Zang 4', [19]], ['Tracks', [21, 22]], ['Klik', [23]]]
    .map(([name, ch]) => ({ name, ch }));
  const ART = [
    { name: 'Drummer', own: 0, need: [1, 13], quote: 'Ik wil mezelf goed horen, met bas en klik.' },
    { name: 'Bassist', own: 1, need: [0, 13], quote: 'Bas bovenop, en ik speel op de drums.' },
    { name: 'Gitarist', own: 3, need: [0, 8], quote: 'Mijn gitaar voorop, plus drums en leadzang.' },
    { name: 'Toetsenist', own: 6, need: [8, 13], quote: 'Vooral keys. Leadzang en klik erbij.' },
    { name: 'Leadzang', own: 8, need: [6, 0], quote: 'Mijn stem duidelijk, keys voor de toon.' },
    { name: 'Zang 2', own: 9, need: [8, 6], quote: 'Mezelf, en de leadzang voor de samenzang.' },
    { name: 'Zang 3', own: 10, need: [8, 5], quote: 'Mijn stem, de leadzang en de akoestische gitaar.' },
    { name: 'Zang 4', own: 11, need: [8, 0], quote: 'Mezelf voorop, met leadzang en drums voor de timing.' }
  ];
  const meDb = v => v <= 0 ? -Infinity : (v - 70) / 2;
  const meMix = () => ART.map(() => ({ type: 'ME-1', vol: Array(14).fill(60), pan: Array(14).fill(0), master: 60 }));
  // conn[m]: 'P3' = poort 3 van de ME-U, 'M0' = Link Out van artiest 0, null = los.
  // PoE voedt alleen het kastje dat direct op de hub zit; Link Out geeft wel audio maar geen stroom.
  const mePower = (w, m) => w.psu[m] || !!w.conn[m]?.startsWith('P') && w.hub && !w.bad.includes(w.conn[m]);
  function meLink(w, m, depth = 0) {
    const c = w.conn[m];
    if (!mePower(w, m)) return !c ? 'Het kastje is niet aangesloten' : c[0] === 'M' ? 'Het kastje staat uit: Link Out geeft geen stroom door' : !w.hub ? 'Het kastje staat uit: de ME-U heeft geen stroom' : `Het kastje staat uit: poort ${c.slice(1)} is defect`;
    if (!c) return 'Geen audio: er zit geen netwerkkabel in';
    if (c[0] === 'M') return depth > 7 || meLink(w, +c.slice(1), depth + 1) ? `Geen audio: het kastje van ${ART[+c.slice(1)].name} ervoor werkt niet` : '';
    if (!w.hub) return 'Geen audio: de ME-U heeft geen stroom';
    if (w.bad.includes(c)) return `Geen audio: poort ${c.slice(1)} is defect`;
    return w.me ? '' : 'Geen audio: de ME-kabel van de MixRack ligt los';
  }
  const meLoops = (w, m, j) => { for (let k = 0; k < 9; k++) { if (j === m) return true; const c = w.conn[j]; if (c?.[0] !== 'M') return false; j = +c.slice(1); } return true; };
  // Vocalisten (artiest 4 t/m 7): ME-1 -> ADTQ -> ADXR-beltpack
  const wl = m => m >= 4, ear = (w, m) => { const l = meLink(w, m); if (l) return { off: l }; const r = wl(m) ? rfState(w, 'iem', m - 4) : {}; return r.off ? { off: 'Niets in de in-ears: ' + r.off } : r.drop ? { drop: 'De in-ears vallen steeds weg: ' + r.drop } : {}; };
  function meKey(w, d, M, m, k) {           // sterkste kanaal onder deze toets, in dB
    if (ear(w, m).off || !w.mePatch[k]) return -Infinity;
    return Math.max(...KEYS[k].ch.map(c => meCh(w, d, c))) + meDb(M[m].vol[k]);
  }
  const meCh = (w, d, c) => { const x = signal(w, d, c).db; return w.tap === 'pre' ? x : d[c].mute || d[c].fader <= -60 ? -Infinity : x + d[c].fader; };
  function wish(w, d, M, m) {
    const a = ART[m], e = ear(w, m); if (e.off || e.drop) return { ok: false, tips: [(e.off || e.drop) + '.'] };
    const L = KEYS.map((_, k) => meKey(w, d, M, m, k)), tips = [];
    const rest = L.filter((x, k) => k !== a.own && x > -60), avg = rest.length ? rest.reduce((p, c) => p + c, 0) / rest.length : -40;
    if (L[a.own] < avg + 5) tips.push('Zet ' + KEYS[a.own].name + ' harder, of de rest zachter.');
    for (const k of a.need) if (L[k] < avg + 1) tips.push('Ik mis ' + KEYS[k].name + '.');
    if (M[m].master > 85) tips.push('Het totaalvolume is te hoog. Denk aan je gehoor.');
    if (M[m].master < 25) tips.push('Het totaalvolume is te laag.');
    return { ok: !tips.length, tips };
  }

  // Alles wat nu niet klopt, voor controle en feedback
  function problems(w, d) {
    const p = [];
    d.forEach((ch, c) => {
      const s = signal(w, d, c), n = SRC[c].name;
      if (s.src < 0) return p.push(`${n}: geen signaal`);
      if (s.src !== c) return p.push(`${n}: hier komt ${SRC[s.src].name} binnen`);
      if (s.noise) p.push(`${n}: ${{ hum: 'brom', crackle: 'gekraak', drop: 'valt steeds weg' }[s.noise]}`);
      if (s.db > -3) p.push(`${n}: overstuurt`); else if (s.db < -26) p.push(`${n}: te zacht ingeregeld`);
      if (c === KLIK) { if (!ch.mute && ch.fader > -60) p.push('Klik: hoorbaar in de zaal'); }
      else if (c !== SPREKER && (ch.mute || ch.fader <= -50)) p.push(`${n}: niet hoorbaar in de zaal`);
    });
    if (d[1].pol === d[2].pol) p.push('Snare boven en onder werken elkaar tegen');
    if (!w.me) p.push('ME-systeem: geen audio');
    if (!w.hub) p.push('ME-U: geen stroom');
    else if (w.me) ART.forEach((a, m) => { const x = meLink(w, m); if (x) p.push(`ME ${a.name}: ${x[0].toLowerCase() + x.slice(1)}`); });
    ART.forEach((a, m) => { if (wl(m)) { const r = rfState(w, 'iem', m - 4); if (r.off || r.drop) p.push(`In-ear ${a.name}: ${r.off || r.drop}`); } });
    w.mePatch.forEach((x, k) => x || p.push(`ME: ${KEYS[k].name} wordt niet gestuurd`));
    if (w.tap === 'post') p.push('ME-mix verandert mee met de zaalfaders');
    return p;
  }

  const FAULTS = [
    { id: 'kabel', lvl: 1, who: 'Drummer', say: 'Ik trap op de kick, maar ik hoor niks uit de zaal.', par: 4, set: w => { w.cable[0] = 'dead'; }, hint: 'De tafel staat goed. Wat zit er tussen de microfoon en de DX168?', learn: 'Eén dood kanaal bij goede instellingen wijst meestal op kabel, microfoon of ingang. Meet of wissel één ding tegelijk.' },
    { id: '48v', lvl: 1, who: 'FOH-technicus', say: 'De overheads doen niks. Allebei niet.', par: 1, set: (w, d) => { d[6].p48 = d[7].p48 = false; }, hint: 'Wat voor soort microfoons zijn dit, en wat hebben die nodig?', learn: 'Condensatormicrofoons en actieve DI’s hebben 48V nodig. Mute het kanaal voordat je 48V schakelt.' },
    { id: 'mute', lvl: 1, who: 'Leadzang', say: 'Hallo? Ik hoor mezelf wel in mijn oren, maar niet in de zaal.', par: 1, set: (w, d) => { d[16].mute = true; }, hint: 'Het ME-systeem krijgt wel signaal. Het probleem zit dus ná de voorversterker.', learn: 'Werkt het in de oren maar niet in de zaal? Dan zijn microfoon, kabel en gain in orde. Kijk naar mute, fader en routing.' },
    { id: 'clip', lvl: 1, who: 'Leadzang', say: 'Mijn stem klinkt scheurend, vooral als ik hard zing.', par: 1, set: (w, d) => { d[16].gain += 17; }, hint: 'De fader lager zetten helpt niet. Kijk naar de meter.', learn: 'Vervorming in de voorversterker haal je met de fader niet weg. Verlaag de gain tot de pieken tussen −18 en −6 dBFS liggen.' },
    { id: 'klik', lvl: 1, who: 'Iemand in de zaal', say: 'Er tikt de hele tijd iets door de speakers.', par: 1, set: (w, d) => { d[23].mute = false; }, hint: 'Welk kanaal is alleen voor de band bedoeld?', learn: 'De klik gaat alleen naar de oren van de band. Zet hem nooit open in de zaal.' },
    { id: 'batterij', lvl: 1, who: 'Spreker', say: 'Ik ben zo aan de beurt, maar mijn headset doet het niet.', par: 3, set: w => { w.rf.mic[4].bat = 0; }, hint: 'Het is een draadloze set. Wat moet er aan staan?', learn: 'Zet voor elke dienst of show volle accu’s in de zenders. Op de Shure-ontvanger én op de dLive zie je de accustand.' },
    { id: 'rfsync', lvl: 2, who: 'Leadzang', say: 'Mijn microfoon staat aan, maar jullie horen niks.', par: 2, set: w => { w.rf.mic[0].tx = 575; }, hint: 'De zender leeft en de accu is vol. Luistert de ontvanger wel op dezelfde frequentie?', learn: 'Na elke frequentiewijziging moet je de zender opnieuw synchroniseren: IR-vensters tegenover elkaar en op Sync drukken. De ADX2 kan het ook op afstand via ShowLink.' },
    { id: 'beltpack', lvl: 2, who: 'Zang 2', say: 'Ik hoor niks in mijn oren. Mijn ME-kastje brandt gewoon.', par: 2, set: w => { w.rf.iem[1].bat = 0; }, hint: 'Het kastje werkt. Wat zit er nog tussen het kastje en de oren?', learn: 'De keten is ME-1, ADTQ-zender, ADXR-beltpack, oordoppen. Werkt het kastje, zoek dan bij de beltpack. Wissel accu’s bij een vast moment, niet pas als ze leeg zijn.' },
    { id: 'tv', lvl: 3, who: 'Zang 3', say: 'Mijn microfoon valt telkens een halve seconde weg.', par: 3, set: w => { w.rf.mic[2].tx = w.rf.mic[2].rx = 522; }, hint: 'Digitaal draadloos ruist niet, het valt weg. Wat zit er nog meer op deze frequentie?', learn: 'Tv-zenders gebruiken dezelfde band. Scan op elke nieuwe locatie, kies een vrij kanaal en synchroniseer daarna de zender.' },
    { id: 'botsing', lvl: 3, who: 'Leadzang', say: 'Zodra Zang 2 zijn microfoon aanzet, valt het geluid in mijn oren weg.', par: 3, set: w => { w.rf.iem[0].tx = w.rf.iem[0].rx = w.rf.mic[1].tx + .2; }, hint: 'Vergelijk de frequenties van microfoons én in-ears met elkaar.', learn: 'Microfoons en in-ears delen dezelfde lucht. Coördineer ze samen in één plan, bijvoorbeeld met Wireless Workbench, en houd zenders en ontvangstantennes uit elkaar.' },
    { id: 'antenne', lvl: 3, who: 'FOH-technicus', say: 'Alle draadloze microfoons haperen tegelijk. De in-ears zijn goed.', par: 3, set: w => { w.rf.ant = false; }, hint: 'Wat delen alle microfoonontvangers wel, en de in-earzender niet?', learn: 'De ontvangers delen hun antennes. Controleer de coaxkabels en zorg dat de antennes vrij zicht op het podium hebben.' },
    { id: 'wissel', lvl: 2, who: 'FOH-technicus', say: 'Als ik Zang 2 open, hoor ik Zang 3. En andersom.', par: 3, set: w => { [w.plug[17], w.plug[18]] = [w.plug[18], w.plug[17]]; }, hint: 'Twee stekkers zitten in elkaars ingang. Je kunt dit op het podium of in de patch oplossen.', learn: 'Wisselen op het podium houdt de patchlijst kloppend. Een digitale repatch is sneller, maar schrijf hem op.' },
    { id: 'brom', lvl: 2, who: 'Bassist', say: 'Er zit een lage brom op mijn bas, ook als ik niet speel.', par: 2, set: w => { w.hum[8] = true; }, hint: 'De DI hangt aan een versterker met eigen aarde.', learn: 'Een aardlus los je op met de ground lift op de DI. Haal nooit de randaarde van een stekker los.' },
    { id: 'kraak', lvl: 2, who: 'Gitarist', say: 'De akoestische kraakt zodra ik beweeg.', par: 4, set: w => { w.cable[12] = 'crackle'; }, hint: 'Kraken bij beweging is mechanisch.', learn: 'Een krakende kabel gaat eruit én krijgt een markering. Anders ligt hij morgen weer op het podium.' },
    { id: 'polariteit', lvl: 2, who: 'FOH-technicus', say: 'De snare klinkt dun. Zodra ik de ondermicrofoon mute, wordt hij juist voller.', par: 1, set: (w, d) => { d[2].pol = false; }, hint: 'De twee microfoons kijken van tegengestelde kanten naar hetzelfde vel.', learn: 'Draai bij twee microfoons aan weerszijden van een trommel de polariteit van één kanaal om en luister wat voller klinkt.' },
    { id: 'dx', lvl: 2, who: 'Stagemanager', say: 'De hele drumkit én de bas zijn weg!', par: 3, set: w => { w.dx = false; }, hint: 'Wat hebben kanaal 1 tot en met 10 gemeen?', learn: 'Vallen meerdere kanalen tegelijk weg, zoek dan wat ze delen. Hier is dat de DX168 en zijn ene kabel naar de MixRack.' },
    { id: 'mekabel', lvl: 2, who: 'Hele band', say: 'We horen allemaal niks meer in onze oren. De zaal klinkt nog wel.', par: 3, set: w => { w.me = false; }, hint: 'De kastjes geven nog wel licht, dus er is stroom. Wat levert de audio aan?', learn: 'Alle ME-kastjes hangen achter één Cat-kabel van de ME-poort op de MixRack naar de ME-U.' },
    { id: 'poe', lvl: 2, who: 'Toetsenist', say: 'Mijn ME-kastje is helemaal donker. De anderen werken wel.', par: 2, set: w => { w.conn[3] = null; }, hint: 'Alleen één kastje, en zonder licht. Dat is voeding.', learn: 'Een ME krijgt zijn voeding via PoE uit de ME-U. Controleer eerst of de kabel echt vastklikt.' },
    { id: 'hubuit', lvl: 2, who: 'Hele band', say: 'Alle ME-kastjes zijn in één keer donker geworden.', par: 2, set: w => { w.hub = false; }, hint: 'Geen licht betekent geen stroom. Waar halen ze die allemaal vandaan?', learn: 'De ME-U voedt alle kastjes. Donkere kastjes: kijk naar de stroom van de hub. Wel licht maar geen geluid: kijk naar de ME-kabel.' },
    { id: 'poort', lvl: 3, who: 'Toetsenist', say: 'Mijn kastje is donker. Ik heb de kabel al vervangen, dat hielp niet.', par: 2, set: w => { w.bad = ['P4']; }, hint: 'De kabel is goed. Kijk bij de hub naar het lampje van zijn poort.', learn: 'De ME-U heeft 10 poorten. Prik over naar een vrije poort en plak de defecte af, zodat niemand hem meer gebruikt.' },
    { id: 'keten', lvl: 3, who: 'Zang 2', say: 'Ik zit doorgelust op het kastje van de leadzang, maar het mijne doet niks.', par: 2, set: w => { w.conn[5] = 'M4'; }, hint: 'Audio gaat via Link Out door. Geldt dat ook voor stroom?', learn: 'Link Out geeft geen PoE door. Geef het tweede kastje een netadapter, of een eigen poort op de ME-U.' },
    { id: 'meklik', lvl: 3, who: 'Drummer', say: 'Ik heb geen klik. Ik draai de knop open, maar er komt niks.', par: 1, set: w => { w.mePatch[13] = false; }, hint: 'De klik komt wel op de tafel binnen. Wordt hij ook naar het ME-systeem gestuurd?', learn: 'In het I/O-scherm van de dLive bepaal je welke 40 signalen naar de ME-poort gaan. Wat daar niet staat, kan een artiest niet openen.' },
    { id: 'prepost', lvl: 3, who: 'Toetsenist', say: 'Telkens als jij in de zaal iets zachter zet, verdwijnt het ook uit mijn oren.', par: 1, set: w => { w.tap = 'post'; }, hint: 'Waar in het kanaal wordt het ME-signaal afgetakt?', learn: 'Stuur ME-kanalen pre-fader. Dan kan FOH mixen zonder de oren van de band te veranderen.' },
    { id: 'dantesub', lvl: 3, who: 'Toetsenist', say: 'De tracks lopen op de laptop, maar links en rechts komen niet aan. De klik wel.', par: 2, set: w => { w.sub[21] = w.sub[22] = false; }, hint: 'Het netwerk werkt, want de klik komt binnen. Kijk naar de abonnementen.', learn: 'Dante heeft twee stappen: een abonnement van zender naar ontvanger, en daarna de patch in de dLive.' },
    { id: 'rate', lvl: 3, who: 'Toetsenist', say: 'Niets van de laptop komt binnen. Gisteren werkte het nog.', par: 2, set: w => { w.laptopRate = 96; }, hint: 'Vergelijk de instellingen van laptop en Dante-kaart.', learn: 'Dante-apparaten kunnen alleen audio uitwisselen als hun samplerate gelijk is.' },
    { id: 'klok', lvl: 3, who: 'FOH-technicus', say: 'Alles wat via Dante komt, tikt en kraakt.', par: 2, set: w => { w.sync = 'io'; }, hint: 'Er mag maar één klokleider zijn. Wie volgt nu wie?', learn: 'Is de dLive klokleider, dan staat Audio Sync op Internal en is zijn Dante-kaart Preferred Leader met Sync to External. Anders volgt de dLive de I/O-poort.' }
  ];

  // ---------- Bouwplanning ----------
  const PA = { vast: ['Vaste installatie', 0], statief: ['Speakers op statief', 45], stack: ['Ground stack', 100], gevlogen: ['Gevlogen line-array', 260] };
  const PRESETS = {
    kerk: { start: '06:30', deur: '10:00', tech: 2, help: 3, lvl: 'gemiddeld', ch: 24, me: 8, rf: 9, wedge: 0, pa: 'vast', dist: 10, foh: 20, stairs: false, fixed: true, back: false, dante: true, prep: true, late: 0, check: 30 },
    verhuur: { start: '12:00', deur: '19:00', tech: 2, help: 4, lvl: 'gemiddeld', ch: 24, me: 8, rf: 9, wedge: 4, pa: 'stack', dist: 40, foh: 30, stairs: false, fixed: false, back: true, dante: true, prep: true, late: 0, check: 60 }
  };
  const SPEED = { nieuw: 1.4, gemiddeld: 1, ervaren: .82 };
  // c.sys: 'dl' = dLive C3500 met MixRack, 'sq' = SQ7+ met GX4816-stagebox. Verschil in manminuten is een schatting.
  const cases = c => Math.round((c.fixed ? 1 : c.sys === 'sq' ? 4 : 5) + c.ch / 6 + { vast: 0, statief: 5, stack: 12, gevlogen: 22 }[c.pa] + c.wedge * .5 + c.me / 6 + (c.back ? 8 : 0));

  // [id, naam, manminuten, min pers, max pers, technicus nodig, afhankelijk van, vaste duur]
  // Eigen tijden voor tafel en rack gelden per systeem
  const ownKey = (c, id) => (c.sys === 'sq' && (id === 'foh' || id === 'rack') ? 'sq-' : '') + id;
  function tasks(c, own = {}) {
    const sq = c.sys === 'sq', k = cases(c), carry = (1.6 + c.dist * .035) * (c.stairs ? 1.7 : 1), t = [];
    const add = (id, name, work, min, max, tech, dep, fix) => { if (work > 0 || fix) t.push({ id, name, work: own[ownKey(c, id)] > 0 ? own[ownKey(c, id)] : Math.round(work), min, max, tech, dep, fix: !!fix, base: Math.round(work) }); };
    add('lossen', c.pa === 'vast' ? 'Spullen uit de opslag' : 'Truck lossen', k * carry, 1, 8, 0, []);
    add('stroom', c.fixed ? 'Stroom aanzetten' : 'Stroom uitleggen', c.fixed ? 5 : 20, 1, 2, 1, []);
    add('pa', 'PA: ' + PA[c.pa][0].toLowerCase(), PA[c.pa][1], c.pa === 'gevlogen' ? 3 : 2, c.pa === 'gevlogen' ? 6 : 4, 1, ['lossen']);
    add('foh', c.fixed ? 'Mengtafel aanzetten' : 'Mengtafel op FOH', c.fixed ? 5 : sq ? 22 : 30, c.fixed ? 1 : 2, 3, 1, ['lossen', 'stroom']);
    add('rack', sq ? 'Stagebox GX4816 en DX168' : 'MixRack en DX168', c.fixed ? 6 : sq ? 14 : 20, 1, 2, 1, ['lossen', 'stroom']);
    add('multi', 'Kabels podium naar FOH', c.fixed ? 5 : 10 + c.foh * .6, 1, 3, 0, ['lossen']);
    add('backline', 'Backline en drums', c.back ? 70 : 0, 1, 4, 0, ['lossen']);
    add('mics', 'Microfoons, DI’s en statieven', c.ch * 3.5, 1, 4, 0, ['backline', 'lossen']);
    add('patch', 'Podium patchen', c.ch * 1.6, 1, 2, 1, ['mics', 'rack']);
    add('wedge', 'Wedges plaatsen', c.wedge * 8, 1, 3, 0, ['lossen', 'stroom']);
    add('me', 'ME-U en ME-kastjes', c.me ? 8 * Math.ceil(c.me / 10) + c.me * 6 : 0, 1, 3, 0, ['rack', 'backline']);
    add('rf', c.fixed ? 'Draadloos: accu’s en controle' : 'Draadloos: scannen en synchroniseren', !c.rf ? 0 : c.fixed ? 5 + c.rf : 12 + c.rf * 3, 1, 2, 1, ['rack']);
    add('dante', 'Dante-netwerk en laptop', c.dante ? 20 : 0, 1, 1, 1, ['rack']);
    add('show', c.prep ? 'Showfile laden en nalopen' : 'Showfile maken op locatie', c.prep ? 8 : 15 + c.ch * 1.5, 1, 1, 1, ['foh', 'rack', 'multi']);
    add('netjes', 'Kabels tapen en opruimen', 24, 1, 3, 0, ['patch', 'pa', 'multi']);
    add('tune', 'PA controleren', c.pa === 'vast' ? 6 : c.pa === 'statief' ? 12 : 25, 1, 1, 1, ['pa', 'show']);
    add('line', 'Linecheck', (5 + c.ch) * 2, 2, 2, 1, ['patch', 'show', 'tune', 'me', 'rf', 'dante', 'wedge']);
    add('uitleg', 'ME uitleggen aan de band', c.me * 3, 1, 1, 1, ['line']);
    add('sound', 'Soundcheck', c.check, 1, 1, 1, ['line', 'uitleg', 'netjes'], true);
    return fixDeps(t);
  }
  function strike(c, own = {}) {
    const k = cases(c), carry = (1.8 + c.dist * .035) * (c.stairs ? 1.7 : 1), t = [], add = (id, name, work, min, max, tech, dep) => { if (work > 0) t.push({ id, name, work: Math.round(work), min, max, tech, dep }); };
    add('uit', 'Versterking uit, daarna de rest', 5, 1, 1, 1, []);
    add('mics', 'Microfoons tellen en inpakken', c.ch * 1.6, 1, 4, 0, ['uit']);
    add('me', 'ME-kastjes inpakken', c.me * 2.5, 1, 3, 0, ['uit']);
    add('rf', 'Zenders innemen en accu’s laden', c.rf * 1.5, 1, 2, 0, ['uit']);
    add('backline', 'Backline en drums', c.back ? 45 : 0, 1, 4, 0, ['mics']);
    add('kabels', 'Kabels rollen', c.ch * 1.8 + c.foh * .5, 1, 6, 0, ['mics', 'me', 'rf'].slice(0, c.rf ? 3 : 2));
    add('foh', c.fixed ? 'Mengtafel uit en afdekken' : 'Mengtafel en racks in de kist', c.fixed ? 5 : c.sys === 'sq' ? 18 : 25, c.fixed ? 1 : 2, 3, 1, ['uit']);
    add('wedge', 'Wedges', c.wedge * 4, 1, 3, 0, ['uit']);
    add('pa', 'PA afbreken', PA[c.pa][1] * .6, c.pa === 'gevlogen' ? 3 : 2, 6, 1, ['uit']);
    add('laden', c.pa === 'vast' ? 'Terug naar de opslag' : 'Truck laden', k * carry, 1, 8, 0, ['backline', 'kabels', 'foh', 'pa', 'wedge']);
    add('ronde', 'Laatste ronde over de vloer', 6, 1, 2, 0, ['laden']);
    return fixDeps(t);
  }
  const fixDeps = t => { const ids = new Set(t.map(x => x.id)); t.forEach(x => x.dep = x.dep.filter(d => ids.has(d))); return t; };

  const dur = (t, p, sp, m) => (t.fix ? t.work : t.work * sp / Math.pow(p, .88)) * m;
  function run(T, nT, nH, sp, late, mul, order, greedy) {
    const tail = {}, by = Object.fromEntries(T.map(t => [t.id, t]));
    const kids = id => T.filter(x => x.dep.includes(id));
    const tl = id => tail[id] ??= dur(by[id], Math.min(by[id].max, nT + nH), sp, 1) + Math.max(0, ...kids(id).map(x => tl(x.id)));
    const todo = [...T].sort((a, b) => order === 0 ? tl(b.id) - tl(a.id) : order === 1 ? b.work - a.work : 0);
    const done = {}, act = [], out = []; let t = 0, fT = nT, fH = nH;
    while (todo.length || act.length) {
      for (let i = 0; i < todo.length; i++) {
        const x = todo[i];
        if (x.id === 'lossen' && t < late) continue;
        if (!x.dep.every(d => done[d] <= t + 1e-6)) continue;
        if (fT + fH < x.min || (x.tech && !fT)) continue;
        const cap = Math.min(x.max, fT + fH), p = greedy ? cap : Math.max(x.min, Math.min(cap, Math.ceil((nT + nH) / 2)));
        let uT = x.tech ? 1 : 0, uH = Math.min(fH, p - uT); uT = p - uH;
        fT -= uT; fH -= uH;
        const e = t + dur(x, p, sp, mul ? mul[x.id] : 1);
        act.push({ id: x.id, e, uT, uH }); out.push({ id: x.id, name: x.name, s: t, e, p, uT, uH }); todo.splice(i--, 1);
      }
      if (!act.length) { if (t < late) { t = late; continue; } return null; }
      let nx = Math.min(...act.map(a => a.e)); if (t < late && nx > late) nx = late;
      t = nx;
      for (let i = act.length; i--;) if (act[i].e <= t + 1e-6) { done[act[i].id] = act[i].e; fT += act[i].uT; fH += act[i].uH; act.splice(i, 1); }
    }
    return { rows: out, end: Math.max(...out.map(o => o.e)) };
  }
  // Probeert meerdere volgordes; extra mensen mogen ook stilstaan, zodat meer crew nooit trager uitkomt.
  function plan(T, nT, nH, sp, late = 0, mul) {
    let best = null;
    for (let h = nH; h >= 0; h--) for (const o of [0, 1, 2]) for (const g of [true, false]) {
      const r = run(T, nT, h, sp, late, mul, o, g);
      if (r && (!best || r.end < best.end - 1e-6)) best = { ...r, o, g, h };
    }
    return best;
  }
  function critical(rows, T) { // keten die het einde bepaalt: afhankelijkheid of wachten op mensen
    const set = new Set(); let cur = rows.reduce((a, b) => b.e > a.e ? b : a);
    while (cur) { set.add(cur.id); const c = cur, dep = T.find(t => t.id === c.id).dep; const prev = rows.filter(r => Math.abs(r.e - c.s) < .01 && r.id !== c.id && !set.has(r.id)); cur = prev.find(r => dep.includes(r.id)) || prev[0]; }
    return set;
  }
  const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  function risk(T, nT, best, sp, late, limit, n = 400) { // driehoeksverdeling 0,85 / 1 / 1,7 per taak
    const r = rng(7), ends = [], a = .85, b = 1.7, m = 1, f = (m - a) / (b - a);
    for (let i = 0; i < n; i++) {
      const mul = {}; T.forEach(t => { const u = r(); mul[t.id] = t.fix ? 1 : u < f ? a + Math.sqrt(u * (b - a) * (m - a)) : b - Math.sqrt((1 - u) * (b - a) * (b - m)); });
      ends.push(run(T, nT, best.h, sp, late, mul, best.o, best.g).end);
    }
    ends.sort((x, y) => x - y);
    return { p50: ends[n * .5 | 0], p80: ends[n * .8 | 0], ok: ends.filter(e => e <= limit).length / n };
  }

  // Wat verlies je als één ding uitvalt?
  function weak(mode, sys = 'dl') {
    const sq = sys === 'sq';
    const sig = f => { const w = world(mode), d = desk(mode); f(w, d); return d.map((_, c) => signal(w, d, c)).filter(s => s.src < 0 || s.noise).length; };
    const L = [
      ['MixRack CDM32', 24, 8, 'Hierin zit de mixmotor. Alles valt stil. Regel een reserve-rack of een noodpad met een kleine analoge mixer.'],
      ['ME-kabel of ME-U', 0, 8, 'De hele band is zijn oren kwijt. Leg een tweede Cat-kabel klaar en houd één wedge achter de hand.'],
      ['Mengtafel of gigaACE-kabel', 0, 0, 'De MixRack mixt door, maar je kunt niets bijregelen. Houd een laptop met dLive Director klaar.'],
      ['Dante-switch of laptop', sig(w => w.sub.fill(false)), 0, mode === 'dante' ? 'Bij alles via Dante ben je alles kwijt. Gebruik een tweede switch en Dante primary/secondary.' : 'Tracks en klik vallen weg. Spreek met de band af hoe je zonder klik verder speelt.'],
      ['Leadzangmicrofoon', mode === 'dante' ? 0 : sig(w => { w.rf.mic[0].bat = 0; }), 0, 'Maar één kanaal, wel het belangrijkste. Zet een reserve-ADX2 klaar op het vrije kanaal van de AD4D, al gesynchroniseerd.'],
      ['ADTQ in-earzender', 0, 4, 'Alle vocalisten zonder draadloze in-ears. Zij kunnen met een koptelefoonkabel direct op hun ME-1 verder.']
    ];
    if (mode !== 'dante') L.push(['AD4Q-ontvanger', sig(w => w.rf.mic.slice(0, 4).forEach(x => x.on = false)), 0, 'Alle zang weg. Houd een paar bedrade microfoons klaar op vrije ingangen van de ' + (sq ? 'stagebox' : 'MixRack') + '.']);
    if (sq) {
      L[0] = ['SQ7+', 24, 8, 'De mixmotor zit in de tafel, dus alles valt stil. Regel een reservetafel of een noodpad met een kleine analoge mixer.'];
      L[2] = mode === 'dante' ? ['GX4816 of SLink-kabel', 0, 8, 'De kastjes hangen aan de stagebox en de uitgangen naar de PA vaak ook. Leg een tweede Cat-kabel klaar.'] : ['GX4816 of SLink-kabel', sig(w => { w.dx = false; w.plug.forEach((p, i) => { if (p.startsWith('MR')) w.cable[i] = 'dead'; }); }), 8, 'Alle ingangen van het podium én de ME-kastjes zijn weg. Leg een tweede Cat-kabel klaar naar FOH.'];
    }
    if (mode !== 'dante') L.splice(1, 0, ['DX168 of DX-kabel', sig(w => { w.dx = false; }), 0, 'Drums en bas weg. Leg een reservekabel naast de actieve kabel; dat kost een paar minuten bij de opbouw.']);
    return L.map(([name, ch, me, fix]) => ({ name, ch, me, fix, score: ch + me * 3 + (name.startsWith('Lead') ? 8 : name.startsWith('AD4Q') ? 10 : 0) + (name.startsWith('Mengtafel') ? 6 : 0) })).sort((a, b) => b.score - a.score);
  }
  return { LOC, RFMIN, RFMAX, GAP, tv, busy, coordinate, rfNew, rfState, rfName, wl, ear, SRC, N, KLIK, SPREKER, LEAD, KEYS, ART, FAULTS, PA, PRESETS, SPEED, home, isDante, world, desk, blank, signal, danteOk, clockOk, meDb, meMix, mePower, meLink, meLoops, meKey, meCh, wish, problems, cases, ownKey, tasks, strike, plan, critical, risk, weak };
})();
if (typeof module !== 'undefined') module.exports = E;
