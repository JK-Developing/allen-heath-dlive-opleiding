# allen-heath-dlive-opleiding

ShowTwin is een Nederlandstalige oefensimulator voor live geluid, voor nieuwe crew bij verhuurbedrijven en vrijwilligers in kerken. Je verkent een podium, berekent de opbouwtijd, patcht, stelt draadloze microfoons in, mixt echte opnames, maakt ME-monitormixen en lost storingen op. Opbouwtijd en Patchen werken voor een dLive met MixRack en voor een SQ7+ met GX4816-stagebox. Bij Mengtafels oefen je op een dLive C3500, dLive CTi1500 of SQ7+.

## Starten

Er is geen build nodig. Start een webserver in deze map en open http://localhost:8000:

```
python3 -m http.server
```

## Bestanden

| Bestand | Inhoud |
|---|---|
| `index.html`, `style.css` | pagina en vormgeving |
| `ui.js` | navigatie en schermen, behalve de mengtafels |
| `engine.js` | rekenmodel: signalen, patch, opbouwtijd, storingen |
| `audio.js`, `song.js` | geluid, multitracks en eigen opnames |
| `dlive.js` | de drie mengtafels en de lessen |
| `podium.js`, `podium/` | 3D-beelden van het podium en de aanraakvlakken |
| `muziek/` | multitracks als MP3 |
| `3d-bron/` | Blender-scripts (Python, `bpy`) waarmee de beelden zijn gemaakt |

## Testen

```
node test.js
node tests/lessen.js c35
```

De tweede test doorloopt alle lessen in een browser en heeft Playwright nodig. Gebruik `cti` of `sq` voor de andere tafels.

## Muziek

- [In the Meantime](https://archive.org/details/AudioFiles_201402) van Fredy V, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)
- [Lead Me](https://archive.org/details/LeadMe_201402) van The DoneFors, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)

Beide zijn ingekort, per spoor op niveau gebracht en omgezet naar MP3. De volledige vermelding staat in `song.js`.

ShowTwin is onafhankelijk en niet verbonden aan Allen & Heath, Audinate of Shure.
