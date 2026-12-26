"""Schreibt src/data/geometry.json aus beschrifteten Massen und Vektormessungen.
Aufruf: python scripts/plan_geometrie.py
b(wert, seite) = im Plan beschriftet, g(wert, seite) = aus Vektoren gemessen. Bei Abweichung gilt das beschriftete Mass."""
import json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
import pymupdf
import plan_details as pd, plan_fassaden as pf, plan_lage as pl

PDF, ZIEL = "input/plaene.pdf", "src/data/geometry.json"
def b(wert, seite, notiz=None): return {"wert": wert, "seite": seite, "art": "beschriftet", **({"notiz": notiz} if notiz else {})}
def g(wert, seite, notiz=None): return {"wert": wert, "seite": seite, "art": "gemessen", **({"notiz": notiz} if notiz else {})}

def fenster(roh, haus):
    """Fenster je Geschoss: Mitte u, Rahmenbreite. Türen (breiter als 1.5 m) und Eingang separat."""
    eg = pf.EG[haus]; og1 = [o for o in roh if 3 < o["z0"] - eg < 4.5]
    return sorted(({"u": o["u"], "breite": round(o["breite"] + .04, 2)} for o in og1 if o["breite"] < 1.5), key=lambda o: o["u"])

def haus(m, name, balkonseite, eingangsseite, lage):
    bal, ein = m[f"{name}.fassade_{balkonseite}"], m[f"{name}.fassade_{eingangsseite}"]
    eingang = [o for o in ein["oeffnungen"] if o["breite"] < 1][0]
    s_f, s_e = (9, 9) if name == "nord" else (10, 10)
    dach_u = {"nord": 8.39, "sued": 9.04}[name]
    aus = {**lage, "balkonseite": balkonseite,
        "treppenfenster_u": g(ein_mitte(ein, name), s_e, "nur 1. und 2. OG"),
        "eingang": {"u": g(eingang["u"], s_e), "breite": g(1.0, s_e), "hoehe": g(2.1, s_e),
                    "oeffnung": g({"u": .57 if name == "sued" else -.61, "breite": 1.1, "hoehe": 2.25, "blende": 0.17}, s_e, "Blende mit Griff auf der Seite der Hausmitte"),
                    "vordach": g({"u0": -1.62, "u1": 1.47, "unterkant_ueber_eg": 2.4, "dicke": 0.2} if name == "sued" else {"u0": -1.6, "u1": 1.49, "unterkant_ueber_eg": 2.4, "dicke": 0.2}, s_e),
                    "seitenwand_u": g(1.32 if name == "sued" else -1.45, s_e), "seitenwand": g({"laenge": 1.5, "dicke": 0.12}, 5)},
        "lukarnen": {"balkonseite_u": b([-5.22, 5.22], 7, "aus 6.53 + 3.70 + 6.74 + 3.70 + 6.53" if name == "sued" else "Grundriss Seite 7 und 8. Fassade Seite 9 zeigt 5.02, siehe docs/GEBAEUDE.md"),
                     "eingangsseite_u": b([-6.83, 6.83], 7, "aus 4.92 + 3.70 + 9.96 + 3.70 + 4.92")},
        "dachfenster": {"balkonseite_u": g([-dach_u, -1.81, 1.81, dach_u], 8 if name == "nord" else 10, "Fassade Seite 9 zeigt 8.59" if name == "nord" else None),
                        "eingangsseite_u": g([ein["dachfenster"][0]["u"]], s_e)},
        "pv": {"seite": "sued", "felder": g(m[f"{name}.fassade_sued"]["pv"], s_f if name == "nord" else 10, "u und z des ganzen Felds, Lücken bei den Dachfenstern")}}
    return aus

def ein_mitte(ein, name):
    eg = pf.EG[name]
    return min((o for o in ein["oeffnungen"] if 3 < o["z0"] - eg < 4.5), key=lambda o: abs(o["u"]))["u"]

