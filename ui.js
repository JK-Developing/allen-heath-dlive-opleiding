{
const $ = i => document.getElementById(i), KEY = 'showtwin1', clone = x => JSON.parse(JSON.stringify(x)), cl = (v, a, b) => Math.min(b, Math.max(a, v));
const fixD = d => d.map(c => ({ ...c, fader: c.fader ?? -60 }));
const P = { v: 2, song: 'fv', les: {}, role: 'kerk', mode: 'band', calc: { ...E.PRESETS.kerk }, own: {}, fase: 'op', done: {}, solved: {}, scenes: [null, null, null], W: E.world(), D: E.desk(), M: E.meMix(), sel: 16, art: 4, vol: 55, item: 'foh' };
let touched = false, F = null, listen = -1, wt = 'podium', dirty = false, lay = 0, G = {}, T1 = 60, dw, playing = null;
const onDL = () => location.hash === '#dlive', W = () => F ? F.w : onDL() ? DLive.w : P.W, D = () => F ? F.d : onDL() ? DLive.d : P.D;
const save = () => { P.dl = DLive.state; try { localStorage.setItem(KEY, JSON.stringify(P)); } catch {} };
const load = s => { if (s && s.W && s.D) { if ((s.v | 0) < 2) { const m = s.mode || 'band'; s = { ...s, v: 2, W: E.world(m), D: E.desk(m), M: E.meMix(), scenes: [null, null, null], calc: { ...s.calc, me: s.calc.me === 6 ? 8 : s.calc.me, rf: 9 } }; } Object.assign(P, s); P.W = { ...E.world(P.mode), ...P.W }; P.D = fixD(P.D); P.les = P.les || {}; DLive.load(P.dl); } };
try { load(JSON.parse(localStorage.getItem(KEY))); } catch {}
const mark = k => { if (!P.done[k]) { P.done[k] = 1; route(); } };
const hm = m => { m = Math.round(m); return m < 60 ? m + ' min' : (m / 60 | 0) + ' u ' + String(m % 60).padStart(2, '0'); };
const mins = s => { const [h, m] = (s || '0:0').split(':'); return h * 60 + +m; }, clock = m => { m = Math.round(m) % 1440; return String(m / 60 | 0).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
const seg = (el, opts, cur, fn) => { el.innerHTML = opts.map(([v, n]) => `<button type="button" data-v="${v}" aria-pressed="${v === cur}">${n}</button>`).join(''); el.onclick = e => { const b = e.target.closest('button'); if (b) { fn(b.dataset.v); } }; };

// ---------- Podium ----------
const INFO = {
  pa: ['PA-speakers', 'Hieruit hoort het publiek de mix. Toppen doen midden en hoog, subs het laag.', ['Zet versterking als laatste aan en als eerste uit.', 'Statief altijd borgen, en nooit hoger dan toegestaan.', 'Hang nooit zelf speakers op zonder rigger.'], 'pa'],
  drums: ['Drumkit', 'Het meeste werk op het podium: acht microfoons op één instrument.', ['Kick en snare: dynamische microfoons.', 'Hi-hat en overheads: condensator, dus 48V.', 'Laat de drummer eerst zijn kit neerzetten, plaats dan pas microfoons.'], 'backline'],
  dx: ['DX168-stagebox', 'Een uitbreiding met 16 ingangen en 8 uitgangen, dicht bij de drums. Eén Cat-kabel gaat naar de MixRack.', ['Scheelt een dikke multikabel over het podium.', 'Valt die ene kabel uit, dan zijn drums en bas weg.'], 'rack'],
  bass: ['Basversterker', 'De bas komt twee keer binnen: droog via een DI en met karakter via een microfoon.', ['Een actieve DI heeft 48V nodig.', 'Brom? Probeer de ground lift.'], 'backline'],
  gtr: ['Gitaarversterkers', 'Een dynamische microfoon vlak voor de speaker.', ['Dicht bij het midden klinkt helder, naar de rand warmer.'], 'backline'],
  keys: ['Keys en laptop', 'Keyboard gaat via DI’s de MixRack in. De laptop stuurt tracks en klik over het Dante-netwerk.', ['Twee DI’s, want keys zijn stereo.', 'De klik gaat alleen naar de band, nooit naar de zaal.'], 'dante'],
  rf: ['Shure Axient Digital-rack', 'Hier komen alle draadloze microfoons binnen en gaan de in-earmixen de lucht in.', ['AD4Q: ontvanger voor vier handhelds.', 'AD4D: spreker, plus een vrij reservekanaal.', 'ADTQ: zender voor vier stereo in-earmixen.', 'Houd zend- en ontvangstantennes uit elkaar.'], 'rf'],
  vox: ['Draadloze zangmicrofoons', 'Alle vier de vocalisten zingen op een Shure ADX2-handheld.', ['Hou de microfoon bij de grille vast, niet bij de antenne onderaan.', 'Leg altijd een gesynchroniseerde reservemicrofoon klaar.', 'Een laagaf-filter rond 100 Hz haalt gerommel weg.'], 'mics'],
  me: ['ME-1 en ME-500', 'Hiermee regelt een artiest zelf zijn monitormix, zonder de geluidstechnicus.', ['Kies met een van de 16 toetsen een kanaal en draai aan de grote knop.', 'Audio én stroom komen door één kabel.', 'Begin zacht en zet eerst jezelf harder.'], 'me'],
  meu: ['ME-U hub', 'Verdeelt het monitorsignaal en de stroom over maximaal 10 ME-kastjes.', ['Wordt gevoed door de ME-poort van de MixRack.', '10 poorten, elk met een lampje en stroom (PoE).', 'Doorlussen kan, maar Link Out geeft geen stroom door.'], 'me'],
  rack: ['MixRack CDM32', 'Het hart van het systeem: 32 ingangen, 16 uitgangen en de mixmotor. Alle signalen komen hier samen.', ['De mix wordt hier berekend, niet in de tafel.', 'Zonder de tafel speelt het geluid dus door.', 'De Dante-kaart zit ook hierin.'], 'rack'],
  foh: ['dLive C3500 op FOH', 'Front of house is de plek in de zaal waar de technicus mixt. De dLive-tafel bedient de MixRack op afstand.', ['Eén Cat-kabel (gigaACE), maximaal 100 meter.', 'Sta waar het publiek staat, niet in een hoek.'], 'foh']
};
// Met een SQ zit de mixmotor in de tafel: rack, hub en tafel krijgen dan andere uitleg
const INFOSQ = {
  foh: ['SQ7+ op FOH', 'Een compacte tafel met 32 + 1 faders. De mixmotor en 32 microfooningangen zitten in de tafel zelf.', ['Je hebt dus geen MixRack nodig.', 'Eén SLink-kabel haalt de ingangen van het podium.', 'Valt de tafel uit, dan stopt ook het geluid.']],
  rack: ['Stagebox', 'Bij een SQ7+ staat hier een stagebox, bijvoorbeeld een GX4816 met 48 ingangen en 16 uitgangen.', ['Hij brengt de ingangen naar de tafel, via de SLink-poort.', 'Hij mixt zelf niet. Dat doet de SQ7+.', 'Voor Dante past er een kaart in de tafel.']],
  dx: ['DX168-stagebox', 'Een uitbreiding met 16 ingangen en 8 uitgangen, dicht bij de drums. Eén Cat-kabel gaat naar poort DX1 van de stagebox.', ['Scheelt een dikke multikabel over het podium.', 'Valt die ene kabel uit, dan zijn drums en bas weg.']],
  keys: ['Keys en laptop', 'Keyboard gaat via DI’s de stagebox in. De laptop stuurt tracks en klik over het Dante-netwerk.', ['Twee DI’s, want keys zijn stereo.', 'Voor Dante zit er een optiekaart in de SQ7+.', 'De klik gaat alleen naar de band, nooit naar de zaal.']],
  meu: ['ME-U hub', 'Verdeelt het monitorsignaal en de stroom over maximaal 10 ME-kastjes.', ['Hangt aan poort DX2 van de GX4816-stagebox.', 'Zonder stagebox kan hij ook rechtstreeks op de SLink-poort van de tafel.', 'Doorlussen kan, maar Link Out geeft geen stroom door.']]
}, inf = k => (P.desk === 'sq' && INFOSQ[k]) || INFO[k];
const ITEMTASK = { pa: 'pa', drums: 'backline', dx: 'rack', bass: 'backline', gtr: 'backline', keys: 'dante', vox: 'mics', me: 'me', meu: 'me', rf: 'rf', rack: 'rack', foh: 'foh', kabel: 'multi' };
const stage = document.createElement('div'); stage.className = 'stage';
stage.innerHTML = podiumSvg(INFO);
const pickItem = e => { const t = e.target.closest?.('.it'); if (!t || !INFO[t.dataset.k]) return; if (e.type === 'keydown') { if (e.key !== 'Enter' && e.key !== ' ') return; e.preventDefault(); } P.item = t.dataset.k; seen.add(P.item); info(); paint(); if (seen.size >= 8) mark('podium'); save(); };
const seen = new Set(); stage.onclick = pickItem; stage.onkeydown = pickItem;
const CLOSE = { sq: 'De SQ7+ van dichtbij: één aanraakscherm, 33 faders en blauwe Mix-toetsen rechts', foh: 'De mengtafel van dichtbij: twee aanraakschermen, 24 faders en gekleurde naamstroken', me: 'Een ME-1 van dichtbij: 16 kanaaltoetsen, een oranje display en een grote draaiknop' };
function info() { const [n, t, l] = inf(P.item), pic = P.item === 'foh' && P.desk === 'sq' ? 'sq' : P.item; $('info').innerHTML = `${CLOSE[pic] ? `<img class="close" src="podium/dicht-${pic}.webp" width="1200" height="744" alt="${CLOSE[pic]}">` : ''}<h2>${n}</h2><p>${t}</p><ul>${l.map(x => `<li>${x}</li>`).join('')}</ul>${P.item === 'meu' || P.item === 'me' ? '<p><a href="#monitoren">Sluit de ME-U zelf aan</a></p>' : P.item === 'foh' ? '<p><a href="#dlive" id="oef">Oefen op deze tafel</a></p>' : P.item === 'rf' || P.item === 'vox' ? '<p><a href="#draadloos">Stel het draadloze systeem in</a></p>' : ''}`; }
$('info').addEventListener('click', e => { if (e.target.id === 'oef') DLive.use(P.desk === 'sq' ? 'sq' : 'c35'); });
$('dsk').onclick = e => { const b = e.target.closest('[data-dsk]'); if (b) { P.item = 'foh'; setDesk(b.dataset.dsk); } };
const sqd = () => P.desk === 'sq' && !F, DESKS = [['dl', 'dLive C3500'], ['sq', 'SQ7+']];
// Eén keuze voor het hele systeem: podium, opbouwtijd en patch volgen allemaal
function setDesk(v) { P.desk = v; pmsg = hmsg = ''; systems(); info(); calc(); weak(); change(); }
function systems() { ['sys-o', 'sys-p'].forEach(id => seg($(id), DESKS, P.desk === 'sq' ? 'sq' : 'dl', v => { setDesk(v); $(id).querySelector('[aria-pressed=true]').focus(); })); document.querySelectorAll('[data-sy]').forEach(e => { e.dataset.dl ??= e.textContent; e.textContent = P.desk === 'sq' ? e.dataset.sy : e.dataset.dl; }); }
function paint() {
  const q = P.desk === 'sq'; stage.classList.toggle('sq7', q); $('dsk').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', (b.dataset.dsk === 'sq') === q));
  stage.querySelector('.it[data-k=rack] text').textContent = q ? 'Stagebox' : 'MixRack'; stage.querySelectorAll('.it').forEach(e => e.setAttribute('aria-label', inf(e.dataset.k)[0]));
  const v = view(); stage.querySelectorAll('.it,.art').forEach(e => { const k = e.dataset.k; e.classList.toggle('sel', v !== 'opbouw' && k === P.item); let s = '';
    if (v === 'opbouw' && G.rows) { const r = G.rows.find(r => r.id === ITEMTASK[k] || (k === 'keys' && !P.calc.dante && r.id === 'mics')); if (r) { const t = G.t; s = P.fase === 'op' ? (t >= r.e ? '' : t >= r.s ? 'busy' : 'off') : (t >= r.e ? 'off' : t >= r.s ? 'busy' : ''); } }
    e.classList.toggle('off', s === 'off'); e.classList.toggle('busy', s === 'busy'); });
}
const ROUTE = [['podium', 'Verken het podium', 'Bekijk 8 onderdelen'], ['patchen', 'Patch 24 kanalen', 'Maak een patchopdracht af'], ['dlive', 'Leer een mengtafel bedienen', 'Rond ' + DLive.count + ' lessen af'], ['mixen', 'Mix de band', 'Haal alle oefeningen'], ['draadloos', 'Coördineer het draadloos', 'Krijg 9 kanalen storingsvrij'], ['monitoren', 'Maak een ME-mix', 'Vervul alle 8 wensen'], ['storingen', 'Los storingen op', ''], ['opbouw', 'Plan een opbouw', 'Haal de deuren-open-tijd']];
function route() { $('route').innerHTML = ROUTE.map(([k, n, s]) => { const c = Object.keys(P.solved).length, ok = k === 'storingen' ? c >= 6 : P.done[k]; return `<li class="${ok ? 'done' : ''}"><a href="#${k}"><b>${n}</b><span>${ok ? 'Gelukt' : k === 'storingen' ? c + ' van 6 opgelost' : s}</span></a></li>`; }).join(''); save(); }
const DAY = { kerk: ['Een zondag als vrijwilliger', [['Aankomen', 'Stroom aan, tafel aan, showfile laden. Versterkers als laatste.'], ['Podium klaarzetten', 'Microfoons, DI’s en ME-kastjes volgens de patchlijst.'], ['Linecheck', 'Eén persoon tikt, één luistert. Kanaal voor kanaal.'], ['Soundcheck', 'Band speelt, ieder maakt zijn ME-mix, jij mixt de zaal.'], ['Dienst', 'Meelezen met het draaiboek. Spreker op tijd open, daarna weer dicht.'], ['Opruimen', 'Versterkers eerst uit. Microfoons tellen en defecten opschrijven.']]],
  verhuur: ['Een dag bij een verhuurbedrijf', [['In de loods', 'Kisten klaarzetten met de paklijst en de truck laden: laatste erin is eerste eruit.'], ['Load-in', 'Helm en handschoenen waar nodig. Samen tillen, wielen op slot.'], ['Opbouwen', 'Stroom, PA, FOH, podium. Vraag wat je mag aansluiten.'], ['Soundcheck', 'Stil zijn op het podium en klaarstaan met een reservekabel.'], ['Show', 'Iemand blijft bij het podium voor wissels en storingen.'], ['Load-out', 'Alles terug in de juiste kist. Zo is de volgende klus weer compleet.']]] };
function role() { seg($('role'), [['kerk', 'Kerk'], ['verhuur', 'Verhuurbedrijf']], P.role, v => { P.role = v; P.calc = { ...E.PRESETS[v] }; P.own = {}; role(); form(); calc(); save(); }); const [h, l] = DAY[P.role]; $('dayh').textContent = h; $('day').innerHTML = l.map(([a, b]) => `<div><b>${a}</b>${b}</div>`).join(''); }

// ---------- Opbouw ----------
const FLD = [['Planning', [['start', 'Begintijd', 'time'], ['deur', 'Deuren open', 'time'], ['check', 'Soundcheck (min)', 0, 240], ['late', 'Vertraging spullen (min)', 0, 300]]],
  ['Mensen', [['tech', 'Technici', 1, 8], ['help', 'Helpers of vrijwilligers', 0, 16], ['lvl', 'Ervaring', [['nieuw', 'Nieuw'], ['gemiddeld', 'Gemiddeld'], ['ervaren', 'Ervaren']]]]],
  ['Klus', [['pa', 'PA', Object.entries(E.PA).map(([k, v]) => [k, v[0]])], ['ch', 'Kanalen', 4, 64], ['me', 'ME-kastjes', 0, 19], ['rf', 'Draadloze kanalen', 0, 40], ['wedge', 'Wedges', 0, 16], ['dist', 'Afstand laden (m)', 0, 300], ['foh', 'Podium tot FOH (m)', 5, 100], ['fixed', 'Tafel en racks staan vast', 'c'], ['back', 'Backline opbouwen', 'c'], ['stairs', 'Trappen', 'c'], ['dante', 'Dante-laptop', 'c'], ['prep', 'Showfile al gemaakt', 'c']]]];
function form() {
  $('calc').innerHTML = `<div class="seg" id="pre"></div>` + FLD.map(([h, l]) => `<h2>${h}</h2>` + l.map(([k, n, a, b]) => { const v = P.calc[k], id = 'f-' + k; return `<label for="${id}">${n}${a === 'c' ? `<input type="checkbox" id="${id}" ${v ? 'checked' : ''}>` : a === 'time' ? `<input type="time" id="${id}" value="${v}">` : Array.isArray(a) ? `<select id="${id}">${a.map(([x, y]) => `<option value="${x}" ${x === v ? 'selected' : ''}>${y}</option>`).join('')}</select>` : `<input type="number" inputmode="numeric" id="${id}" min="${a}" max="${b}" value="${v}">`}</label>`; }).join('')).join('');
  seg($('pre'), [['kerk', 'Kerkdienst'], ['verhuur', 'Verhuurklus']], '', v => { P.calc = { ...E.PRESETS[v] }; P.own = {}; form(); calc(); });
}
$('calc').onsubmit = e => e.preventDefault();
$('calc').oninput = e => { touched = true; const k = e.target.id.slice(2), f = FLD.flatMap(x => x[1]).find(x => x[0] === k); if (!f) return; P.calc[k] = f[2] === 'c' ? e.target.checked : typeof f[2] === 'number' ? cl(+e.target.value || 0, f[2], f[3]) : e.target.value || P.calc[k]; calc(); };
$('calc').onchange = e => { if (e.target.type === 'number') e.target.value = P.calc[e.target.id.slice(2)]; };
function calc() {
  const c = { ...P.calc, sys: P.desk === 'sq' ? 'sq' : 'dl' }, sp = E.SPEED[c.lvl], op = P.fase === 'op', T = op ? E.tasks(c, P.own) : E.strike(c), late = op ? c.late : 0, best = E.plan(T, c.tech, c.help, sp, late);
  let lim = mins(c.deur) - mins(c.start); if (lim <= 0) lim += 1440;
  seg($('fase'), [['op', 'Opbouw'], ['af', 'Afbouw']], P.fase, v => { P.fase = v; T1 = 60; calc(); });
  if (!best) { $('ans').textContent = 'Zo kan het niet: te weinig mensen'; $('ans2').textContent = 'Een van de taken heeft meer mensen nodig dan je hebt. ' + (c.pa === 'gevlogen' ? 'Een gevlogen PA vraagt er minstens drie.' : 'Reken op minstens twee mensen.'); G = {}; $('gantt').innerHTML = $('tip').textContent = ''; }
  else {
    const r = E.risk(T, c.tech, best, sp, late, lim), n = c.tech + c.help, ph = best.end * n / 60;
    G = { ...best, T, crit: E.critical(best.rows, T), t: 0 };
    const d = lim - best.end;
    $('ans').textContent = `${op ? 'Opbouw' : 'Afbouw'} met ${n} ${n === 1 ? 'persoon' : 'mensen'}: ${hm(best.end)}`;
    $('ans2').textContent = (op ? `Klaar om ${clock(mins(c.start) + best.end)}, inclusief soundcheck. ${d >= 0 ? `Dat is ${hm(d)} voor de deuren opengaan.` : `Dat is ${hm(-d)} te laat.`} Met tegenvallers haal je de tijd in ${Math.round(r.ok * 100)}% van de simulaties. Plan veilig op ${hm(r.p80)}.` : `Met tegenvallers is ${hm(r.p80)} een veilige planning.`) + ` Samen ${ph.toFixed(1).replace('.', ',')} personenuren.`;
    if (op && r.ok >= .8 && touched) mark('opbouw');
    const a = E.plan(T, c.tech + 1, c.help, sp, late).end, b = E.plan(T, c.tech, c.help + 1, sp, late).end, da = best.end - a, db = best.end - b;
    const cr = best.rows.filter(x => G.crit.has(x.id) && x.id !== 'sound').sort((x, y) => (y.e - y.s) - (x.e - x.s))[0];
    $('tip').textContent = `Een extra technicus scheelt ${hm(Math.max(0, da))}, een extra helper ${hm(Math.max(0, db))}.` + (cr ? ` De grootste rem is nu: ${cr.name.toLowerCase()}.` : '');
  }
  compare(c, sp, late, op);
  const R = []; for (let h = 0; h <= Math.max(8, c.help + 2); h++) { const x = E.plan(T, c.tech, h, sp, late); R.push([h, x?.end]); }
  const mx = Math.max(op ? lim : 0, ...R.map(x => x[1] || 0));
  $('crew').innerHTML = R.map(([h, e]) => `<div class="cb ${e && (!op || e <= lim) ? 'good' : ''} ${h === c.help ? 'now' : ''}"><span>${c.tech} + ${h}</span>${e ? `<u style="--l:${op ? lim / mx * 100 : 200}%"><i style="width:${e / mx * 100}%"></i></u><span>${hm(e)}</span>` : `<span>te weinig mensen</span><span></span>`}</div>`).join('') + `<p class="note">Technici + helpers.${op ? ' De stippellijn is deuren open; groen haalt het.' : ''}</p>`;
  if (best) $('gantt').innerHTML = [...best.rows].sort((a, b) => a.s - b.s).map(x => { const t = T.find(q => q.id === x.id); return `<div class="gr ${G.crit.has(x.id) ? 'crit' : ''}"><span>${x.name}<small>${x.uT ? x.uT + ' technicus' + (x.uT > 1 ? 'sen' : '') : ''}${x.uT && x.uH ? ' + ' : ''}${x.uH ? x.uH + (x.uH > 1 ? ' helpers' : ' helper') : ''}, ${hm(x.e - x.s)}</small></span><u><i style="left:${x.s / best.end * 100}%;width:${(x.e - x.s) / best.end * 100}%"></i></u>${op && !t.fix ? `<input type="number" min="1" max="2000" id="o-${x.id}" value="${t.work}" aria-label="Manminuten ${x.name}" title="Manminuten">` : '<span></span>'}</div>`; }).join('').replaceAll(' technicussen', ' technici') + `<p class="note">Rood bepaalt de eindtijd. ${op ? 'Het getal rechts is het werk in manminuten. ' : ''}${Object.keys(P.own).length ? '<button type="button" class="link" id="resetown">Eigen tijden wissen</button>' : ''}</p>`;
  scrub(); save();
}
$('gantt').onchange = e => { if (e.target.id.startsWith('o-')) { P.own[E.ownKey({ sys: P.desk }, e.target.id.slice(2))] = cl(+e.target.value || 1, 1, 2000); calc(); } };
$('gantt').onclick = e => { if (e.target.id === 'resetown') { P.own = {}; calc(); } };
function compare(c, sp, late, op) {
  const end = sys => { const q = { ...c, sys }, x = E.plan(op ? E.tasks(q, P.own) : E.strike(q), c.tech, c.help, sp, late); return x ? x.end : null; }, a = end('dl'), b = end('sq'), t = x => x == null ? 'te weinig mensen' : hm(x), d = Math.round((a || 0) - (b || 0));
  const R = [[op ? 'Opbouw' : 'Afbouw', t(a), t(b)], ['Tafel', 'C3500, 28 kg', 'SQ7+, 18 kg'], ['Op het podium', 'MixRack CDM32 en DX168', 'Stagebox GX4816 en DX168'], ['Naar FOH', 'Eén Cat-kabel (gigaACE)', 'Eén Cat-kabel (SLink)'], ['ME-U aan', 'ME-poort van de MixRack', 'DX2-poort van de stagebox'], ['Kanalen', '128', '48'], ['Tafel valt uit', 'Geluid loopt door', 'Geluid stopt']];
  const let_ = c.sys === 'sq' && c.ch > 48 ? `Let op: de SQ7+ verwerkt 48 kanalen en jouw klus heeft er ${c.ch}. Kies hiervoor een dLive.` : c.sys === 'dl' && c.ch > 48 ? 'Let op: MixRack en DX168 hebben samen 48 ingangen. Voor meer bronnen op het podium heb je een extra stagebox nodig.' : '';
  $('verg').innerHTML = (let_ ? `<p class="msg-w">${let_}</p>` : '') + `<table class="vg"><thead><tr><th scope="col"><span class="vh">Onderdeel</span></th>${DESKS.map(([k, n]) => `<th scope="col" class="${k === c.sys ? 'nu' : ''}">${n}</th>`).join('')}</tr></thead><tbody>${R.map(r => `<tr><th scope="row">${r[0]}</th><td class="${c.sys === 'dl' ? 'nu' : ''}">${r[1]}</td><td class="${c.sys === 'sq' ? 'nu' : ''}">${r[2]}</td></tr>`).join('')}</tbody></table><p class="note">${a == null || b == null ? '' : Math.abs(d) < 1 ? `Met deze mensen maakt de tafel geen verschil in tijd${c.fixed ? ', want alles staat al vast' : ''}. ` : `Met deze mensen ben je met de ${d > 0 ? 'SQ7+' : 'dLive'} ongeveer ${hm(Math.abs(d))} eerder klaar. `}Het tijdverschil is een schatting.</p>`;
}
function scrub() { $('time').value = T1; if (!G.rows) return paint(); G.t = G.end * T1 / 100; const now = G.rows.filter(r => r.s <= G.t && r.e > G.t).map(r => r.name.toLowerCase()); $('clock').textContent = P.fase === 'op' ? clock(mins(P.calc.start) + G.t) : hm(G.t); $('clock').title = now.join(', '); $('gantt').style.setProperty('--t', T1 + '%'); paint(); }
$('time').oninput = e => { T1 = +e.target.value; scrub(); };
const stopRun = () => { clearInterval(playing); playing = null; $('run').textContent = 'Speel af'; };
$('run').onclick = () => { if (playing) return stopRun(); if (T1 >= 100) T1 = 0; $('run').textContent = 'Pauze'; playing = setInterval(() => { T1 = Math.min(100, T1 + .5); scrub(); if (T1 >= 100) stopRun(); }, 60); };

// ---------- Patch ----------
let pc = 0;
const SOCK = m => m === 'dante' ? [[sqd() ? 'Dante-kaart in de SQ7+' : 'Dante-ontvangers in de MixRack', [...Array(24)].map((_, i) => 'DA' + (i + 1))]] : [[sqd() ? 'DX168 bij de drums, op poort DX1 van de stagebox' : 'DX168 bij de drums', [...Array(16)].map((_, i) => 'DX' + (i + 1))], [sqd() ? 'Stagebox GX4816, ingang 1–16 van 48' : 'MixRack CDM32', [...Array(16)].map((_, i) => 'MR' + (i + 1))], ['Dante vanaf de laptop', ['DA22', 'DA23', 'DA24']]];
const sname = p => p ? p.replace('DX', 'DX168 ').replace('MR', sqd() ? 'GX4816 in ' : 'MixRack ').replace('DA', 'Dante ') : 'leeg';
let pmsg = '';
function patch() {
  const w = W(), d = D(), el = $('patch'), sel = (id, v, o) => `<select id="${id}">${o.map(([a, b]) => `<option value="${a}" ${String(a) === String(v) ? 'selected' : ''}>${b}</option>`).join('')}</select>`;
  el.innerHTML = (F ? '' : `<div class="row"><button id="p-new">Nieuwe patchopdracht</button><button id="p-hard" class="ghost">Moeilijk: helper heeft stekkers verwisseld</button><button id="p-fix" class="ghost">Automatisch patchen</button><button id="p-chk" class="ghost">Controleer</button></div>`) + (pmsg && !F ? `<div class="msg ${pmsg.startsWith('Alles') ? 'ok' : ''}" role="status">${pmsg}</div>` : '') +
    `<div class="cols"><div><h2>Kanalen op de tafel</h2><div class="chs">${d.map((c, i) => `<button data-c="${i}" aria-pressed="${i === pc}" class="${c.patch ? 'used' : ''}">${i + 1}. ${E.SRC[i].name}<small>${sname(c.patch)}</small></button>`).join('')}</div></div>
    <div><h2>Wat zit waarin?</h2>${SOCK(w.mode).map(([n, l]) => `<div class="rackb"><h3>${n}</h3><div class="chs">${l.map(s => { const i = w.plug.indexOf(s), used = d.some(c => c.patch === s); return `<button data-s="${s}" class="${used ? 'used' : ''}">${s.slice(2)}<small>${i < 0 ? 'vrij' : E.SRC[i].name}</small></button>`; }).join('')}</div></div>`).join('')}</div></div>
    <p class="note">${sqd() ? 'Op de echte SQ7+ patch je in het I/O-scherm: de stagebox en de DX168 onder de tab SLink, Dante onder de tab I/O Port.' : 'Op de echte dLive patch je in het I/O-scherm, door op het kruispunt van ingang en kanaal te tikken.'}</p>
    <h2>Dante-netwerk</h2><p>Dante kent twee stappen. Eerst abonneer je ${sqd() ? 'de Dante-kaart van de SQ7+' : 'de MixRack'} op een kanaal van de laptop, daarna patch je dat kanaal hierboven naar de tafel.</p>
    <div class="sys"><label>Samplerate laptop${sel('d-lr', w.laptopRate, [[48, '48 kHz'], [96, '96 kHz']])}</label><label>Samplerate Dante-kaart ${sqd() ? 'SQ7+' : 'dLive'}${sel('d-cr', w.cardRate, [[48, '48 kHz'], [96, '96 kHz']])}</label><label>Preferred Leader in Dante Controller${sel('d-ld', w.leader, [['dlive', (sqd() ? 'SQ' : 'dLive') + '-kaart, Sync to External aan'], ['laptop', 'Laptop']])}</label><label>${sqd() ? 'Audio Clock Source op de SQ7+' : 'Audio Sync op de dLive'}${sel('d-sy', w.sync, [['intern', 'Internal'], ['io', 'I/O-poort (Dante)']])}</label></div>
    <div class="chs" id="subs">${(w.mode === 'dante' ? [...Array(24)].map((_, i) => i) : [21, 22, 23]).map(i => `<button data-sub="${i}" class="${w.sub[i] ? 'fine used' : 'err'}">${E.SRC[i].name}<small>${!w.sub[i] ? 'geen abonnement' : !E.danteOk(w) ? 'samplerate klopt niet' : E.clockOk(w) ? 'verbonden' : 'klokfout'}</small></button>`).join('')}</div>`;
}
$('patch').onclick = e => {
  const b = e.target.closest('button'); if (!b) return; const w = W(), d = D(), x = b.dataset;
  if (x.c) pc = +x.c; else if (x.s) { d[pc].patch = d[pc].patch === x.s ? null : x.s; const n = d.findIndex((c, i) => !c.patch && i > pc); const n2 = n < 0 ? d.findIndex(c => !c.patch) : n; if (n2 >= 0) pc = n2; pmsg = ''; if (d.every(c => c.patch)) check(); }
  else if (x.sub) w.sub[x.sub] = !w.sub[x.sub];
  else if (b.id === 'p-fix') { w.plug.forEach((s, i) => d[i].patch = s); w.sub.fill(true); w.laptopRate = w.cardRate = 48; w.leader = 'dlive'; w.sync = 'intern'; pmsg = 'De tafel is gepatcht volgens wat er werkelijk is ingeplugd.'; }
  else if (b.id === 'p-new' || b.id === 'p-hard') { P.W.plug = E.world(w.mode).plug; if (b.id === 'p-hard') { const q = P.W.plug, lim = w.mode === 'dante' ? 24 : 21; for (let i = lim - 1; i > 0; i--) if (w.mode === 'dante' || i > 0) { const lo = w.mode === 'dante' ? 0 : i < 10 ? 0 : 10, j = lo + Math.floor(Math.random() * (i - lo + 1)); [q[i], q[j]] = [q[j], q[i]]; } } d.forEach(c => c.patch = null); pc = 0; task = true; pmsg = 'Begin bij kanaal 1. Zoek de Kick en tik op die ingang.'; }
  else if (b.id === 'p-chk') check();
  change('patch'); const f = x.c ? `[data-c="${x.c}"]` : x.s ? `[data-s="${x.s}"]` : x.sub ? `[data-sub="${x.sub}"]` : '#' + b.id; $('patch').querySelector(f)?.focus({ preventScroll: true });
};
let task = false;
function check() { const w = W(), d = D(), bad = d.map((c, i) => [i, E.signal(w, d, i)]).filter(([i, s]) => s.src !== i && s.why !== 'geen 48V' && !(i >= 16 && i <= 20 && E.rfState(w, 'mic', i - 16).off === s.why)); if (!bad.length) { pmsg = 'Alles klopt. Je bent klaar voor de linecheck.'; if (task) mark('patchen'); } else pmsg = `Nog ${bad.length} ${bad.length === 1 ? 'kanaal' : 'kanalen'} fout. Bijvoorbeeld ${E.SRC[bad[0][0]].name}: ${bad[0][1].src >= 0 ? 'hier komt ' + E.SRC[bad[0][1].src].name + ' binnen' : bad[0][1].why}.`; }
$('patch').onchange = e => { const w = W(), v = e.target.value; ({ 'd-lr': () => w.laptopRate = +v, 'd-cr': () => w.cardRate = +v, 'd-ld': () => w.leader = v, 'd-sy': () => w.sync = v })[e.target.id]?.(); const id = e.target.id; change('patch'); $(id)?.focus({ preventScroll: true }); };
function modes() { seg($('mode'), [['band', 'Band live'], ['dante', 'Alles via Dante']], P.mode, v => { if (v === P.mode) return; P.mode = v; P.W = E.world(v); P.D = E.desk(v); pmsg = v === 'dante' ? 'De hele band komt nu als multitrack van de laptop. Zo oefen je zonder band, ook wel virtual soundcheck genoemd.' : ''; pc = 0; task = false; modes(); weak(); change(); }); }

// ---------- Mengtafel ----------
const db = v => v <= -60 ? '−∞' : (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(Math.round(v * 10) / 10).toString().replace('.', ',');
const PR = [['gain', 'Gain', 0, 60, 1, ' dB'], ['hpf', 'Laagaf-filter', 20, 400, 5, ' Hz'], ['lo', 'Laag 160 Hz', -15, 15, 1, ' dB'], ['mid', 'Midden 900 Hz', -15, 15, 1, ' dB'], ['hi', 'Hoog 4,5 kHz', -15, 15, 1, ' dB'], ['pan', 'Panorama', -1, 1, .1, '']];
const pv = (k, v, u) => k === 'hpf' ? (v <= 20 ? 'uit' : v + u) : k === 'pan' ? (Math.abs(v) < .05 ? 'midden' : (v < 0 ? 'L ' : 'R ') + Math.round(Math.abs(v) * 100)) : db(v) + u;
function desk() {
  const d = D(), c = d[P.sel], s = E.SRC[P.sel], da = E.isDante(c.patch), keep = $('strips')?.scrollLeft || 0;
  $('desk').innerHTML = `<div class="proc"><h3>${P.sel + 1}. ${s.name}<small>${s.kind}, ingang ${sname(c.patch)}</small><small id="sig"></small></h3>${PR.map(([k, n, a, b, st, u]) => { if (k === 'gain' && da) { n = 'Trim'; a = -20; b = 20; } return `<label for="q-${k}">${n}<b id="v-${k}">${pv(k, c[k], u)}</b><input type="range" id="q-${k}" min="${a}" max="${b}" step="${st}" value="${c[k]}"></label>`; }).join('')}<div class="row">${[['p48', '48V'], ['pol', 'Polariteit'], ['comp', 'Compressor']].map(([k, n]) => `<button class="tg" data-t="${k}" aria-pressed="${c[k]}" ${k === 'p48' && da ? 'disabled' : ''}>${n}</button>`).join('')}</div></div>
  <div class="seg" id="lay"></div><div class="strips" id="strips" style="margin-top:8px">${d.map((x, i) => i / 12 >> 0 !== lay ? '' : `<div class="st ${i === P.sel ? 'sel' : ''}"><button class="nm" data-sel="${i}">${E.SRC[i].name}</button><button class="tg mu" data-m="${i}" aria-pressed="${x.mute}" aria-label="Mute ${E.SRC[i].name}">Mute</button><div class="fz"><input type="range" data-f="${i}" min="0" max="100" value="${f2p(x.fader)}" aria-label="Fader ${E.SRC[i].name}" aria-valuetext="${db(x.fader)} dB"><div class="mt"><i data-mt="${i}"></i></div></div><output>${db(x.fader)}</output></div>`).join('')}</div>`;
  $('strips').scrollLeft = keep; seg($('lay'), [['0', 'Kanaal 1–12'], ['1', 'Kanaal 13–24']], String(lay), v => { lay = +v; P.sel = lay * 12 + P.sel % 12; $('strips').scrollLeft = 0; desk(); });
  sig();
}
const f2p = v => v <= -60 ? 0 : v >= -20 ? 40 + (v + 20) * 2 : (v + 60), p2f = p => p <= 0 ? -60 : p >= 40 ? (p - 40) / 2 - 20 : p - 60;
function sig() { const s = E.signal(W(), D(), P.sel), el = $('sig'); if (el) el.textContent = s.src < 0 ? 'Geen signaal binnen' : `Pieken rond ${db(Math.round(s.db))} dBFS` + (s.db > 0 ? ', overstuurt' : s.db > -6 ? ', te hard' : s.db < -18 ? ', te zacht' : ', goed'); }
$('desk').oninput = e => { const t = e.target, d = D(); if (t.dataset.f) { const c = d[t.dataset.f]; c.fader = p2f(+t.value); t.closest('.st').querySelector('output').textContent = db(c.fader); t.setAttribute('aria-valuetext', db(c.fader) + ' dB'); } else if (t.id.startsWith('q-')) { const k = t.id.slice(2), p = PR.find(x => x[0] === k); d[P.sel][k] = +t.value; $('v-' + k).textContent = pv(k, +t.value, p[5]); sig(); } change('none'); };
$('desk').onclick = e => { const b = e.target.closest('button'); if (!b || b.dataset.v) return; const d = D(), x = b.dataset; let q; if (x.sel) { P.sel = +x.sel; q = `[data-sel="${x.sel}"]`; } else if (x.m) { d[x.m].mute = !d[x.m].mute; q = `[data-m="${x.m}"]`; } else if (x.t) { d[P.sel][x.t] = !d[P.sel][x.t]; q = `[data-t="${x.t}"]`; } change('none'); desk(); $('desk').querySelector(q)?.focus({ preventScroll: true }); };
const EX = [
  ['Gain op alle kanalen', 'Pieken tussen −18 en −6 dBFS. Vergeet 48V niet bij condensatormicrofoons en actieve DI’s.', (w, d) => d.every((_, c) => { const s = E.signal(w, d, c); return s.src === c && s.db >= -18 && s.db <= -6; })],
  ['Ruim het laag op', 'Zet het laagaf-filter op de vier zangkanalen tussen 80 en 160 Hz.', (w, d) => [16, 17, 18, 19].every(c => d[c].hpf >= 80 && d[c].hpf <= 160)],
  ['Snare in fase', 'Draai de polariteit van één van de twee snaremicrofoons om.', (w, d) => d[1].pol !== d[2].pol],
  ['Leadzang bovenop', 'De leadzang is minstens 5 dB sterker dan de andere zang, en open.', (w, d) => { const l = c => d[c].mute || d[c].fader <= -60 ? -99 : E.signal(w, d, c).db + d[c].fader; return l(16) > -30 && [17, 18, 19].every(c => l(c) > -50 && l(16) - l(c) >= 5); }],
  ['Klik uit de zaal', 'De band is open, maar klik en spreker staan dicht.', (w, d) => d[23].mute && d[20].mute && d.every((c, i) => i === 20 || i === 23 || (!c.mute && c.fader > -50))]];
let fresh = false;
function ex() { const r = EX.map(x => x[2](P.W, P.D)); $('ex').innerHTML = EX.map((x, i) => `<li class="${r[i] ? 'ok' : ''}"><b>${x[0]}</b><small>${x[1]}</small></li>`).join(''); if (fresh && r.every(Boolean)) mark('mixen'); }
$('empty').onclick = () => { const p = P.D.map(c => c.patch); P.D = E.blank(P.mode); P.D.forEach((c, i) => c.patch = p[i]); fresh = true; change(); };
$('good').onclick = () => { P.W = E.world(P.mode); P.D = E.desk(P.mode); fresh = false; change(); };
function scenes() { $('scenes').innerHTML = P.scenes.map((s, i) => `<div class="row"><button data-w="${i}" class="ghost">Bewaar ${i + 1}</button><button data-r="${i}" ${s ? '' : 'disabled'}>Laad ${i + 1}</button></div>`).join(''); }
$('scenes').onclick = e => { const x = e.target.dataset; if (x.w) P.scenes[x.w] = clone(P.D); else if (x.r) { const p = P.D.map(c => c.patch); P.D = clone(P.scenes[x.r]); P.D.forEach((c, i) => c.patch = p[i]); } else return; scenes(); change(); };

// ---------- ME ----------
function me() {
  const w = W(), d = D(), m = P.art, M = P.M[m], a = E.ART[m], link = E.meLink(w, m);
  $('me').innerHTML = `<div class="arts seg">${E.ART.map((x, i) => `<button data-a="${i}" aria-pressed="${i === m}">${x.name}<small>${E.wish(w, d, P.M, i).ok ? 'tevreden' : 'nog niet blij'}</small></button>`).join('')}</div><p><b>${a.name}:</b> “${a.quote}”</p><div class="msg" id="wish" role="status"></div>
  <div class="box"><div class="row"><select id="m-type" aria-label="Type kastje">${['ME-1', 'ME-500'].map(t => `<option ${t === M.type ? 'selected' : ''}>${t}</option>`).join('')}</select><button class="tg" id="m-listen" aria-pressed="${listen === m}">Luister mee</button><button class="tg" id="m-reset">Mix wissen</button><span>${link || (w.conn[m][0] === 'P' ? 'Verbonden op poort ' + w.conn[m].slice(1) : 'Doorgelust via ' + E.ART[w.conn[m].slice(1)].name)}</span></div>${E.wl(m) ? `<p style="margin-top:0">De koptelefoonuitgang van dit kastje gaat naar de Shure ADTQ, kanaal ${m - 3}. ${a.name} luistert via een ADXR-beltpack: ${rfTxt(w, 'iem', m - 4)}. <a href="#draadloos" ${F ? 'hidden' : ''}>Naar draadloos</a></p>` : ''}
  <div class="keys">${E.KEYS.map((k, i) => `<label for="k-${i}" class="${i === a.own ? 'own' : ''}">${k.name}<b id="kv-${i}">${M.vol[i]}</b><input type="range" id="k-${i}" min="0" max="100" value="${M.vol[i]}"></label>`).join('')}<label for="k-m">Totaalvolume<b id="kv-m">${M.master}</b><input type="range" id="k-m" min="0" max="100" value="${M.master}"></label></div></div>
  ${hub()}<h2 style="margin-top:24px">Wat stuurt de tafel naar het ME-systeem?</h2><div class="sys"><label for="m-tap">Aftakpunt van de kanalen<select id="m-tap"><option value="pre" ${w.tap === 'pre' ? 'selected' : ''}>Pre-fader</option><option value="post" ${w.tap === 'post' ? 'selected' : ''}>Post-fader</option></select></label></div><div class="chs">${E.KEYS.map((k, i) => `<button data-p="${i}" class="${w.mePatch[i] ? 'fine used' : 'err'}">${k.name}<small>${w.mePatch[i] ? 'naar ME-poort' : 'niet gestuurd'}</small></button>`).join('')}</div><p class="note">Pre-fader betekent: schuift FOH een fader, dan verandert er niets in de oren. Een gainwijziging hoort de band wél, dus verdraai de gain niet meer tijdens de show.</p>`;
  wishTxt();
}
// ---------- Draadloos ----------
const rfTxt = (w, k, i) => { const s = E.rfState(w, k, i); return s.off || s.drop || 'verbonden'; }, mhz = f => f.toFixed(3).replace('.', ',');
let rmsg = '', rfTask = false;
function rf() {
  const w = W(), r = w.rf, pct = f => (f - 470) / 168 * 100, all = [...r.mic.map((x, i) => ['mic', i, x]), ...r.iem.map((x, i) => ['iem', i, x])], ok = all.filter(([k, i]) => { const s = E.rfState(w, k, i); return !s.off && !s.drop; }).length;
  const card = (k, i) => { const x = r[k][i], s = E.rfState(w, k, i), mic = k === 'mic', set = mic ? x.rx : x.tx, id = `r-${k}-${i}`; return `<div class="rc ${s.off ? 'off' : s.drop ? 'dr' : ''}"><h3>${E.SRC[16 + i].name}</h3><p class="rs">${s.off || s.drop ? (s.off || s.drop).replace(/^./, c => c.toUpperCase()) : 'Verbonden'}</p><label for="${id}">Frequentie in MHz<input type="number" id="${id}" data-fq="${k}-${i}" min="${E.RFMIN}" max="${E.RFMAX}" step="0.025" value="${set}"></label><small>${mic ? 'Handheld' : 'Beltpack'} staat op ${mhz(mic ? x.tx : x.rx)}, accu ${x.bat}%</small><div class="row"><button class="tg" data-rf="sync-${k}-${i}">IR-sync</button><button class="tg" data-rf="bat-${k}-${i}">Volle accu</button><button class="tg" data-rf="on-${k}-${i}" aria-pressed="${x.on}">${x.on ? 'Aan' : 'Uit'}</button></div></div>`.replace('Handheld staat', i === 4 ? 'Bodypack staat' : 'Handheld staat'); };
  $('rf').innerHTML = `<div class="row"><label for="r-loc">Locatie</label><select id="r-loc" ${F ? 'disabled' : ''}>${Object.entries(E.LOC).map(([k, v]) => `<option value="${k}" ${k === r.loc ? 'selected' : ''}>${v[0]}</option>`).join('')}</select>${F ? '' : '<button id="r-new">Oefening: zelf coördineren</button><button id="r-auto" class="ghost">Automatisch verdelen en synchroniseren</button>'}</div>
  <div class="msg ${ok === 9 ? 'ok' : ''}" role="status">${rmsg || (ok === 9 ? 'Alle 9 kanalen zijn storingsvrij.' : `${ok} van 9 kanalen zijn storingsvrij.`)}</div>
  <div class="spec" role="img" aria-label="Frequentieband van 470 tot 638 MHz met bezette tv-kanalen en gekozen frequenties"><div class="sl">Mics</div><div class="sp">${[...Array(21)].map((_, j) => { const b = E.LOC[r.loc][1].includes(21 + j); return `<i class="${b ? 'tv' : ''}" style="left:${j / 21 * 100}%">${b ? 'tv' : ''}<em>${470 + j * 8}</em></i>`; }).join('')}${all.map(([k, i, x]) => { const s = E.rfState(w, k, i); return `<b class="${k} ${s.drop || s.off ? 'bad' : ''}" style="left:${pct(k === 'mic' ? x.rx : x.tx)}%">${'L234S'[i]}</b>`; }).join('')}</div><div class="sl">In-ear</div></div>
  <p class="note">L is leadzang, S is spreker. Rode vakken zijn tv-zenders; deze bezetting is verzonnen oefendata. Houd in ShowTwin minstens 0,6 MHz tussen twee kanalen.</p>
  <h2 class="top">Microfoons: AD4Q en AD4D</h2><div class="rack2">${r.mic.map((_, i) => card('mic', i)).join('')}</div>
  <h2 class="top">In-ears: ADTQ met ADXR-beltpacks</h2><div class="rack2">${r.iem.map((_, i) => card('iem', i)).join('')}</div>`;
}
function rfAct(t) { rmsg = ''; if (F && !F.won) { F.min++; F.log.unshift(t + ' (1 min)'); } if (rfTask && !F) { const w = W(), bad = [['mic', 5], ['iem', 4]].some(([k, n]) => [...Array(n)].some((_, i) => { const s = E.rfState(w, k, i); return s.off || s.drop; })); if (!bad) { rfTask = false; rmsg = 'Alle 9 kanalen zijn storingsvrij. Knap gecoördineerd!'; mark('draadloos'); } } }
$('rf').onchange = e => { const t = e.target, w = W(); if (t.id === 'r-loc') { w.rf.loc = t.value; rmsg = ''; rfTask = true; rfAct(''); if (rfTask) rmsg = 'Andere locatie, andere tv-zenders. Kijk welke kanalen nu gestoord worden en verplaats ze.'; } else if (t.dataset.fq) { const [k, i] = t.dataset.fq.split('-'), x = w.rf[k][i], f = Math.round(cl(+t.value || x[k === 'mic' ? 'rx' : 'tx'], E.RFMIN, E.RFMAX) * 40) / 40; x[k === 'mic' ? 'rx' : 'tx'] = f; rfAct(`${E.rfName(k, +i)}: ${k === 'mic' ? 'ontvanger' : 'zender'} op ${mhz(f)} MHz.`); } const id = t.id; change(); $(id)?.focus({ preventScroll: true }); };
$('rf').onclick = e => {
  const b = e.target.closest('button'); if (!b) return; const w = W();
  if (b.dataset.rf) { const [a, k, i] = b.dataset.rf.split('-'), x = w.rf[k][i], n = E.rfName(k, +i); if (a === 'sync') { if (x.bat <= 0 || !x.on) { rfAct(`${n}: synchroniseren lukt niet, het apparaat staat uit.`); rmsg = 'Synchroniseren lukt niet: het apparaat staat uit of de accu is leeg.'; } else { if (k === 'mic') x.tx = x.rx; else x.rx = x.tx; rfAct(`${n}: gesynchroniseerd.`); } } else if (a === 'bat') { x.bat = 100; rfAct(`${n}: volle accu geplaatst.`); } else { x.on = !x.on; rfAct(`${n}: ${x.on ? 'aan' : 'uit'}gezet.`); } }
  else if (b.id === 'r-auto') { w.rf = E.rfNew(w.rf.loc); rfTask = false; rmsg = ''; }
  else if (b.id === 'r-new') { const ks = Object.keys(E.LOC).filter(k => k !== w.rf.loc), loc = ks[Math.random() * ks.length | 0], r = E.rfNew(loc), tvs = E.LOC[loc][1]; const mess = [470 + 8 * (tvs[1] - 21) + 3, r.mic[1].rx, r.mic[1].rx + .3, 470 + 8 * (tvs[2] - 21) + 5, r.mic[4].rx]; r.mic.forEach((x, i) => { x.rx = Math.round(mess[i] * 40) / 40; x.tx = i % 2 ? x.rx : x.rx + 12; }); r.iem[0].tx = r.iem[0].rx = r.mic[4].rx + .2; r.iem[2].tx = r.iem[2].rx = 470 + 8 * (tvs[3] - 21) + 2; r.iem[3].bat = 0; w.rf = r; rfTask = true; rmsg = `Je bent op een nieuwe locatie: ${E.LOC[loc][0].toLowerCase()}. Zet elk kanaal op een vrije plek, synchroniseer en controleer de accu’s.`; }
  else return;
  const q = b.id ? '#' + b.id : `[data-rf="${b.dataset.rf}"]`; change(); $('rf').querySelector(q)?.focus({ preventScroll: true });
};
let hmsg = '';
const via = (w, j) => w.conn.flatMap((c, k) => c === 'M' + j ? [' → ' + E.ART[k].name + via(w, k)] : []).join('');
function hub() {
  const w = W(), m = P.art, n = E.ART[m].name, okN = E.ART.filter((_, i) => !E.meLink(w, i)).length;
  return `<h2 style="margin-top:28px">ME-U hub aansluiten</h2><p>Kies hierboven een artiest en tik op een poort om dat kastje in te prikken. Nog een keer tikken haalt de kabel eruit.</p>
  <div class="box hub"><div class="row"><b class="hn">ME-U</b><button class="tg" id="h-pow" aria-pressed="${w.hub}">Stroom ${w.hub ? 'aan' : 'uit'}</button><button class="tg" id="h-in" aria-pressed="${w.me}">ME-kabel ${sqd() ? 'stagebox (DX2)' : 'MixRack'} ${w.me ? 'vast' : 'los'}</button><span>${okN} van 8 kastjes werken</span></div>
  <div class="ports">${[...Array(10)].map((_, i) => { const p = 'P' + (i + 1), k = w.conn.indexOf(p), lit = k >= 0 && w.hub && !w.bad.includes(p); return `<button data-port="${p}" class="${k === m ? 'mine' : ''}" aria-label="Poort ${i + 1}, ${k < 0 ? 'vrij' : E.ART[k].name + (lit ? ', lampje aan' : ', lampje uit')}"><i class="${lit ? 'lit' : ''}"></i>${i + 1}<small>${k < 0 ? 'vrij' : E.ART[k].name + via(w, k)}</small></button>`; }).join('')}</div>
  <div class="row"><label for="h-chain">${n} doorlussen vanaf</label><select id="h-chain"><option value="">niet doorlussen</option>${E.ART.map((a, j) => E.meLoops(w, m, j) || (w.conn.includes('M' + j) && w.conn[m] !== 'M' + j) ? '' : `<option value="M${j}" ${w.conn[m] === 'M' + j ? 'selected' : ''}>Link Out ${a.name}</option>`).join('')}</select><button class="tg" id="h-psu" aria-pressed="${w.psu[m]}">Netadapter ${n}</button></div>
  <p class="hs" role="status">${hmsg || (E.meLink(w, m) ? `${n}: ${E.meLink(w, m).replace(/^./, c => c.toLowerCase())}.` : `${n} heeft stroom en audio.`)}</p></div>
  ${F ? '' : '<div class="row" style="margin-top:12px"><button id="h-new">Zelf alles aansluiten</button><button id="h-fix" class="ghost">Alles goed aansluiten</button></div>'}`;
}
// Handelingen aan de hub kosten tijdens een storing een minuut
function hubDo(t) { hmsg = ''; if (F && !F.won) { F.min++; F.log.unshift(t + ' (1 min)'); } }
function hubClick(b) {
  const w = W(), m = P.art, n = E.ART[m].name, p = b.dataset.port;
  if (p) { const k = w.conn.indexOf(p); if (k >= 0 && k !== m) hmsg = `Poort ${p.slice(1)} is bezet door ${E.ART[k].name}. Kies een vrije poort.`; else if (k === m) { w.conn[m] = null; hubDo(`${n}: kabel uit poort ${p.slice(1)}.`); } else { w.conn[m] = p; hubDo(`${n}: ingeprikt op poort ${p.slice(1)}.`); if (hubTask) { const nx = w.conn.findIndex(c => !c); if (nx >= 0) { P.art = nx; if (listen >= 0) setListen(nx); } else if (E.ART.every((_, i) => !E.meLink(w, i))) { hmsg = 'Alle acht de kastjes hebben stroom en audio. Goed gedaan!'; hubTask = false; } else hmsg = 'Alles is ingeprikt, maar niet elk kastje werkt. Controleer de stroom en de ME-kabel.'; } } }
  else if (b.id === 'h-pow') { w.hub = !w.hub; hubDo(`ME-U ${w.hub ? 'aan' : 'uit'}gezet.`); }
  else if (b.id === 'h-in') { w.me = !w.me; hubDo(`ME-kabel van de ${sqd() ? 'stagebox' : 'MixRack'} ${w.me ? 'aangesloten' : 'losgehaald'}.`); }
  else if (b.id === 'h-psu') { w.psu[m] = !w.psu[m]; hubDo(`${n}: netadapter ${w.psu[m] ? 'aangesloten' : 'weggehaald'}.`); }
  else if (b.id === 'h-new') { w.conn.fill(null); w.psu.fill(false); w.hub = w.me = false; w.bad = []; P.art = 0; if (listen >= 0) setListen(0); hubTask = true; hmsg = `Alles ligt los. Zet de ME-U aan, sluit de ME-kabel van de ${sqd() ? 'stagebox' : 'MixRack'} aan en prik daarna de drummer in.`; }
  else if (b.id === 'h-fix') { const o = E.world(); Object.assign(w, { conn: o.conn, psu: o.psu, hub: true, me: true, bad: [] }); hubTask = false; hmsg = ''; }
}
let hubTask = false;
function wishTxt() { const r = E.wish(W(), D(), P.M, P.art), el = $('wish'); if (el) { el.textContent = r.ok ? 'Top, zo kan ik spelen!' : r.tips.join(' '); el.className = 'msg ' + (r.ok ? 'ok' : ''); } if (!F && E.ART.every((_, i) => E.wish(W(), D(), P.M, i).ok)) mark('monitoren'); }
$('me').oninput = e => { const t = e.target, k = t.id.slice(2); if (t.type !== 'range') return; const M = P.M[P.art]; if (k === 'm') M.master = +t.value; else M.vol[k] = +t.value; $('kv-' + k).textContent = t.value; wishTxt(); change('none'); };
$('me').onchange = e => { const t = e.target; if (t.id === 'm-tap') W().tap = t.value; else if (t.id === 'h-chain') { W().conn[P.art] = t.value || null; hubDo(E.ART[P.art].name + (t.value ? ': doorgelust via Link Out van ' + E.ART[t.value.slice(1)].name + '.' : ': kabel losgehaald.')); } else if (t.id === 'm-type') P.M[P.art].type = t.value; else if (t.type !== 'range') return; const id = t.id; change(); $(id)?.focus({ preventScroll: true }); };
$('me').onclick = e => { const b = e.target.closest('button'); if (!b) return; const x = b.dataset; if (x.port || b.id.startsWith('h-')) hubClick(b); else if (x.a) { hmsg = ''; P.art = +x.a; if (listen >= 0) setListen(P.art); } else if (b.id === 'm-listen') setListen(listen === P.art ? -1 : P.art); else if (b.id === 'm-reset') P.M[P.art] = E.meMix()[0]; else if (x.p) W().mePatch[x.p] = !W().mePatch[x.p]; change(); $('me').querySelector(x.a ? `[data-a="${x.a}"]` : x.p ? `[data-p="${x.p}"]` : x.port ? `[data-port="${x.port}"]` : '#' + b.id)?.focus({ preventScroll: true }); };
const setListen = v => { listen = v; $('listen').value = v; };

// ---------- Storingen ----------
const LV = ['', 'Basis', 'Gevorderd', 'Lastig'];
$('fault').onclick = e => { const f = e.target.closest('.cards button')?.dataset.f; if (f) begin(E.FAULTS.find(x => x.id === f)); };
function begin(f) { const w = E.world(), d = E.desk(); f.set(w, d); F = { f, w, d, min: 0, log: [], hint: false, won: false, c: 0 }; wt = 'podium'; hmsg = ''; rmsg = ''; hubTask = rfTask = false; change(); }
function faultUI() {
  const el = $('fault'); $('work').hidden = $('work').parentElement.hidden = !F;
  if (!F) { const o = E.FAULTS.filter(f => !P.solved[f.id]); el.innerHTML = `<div class="head"><div><h1>De soundcheck begint zo, en er werkt iets niet</h1><p>Zoek de oorzaak met de tafel, de patch, de ME-kastjes en het podium. Elke handeling op het podium kost tijd.</p></div><button id="rnd">Verras me</button></div><div class="cards">${E.FAULTS.map(f => `<button data-f="${f.id}" class="${P.solved[f.id] ? 'done' : ''}"><small>${LV[f.lvl]}${P.solved[f.id] ? `, opgelost in ${P.solved[f.id]} min` : ''}</small>${f.who}: “${f.say}”</button>`).join('')}</div>`; $('rnd').onclick = () => { const l = o.length ? o : E.FAULTS; begin(l[Math.random() * l.length | 0]); }; return; }
  const left = 15 - F.min;
  el.innerHTML = `<p>${F.f.who}, ${left > 0 ? `nog ${left} minuten tot de soundcheck` : 'de soundcheck is al begonnen'}</p><blockquote>“${F.f.say}”</blockquote>${F.won ? `<p><b>Opgelost in ${F.min} ${F.min === 1 ? 'minuut' : 'minuten'}${F.min <= F.f.par ? ', net zo snel als een ervaren technicus' : `. Met gericht zoeken kan het in ${F.f.par}`}.</b> ${F.f.learn}</p>` : F.hint ? `<p><b>Hint:</b> ${F.f.hint}</p>` : ''}${F.note ? `<p role="status">${F.note}</p>` : ''}<div class="row">${F.won ? '<button id="nxt">Volgende storing</button>' : '<button id="tst">Is het opgelost?</button><button id="hnt" class="ghost">Hint</button>'}<button id="quit" class="ghost">Alle storingen</button></div>`;
  $('quit').onclick = () => { F = null; change(); };
  if (F.won) $('nxt').onclick = () => { const o = E.FAULTS.filter(f => !P.solved[f.id] && f !== F.f); begin((o.length ? o : E.FAULTS)[0]); };
  else { $('hnt').onclick = () => { F.hint = true; faultUI(); }; $('tst').onclick = () => { F.min++; const p = E.problems(F.w, F.d); if (!p.length) { F.won = true; F.note = ''; P.solved[F.f.id] = Math.min(P.solved[F.f.id] || 99, F.min); route(); } else F.note = `Nog niet. De testronde kostte een minuut en laat horen dat er nog ${p.length === 1 ? 'iets' : p.length + ' dingen'} niet ${p.length === 1 ? 'klopt' : 'kloppen'}.${F.hint ? ' ' + p[0] + '.' : ''}`; faultUI(); }; }
  seg($('wtab'), [['podium', 'Podium'], ['desk', 'Mengtafel'], ['patch', 'Patch en Dante'], ['me', 'ME-kastjes'], ['rf', 'Draadloos']], wt, v => { wt = v; faultUI(); place(); });
  $('w-podium').innerHTML = `<div class="act"><div><h2>Bij een bron</h2><select id="a-c" aria-label="Bron">${E.SRC.map(s => `<option value="${s.i}" ${s.i === F.c ? 'selected' : ''}>${s.name} (${s.kind.toLowerCase()})</option>`).join('')}</select>${[['test', 'Kabel testen, 1 min'], ['kabel', 'Kabel vervangen, 2 min'], ['lift', 'Ground lift aan, 1 min'], ['plug', 'Stekker volgens patchlijst, 2 min'], ['bat', 'Accu van zender vervangen, 2 min']].map(([a, n]) => `<button data-x="${a}">${n}</button>`).join('')}<h2 style="margin-top:14px">Systeem</h2>${[['dx', 'DX168-kabel opnieuw aansluiten, 2 min'], ['me', 'ME-kabel bij MixRack aansluiten, 2 min'], ['poe', 'ME-kastjes en hub nalopen, 2 min'], ['ant', 'Antennes en coaxkabels nalopen, 2 min'], ['boot', 'MixRack herstarten, 5 min']].map(([a, n]) => `<button data-x="${a}">${n}</button>`).join('')}</div><div><h2>Logboek</h2><ul id="log">${F.log.length ? F.log.map(x => `<li>${x}</li>`).join('') : '<li>Nog niets gedaan. Kijk eerst welke kanalen wel werken.</li>'}</ul></div></div>`;
}
$('w-podium').onchange = e => { if (e.target.id === 'a-c') F.c = +e.target.value; };
$('w-podium').onclick = e => {
  const a = e.target.closest('button')?.dataset.x; if (!a || F.won) return; const w = F.w, c = F.c, n = E.SRC[c].name, da = c > 20; let t = 2, m;
  if (['test', 'kabel', 'lift', 'plug'].includes(a) && da) { t = 1; m = `${n} komt via Dante. Er is geen eigen kabel, wel een netwerk.`; }
  else if (a === 'test') { t = 1; m = `${n}: de kabel ${w.cable[c] === 'ok' ? 'is in orde' : w.cable[c] === 'dead' ? 'is onderbroken' : 'valt weg als je hem beweegt'}.`; }
  else if (a === 'kabel') { m = `${n}: nieuwe kabel. ${w.cable[c] === 'ok' ? 'Het verandert niets.' : 'Er verandert iets op de meter.'}`; w.cable[c] = 'ok'; }
  else if (a === 'lift') { t = 1; const di = E.SRC[c].kind === 'Actieve DI'; m = !di ? `${n} heeft geen DI, dus ook geen ground lift.` : w.hum[c] ? `${n}: ground lift aan, de brom is weg.` : `${n}: ground lift maakt geen verschil.`; if (di) w.hum[c] = false; }
  else if (a === 'plug') { const h = E.home(c, w.mode); if (w.plug[c] === h) m = `${n} zat al goed, in ${sname(h)}.`; else { const o = w.plug.indexOf(h); if (o >= 0) w.plug[o] = w.plug[c]; w.plug[c] = h; m = `${n} zat verkeerd en zit nu in ${sname(h)}.${o >= 0 ? ` ${E.SRC[o].name} ging naar de andere ingang.` : ''}`; } }
  else if (a === 'bat') { const x = c >= 16 && c <= 20 && w.rf.mic[c - 16]; m = !x ? `${n} is niet draadloos. Er is geen accu.` : x.bat > 0 ? `${n}: de accu was al vol.` : `${n}: volle accu, de zender is aan.`; if (x) x.bat = 100; else t = 1; }
  else if (a === 'dx') { m = w.dx ? 'De DX168 was al goed verbonden.' : 'De kabel naar de DX168 zat los. De stagebox is terug.'; w.dx = true; }
  else if (a === 'me') { m = w.me ? 'De ME-kabel zat al vast.' : 'De ME-kabel klikt vast. Alle kastjes krijgen weer audio.'; w.me = true; }
  else if (a === 'poe') { const b = w.conn.indexOf(null), i = E.ART.findIndex((_, i) => !E.mePower(w, i)), v = [...Array(10)].map((_, i) => 'P' + (i + 1)).find(p => !w.conn.includes(p) && !w.bad.includes(p)); if (!w.hub) { w.hub = true; m = 'De stekker van de ME-U zat los. De hub en alle kastjes starten op.'; } else if (b >= 0) { w.conn[b] = b === 3 && !w.conn.includes('P4') ? 'P4' : v; m = `De kabel van ${E.ART[b].name.toLowerCase()} zat niet vast in de ME-U. Het kastje start op.`; } else m = i < 0 ? 'Alle kastjes en poorten hebben stroom.' : `${E.meLink(w, i)}. Los het op bij ME-kastjes, op de hub.`; }
  else if (a === 'ant') { m = w.rf.ant ? 'Antennes en coaxkabels zijn in orde.' : 'De coaxkabel van de ontvangstantennes zat los. Alle ontvangers hebben weer vol signaal.'; w.rf.ant = true; }
  else { t = 5; m = 'De MixRack is herstart. Alles viel even stil en de klacht is er nog. Herstart alleen als je weet waarom.'; }
  F.min += t; F.log.unshift(`${m} (${t} min)`); change(); $('w-podium').querySelector(`[data-x="${a}"]`)?.focus({ preventScroll: true });
};
function weak() { const L = E.weak(P.mode, P.desk), mx = L[0].score; $('weak').innerHTML = L.map(x => `<div class="wk"><div><b>${x.name}</b><i style="width:${Math.max(4, x.score / mx * 100)}%"></i></div><p><b>${x.ch ? x.ch + (x.ch === 1 ? ' kanaal' : ' kanalen') + ' weg' : x.me ? '' : 'Geen kanalen weg'}${x.me ? (x.ch ? ', ' : '') + x.me + ' artiesten zonder monitoring' : ''}.</b> ${x.fix}</p></div>`).join(''); }

// ---------- Samenhang ----------
const VIEWS = [['podium', 'Podium'], ['opbouw', 'Opbouwtijd'], ['patchen', 'Patchen'], ['draadloos', 'Draadloos'], ['dlive', 'Mengtafels'], ['mixen', 'Mixen'], ['monitoren', 'ME-monitoring'], ['storingen', 'Storingen']];
const view = () => VIEWS.find(v => v[0] === location.hash.slice(1))?.[0] || 'podium';
function place() { const v = view(), f = v === 'storingen' && F; (v === 'opbouw' ? $('slot-opbouw') : $('slot-podium')).append(stage); requestAnimationFrame(() => { if (!stage.scrollLeft) stage.scrollLeft = (stage.scrollWidth - stage.clientWidth) / 2; }); (f ? $('w-desk') : $('slot-desk')).append($('desk')); (f ? $('w-patch') : $('slot-patch')).append($('patch')); (f ? $('w-me') : $('slot-me')).append($('me')); (f ? $('w-rf') : $('slot-rf')).append($('rf')); for (const k of ['podium', 'desk', 'patch', 'me', 'rf']) $('w-' + k).hidden = k !== wt; }
function go() { const v = view(); if (v !== 'storingen') F = null; if (v !== 'opbouw') stopRun(); if (v !== 'dlive') DLive.leave(); VIEWS.forEach(([k]) => $(k).classList.toggle('on', k === v)); $('nav').innerHTML = VIEWS.map(([k, n]) => `<a href="#${k}" ${k === v ? 'aria-current="page"' : ''}>${n}</a>`).join(''); $('nav').querySelector('[aria-current]')?.scrollIntoView({ inline: 'center', block: 'nearest' }); $('bar').hidden = v === 'podium' || v === 'opbouw'; if ($('bar').hidden) $('mu').hidden = true; change(); if (v === 'dlive') DLive.draw(); }
let st;
function change(only) { if (only !== 'none') { if (only) ({ patch })[only](); else { patch(); desk(); me(); rf(); faultUI(); scenes(); } place(); paint(); } if (only === 'patch') desk(); ex(); Band.sync(W(), D(), P.M, listen, P.vol); clearTimeout(st); st = setTimeout(save, 300); }
DLive.mount($('dl'), $('dl-les'), { sync: () => { Band.sync(W(), D(), P.M, listen, P.vol); clearTimeout(st); st = setTimeout(save, 400); }, les: () => P.les, done: (id, all) => { P.les[id] = 1; if (all) mark('dlive'); save(); }, exam: () => mark('dlive') });
$('listen').innerHTML = `<option value="-1">De zaal</option>` + E.ART.map((a, i) => `<option value="${i}">ME ${a.name}</option>`).join('');
$('listen').onchange = e => { listen = +e.target.value; if (listen >= 0) P.art = listen; me(); change('none'); };
$('vol').oninput = e => { P.vol = +e.target.value; change('none'); };
$('play').onclick = async () => { try { const on = await Band.toggle(); $('play').textContent = on ? 'Band stoppen' : 'Band starten'; change('none'); } catch { $('load').textContent = 'Geluid lukt niet in deze browser. De meters werken wel.'; } };
$('wipe').onclick = () => { try { localStorage.removeItem(KEY); } catch {} P.done = {}; P.solved = {}; P.les = {}; seen.clear(); route(); faultUI(); $('wipe').textContent = 'Voortgang gewist'; };
let last = 0; const H = Array(24).fill(0);
function tick(t) { requestAnimationFrame(tick); if (t - last < 40 || !Band.ready) return; last = t; if (onDL()) DLive.tick(); document.querySelectorAll('[data-mt]').forEach(e => { const c = +e.dataset.mt, s = E.signal(W(), D(), c); let v = s.src < 0 ? 0 : Band.peak(s.src) * 10 ** (s.db / 20); if (s.noise === 'drop') { if ((t / 1000 % .9) < .35) v = 0; } else if (s.noise) v = Math.max(v, s.noise === 'hum' ? .12 : Math.random() * .4); H[c] = Math.max(v, H[c] * .86); const p = cl((20 * Math.log10(H[c] + 1e-6) + 60) / 60 * 95, 0, 100); e.style.clipPath = `inset(${100 - p}% 0 0 0)`; }); }
function start(s) { if (s?.P) { const v = s.P.v; load(s.P); if (s.F && v === 2) { const f = E.FAULTS.find(x => x.id === s.F.id); if (f) F = { ...s.F, f, w: { ...E.world(), ...s.F.w } }; } } $('vol').value = P.vol; systems(); role(); info(); route(); form(); calc(); modes(); weak(); go(); }
window.addEventListener('hashchange', () => { go(); scrollTo(0, 0); });
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ P, F: F && { ...F, f: undefined, id: F.f.id } }));
if (hot?.ready) hot.ready(start); else start(hot?.data);

