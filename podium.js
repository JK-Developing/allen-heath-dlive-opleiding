// Podiumbeeld: een gerenderde 3D-scène in lagen. Elk onderdeel is een eigen afbeelding, zodat het los kan verschijnen.
// Maten in eenheden van 1000 x 560. img = plek van de laag, hit = aanraakvlakken, lb = plek van het label.
const PODIUM = [
  { k: 'pa', img: [0.0, 0.0, 1000.0, 403.13], hit: [[0, 0, 118, 212], [882, 0, 118, 212], [0, 340, 122, 56], [878, 340, 122, 56]], lb: [60, 228, 'PA'] },
  { k: 'drums', img: [289.06, 0.0, 427.08, 389.58], hit: [[385, 120, 225, 165]], lb: [500, 318, 'Drums'] },
  { k: 'gtr', img: [179.69, 116.15, 175.52, 285.42], hit: [[205, 224, 133, 102]], lb: [252, 338, 'Gitaren'] },
  { k: 'bass', img: [286.98, 6.25, 140.1, 333.33], hit: [[343, 226, 49, 92]], lb: [366, 212, 'Bas'] },
  { k: 'keys', img: [633.85, 109.38, 167.19, 269.27], hit: [[644, 241, 130, 98]], lb: [712, 227, 'Keys en laptop'] },
  { k: 'rf', img: [96.88, 119.79, 170.31, 283.33], hit: [[130, 208, 70, 140]], lb: [160, 364, 'Shure-rack'] },
  { k: 'rack', img: [710.42, 140.1, 188.02, 263.02], hit: [[788, 253, 70, 94]], lb: [824, 238, 'MixRack'] },
  { k: 'foh', img: [234.9, 292.71, 565.62, 267.19], hit: [[335, 342, 330, 216]], lb: [500, 546, 'Mengtafel op FOH'] },
  { k: 'kabel', img: [631.77, 44.79, 293.75, 515.1] },
  { k: 'dx', img: [504.17, 44.79, 180.21, 428.65], hit: [[588, 310, 60, 36]], lb: [617, 303, 'DX168'] },
  { k: 'meu', img: [663.54, 44.79, 259.9, 428.65], hit: [[742, 344, 84, 32]], lb: [784, 386, 'ME-U'] },
  { k: 'me', img: [130.73, 32.81, 667.19, 501.56], hit: [[236, 260, 42, 30], [337, 260, 37, 30], [366, 273, 44, 30], [556, 271, 43, 30], [631, 270, 44, 30]], lb: [306, 364, 'ME-kastjes'] },
  { k: 'vox', img: [131.25, 44.79, 553.12, 428.65], hit: [[266, 232, 30, 32], [434, 233, 30, 50], [514, 233, 30, 50], [608, 233, 30, 50]], lb: [274, 219, 'Zangmicrofoons'] }
];
function podiumSvg(names) {
  const art = l => `<image href="podium/${l.k}.webp" x="${l.img[0]}" y="${l.img[1]}" width="${l.img[2]}" height="${l.img[3]}" preserveAspectRatio="none"/>`;
  const label = ([x, y, t]) => { const w = t.length * 7.9 + 18; return `<g class="lb"><rect x="${x - w / 2}" y="${y - 12}" width="${w}" height="24" rx="5"/><text x="${x}" y="${y + 5.2}">${t}</text></g>`; };
  // eerst alle beelden, dan de aanraakvlakken met labels: zo ligt een label nooit achter een ander onderdeel
  return `<svg viewBox="0 0 1000 560" role="group" aria-label="Podium met ledscherm, band en geluidsapparatuur, gezien vanaf de mengtafel"><image href="podium/leeg.webp" width="1000" height="560" preserveAspectRatio="none"/>
${PODIUM.map(l => `<g class="art" data-k="${l.k}">${art(l)}${l.k === 'foh' ? '<image class="alt" href="podium/foh-sq.webp" x="236.98" y="308.33" width="554.17" height="251.56" preserveAspectRatio="none"/>' : ''}</g>`).join('')}
${PODIUM.filter(l => l.hit).map(l => `<g class="it" data-k="${l.k}" tabindex="0" role="button" aria-label="${names[l.k][0]}">${l.hit.map(([x, y, w, h]) => `<rect class="hit" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>`).join('')}${label(l.lb)}</g>`).join('')}</svg>`;
}
