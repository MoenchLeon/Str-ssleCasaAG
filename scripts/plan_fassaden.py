"""Misst Öffnungen, Lukarnen, Dachfenster und PV-Felder auf den Fassadenblättern (Seiten 9 und 10).
u = Meter ab Hausmitte entlang der Fassade, z = Meter über Meer. Bezug: gezeichnete Dachoberkante, siehe EINDECKUNG.
Balkonseite: u wie im Haustyp. Eingangsseite: gespiegelt, weil man von der anderen Seite schaut."""
K = 25.4 / 72 / 10                          # PDF-Punkt -> Meter bei 1:100
GLAS, PV, DACH, HELL = (.75, .75, .75), (.84, .84, .84), (.82, .8, .76), (.91, .9, .88)
FIRST = {"sued": 577.04, "nord": 575.74}
EINDECKUNG = 0.10                           # Die Dachfläche ist 0.10 m über der Firstkote gezeichnet (Schnitt S. 10: 13.34 statt 13.24 über EG)
EG = {"sued": 563.80, "nord": 562.50}
# Suchfenster in Metern auf dem Blatt: Seite, x0, y0, x1, y1
LAENGS = {
    "sued.fassade_sued": (9, 41, 1, 82, 21), "sued.fassade_nord": (9, 1, 1, 40.5, 21),
    "nord.fassade_nord": (8, 1, 1, 40.5, 21), "nord.fassade_sued": (8, 43, 1, 83.5, 21),
}
GIEBEL = {
    "sued.fassade_ost": (8, 3, 26, 18.5, 41), "nord.fassade_ost": (8, 21, 27, 36.5, 42),
    "nord.fassade_west": (8, 42, 27, 58, 42), "sued.fassade_west": (8, 65, 26, 80.5, 41),
}

def flaechen(seite, box, farben):
    """Gefüllte Flächen als (x0, y0, x1, y1, Farbe, Anzahl Kanten) in Metern."""
    for g in seite.get_drawings():
        if not g.get("fill"): continue
        f = tuple(round(c, 2) for c in g["fill"]); r = g["rect"]
        q = (r.x0 * K, r.y0 * K, r.x1 * K, r.y1 * K)
        if f in farben and q[0] > box[0] and q[1] > box[1] and q[2] < box[2] and q[3] < box[3]:
            yield (*q, f, len(g["items"]))

def gruppen(rechtecke, luft=0.13):
    """Fasst Rechtecke zusammen, die sich fast berühren (Flügel eines Fensters)."""
    rest = [list(r[:4]) for r in rechtecke]
    i = 0
    while i < len(rest):
        a = rest[i]
        for j in range(len(rest) - 1, -1, -1):
            b = rest[j]
            if j != i and a[0] - luft < b[2] and b[0] - luft < a[2] and a[1] - .02 < b[3] and b[1] - .02 < a[3]:
                rest[i] = [min(a[0], b[0]), min(a[1], b[1]), max(a[2], b[2]), max(a[3], b[3])]
                del rest[j]; i = -1; break
        i += 1
    return sorted(rest, key=lambda r: (round(r[1], 1), r[0]))

def mitte(name, seite, box):
    dach = max(flaechen(seite, box, [DACH]), key=lambda r: (r[2] - r[0]) * (r[3] - r[1]))
    return dach

def messe_laengs(doc, name):
    nr, *box = LAENGS[name]; seite = doc[nr]; haus = name[:4]
    dach = mitte(name, seite, box); m = (dach[0] + dach[2]) / 2
    vz = 1 if name in ("sued.fassade_sued", "nord.fassade_nord") else -1
    def lage(r):
        u = sorted((vz * (r[0] - m), vz * (r[2] - m)))
        return {"u": round(sum(u) / 2, 2), "breite": round(u[1] - u[0], 2),
                "z0": round(FIRST[haus] + EINDECKUNG - (r[3] - dach[1]), 2), "z1": round(FIRST[haus] + EINDECKUNG - (r[1] - dach[1]), 2)}
    alle = list(flaechen(seite, box, [GLAS, PV, HELL]))
    luk = [r for r in alle if r[4] == HELL and abs(r[2] - r[0] - 3.7) < .03 and r[3] - r[1] > 1.5]
    dfl = [r for r in alle if r[4] == GLAS and abs(r[2] - r[0] - .78) < .03 and abs(r[3] - r[1] - .88) < .03]
    pv = [r for r in alle if r[4] == PV and abs(r[2] - r[0] - 1.14) < .03 and abs(r[3] - r[1] - 1.1) < .03]
    traufe = dach[3]
    glas = [r for r in alle if r[4] == GLAS and r[5] == 4 and .4 < r[2] - r[0] < 1.5 and .35 < r[3] - r[1] < 2.6]
    unten = gruppen(r for r in glas if r[1] > traufe - .1)
    felder = []                                 # PV-Module zu Feldern (Lücke in u trennt)
    for r in sorted(pv):
        if felder and r[0] - felder[-1][-1][2] < .2: felder[-1].append(r)
        else: felder.append([r])
    return {"dach": {"laenge": round(dach[2] - dach[0], 2), "hoehe": round(dach[3] - dach[1], 2)},
            "oeffnungen": [lage(r) for r in unten], "lukarnen": [lage(r) for r in sorted(luk)],
            "dachfenster": [lage(r) for r in gruppen(dfl)],
            "pv": [{**lage([min(r[0] for r in f), min(r[1] for r in f), max(r[2] for r in f), max(r[3] for r in f)]),
                    "module": len(f)} for f in felder]}

def messe_giebel(doc, name):
    nr, *box = GIEBEL[name]; seite = doc[nr]; haus = name[:4]
    dach = [r for r in flaechen(seite, box, [DACH]) if r[2] - r[0] > 5.5]
    x0, x1, y0 = min(r[0] for r in dach), max(r[2] for r in dach), min(r[1] for r in dach)
    m = (x0 + x1) / 2
    glas = [r for r in flaechen(seite, box, [GLAS]) if r[5] == 4 and .3 < r[2] - r[0] < 3.2 and .35 < r[3] - r[1] < 2.6]
    return {"dach": {"tiefe": round(x1 - x0, 2)}, "oeffnungen": [
        {"x": round((r[0] + r[2]) / 2 - m, 2), "breite": round(r[2] - r[0], 2),
         "z0": round(FIRST[haus] + EINDECKUNG - (r[3] - y0), 2), "z1": round(FIRST[haus] + EINDECKUNG - (r[1] - y0), 2)} for r in gruppen(glas)]}

def messe_alle(doc):
    return {**{n: messe_laengs(doc, n) for n in LAENGS}, **{n: messe_giebel(doc, n) for n in GIEBEL}}