def haustyp(m):
    s, n = m["sued.fassade_sued"], m["sued.fassade_nord"]
    return {
        "hinweis": "u = entlang der Längsachse, v = quer, beide ab Mitte des Rechtecks 27.20 x 12.80. +v zeigt zur Eingangsseite, -v zur Balkonseite. Bei Haus Süd ist +u Osten, bei Haus Nord Westen.",
        "laenge": b(27.2, 6), "tiefe": b(12.8, 2),
        "grundriss": {
            "hauptkoerper": g({"u": [-13.6, 13.6], "v": [-3.6, 5.4]}, 6, "Tiefe 9.00 beschriftet Seite 5"),
            "balkonseite_mitte": b({"u": [-9.3, 9.3], "v": [-5.6, -3.6]}, 6, "zwischen den Balkonnischen, 2.00 tief"),
            "vorsprung_balkonseite": b({"u": [-3.13, 3.13], "v": [-6.4, -5.6]}, 6, "6.26 breit, 0.80 tief"),
            "vorsprung_eingangsseite": b({"u": [-4.58, 4.32], "v": [5.4, 6.4]}, 6, "9.02 + 8.90 + 9.28, 1.00 tief")},
        "geschosse": {"hoehe": b(2.75, 10), "dachgeschoss": b(2.6, 10), "estrich": b(1.91, 10)},
        "dach": {"neigung": b(39, 10), "first_ueber_eg": b(13.24, 10, "Traufkote 572.55 + 4.49 - 563.80"),
                 "firstlinie_v": g(-0.1, 10, "Mitte der 11.00 m tiefen Aussenwände"), "laenge": g(28.8, 10), "tiefe": g(13.6, 10, "2 x (1.80 + 0.67 + 1.23 + 3.10)"),
                 "hoehe": g(5.51, 10), "dicke": g(0.28, 9, "senkrecht gemessen, sichtbare Stirn am Giebel"),
                 "eindeckung_ueber_first": g(0.1, 10, "Dachoberkante so viel über der beschrifteten Firstkote gezeichnet. Das Modell folgt der Kote"),
                 "aussenwand_ab_first": g(5.5, 10), "kniestock": b(0.62, 10)},
        "lukarne": {"breite": b(3.7, 7), "dachneigung": b(18, 10), "vorderkante_ab_first": g(5.5, 9), "z0_ueber_eg": g(9.0, 10), "z1_ueber_eg": g(10.87, 10),
                    "dachoberkante_ueber_eg": g(11.09, 10, "über der Vorderkante"), "dach_dicke": g(0.13, 9, "senkrecht gemessen"), "dachueberstand_vorne": g(0.2, 9),
                    "dachueberstand_breite": g(3.88, 10), "fenster": g({"u": [-0.8, 0.8], "breite": 1.3, "hoehe": 1.23, "z0_ueber_eg": 9.4}, 10)},
        "dachfenster": b({"breite": 0.78, "laenge": 1.4}, 7, "Typ MK08, Mitte 10.03 m über EG"),
        "pv_modul": b({"breite": 1.14, "laenge": 1.75}, 10),
        "fenster": {"bruestung": g(1.0, 10), "hoehe": g(1.3, 10), "balkonseite": g(fenster(s["oeffnungen"], "sued"), 10, "je Geschoss EG bis 2. OG"),
                    "eingangsseite": g([f for f in fenster(n["oeffnungen"], "sued") if abs(f["u"]) > 1], 10, "je Geschoss EG bis 2. OG, dazu Treppenfenster"),
                    "giebelseiten": g([{"v": -0.02, "breite": 1.0}, {"v": 1.73, "breite": 1.0}], 9, "je Geschoss EG bis 2. OG")},
        "balkon": {"breite": b(4.3, 6), "u_mitte": g([-11.45, 11.45], 6), "bruestung_breite": g(4.4, 10), "bruestung_u": g([-13.7, -9.3], 10, "gespiegelt für die andere Seite"),
                   "tiefe": b(2.8, 5, "2.00 + 0.80"), "bruestung_z_ueber_geschoss": g([-0.34, 0.98], 10), "bruestung_dicke": g(0.1, 10), "platte_dicke": g(0.35, 10),
                   "nischendecke_ueber_eg": g(7.8, 9), "tuer": g({"u": [-11.22, 11.22], "breite": 2.0, "hoehe": 2.1}, 10),
                   "tuer_seitenwand": g({"breite": 0.8, "wand_u": [-9.3, 9.3]}, 9), "stuetze": g({"u": [-13.5, 13.5], "v": -5.5, "breite": 0.2}, 6)},
        "loggia": {"flaeche": b(11.52, 7), "oeffnung_v": g([-2.55, 0.65], 9), "z_ueber_eg": g([9.24, 10.71], 9), "lattenfeld_v": g([-4.4, 0.65], 9, "Dreieck über und neben der Öffnung")},
        "oeffnungen": pd.OEFFNUNGEN, "latten": pd.LATTEN, "loggia_ausbau": pd.LOGGIA, "blech": pd.BLECH, "annahmen": pd.ANNAHMEN,
        "fallrohre_u": g({"balkonseite": [-8.95, 8.95], "eingangsseite": [-4.91, 4.65]}, 10),
    }

