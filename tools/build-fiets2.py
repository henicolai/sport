#!/usr/bin/env python3
"""Maakt fiets2/ (Fietsteller 2) uit fiets/. Draai dit na elke wijziging in fiets/index.html of fiets/sw.js.
Beide apps delen dezelfde code; op /fiets/ staat de kaart-over-het-hele-scherm-opmaak (V2), op /fiets2/ de klassieke opmaak."""
import json, re, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
src, dst = R / 'fiets', R / 'fiets2'
dst.mkdir(exist_ok=True)
h = (src / 'index.html').read_text()
h = h.replace('<!-- GEGENEREERD -->', '')
h = h.replace('src="leaflet-rotate.js"', 'src="../fiets/leaflet-rotate.js"')
h = h.replace("'stem/' + p.c", "'../fiets/stem/' + p.c")
h = h.replace('href="over.html"', 'href="../fiets/over.html"')
h = h.replace('<title>Fietsteller', '<title>Fietsteller 2', 1)
h = h.replace('<head>', '<head>\n<!-- GEGENEREERD door tools/build-fiets2.py uit fiets/index.html: niet hier wijzigen -->', 1)
(dst / 'index.html').write_text(h)
w = (src / 'sw.js').read_text()
w = re.sub(r"fietsteller-v(\d+)", lambda m: 'fietsteller2-v' + m.group(1), w)
w = w.replace("n => 'stem/' + n", "n => '../fiets/stem/' + n").replace("'leaflet-rotate.js'", "'../fiets/leaflet-rotate.js'")
w = w.replace("includes('/fiets/')", "includes('/fiets2/')")
w = w.replace("startsWith('fietsteller-v')", "startsWith('fietsteller2-v')")
(dst / 'sw.js').write_text(w)
m = json.loads((src / 'manifest.webmanifest').read_text())
m.update({'id': '/sport/fiets2/', 'name': 'Fietsteller 2', 'short_name': 'Fiets 2',
          'description': 'Fietsteller in de klassieke opmaak'})
(dst / 'manifest.webmanifest').write_text(json.dumps(m, ensure_ascii=False, indent=2))
print('fiets2 bijgewerkt')
