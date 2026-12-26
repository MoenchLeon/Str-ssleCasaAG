"""Legt die Modellbilder massstabsgleich über die Pläne. Aufruf nach modell-bilder.mjs: python scripts/ueberlagerung.py
Aufsicht über Seite 2, Süden über Seite 10, Osten und Westen über Seite 9. Braucht pymupdf."""
import json, sys, warnings
warnings.filterwarnings("ignore")
import pymupdf

ZIEL = "abnahme/ergebnis/"
PT = 25.4 / 72 / 1000
plaene = pymupdf.open("input/plaene.pdf")
geo = json.load(open("src/data/geometry.json", encoding="utf-8"))

def lege(name, seite, massstab, x0, y0, breite, hoehe):
    """Plan ab (x0, y0) in Metern auf Bildgrösse, darüber das Modell halbtransparent."""
    modell = pymupdf.Pixmap(pymupdf.Pixmap(f"{ZIEL}volumen-{name}.png"), 1)
    modell.set_alpha(bytes([135]) * (modell.width * modell.height))
    z = modell.width / breite * PT * massstab                  # Bildpunkte je PDF-Punkt
    r = pymupdf.Rect(0, 0, breite, hoehe) / (PT * massstab) + (x0 / (PT * massstab), y0 / (PT * massstab)) * 2
    s = plaene[seite - 1]; sicht = r & s.rect                  # Ausschnitt darf über das Blatt hinausgehen
    aus = pymupdf.open(); blatt = aus.new_page(width=modell.width, height=modell.height)
    ziel = pymupdf.Rect((sicht.x0 - r.x0) * z, (sicht.y0 - r.y0) * z, (sicht.x1 - r.x0) * z, (sicht.y1 - r.y0) * z)
    blatt.show_pdf_page(ziel, plaene, seite - 1, clip=sicht, keep_proportion=False)
    blatt.insert_image(blatt.rect, pixmap=modell)
    blatt.get_pixmap().save(f"{ZIEL}volumen-overlay-{name}.png")

def feld(name, quer, hoch):
    """Massstab wie in CameraRig: das Feld passt ganz ins Bild. Liefert Breite und Höhe in Metern."""
    p = pymupdf.Pixmap(f"{ZIEL}volumen-{name}.png")
    zoom = min(p.width / quer, p.height / hoch)
    return p.width / zoom, p.height / zoom

ecken = [e for g in geo["umgebung"]["nachbarn"]["gebaeude"] for e in g["ecken"]]
w, o = min(e[0] for e in ecken), max(e[0] for e in ecken); s, n = min(e[1] for e in ecken), max(e[1] for e in ecken)
b, h = feld("aufsicht", o - w, n - s)
MITTE_S2 = (65.706, 87.982)                                    # Mitte Haus Süd, siehe plan_lage.py
lege("aufsicht", 2, 500, MITTE_S2[0] + (w + o) / 2 - b / 2, MITTE_S2[1] - (s + n) / 2 - h / 2, b, h)

# Fassaden: gleicher Bezugspunkt im Plan (First x, Boden EG y) und im Modell.
AUGE = 5                                                       # Bildmitte über Boden EG Süd, siehe CameraRig
def fassade(name, seite, quer, hoch, x_plan, y_eg, x_modell):
    b, h = feld(name, quer, hoch)
    lege(name, seite, 100, x_plan - x_modell - b / 2, y_eg - AUGE - h / 2, b, h)

K = 25.4 / 72 / 10
sys.path.insert(0, "scripts")
import plan_fassaden as pf
def bezug(name, laengs):
    """Mitte der Dachfläche und Höhe des EG-Bodens von Haus Süd auf dem Blatt."""
    if laengs:
        nr, *box = pf.LAENGS[name]; d = pf.mitte(name, plaene[nr], box); return (d[0] + d[2]) / 2, d[1] + 13.34
    nr, *box = pf.GIEBEL[name]; d = [r for r in pf.flaechen(plaene[nr], box, [pf.DACH]) if r[2] - r[0] > 5.5]
    return (min(r[0] for r in d) + max(r[2] for r in d)) / 2, min(r[1] for r in d) + 13.34
fassade("sued", 10, 44, 22, *bezug("sued.fassade_sued", True), 0)
fassade("ost", 9, 48, 22, *bezug("sued.fassade_ost", False), -10.1)      # Firstlinie v = -0.1, Blickpunkt v = 10
fassade("west", 9, 48, 22, *bezug("sued.fassade_west", False), 10.1)