def baue():
    doc = pymupdf.open(PDF); m = pf.messe_alle(doc); gr = pl.gruen(doc)
    lage_s = {"mitte": b([0, 0], 2), "drehung": g(9.16, 2), "rotation_y": -9.16, "eg": b(563.8, 5), "first": b(577.04, 10, "572.55 + 4.49")}
    lage_n = {"mitte": g([3.42, 19.87], 2), "drehung": g(18.38, 2), "rotation_y": -198.38, "eg": b(562.5, 5), "first": b(575.74, 10, "571.25 + 4.49")}
    nord = haus(m, "nord", "nord", "sued", lage_n)
    nord["balkon_nordost"] = b({"flaeche": 11.52, "breite": 3.3, "ausschnitt": 1.0, "ausschnitt_tiefe": 0.8, "geschosse": ["1OG", "2OG"]}, 6, "vordere Ecke gegen die Hausmitte ausgespart, 12.32 - 1.00 x 0.80. Tiefe gerechnet")
    nord["bruestung_sitzplatz_ost"] = pd.BRUESTUNG_EINFAHRT; nord["fenster_unten_balkonseite"] = pd.FENSTER_UNTEN_NORD
    nn = lambda ut, nt, *s: {"ut": ut, "nt": nt, "seiten": list(s), "art": "beschriftet"}
    return {
        "einheit": "Meter. Lage [Ost, Nord] ab Mitte Haus Süd, Höhen über Meer.", "nullhoehe": 563.8,
        "standort": {"breitengrad": 47.517, "laengengrad": 9.133, "zeitzone": "Europe/Zurich", "notiz": "Ortsmitte Schönholzerswilen, nicht aus dem Plan. Genügt für den Sonnenstand"},
        "haustyp": haustyp(m), "haeuser": {"sued": haus(m, "sued", "sued", "nord", lage_s), "nord": nord},
        "terrain": {"gefaelle_prozent": b(6, 5), "hoehenlinien_ursprung": {"seite": 5, "art": "gemessen", "linien": pl.hoehenlinien(doc)},
            "hausecken": {"sued.nw": nn(564.05, 564.10, 5, 10), "sued.no": nn(564.05, 564.10, 5, 10), "sued.sw": nn(564.70, 563.80, 5, 10), "sued.so": nn(564.70, 563.80, 5, 10),
                "nord.nw": {**nn(562.70, 562.65, 5, 9), "notiz": "[OFFEN] Seite 9 nennt 562.65 und 563.50, Seite 10 562.50"}, "nord.no": {**nn(562.95, 562.50, 5, 9), "notiz": "[OFFEN] Seite 9 nennt 562.50 und 563.50"},
                "nord.sw": nn(563.35, 563.25, 5, 9), "nord.so": nn(563.60, 563.60, 5, 9)},
            "vor_haus_sued_mitte": b(564.50, 10), "boeschung": g(0.9, 10, "Höhe pro Meter an den Abgrabungen der Sitzplätze"), "boeschung_nordost": pd.BOESCHUNG_NORDOST, "parzellenecken_ut": b([562.40, 562.55, 562.80], 5, "NW, Knick Nord, NO"), "strasse": b({"sued_west": 565.05, "sued_ost": 564.55}, 5)},
        "parzelle": {"flaeche": b(1482, 5), "ecken": g(pl.parzelle(doc), 5)},
        "einfahrt": {"breite": b(4.6, 4), "aussenradius": b(9.0, 4), "innenradius": b(4.25, 4), "hoehen": b([564.55, 564.44, 564.17, 559.85, 559.65], 4, "von der Strasse nach unten, 3 / 9 / 14 Prozent"),
            "laengsprofil": g([[0, 564.55], [3.0, 564.44], [6.0, 564.17], [34.6, 559.85], [40.5, 559.65]], 4, "[Meter ab Strasse, Höhe]. Höhen beschriftet, Strecken gemessen"),
            "bogen_beginn": g(28.5, 4, "Meter ab Strasse"), "bogen_mitte": g(pl.bogen_mitte(doc), 5), "kanten": g(pl.rampe(doc), 5), "tor_lichte_hoehe": b(2.25, 9)},
        "umgebung": {"nachbarn": {"seite": 2, "art": "gemessen", "hoehen": "[OFFEN] im Plan nicht angegeben",
            "annahme_hoehe": {"bestehend": 7, "hellgrau": 3, "notiz": "[OFFEN] Annahme für einfache Körper, nicht aus dem Plan"}, "gebaeude": pl.nachbarn(doc)}, "strassen": {"seite": 2, "art": "gemessen", "raender": pl.strassen(doc)}},
        "bepflanzung": {"seite": 5, "art": "gemessen", "hoehen": "[OFFEN] im Plan nicht angegeben", "annahme_hoehe": pd.PFLANZHOEHEN, **gr},
        "hof": {"seite": 5, "art": "gemessen", **pl.hof(doc), "annahme": pd.MOEBEL},
    }

if __name__ == "__main__":
    daten = json.dumps(baue(), ensure_ascii=False, indent=1)
    with open(ZIEL, "w", encoding="utf-8", newline="\n") as f: f.write(daten + "\n")
    print(ZIEL, len(daten) // 1024, "KB")
