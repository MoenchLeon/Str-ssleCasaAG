"""Zeichnet pro Wohnungstyp einen sauberen Grundriss aus den Vektoren der Planseiten 5 bis 7.
Schreibt public/grundrisse/*.svg (Wände, Öffnungen, Möblierung) und src/data/grundrisse.json (Ausschnitt, Orte der Raumnamen).
Aufruf: python scripts/plan_grundriss.py   (braucht: pip install pymupdf shapely)
Raumnamen und Flächen stehen nicht in den SVG, sie kommen auf der Seite aus apartments.json.
Zeichnung in Metern ab Hausmitte, x entlang der Längsachse nach Osten, y auf dem Blatt nach unten.
Oben ist nicht Norden: "norden" ist der Winkel des Nordpfeils gegen oben, im Uhrzeigersinn, aus haeuser.*.drehung in geometry.json."""
import json, math, os, sys, warnings
warnings.filterwarnings("ignore")
sys.path.insert(0, os.path.dirname(__file__))
import pymupdf
from shapely import affinity, make_valid, set_precision
from shapely.geometry import LineString, Polygon, box
from shapely.ops import linemerge, unary_union
from shapely.strtree import STRtree
from plan_messen import haus
from plan_text import FARBEN, WOHNUNG

K = 25.4 / 72 / 10                          # PDF-Punkt -> Meter bei 1:100
SEITEN = {"EG": 5, "OG": 6, "DG": 7}
BLATTDREHUNG = {"Süd": 0, "Nord": 9.225}    # Haus gegen das Blatt, siehe plan_messen.py
SUCHE = {"Süd": (7, 35.2, 27.8, 41.2), "Nord": (6, 36.5, 5.5, 22.2)}
MITTE_S5 = {"Süd": (23.782, 34.950)}
WAND = 0.49                                 # dickste Aussenwand, so weit reicht der Ausschnitt um die Räume
# Ort der Raumnamen [Abstand von der Hausmitte entlang der Längsachse, quer (+ = Eingangsseite)], frei von Wänden gewählt.
ORTE = {
    "4.5": {"Wohnen/Essen/Kochen": (8.0, -1.0), "Zimmer 1": (11.0, 3.2), "Zimmer 2": (6.75, 3.2), "Zimmer 3": (2.75, 3.6), "Entrée": (3.3, 0.45),
            "Bad": (1.5, -4.1), "Dusche/WC": (3.75, -1.6), "Reduit": (3.75, -4.1), "aussen": (11.5, -5.1)},
    "3.5": {"Wohnen/Essen/Kochen": (8.4, -1.5), "Zimmer 1": (9.6, 2.7), "Zimmer 2": (4.6, 2.7), "Entrée": (2.9, 0.45), "Bad": (1.75, -3.3), "aussen": (12.45, -2.0)},
}
farbe = lambda c: tuple(round(x, 2) for x in c) if c else None

def mitte(doc, seite, name):
    _, _, x, y = haus(doc[5], BLATTDREHUNG[name], SUCHE[name])
    if seite != 5: return x, y
    sx, sy = haus(doc[5], 0, SUCHE["Süd"])[2:]          # Seite 5 hat einen anderen Blattversatz als 6 und 7
    return x - sx + MITTE_S5["Süd"][0], y - sy + MITTE_S5["Süd"][1]

def kasten(u, v): return box(min(u), min(v), max(u), max(v))

def punkte(items):
    aus = []
    for i in items:
        if i[0] == "l": p = [i[1], i[2]]
        elif i[0] == "re": p = [i[1].tl, i[1].tr, i[1].br, i[1].bl, i[1].tl]
        elif i[0] == "qu": p = [i[1].ul, i[1].ur, i[1].lr, i[1].ll, i[1].ul]
        else:
            a, b, c, d = i[1:5]
            p = [a * (1 - t) ** 3 + b * 3 * t * (1 - t) ** 2 + c * 3 * t * t * (1 - t) + d * t ** 3 for t in [n / 8 for n in range(9)]]
        aus.append([(q.x * K, q.y * K) for q in p])
    return aus

def flaeche(items):
    ring = [q for p in punkte(items) for q in p]
    return make_valid(Polygon(ring)) if len(ring) > 3 else Polygon()

def zeichne(z, name, geschoss, m):
    """Malt die Vektoren in Blattreihenfolge: Weiss deckt ab, was darunter liegt."""
    dreh = lambda g: affinity.translate(affinity.rotate(g, -BLATTDREHUNG[name], origin=m), -m[0], -m[1])
    eigene = [f for f, (h, _) in WOHNUNG.items() if h == name]
    raum = {}
    for g in z:
        f = FARBEN.get(farbe(g.get("fill")))
        if f in eigene and not (g.get("layer") or ""): continue
        if f in eigene:
            p = dreh(flaeche(g["items"]))
            if p.area > 50: raum[WOHNUNG[f][1]] = p
    aus = {}
    for lage, r in raum.items():
        s = -1 if lage == "West" else 1
        nach = 1 if name == "Süd" else -1                # Balkonseite: unten auf dem Blatt bei Haus Süd
        platz = kasten((s * 9.3, s * 13.7), (nach * 3.1, nach * 6.5)) if geschoss != "DG" else kasten((s * 11.2, s * 13.6), (nach * -0.4, nach * 4.7))
        nachbar = next(p for l, p in raum.items() if l != lage)
        feld = unary_union([r, platz]).buffer(WAND, join_style="mitre").difference(nachbar.buffer(0.02))
        feld = feld.intersection(kasten((-0.2 * s, s * 13.72), (-6.6, 6.6))).union(r)
        treppe = kasten((-0.3 * s, s * 1.58), (nach * -6.6, nach * 4.9)).difference(r.buffer(0.02))
        aus[lage] = male(z, dreh, feld, feld.difference(treppe), m, name == "Nord")
        if geschoss == "EG": aus[lage]["linie"] = unary_union([aus[lage]["linie"], platz.boundary.difference(aus[lage]["wand"].buffer(0.02))])
    return aus

