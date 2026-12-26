"""Vergleicht die 8 Fassaden mit den Planseiten 9 und 10 [A7]. Aufruf nach modell-bilder.mjs: python scripts/ueberlagerung.py
Schreibt overlay-<haus>-<seite>.png und fassadenvergleich.md nach abnahme/ergebnis. Braucht pymupdf."""
import json, sys, warnings
warnings.filterwarnings("ignore")
sys.path.insert(0, "scripts")
import pymupdf
import plan_fassaden as pf

ZIEL = "abnahme/ergebnis/"
PT = pf.K                                                      # PDF-Punkt -> Meter bei 1:100
AUGE, TOL = 5.5, 0.10                                          # Bildmitte über Boden EG wie in lib/ansichten.ts, erlaubter Versatz
FELD = {True: (32, 18), False: (18, 18)}
plaene = pymupdf.open("input/plaene.pdf")
modell = json.load(open(ZIEL + "oeffnungen.json", encoding="utf-8"))
# Firstlinie liegt 0.10 m gegen die Balkonseite. Lage im Bild ab Hausmitte, von aussen gesehen.
FIRST_X = {"sued.fassade_ost": -.1, "sued.fassade_west": .1, "nord.fassade_ost": .1, "nord.fassade_west": -.1}

def bezug(name):
    """Blatt, x der Hausmitte und y des EG-Bodens in Metern auf dem Blatt."""
    if name in pf.LAENGS:
        nr, *box = pf.LAENGS[name]; d = pf.mitte(name, plaene[nr], box)
        return nr, (d[0] + d[2]) / 2, d[1] + 13.34
    nr, *box = pf.GIEBEL[name]; d = [r for r in pf.flaechen(plaene[nr], box, [pf.DACH]) if r[2] - r[0] > 5.5]
    return nr, (min(r[0] for r in d) + max(r[2] for r in d)) / 2 - FIRST_X[name], min(r[1] for r in d) + 13.34

def lege(name):
    haus, seite = name.split(".fassade_"); nr, x, y = bezug(name)
    bild = pymupdf.Pixmap(pymupdf.Pixmap(f"{ZIEL}fassade-{haus}-{seite}.png"), 1)
    bild.set_alpha(bytes([135]) * (bild.width * bild.height))
    b, h = FELD[name in pf.LAENGS]
    zoom = min(bild.width / b, bild.height / h); b, h = bild.width / zoom, bild.height / zoom
    r = pymupdf.Rect(x - b / 2, y - AUGE - h / 2, x + b / 2, y - AUGE + h / 2) / PT
    s = plaene[nr]; sicht = r & s.rect; z = bild.width / r.width
    aus = pymupdf.open(); blatt = aus.new_page(width=bild.width, height=bild.height)
    ziel = pymupdf.Rect((sicht.x0 - r.x0) * z, (sicht.y0 - r.y0) * z, (sicht.x1 - r.x0) * z, (sicht.y1 - r.y0) * z)
    blatt.show_pdf_page(ziel, plaene, nr, clip=sicht, keep_proportion=False)
    blatt.insert_image(blatt.rect, pixmap=bild)
    blatt.get_pixmap().save(f"{ZIEL}overlay-{haus}-{seite}.png")

def rechtecke(name):
    """Alle Glasflächen der Fassade als (x0, x1, z0, z1) ab Hausmitte und Boden EG. Dazu Flügelpaare samt Rahmen (0.02) und Bank (0.15)."""
    nr, *box = (pf.LAENGS.get(name) or pf.GIEBEL[name]); _, x, y = bezug(name)
    r = sorted({tuple(round(w, 3) for w in (q[0] - x, q[2] - x, y - q[3], y - q[1])) for q in pf.flaechen(plaene[nr], box, [pf.GLAS])})
    paare = [(a[0] - .02, b[1] + .02, a[2] - .15, a[3] + .02) for a in r for b in r if 0 < b[0] - a[1] < .13 and abs(a[2] - b[2]) + abs(a[3] - b[3]) < .02]
    # Wo der Umriss nur als Linie gezeichnet ist: Bank oder Schwelle (gefüllt) und die Oberkante des Glases darüber.
    baenke = [(b[0], b[1], b[2], max(g[3] for g in ueber) + .02) for b in r if b[1] - b[0] > .7 and .04 < b[3] - b[2] < .12
              for ueber in [[g for g in r if b[0] - .01 < g[0] and g[1] < b[1] + .01 and .02 < g[2] - b[3] < .12 and g[3] - g[2] > .8]] if ueber]
    return r + paare + baenke

def vergleiche(name, zeilen):
    """Jede Öffnung des Modells gegen das ähnlichste Rechteck im Plan, Kante für Kante."""
    haus, seite = name.split(".fassade_"); plan = rechtecke(name); schlimmste, schlecht, n = (0, ""), 0, 0
    for o in modell:
        if (o["haus"], o["seite"]) != (haus, seite) or o["art"] == "pv": continue
        bank = 0 if o["art"] == "dachfenster" else .1          # das Glas im Modell beginnt über Bank oder Schwelle
        tuer = o["art"] in ("balkontuer", "nebentuer", "loggiatuer")
        def kanten(p):
            k = {"links": o["x0"] - p[0], "rechts": o["x1"] - p[1]}
            if not (name in pf.LAENGS and 7.5 < p[3] < 7.7): k["oben"] = o["z1"] - p[3]            # Traufe verdeckt den Rest
            if not (tuer and p[2] > .12): k["unten"] = o["z0"] - bank - p[2]                       # Brüstung verdeckt den Rest
            return k
        k = min((kanten(p) for p in plan if p[1] - p[0] > .3 and p[3] - p[2] > .3), key=lambda k: max(map(abs, k.values())) - len(k) * .001)
        n += 1; i = max(k, key=lambda i: abs(k[i])); teil = f"{o['art']} bei x {(o['x0'] + o['x1']) / 2:.2f}, z {o['z0'] - bank:.2f}"
        if abs(k[i]) > abs(schlimmste[0]): schlimmste = (k[i], f"{teil}, {i}")
        for i, w in k.items():
            if abs(w) > TOL: schlecht += 1; zeilen.append(f"| {name} | {teil} | {i} {w * 100:+.0f} cm |")
    return f"| {name} | {n} | {abs(schlimmste[0]) * 100:.0f} cm ({schlimmste[1]}) | {schlecht} |"

zeilen, summe = [], []
for name in [*pf.LAENGS, *pf.GIEBEL]:
    lege(name); summe.append(vergleiche(name, zeilen))
text = "\n".join(["# Fassadenvergleich mit Planseite 9 und 10", "", "Automatisch von `scripts/ueberlagerung.py`: Lage jeder Öffnung im gebauten Modell gegen die Vektoren im Plan. Erlaubt sind 10 cm [A7].", "",
    "| Fassade | Öffnungen | Grösste Abweichung | Über 10 cm |", "|---|---|---|---|", *summe, "", "## Über 10 cm", "", *(["| Fassade | Teil | Abweichung |", "|---|---|---|", *zeilen] if zeilen else ["Keine."])])
open(ZIEL + "fassadenvergleich.md", "w", encoding="utf-8", newline="\n").write(text + "\n"); sys.stdout.reconfigure(encoding="utf-8"); print(text)
