"""Misst Umgebung auf Seite 2 (1:500) und Bepflanzung, Wege und Parzelle auf Seite 5 (1:100).
Ausgabe in Weltkoordinaten: [Ost, Nord] in Metern ab Mitte Haus Süd, wie in CLAUDE.md."""
import math, re
PT = 25.4 / 72 / 1000
MITTE_S2 = (65.706, 87.982)                 # Mitte Haus Süd auf Seite 2, m (gemessen, 27.20 x 12.80)
MITTE_S5 = (23.782, 34.950)                 # Mitte Haus Süd auf Seite 5, m
DREHUNG = 9.16                              # Grundrissblatt gegen Norden

def farbe(c): return tuple(round(x, 2) for x in c) if c else None

def welt_s2(p): return [round(p[0] - MITTE_S2[0], 2), round(MITTE_S2[1] - p[1], 2)]

def welt_s5(p):
    t = math.radians(DREHUNG); e, n = p[0] - MITTE_S5[0], MITTE_S5[1] - p[1]
    return [round(e * math.cos(t) + n * math.sin(t), 2), round(n * math.cos(t) - e * math.sin(t), 2)]

def ecken(g, k):
    p = [(it[1].x * k, it[1].y * k) for it in g["items"] if it[0] in "lc"]
    return [q for i, q in enumerate(p) if math.dist(q, p[i - 1]) > .02]

def innen(p, poly):
    drin = False
    for (x0, y0), (x1, y1) in zip(poly, poly[1:] + poly[:1]):
        if (y0 > p[1]) != (y1 > p[1]) and p[0] < (x1 - x0) * (p[1] - y0) / (y1 - y0) + x0: drin = not drin
    return drin

def nachbarn(doc):
    k = PT * 500; s = doc[1]; aus = []
    nummern = [((w[0] + w[2]) / 2 * k, (w[1] + w[3]) / 2 * k, w[4]) for w in s.get_text("words") if re.fullmatch(r"\d{2,3}", w[4])]
    for g in s.get_drawings():
        art = {(.71, .71, .71): "bestehend", (.87, .87, .87): "hellgrau"}.get(farbe(g.get("fill")))
        if not art: continue
        p = ecken(g, k); nr = [n for x, y, n in nummern if innen((x, y), p)]
        am_rand = any(x < 4.4 or x > 145 or y > 153.5 for x, y in p)
        aus.append({"nr": sorted(nr), "art": art, "am_blattrand": am_rand, "ecken": [welt_s2(q) for q in p]})
    return sorted(aus, key=lambda a: math.hypot(*[sum(c) / len(a["ecken"]) for c in zip(*a["ecken"])]))

# Grenzlinien der Strassenparzellen auf Seite 2, abgelesen aus den 0.99 pt starken Linien.
STRASSEN = {
    "Feldstrasse": {"rand_nord": [(4.25, 88.8), (9.33, 89.6), (46.44, 95.61), (77.98, 100.72), (81.1, 101.27), (93.88, 103.51), (96.82, 104.08), (108.79, 106.41), (123.23, 109.23), (126.7, 109.13), (130.04, 107.48), (132.05, 104.54)],
                    "rand_sued": [(4.25, 93.7), (12.06, 94.97), (31.66, 98.19), (56.47, 102.26), (77.13, 105.66), (81.42, 106.42), (92.88, 108.43), (112.74, 112.24), (119.56, 115.1), (122.33, 119.32), (122.65, 124.23)]},
    "Lindenstrasse": {"rand_west": [(145.15, 73.36), (138.04, 90.27), (132.05, 104.54), (122.65, 124.23), (119.89, 128.5), (116.83, 131.2)],
                      "rand_ost": [(145.15, 88.39), (137.31, 107.01), (133.64, 114.74), (129.56, 124.31), (129.48, 126.97), (130.71, 129.35)]},
    # Ohne Namen im Plan, nach Form und Anschluss als Strasse gelesen.
    "Parzelle 1186": {"rand_nord": [(145.15, 131.93), (143.3, 131.96), (130.71, 129.35), (116.83, 131.2), (108.73, 136.12), (103.54, 142.89), (101.19, 151.23), (99.99, 153.65)],
                      "rand_sued": [(145.15, 139.43), (142.54, 139.27), (127.87, 138.39), (120.59, 140.82), (117.42, 145.98), (114.71, 153.65)]},
}

def strassen(doc):
    """Prüft jeden abgelesenen Punkt gegen die Linienenden im PDF, bevor er übernommen wird."""
    k = PT * 500; enden = []
    for g in doc[1].get_drawings():
        if g["type"] == "s" and g["items"][0][0] == "l": enden += [(p.x * k, p.y * k) for p in g["items"][0][1:3]]
    aus = {}
    for name, raender in STRASSEN.items():
        aus[name] = {}
        for rand, punkte in raender.items():
            for p in punkte:
                if min(math.dist(p, e) for e in enden) > .05 and p[0] > 4.3: raise SystemExit(f"{name} {rand}: {p} nicht im PDF")
            aus[name][rand] = [welt_s2(p) for p in punkte]
    return aus