// ---------- Muziek ----------
let items = [], map = [], at = null, own = null, busy = false, mmsg = '';
let cur = 'oefen'; // wat er nu echt geladen is
function music() {
  const o = [['oefen', 'Oefenband (door de computer gemaakt)'], ...SONGS.map(s => [s.id, `${s.name}, ${s.artist}`]), ...(own ? [['own', own.name]] : [])], s = SONGS.find(x => x.id === P.song);
  $('music-btn').textContent = 'Muziek';
  $('mu').innerHTML = `<div class="two"><div><h2>Welke band hoor je?</h2><div class="pick">${o.map(([k, n]) => `<button data-song="${esc(k)}" aria-pressed="${k === P.song}" ${busy ? 'disabled' : ''}>${esc(n)}</button>`).join('')}</div>${s ? `<p>${s.note}</p><p>Zonder geluid in dit nummer: ${E.SRC.filter(c => !s.files[c.i]).map(c => c.name).join(', ')}.</p><p class="note">${s.credit}</p>` : ''}${own ? '<button class="link" id="mu-del">Eigen opname verwijderen</button>' : ''}<p role="status" id="mu-msg">${esc(mmsg)}</p></div>
  <div><h2>Je eigen multitrack gebruiken</h2><p>Kies losse sporen of een zip, in WAV of MP3. Bijvoorbeeld een opname van jullie eigen dienst. De bestanden blijven in deze browser en worden nergens naartoe gestuurd.</p><label class="file" for="mu-f">Bestanden kiezen<input type="file" id="mu-f" multiple accept=".wav,.mp3,.flac,.ogg,.m4a,.aac,.aif,.aiff,.zip"></label></div></div>
  ${items.length ? `<h2 class="top">Welk spoor hoort bij welk kanaal?</h2><p>ShowTwin heeft geraden op basis van de bestandsnaam. Controleer het even.</p><div class="maps">${items.map((f, i) => `<label for="mm-${i}"><span>${esc(f.name.split('/').pop())}</span><select id="mm-${i}" data-map="${i}"><option value="-1">niet gebruiken</option>${E.SRC.map(c => `<option value="${c.i}" ${map[i] === c.i ? 'selected' : ''}>${c.i + 1}. ${c.name}</option>`).join('')}</select></label>`).join('')}</div>
  <div class="row"><label for="mu-at">Begin bij seconde</label><input type="number" id="mu-at" min="0" max="3600" placeholder="automatisch" value="${at ?? ''}"><label for="mu-len">Lengte</label><select id="mu-len"><option value="20">20 seconden</option><option value="30" selected>30 seconden</option><option value="45">45 seconden</option></select><button id="mu-go" ${busy ? 'disabled' : ''}>Opname laden</button></div><p class="note">Laat het beginpunt leeg, dan kiest ShowTwin het stuk waarin de leadzang het meest zingt.</p>` : ''}`;
}
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt() + ';'), say = t => { mmsg = t; const e = $('mu-msg'); if (e) e.textContent = t; $('load').textContent = busy ? t : ''; };
async function setSong(k) {
  if (busy) return; busy = true; music();
  try { const s = SONGS.find(x => x.id === k); if (k === 'own') { if (!own) own = await Song.recall(); if (!own) k = 'oefen'; } Band.use(k === 'own' ? own.data.map(d => d && d.slice()) : s ? await Song.builtin(s, (a, b) => say(`Opname laden, ${a} van ${b} sporen`)) : null); P.song = cur = k; busy = false; say(''); }
  catch (e) { busy = false; P.song = cur; say('Laden lukte niet, dus je hoort nog de vorige band. Probeer het opnieuw.'); $('load').textContent = 'Opname laden lukte niet. Kies hem opnieuw bij Muziek.'; }
  music(); change('none'); save();
}
$('music-btn').onclick = () => { const h = $('mu').hidden = !$('mu').hidden; $('music-btn').setAttribute('aria-expanded', !h); if (!h) { music(); $('mu').scrollIntoView({ block: 'start' }); } };
$('mu').onclick = async e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.song) setSong(b.dataset.song);
  else if (b.id === 'mu-del') { try { await Song.forget(); } catch {} own = null; if (P.song === 'own') await setSong('oefen'); music(); }
  else if (b.id === 'mu-go') {
    const v = $('mu-at').value, len = +$('mu-len').value; busy = true; b.disabled = true;
    try { const r = await Song.build(items, map, len, v === '' ? null : Math.max(0, +v), (n, m) => say(`Spoor ${n} van ${m} lezen`)); at = r.at; own = { name: 'Eigen opname', data: r.data }; let kept = true; try { await Song.store(own.name, own.data); } catch { kept = false; } busy = false; await setSong('own'); say(`Klaar: ${r.data.filter(Boolean).length} sporen, vanaf seconde ${r.at}.${r.bad.length ? ` Niet gelezen: ${r.bad.map(n => n.split('/').pop()).join(', ')}.` : ''}${kept ? '' : ' Er was geen ruimte om hem te bewaren. Na herladen moet je hem opnieuw kiezen.'}`); }
    catch (x) { busy = false; say(x.message); b.disabled = false; }
  }
};
$('mu').onchange = async e => {
  const t = e.target; if (t.dataset.map) map[t.dataset.map] = +t.value;
  else if (t.id === 'mu-at') at = t.value === '' ? null : +t.value;
  else if (t.id === 'mu-f') { try { items = await Song.list([...t.files]); map = Song.guess(items.map(f => f.name)); at = null; mmsg = items.length ? '' : 'Ik vond geen audiobestanden. Kies WAV, MP3 of een zip.'; } catch (x) { items = []; mmsg = x.message; } music(); }
};
$('play').disabled = true; Band.build(n => { $('load').textContent = n < 24 ? `Band laden, ${n} van 24` : ''; }).then(async () => { try { own = await Song.recall(); } catch {} if (P.song !== 'oefen') await setSong(P.song); $('play').disabled = false; requestAnimationFrame(tick); });
}
