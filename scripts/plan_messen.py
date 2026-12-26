"""Liest Lage und Drehung der Häuser aus den Vektordaten des Plan-PDF.
Aufruf: python plan_messen.py input/plaene.pdf   (braucht: pip install pymupdf)
Mit --fassaden und --umgebung zusätzlich Öffnungen, Dach, PV, Nachbarn, Wege und Bäume.
src/data/geometry.json entsteht mit: python scripts/plan_geometrie.py"""
import sys, math, collections, json, warnings
warnings.filterwarnings("ignore")
import pymupdf

PT = 25.4 / 72 / 1000                      # PDF-Punkt -> Meter Papier

def linien(seite, massstab):
    k = PT * massstab
    for g in seite.get_drawings():
        for it in g["items"]:
            if it[0] == "l":
                a, b = it[1], it[2]
                yield a.x * k, a.y * k, b.x * k, b.y * k, g

def winkel(seite, massstab, soll, minlaenge):
    c = collections.Counter()
    for x0, y0, x1, y1, _ in linien(seite, massstab):
        l = math.hypot(x1 - x0, y1 - y0)
        w = math.degrees(math.atan2(y1 - y0, x1 - x0)) % 90
        if l > minlaenge and abs(w - soll) < 0.6:
            c[round(w, 2)] += l
    return c.most_common(3)

def haus(seite, grad, fenster):
    """Bounding Box schwarzer Wandflächen in Hausrichtung; fenster = Suchbereich in m."""
    k = PT * 100; t = math.radians(grad); P = []
    for g in seite.get_drawings():
        if not g.get("fill") or max(g["fill"]) > 0.05: continue
        for it in g["items"]:
            if it[0] == "l": q = [it[1], it[2]]
            elif it[0] == "re": q = [it[1].tl, it[1].tr, it[1].br, it[1].bl]
            elif it[0] == "qu": q = [it[1].ul, it[1].ur, it[1].lr, it[1].ll]
            else: continue
            q = [(p.x * k, p.y * k) for p in q]
            if len(q) == 2 and math.hypot(q[0][0]-q[1][0], q[0][1]-q[1][1]) < 0.3: continue
            for x, y in q:
                if fenster[0] < x < fenster[1] and fenster[2] < y < fenster[3]:
                    P.append((x*math.cos(t)+y*math.sin(t), -x*math.sin(t)+y*math.cos(t)))
    u0, u1 = min(p[0] for p in P), max(p[0] for p in P)
    v0, v1 = min(p[1] for p in P), max(p[1] for p in P)
    u, v = (u0+u1)/2, (v0+v1)/2
    return u1-u0, v1-v0, u*math.cos(t)-v*math.sin(t), u*math.sin(t)+v*math.cos(t)

if __name__ == "__main__":
    d = pymupdf.open(sys.argv[1])
    print("Lageplan S.2, Winkel um 9:", winkel(d[1], 500, 9.2, 5))
    print("Lageplan S.2, Winkel um 18:", winkel(d[1], 500, 18.4, 5))
    print("Grundriss S.6, Haus Nord:", winkel(d[5], 100, 9.2, 2))
    s = haus(d[5], 0, (7, 35.2, 27.8, 41.2))
    n = haus(d[5], 9.225, (6, 36.5, 5.5, 22.2))
    print("Haus Süd  L %.2f T %.2f Mitte %.2f / %.2f" % s)
    print("Haus Nord L %.2f T %.2f Mitte %.2f / %.2f" % n)
    print("Versatz Mitte Nord gegen Mitte Süd: Ost %.2f m, Nord %.2f m" % (n[2]-s[2], s[3]-n[3]))
    if "--fassaden" in sys.argv:
        import plan_fassaden
        for name, f in plan_fassaden.messe_alle(d).items():
            print(f"\n{name}: Dach {f['dach']}")
            for art in ("oeffnungen", "lukarnen", "dachfenster", "pv"):
                for x in f.get(art, []): print(" ", art, json.dumps(x))
    if "--umgebung" in sys.argv:
        import plan_lage
        g = plan_lage.gruen(d)
        print(f"\n{len(g['baeume'])} Bäume, {len(g['straeucher'])} Sträucher, {len(g['gruenflaechen'])} Grünflächen")
        for b in g["baeume"]: print("  Baum", b)
        for n in plan_lage.nachbarn(d): print("  Gebäude", n["nr"], n["art"], n["ecken"])
        print("  Strassen", plan_lage.strassen(d))