def parzelle(doc):
    """Ecken der Parzelle 1265 auf Seite 5 (0.99 pt starke Linien)."""
    return [welt_s5(p) for p in [(6.02, 1.46), (25.05, 4.01), (42.87, 8.73), (41.09, 45.62), (37.92, 45.57), (5.98, 45.55)]]

def gruen(doc):
    k = PT * 100; pflanzen, flaechen = [], []
    for g in doc[4].get_drawings():
        if farbe(g.get("fill")) != (0, .49, 0): continue
        r = g["rect"]; d = (r.width + r.height) / 2 * k; rund = abs(r.width - r.height) * k < .25 and len(g["items"]) > 9
        if rund and d < 4.5: pflanzen.append((round(d, 2), welt_s5(((r.x0 + r.x1) / 2 * k, (r.y0 + r.y1) / 2 * k))))
        elif d > .5: flaechen.append([welt_s5(p) for p in ecken(g, k)])
    baeume = sorted(({"ort": o, "krone": d} for d, o in pflanzen if d > 1.2), key=lambda b: -b["krone"])
    return {"baeume": baeume, "straeucher": [{"ort": o, "krone": d} for d, o in pflanzen if d <= 1.2], "gruenflaechen": flaechen}

GRAU = (.62, .62, .62)
MOEBEL = {"baenke": [(183, 521, 247, 546), (326, 628, 386, 653), (393, 628, 453, 653), (461, 628, 521, 653)], "tisch": [(664, 663, 713, 728)]}
SPIELFLAECHE = [(713.6, 667.7), (731.8, 679.9), (789.4, 689.3), (1012.1, 689.3), (1040.3, 661.1), (1077.4, 661.1), (1077.4, 768.5), (1041.4, 768.5), (1015.9, 743.1), (763.4, 743.1), (713.6, 766.9)]

def hof(doc):
    """Bänke, Tisch und Spielfläche im Hof (Seite 5). Die Suchfenster und Ecken sind in Punkten des Blatts abgelesen."""
    k = PT * 100; z = doc[4].get_drawings(); aus = {}
    for name, fenster in MOEBEL.items():
        aus[name] = []
        for x0, y0, x1, y1 in fenster:
            r = [g["rect"] for g in z if farbe(g.get("color")) == GRAU and g["rect"].x0 >= x0 and g["rect"].x1 <= x1 and g["rect"].y0 >= y0 and g["rect"].y1 <= y1]
            if len(r) < 20: raise SystemExit(f"{name}: Möbel im Fenster {x0} {y0} nicht gefunden")
            a, b, c, d = min(q.x0 for q in r), min(q.y0 for q in r), max(q.x1 for q in r), max(q.y1 for q in r)
            aus[name].append([welt_s5((x * k, y * k)) for x, y in ((a, b), (c, b), (c, d), (a, d))])
    enden = [(p.x, p.y) for g in z for i in g["items"] if i[0] == "l" for p in i[1:3]]
    genau = [min(enden, key=lambda e: math.dist(e, p)) for p in SPIELFLAECHE]
    if max(math.dist(a, b) for a, b in zip(genau, SPIELFLAECHE)) > 2: raise SystemExit(f"Spielfläche nicht im PDF: {genau}")
    return {**aus, "spielflaeche": [welt_s5((x * k, y * k)) for x, y in genau]}

def rand_west(doc):
    f = next(f for f in gruen(doc)["gruenflaechen"] if [19.28, 16.1] in f)
    i, j = f.index([17.88, 19.97]), f.index([19.28, 16.1])
    return [[13.58, -10.84]] + f[i:j + 1][::-1]

def bogen_mitte(doc):
    """Mitte der Wendung aus den Bögen mit Radius 4.25 und 9.00 auf Seite 4. Blattversatz zu Seite 5 über die Parzellenecke."""
    k = PT * 100; boegen = [g["rect"] for g in doc[3].get_drawings() if any(i[0] == "c" for i in g["items"])]
    m = {(round((r.x0 + r.x1) / 2 * k, 2), round(r.y1 * k, 2)) for r in boegen if abs(r.width * k - 8.5) < .02}
    if len(m) != 1: raise SystemExit(f"Innenbogen nicht eindeutig: {m}")
    x, y = m.pop(); return welt_s5((x + 5.98 - .92, y + 45.55 - 45.87))

def rampe(doc):
    """Offener Teil der Einfahrt bis zum Tor unter Haus Nord, dazu die Stützmauer (Seite 5).
    rand_west ist die Kante der Grünfläche samt Innenbogen, das letzte Stück liegt am Tor."""
    lin = lambda *p: [welt_s5(q) for q in p]
    return {"rand_west": rand_west(doc), "rand_ost": lin((43.45, 43.26), (44.94, 16.01)),
            "stuetzmauer": lin((38.94, 8.21), (42.68, 9.24), (45.7, 13.38), (45.7, 19.99))}

def hoehenlinien(doc):
    """Ursprüngliches Terrain: Lage der braunen Linien 563, 564 und 565 am linken und rechten Rand."""
    return [{"hoehe": h, "linie": [welt_s5((.47, y0)), welt_s5((50.82, y1))]} for h, y0, y1 in ((563.0, 11.99, 11.99), (564.0, 28.46, 28.46), (565.0, 45.13, 45.24))]
