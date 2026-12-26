"""Liest Wohnungsflächen aus dem Text der Seiten 5 bis 7 und gibt sie als JSON aus.
Zuordnung: Jede Wohnung ist farbig hinterlegt, ihr Titel trägt dieselbe Farbe. Raumflächen gehören zur nächsten farbigen Fläche."""
import json, math, re, sys
import pymupdf
from plan_lage import innen

K = 25.4 / 72 / 10
FARBEN = {(0, 0, 1): "blau", (1, 0, 1): "magenta", (0, .73, 1): "cyan", (.96, 0, 0): "rot"}
WOHNUNG = {"blau": ("Süd", "West"), "magenta": ("Süd", "Ost"), "cyan": ("Nord", "West"), "rot": ("Nord", "Ost")}

def abstand(p, poly):
    if innen(p, poly): return 0
    d = []
    for (x0, y0), (x1, y1) in zip(poly, poly[1:] + poly[:1]):
        l = (x1 - x0) ** 2 + (y1 - y0) ** 2
        t = max(0, min(1, ((p[0] - x0) * (x1 - x0) + (p[1] - y0) * (y1 - y0)) / l)) if l else 0
        d.append(math.hypot(p[0] - x0 - t * (x1 - x0), p[1] - y0 - t * (y1 - y0)))
    return min(d)

def seite(doc, nr):
    s = doc[nr - 1]; polys = {}; aus = {}; gesehen = []
    for g in s.get_drawings():
        f = FARBEN.get(tuple(round(c, 2) for c in g["fill"])) if g.get("fill") else None
        if f: polys.setdefault(f, []).append([(i[1].x * K, i[1].y * K) for i in g["items"] if i[0] == "l"])
    for f, (haus, lage) in WOHNUNG.items():
        aus[f] = {"seite": nr, "haus": haus, "lage": lage, "titel": None, "flaeche": None, "estrich": None, "raeume": []}
    for block in s.get_text("dict")["blocks"]:
        for z in block.get("lines", []):
            text = "".join(t["text"] for t in z["spans"]).strip()
            c = z["spans"][0]["color"]; c = tuple(round((c >> n & 255) / 255, 2) for n in (16, 8, 0))
            nah = min(FARBEN, key=lambda f: math.dist(f, c)); farbe = FARBEN[nah] if math.dist(nah, c) < .1 else None
            if m := re.match(r"(\d)/5 Zimmer Wohnung BF ([\d.]+) m2", text):
                aus[farbe].update(titel=f"{m[1]}/5", flaeche=float(m[2]))
            elif (m := re.match(r"Estrich ([\d.]+) m2", text)) and farbe: aus[farbe]["estrich"] = float(m[1])
            elif m := re.fullmatch(r"([\d.]+) m2", text):
                x0, y0, x1, y1 = z["bbox"]; p = ((x0 + x1) / 2 * K, (y0 + y1) / 2 * K)
                # Seite 6 druckt eine Angabe zweimal übereinander: gleicher Wert am gleichen Ort zählt einmal.
                if any(w == m[1] and math.dist(p, q) < .1 for w, q in gesehen): continue
                gesehen.append((m[1], p))
                d, f = min((abstand(p, q), f) for f, ps in polys.items() for q in ps)
                if d < 2: aus[f]["raeume"].append(float(m[1]))
    return list(aus.values())

if __name__ == "__main__":
    doc = pymupdf.open(sys.argv[1] if len(sys.argv) > 1 else "input/plaene.pdf")
    print(json.dumps([w for nr in (5, 6, 7) for w in seite(doc, nr)]))