def male(z, dreh, feld, linienfeld, m, schraeg):
    wand, linien = Polygon(), []
    x0, y0, x1, y1 = m[0] - 16, m[1] - 10, m[0] + 16, m[1] + 10
    for g in z:
        q = g["rect"]
        if q.x1 * K < x0 or q.x0 * K > x1 or q.y1 * K < y0 or q.y0 * K > y1: continue
        lage, f, c = g.get("layer") or "", farbe(g.get("fill")), farbe(g.get("color"))
        if lage.startswith("Bem") or lage in ("Dach", "Decken Roh") and f != (0, 0, 0): continue
        if f:
            p = dreh(flaeche(g["items"]))
            if p.is_empty or not p.intersects(feld): continue
            if f == (0, 0, 0): wand = wand.union(p) if p.area > 1e-4 else wand
            elif f == (1, 1, 1):
                if lage == "Wand Aussen": wand = wand.difference(p)
                innen = p.buffer(-0.01)
                linien = [(l.difference(innen) if l.intersects(innen) else l, d) for l, d in linien]
        elif c and max(c) - min(c) < 0.05 and max(c) < 0.9 and g.get("dashes") in (None, "[] 0"):
            dick = round(g["width"], 2)
            if lage in ("Linien", "Schraffuren") and dick >= 0.7 and all(i[0] != "c" for i in g["items"]): continue      # Schnittlinien, Höhenlinien 1 m und 2 m
            # Haus Nord steht schräg auf dem Blatt. Was dort genau senkrecht oder waagrecht liegt, gehört zu Schnittlinien.
            if schraeg and lage == "Linien" and min(q.width, q.height) < 0.01: continue
            for p in punkte(g["items"]):
                l = dreh(LineString(p))
                if l.intersects(feld): linien.append((l, "moebel" if min(c) > 0.3 else "linie"))
    wand = wand.buffer(0.006, join_style="mitre").buffer(-0.006, join_style="mitre").intersection(feld)
    wand = unary_union([p for p in getattr(wand, "geoms", [wand]) if p.geom_type == "Polygon" and p.area > 0.004])
    weg = wand.buffer(0.012)
    arten = {}
    for art in ("moebel", "linie"):
        teile = unary_union([set_precision(l, 0.005) for l, d in linien if d == art and not l.is_empty]).difference(weg).intersection(linienfeld)
        if art == "moebel" and "linie" in arten: teile = teile.difference(arten["linie"].buffer(0.01))
        arten[art] = linemerge(teile) if teile.geom_type == "MultiLineString" else teile
    return {"feld": feld, "wand": wand.simplify(0.004), **arten}

def pfad(g):
    n = lambda v: f"{v:.2f}".rstrip("0").rstrip(".").replace("-0.", "-.").lstrip("0") or "0"
    zug = lambda c, zu: "M" + "L".join(f"{n(x)} {n(y)}" for x, y in (c[:-1] if zu else c)) + ("Z" if zu else "")
    aus = []
    for t in getattr(g, "geoms", [g]):
        if t.geom_type == "Polygon": aus += [zug(list(r.coords), True) for r in (t.exterior, *t.interiors)]
        elif t.geom_type == "LineString" and t.length > 0.03: aus.append(zug(list(t.simplify(0.004).coords), t.is_ring))
    return "".join(aus)

def main():
    doc = pymupdf.open("input/plaene.pdf"); daten = {}
    geo = json.load(open("src/data/geometry.json", encoding="utf8"))["haeuser"]
    os.makedirs("public/grundrisse", exist_ok=True)
    nur = sys.argv[1:]
    for geschoss, seite in SEITEN.items():
        if nur and geschoss not in nur: continue
        z = doc[seite - 1].get_drawings()
        for name in BLATTDREHUNG:
            for lage, t in zeichne(z, name, geschoss, mitte(doc, seite, name)).items():
                kurz = f"{name[0]}-{geschoss}-{lage[0]}"
                x0, y0, x1, y1 = [round(v, 2) for v in t["wand"].union(t["linie"]).buffer(0.1).bounds]
                blick = [x0, y0, round(x1 - x0, 2), round(y1 - y0, 2)]
                svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{" ".join(map(str, blick))}" fill="none">'
                       f'<path stroke="#a49b90" stroke-width=".02" d="{pfad(t["moebel"])}"/><path stroke="#4a4f54" stroke-width=".025" d="{pfad(t["linie"])}"/>'
                       f'<path fill="#2b2f33" fill-rule="evenodd" d="{pfad(t["wand"])}"/></svg>\n')
                open(f"public/grundrisse/{kurz}.svg", "w", encoding="utf8", newline="\n").write(svg)
                s, v = (-1 if lage == "West" else 1), (-1 if name == "Süd" else 1)
                orte = {n: [round(s * a, 2), round(v * b, 2)] for n, (a, b) in ORTE["3.5" if geschoss == "DG" else "4.5"].items()}
                daten[kurz] = {"seite": seite, "norden": -geo["sued" if name == "Süd" else "nord"]["drehung"]["wert"], "ausschnitt": blick, "orte": orte}
                print(kurz, blick, len(svg))
    if not nur: json.dump(daten, open("src/data/grundrisse.json", "w", encoding="utf8", newline="\n"), ensure_ascii=False, indent=1)

if __name__ == "__main__": main()
